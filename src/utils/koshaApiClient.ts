import type { ChemicalMaster, MSDSInfo } from '../types/ehs';

/**
 * 공공데이터포털 한국산업안전보건공단(KOSHA) 물질안전보건자료 조회 서비스 연동 설정
 * - 브라우저 직접 호출 시 CORS 정책으로 차단될 수 있으므로,
 *   운영 환경에서는 사내 프록시(/api/msds/lookup) 경유 호출을 권장합니다.
 */
export const KOSHA_OPEN_API_CONFIG = {
  SERVICE_NAME: '한국산업안전보건공단_물질안전보건자료 조회 서비스',
  ENDPOINT_CHEM_LIST: 'https://apis.data.go.kr/B552468/msdschem1/chemlist',
  ENDPOINT_CHEM_DETAIL: 'https://apis.data.go.kr/B552468/msdschem1/chemdetail',
  SERVICE_KEY: '', // 운영 시 서버 환경변수(KOSHA_SERVICE_KEY)에 설정
  TIMEOUT_MS: 3500,
  PROXY_ENDPOINT: '/api/msds/lookup',
};

export interface KoshaLookupResult {
  source: 'local-fuzzy' | 'proxy-api';
  chemical: ChemicalMaster;
  msds?: MSDSInfo;
}

/**
 * '조회중' 무한 대기 방지를 위한 타임아웃(3.5초) 및 내장 DB 즉시 Fallback 조회 함수
 */
export async function lookupChemicalSafe(
  rawQuery: string,
  localChemicals: ChemicalMaster[]
): Promise<{ result?: KoshaLookupResult; error?: string }> {
  const q = rawQuery.trim();
  if (!q) {
    return { error: '검색할 화학물질명 또는 CAS No.를 입력해 주세요.' };
  }

  // 1. 내장 KOSHA 24+ 화학물질 DB 우선 매칭 (CAS No., 약어, 한글/영문명, 화학식)
  const lower = q.toLowerCase();
  const exactOrFuzzyLocal = localChemicals.find(
    (c) =>
      c.casNo.toLowerCase() === lower ||
      c.abbr.toLowerCase() === lower ||
      c.nameKo.toLowerCase().includes(lower) ||
      c.nameEn.toLowerCase().includes(lower) ||
      c.formula.toLowerCase() === lower
  );

  if (exactOrFuzzyLocal) {
    return {
      result: {
        source: 'local-fuzzy',
        chemical: exactOrFuzzyLocal,
      },
    };
  }

  // 2. 사내 프록시(/api/msds/lookup) 호출 — 3.5초 타임아웃 적용으로 무한 '조회중' 방지
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), KOSHA_OPEN_API_CONFIG.TIMEOUT_MS);

  try {
    const response = await fetch(KOSHA_OPEN_API_CONFIG.PROXY_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: q }),
      signal: controller.signal,
    });

    const data = (await response.json()) as {
      chemical?: ChemicalMaster;
      msds?: MSDSInfo;
      error?: string;
    };

    if (!response.ok || !data.chemical || !data.msds) {
      return {
        error:
          data.error ||
          `'${q}'에 대한 외부 KOSHA 조회 결과가 없습니다. (내장 24종 또는 정확한 CAS No.로 다시 시도해 주세요.)`,
      };
    }

    return {
      result: {
        source: 'proxy-api',
        chemical: data.chemical,
        msds: data.msds,
      },
    };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return {
        error: `외부 조회 응답 시간(${KOSHA_OPEN_API_CONFIG.TIMEOUT_MS / 1000}초) 초과로 조회를 안전 종료했습니다. 내장 물질목록(24종) 또는 CAS No.로 다시 검색해 주세요.`,
      };
    }
    return {
      error:
        '네트워크/CORS 또는 API 연결 제한으로 외부 조회를 완료할 수 없습니다. 내장 KOSHA DB(24종)를 이용해 주세요.',
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
}
