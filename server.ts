import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const MSDS_LOOKUP_SCHEMA = {
  type: 'object',
  properties: {
    found: {
      type: 'boolean',
      description: '입력된 검색어가 실제 존재하는 화학물질인지 여부',
    },
    notFoundReason: {
      type: 'string',
      description: '존재하지 않는 물질이거나 검색어가 모호할 경우 한국어 안내 메시지',
    },
    chemical: {
      type: 'object',
      properties: {
        casNo: { type: 'string', description: 'CAS 등록번호 (예: 7697-37-2)' },
        abbr: { type: 'string', description: '화학식 또는 물질 약어 (예: HNO3, Acetone)' },
        nameKo: { type: 'string', description: '공식 한글 화학물질명' },
        nameEn: { type: 'string', description: '공식 영문 화학물질명' },
        formula: { type: 'string', description: '분자식 (예: HNO₃)' },
        hazardLevel: {
          type: 'string',
          enum: ['CRITICAL', 'HIGH', 'MODERATE'],
          description: '위험등급',
        },
        isSpecialManaged: {
          type: 'boolean',
          description: '한국 산업안전보건법상 특별관리물질 여부',
        },
        isAccidentPreparedness: {
          type: 'boolean',
          description: '한국 화학물질관리법상 사고대비물질 여부',
        },
        ghsCodes: {
          type: 'array',
          items: {
            type: 'string',
            enum: ['CORROSIVE', 'TOXIC', 'FLAMMABLE', 'HEALTH_HAZARD', 'IRRITANT'],
          },
          description: '해당 물질의 주요 GHS 유해성 분류 코드 목록',
        },
        signalWord: {
          type: 'string',
          enum: ['위험', '경고'],
          description: 'GHS 신호어',
        },
        exposureLimitTwa: {
          type: 'string',
          description: '고용노동부/ACGIH 노출기준 TWA (예: 2 ppm)',
        },
        exposureLimitStel: {
          type: 'string',
          description: '단시간노출기준 STEL 또는 Ceiling',
        },
        storageLocation: {
          type: 'string',
          description: '권장 사내 보관 구분 및 위치',
        },
      },
      required: [
        'casNo',
        'abbr',
        'nameKo',
        'nameEn',
        'formula',
        'hazardLevel',
        'isSpecialManaged',
        'isAccidentPreparedness',
        'ghsCodes',
        'signalWord',
        'exposureLimitTwa',
        'exposureLimitStel',
        'storageLocation',
      ],
    },
    koshaToxSummary: {
      type: 'object',
      properties: {
        appearance: { type: 'string', description: '외관, 성상 및 냄새' },
        boilingPoint: { type: 'string', description: '끓는점 (℃)' },
        meltingPoint: { type: 'string', description: '녹는점/어는점 (℃)' },
        flashPoint: { type: 'string', description: '인화점 (℃ 또는 해당없음)' },
        ld50Oral: { type: 'string', description: '급성독성 경구 LD50 (종 및 수치)' },
        lc50Inhalation: { type: 'string', description: '급성독성 흡입 LC50 (종 및 수치)' },
        targetOrgans: { type: 'string', description: '주요 표적장기 및 건강영향' },
        carciClass: { type: 'string', description: '발암성 분류 (IARC/고용노동부 기준)' },
      },
      required: [
        'appearance',
        'boilingPoint',
        'meltingPoint',
        'flashPoint',
        'ld50Oral',
        'lc50Inhalation',
        'targetOrgans',
        'carciClass',
      ],
    },
    msds: {
      type: 'object',
      properties: {
        composition: { type: 'string', description: '3. 구성성분의 명칭 및 함유량' },
        firstAid: { type: 'string', description: '4. 응급조치요령 (눈/피부/흡입/섭취)' },
        fireFighting: { type: 'string', description: '5. 폭발·화재 시 대처방법' },
        accidentalRelease: { type: 'string', description: '6. 누출사고 시 대처방법' },
        handlingStorage: { type: 'string', description: '7. 취급 및 저장방법' },
        exposurePpe: { type: 'string', description: '8. 노출방지 및 개인보호구' },
        stabilityReactivity: { type: 'string', description: '10. 안정성 및 반응성' },
        toxicologicalInfo: { type: 'string', description: '11. 독성정보 (급성/만성/자극성/발암성)' },
        disposalInfo: { type: 'string', description: '13. 폐기 시 주의사항' },
        regulatoryInfo: { type: 'string', description: '15. 법적 규제현황 (산안법/화관법/위험물법)' },
        otherInfo: { type: 'string', description: '16. 기타 참고사항 (UN 번호, 생물학적 노출지수 등)' },
      },
      required: [
        'composition',
        'firstAid',
        'fireFighting',
        'accidentalRelease',
        'handlingStorage',
        'exposurePpe',
        'stabilityReactivity',
        'toxicologicalInfo',
        'disposalInfo',
        'regulatoryInfo',
        'otherInfo',
      ],
    },
  },
  required: ['found', 'chemical', 'koshaToxSummary', 'msds'],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.post('/api/msds/lookup', async (req, res) => {
    const rawQuery = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
    if (!rawQuery || rawQuery.length > 120) {
      res.status(400).json({ error: '검색할 화학물질명 또는 CAS No.를 정확히 입력해 주세요.' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({
        error: 'GEMINI_API_KEY가 설정되지 않았습니다. Settings > Secrets 패널에서 API 키를 확인해 주세요.',
      });
      return;
    }

    try {
      const todayIso = new Date().toISOString().slice(0, 10);

      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => {
          reject(Object.assign(new Error('KOSHA MSDS 조회 서버 응답 시간이 초과되었습니다.'), { status: 504 }));
        }, 6000);
      });

      const interactionPromise = ai.interactions.create({
        model: 'gemini-4-hydrogen',
        store: false,
        system_instruction:
          '당신은 대한민국 안전보건공단(KOSHA) 화학물질정보시스템(msds.kosha.or.kr) 기반 산업안전보건 및 독성학 전문가입니다. ' +
          '사용자가 입력한 화학물질명(한글명, 영문명, 약어, 화학식, 또는 CAS No.)을 분석하여 정확한 KOSHA 표준 MSDS 11개 항목과 물리화학적 특성·독성정보를 한국어로 제공합니다. ' +
          '산업안전보건법(작업환경측정, 특수건강검진, 관리대상유해물질, 특별관리물질), 화학물질관리법(유독물질, 사고대비물질), 위험물안전관리법 기준을 정확히 반영하고, 실존하지 않는 무의미한 문자열일 경우 found를 false로 반환하세요.',
        input: `다음 화학물질에 대한 KOSHA 표준 MSDS 정보 및 독성정보를 조회하여 JSON 형식으로 반환하세요: "${rawQuery}"`,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: MSDS_LOOKUP_SCHEMA,
        },
      });

      const interaction = await Promise.race([interactionPromise, timeoutPromise]);

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({ error: '화학물질 정보 응답이 비어 있습니다. 다시 시도해 주세요.' });
        return;
      }

      const parsed = JSON.parse(rawText);
      if (!parsed.found) {
        res.status(404).json({
          error: parsed.notFoundReason || `'${rawQuery}'에 해당하는 화학물질 정보를 찾을 수 없습니다.`,
        });
        return;
      }

      const idSuffix = parsed.chemical.casNo.replace(/[^a-zA-Z0-9]/g, '') || String(Date.now());
      const chemicalId = `KOSHA-${idSuffix}`;

      res.json({
        chemical: {
          chemicalId,
          ...parsed.chemical,
          isDynamicLookup: true,
          koshaToxSummary: parsed.koshaToxSummary,
        },
        msds: {
          msdsId: `MSDS-${idSuffix}`,
          chemicalId,
          revisionDate: todayIso,
          revisionNo: 'KOSHA 조회',
          ...parsed.msds,
        },
      });
    } catch (error) {
      const errObj = error as { status?: number; message?: string };
      const status = typeof errObj.status === 'number' && errObj.status >= 400 ? errObj.status : 500;
      console.error('MSDS lookup error:', error);
      res.status(status).json({
        error: errObj.message || '화학물질 정보 조회 중 오류가 발생했습니다.',
      });
    }
  });

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ChemSafe EHS server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
