import { ArrowRight, Database, GitBranch, Layers, ShieldCheck } from 'lucide-react';

interface SystemBlueprintViewProps {
  mode: 'erd' | 'api';
}

const DB_TABLES: {
  tableName: string;
  description: string;
  columns: { name: string; type: string; key: string; desc: string }[];
}[] = [
  {
    tableName: 'Chemical_Master',
    description: '취급 화학물질 기본 마스터 (검색 키워드 및 GHS·법적 규제 메타데이터)',
    columns: [
      { name: 'chemical_id', type: 'VARCHAR(32)', key: 'PK', desc: '화학물질 고유 식별자 (예: CHEM-001)' },
      { name: 'cas_no', type: 'VARCHAR(20)', key: 'UNIQUE', desc: 'CAS 등록번호 (예: 7647-01-0)' },
      { name: 'abbr', type: 'VARCHAR(30)', key: 'INDEX', desc: '물질 약어 (예: HCl, HF, H2SO4)' },
      { name: 'name_ko', type: 'VARCHAR(150)', key: 'INDEX', desc: '한글 화학물질명' },
      { name: 'name_en', type: 'VARCHAR(150)', key: 'INDEX', desc: '영문 화학물질명' },
      { name: 'hazard_level', type: 'ENUM', key: '-', desc: '위험등급 (CRITICAL / HIGH / MODERATE)' },
      { name: 'is_special_managed', type: 'BOOLEAN', key: '-', desc: '산업안전보건법 특별관리물질 여부' },
    ],
  },
  {
    tableName: 'MSDS_Info',
    description: '물질안전보건자료(MSDS) 11개 이상 법정 항목 및 개정 이력',
    columns: [
      { name: 'msds_id', type: 'VARCHAR(32)', key: 'PK', desc: 'MSDS 문서 식별자' },
      { name: 'chemical_id', type: 'VARCHAR(32)', key: 'FK', desc: 'Chemical_Master 참조 외래키' },
      { name: 'revision_no', type: 'VARCHAR(20)', key: '-', desc: 'MSDS 개정 버전 (예: Rev. 4.2)' },
      { name: 'composition', type: 'TEXT', key: '-', desc: '구성성분의 명칭 및 함유량' },
      { name: 'first_aid', type: 'TEXT', key: '-', desc: '응급조치요령' },
      { name: 'fire_fighting', type: 'TEXT', key: '-', desc: '폭발·화재 시 대처방법' },
      { name: 'accidental_release', type: 'TEXT', key: '-', desc: '누출사고 시 대처방법' },
      { name: 'handling_storage', type: 'TEXT', key: '-', desc: '취급 및 저장방법' },
      { name: 'exposure_ppe', type: 'TEXT', key: '-', desc: '노출방지 및 개인보호구' },
      { name: 'stability_reactivity', type: 'TEXT', key: '-', desc: '안정성 및 반응성' },
      { name: 'toxicological_info', type: 'TEXT', key: '-', desc: '독성정보' },
      { name: 'disposal_info', type: 'TEXT', key: '-', desc: '폐기 시 주의사항' },
      { name: 'regulatory_info', type: 'TEXT', key: '-', desc: '법적 규제현황 및 기타 참고사항' },
    ],
  },
  {
    tableName: 'Employee',
    description: '본사 근로자 및 사내 상주 협력사 작업자 마스터',
    columns: [
      { name: 'employee_id', type: 'VARCHAR(20)', key: 'PK', desc: '사번 / 출입자 고유번호' },
      { name: 'name', type: 'VARCHAR(60)', key: '-', desc: '근로자 성명' },
      { name: 'department', type: 'VARCHAR(100)', key: '-', desc: '소속 부서 또는 공정반' },
      { name: 'company_type', type: 'ENUM', key: '-', desc: '고용 구분 (정규직 / 협력사)' },
      { name: 'company_name', type: 'VARCHAR(100)', key: '-', desc: '본사 또는 협력업체명' },
      { name: 'email', type: 'VARCHAR(120)', key: '-', desc: '검진 만료 알림 수신 이메일' },
    ],
  },
  {
    tableName: 'Health_Checkup',
    description: '근로자별 특수건강검진 수검 기록 및 진단서 PDF 저장 정보',
    columns: [
      { name: 'checkup_id', type: 'VARCHAR(32)', key: 'PK', desc: '건강검진 이력 ID' },
      { name: 'employee_id', type: 'VARCHAR(20)', key: 'FK', desc: 'Employee 참조 외래키' },
      { name: 'checkup_date', type: 'DATE', key: 'INDEX', desc: '최근 특수건강검진 실시일 (NULL 가능)' },
      { name: 'expiry_date', type: 'DATE', key: 'COMPUTED', desc: '유효만료일 (checkup_date + 1년)' },
      { name: 'hospital_name', type: 'VARCHAR(120)', key: '-', desc: '검진기관명' },
      { name: 'judgment', type: 'VARCHAR(30)', key: '-', desc: '판정구분 (정상 A / 요관찰 C1 / 유소견 D1)' },
      { name: 'certificate_pdf_url', type: 'VARCHAR(500)', key: '-', desc: '업로드된 진단서 PDF 객체 스토리지 경로' },
    ],
  },
  {
    tableName: 'Exposure_History',
    description: '근로자와 취급 유해화학물질 간의 다대다(N:M) 노출 매핑 이력',
    columns: [
      { name: 'exposure_id', type: 'VARCHAR(32)', key: 'PK', desc: '노출 매핑 고유 ID' },
      { name: 'employee_id', type: 'VARCHAR(20)', key: 'FK', desc: 'Employee 참조 외래키' },
      { name: 'chemical_id', type: 'VARCHAR(32)', key: 'FK', desc: 'Chemical_Master 참조 외래키' },
      { name: 'process_name', type: 'VARCHAR(120)', key: '-', desc: '취급 공정명 (예: 에칭배스 A-01)' },
      { name: 'exposure_level', type: 'ENUM', key: '-', desc: '노출 수준 (고노출 / 중노출 / 저노출)' },
      { name: 'assigned_date', type: 'DATE', key: '-', desc: '해당 물질 취급 배치일' },
    ],
  },
  {
    tableName: 'PlantAccessStatus',
    description: '검진 유효기간 기반 실시간 공장 출입 통제 상태 테이블',
    columns: [
      { name: 'access_id', type: 'VARCHAR(32)', key: 'PK', desc: '출입 상태 레코드 ID' },
      { name: 'employee_id', type: 'VARCHAR(20)', key: 'FK, UNIQUE', desc: 'Employee 참조 외래키' },
      { name: 'access_code', type: 'ENUM', key: 'INDEX', desc: 'ALLOWED / WARNING / RESTRICTED' },
      { name: 'reason', type: 'VARCHAR(255)', key: '-', desc: '출입 제한 또는 경고 사유' },
      { name: 'updated_at', type: 'TIMESTAMP', key: '-', desc: '최종 판정 갱신 시각' },
    ],
  },
];

const API_ENDPOINTS = [
  { method: 'GET', path: '/api/chemicals/search?q=HCl&multi=true', desc: '화학물질명·CAS No.·약어·영문명·한글명 자동완성 및 다중 검색 (내장 24종 우선 매칭)' },
  { method: 'POST', path: '/api/msds/lookup', desc: 'KOSHA Open API(apis.data.go.kr/B552468/msdschem1) 서버 프록시 조회 (3.5s/6s 타임아웃 및 Fallback 적용)' },
  { method: 'GET', path: '/api/chemicals/:chemicalId/integrated', desc: '선택 화학물질의 MSDS 11개 항목과 노출 근로자 특수검진 현황 동시 조회' },
  { method: 'GET', path: '/api/checkups?retestRequired=true', desc: '요관찰(C1)·유소견(D1)·만료·3개월 이하 임박 등 재진단 대상자 및 출입 제한자 조회' },
  { method: 'POST', path: '/api/checkups/:employeeId/certificate', desc: '특수건강검진 진단서 PDF 업로드 및 유효만료일(+1년)·출입상태 자동 갱신' },
  { method: 'POST', path: '/api/alerts/retest-email', desc: '재진단·만료 임박 선택 인원(본인·협력사 관리자) 일괄 이메일 통보 및 이력 기록' },
  { method: 'GET', path: '/api/stats/dashboard', desc: '물질별 노출인원, 부서별 출입 적합률 및 5단계 상태 분포 통계 집계' },
];

export function SystemBlueprintView({ mode }: SystemBlueprintViewProps) {
  if (mode === 'erd') {
    return (
      <div className="space-y-6">
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-blue-700 text-xs font-semibold">
            <Database className="h-4 w-4" />
            <span>데이터베이스 아키텍처 및 ERD</span>
          </div>
          <h1 className="mt-1 text-lg font-bold text-slate-900">
            6대 핵심 테이블 관계도 (ERD) 및 컬럼 명세
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Chemical_Master ↔ MSDS_Info(1:1), Employee ↔ Exposure_History ↔ Chemical_Master(N:M), Employee ↔ Health_Checkup(1:N), Employee ↔ PlantAccessStatus(1:1) 구조로 설계되었습니다.
          </p>

          {/* Visual ERD Relationship Summary */}
          <div className="mt-4 grid grid-cols-1 gap-3 rounded-md border border-slate-200 bg-slate-50 p-4 sm:grid-cols-3 text-xs">
            <div className="rounded border border-slate-200 bg-white p-3">
              <div className="font-mono font-bold text-blue-700">Chemical_Master (1)</div>
              <div className="my-1 flex items-center gap-1 text-slate-400">
                <ArrowRight className="h-3 w-3" /> 1:1 상세문서
              </div>
              <div className="font-mono font-semibold text-slate-900">MSDS_Info (1)</div>
            </div>
            <div className="rounded border border-slate-200 bg-white p-3">
              <div className="font-mono font-bold text-blue-700">Chemical_Master · Employee</div>
              <div className="my-1 flex items-center gap-1 text-slate-400">
                <ArrowRight className="h-3 w-3" /> N:M 노출매핑
              </div>
              <div className="font-mono font-semibold text-slate-900">Exposure_History</div>
            </div>
            <div className="rounded border border-slate-200 bg-white p-3">
              <div className="font-mono font-bold text-blue-700">Employee (1)</div>
              <div className="my-1 flex items-center gap-1 text-slate-400">
                <ArrowRight className="h-3 w-3" /> 1:N 이력 / 1:1 게이트 판정
              </div>
              <div className="font-mono font-semibold text-slate-900">Health_Checkup · PlantAccessStatus</div>
            </div>
          </div>
        </div>

        {/* 6 Tables Detail */}
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {DB_TABLES.map((tbl) => (
            <section key={tbl.tableName} className="rounded-lg border border-slate-200 bg-white overflow-hidden">
              <div className="border-b border-slate-200 bg-slate-50 px-4 py-3">
                <h2 className="font-mono text-sm font-bold text-slate-900">{tbl.tableName}</h2>
                <p className="mt-0.5 text-xs text-slate-500">{tbl.description}</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="px-4 py-2 font-semibold">컬럼명</th>
                      <th className="px-4 py-2 font-semibold">타입</th>
                      <th className="px-4 py-2 font-semibold">키</th>
                      <th className="px-4 py-2 font-semibold">설명</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {tbl.columns.map((col) => (
                      <tr key={col.name}>
                        <td className="px-4 py-2 font-mono font-medium text-slate-900 whitespace-nowrap">
                          {col.name}
                        </td>
                        <td className="px-4 py-2 font-mono text-[11px] text-slate-600 whitespace-nowrap">
                          {col.type}
                        </td>
                        <td className="px-4 py-2 font-mono text-[11px] font-semibold text-blue-700 whitespace-nowrap">
                          {col.key}
                        </td>
                        <td className="px-4 py-2 text-slate-600">{col.desc}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* User Flow & System Overview */}
      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <div className="flex items-center gap-2 text-blue-700 text-xs font-semibold">
          <GitBranch className="h-4 w-4" />
          <span>사용자 흐름도 (User Flow) 및 시스템 개요</span>
        </div>
        <h1 className="mt-1 text-lg font-bold text-slate-900">
          EHS 통합 조회 → 출입 통제 → 사후 조치 워크플로우
        </h1>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-4 text-xs">
          {[
            {
              step: '01. 화학물질 통합 검색',
              detail: '물질명·CAS No.·약어·영문명 자동완성 및 다중 물질 선택 (예: HCl, HF)',
            },
            {
              step: '02. MSDS · 검진 동시 확인',
              detail: 'MSDS 11개 항목(응급조치·보호구 등)과 노출 근로자 특수검진 만료일 즉시 비교',
            },
            {
              step: '03. 출입 리스크 자동 판정',
              detail: '검진일 +1년 기준 만료(빨강)·미등록(회색) 시 공장 출입 제한 대상자 자동 식별',
            },
            {
              step: '04. 진단서 갱신 및 알림',
              detail: '만료 예정자 이메일 일괄 통보 및 신규 진단서 PDF 업로드 시 출입 제한 즉시 해제',
            },
          ].map((item) => (
            <div key={item.step} className="rounded-md border border-slate-200 bg-slate-50 p-3.5">
              <div className="font-semibold text-slate-900">{item.step}</div>
              <p className="mt-1.5 text-slate-600 leading-relaxed">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* API Design */}
      <section className="rounded-lg border border-slate-200 bg-white overflow-hidden">
        <div className="border-b border-slate-200 p-5">
          <div className="flex items-center gap-2 text-blue-700 text-xs font-semibold">
            <Layers className="h-4 w-4" />
            <span>REST API 설계 명세</span>
          </div>
          <h2 className="mt-1 text-base font-bold text-slate-900">주요 엔드포인트 구조</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="px-4 py-2.5 font-semibold">Method</th>
                <th className="px-4 py-2.5 font-semibold">Endpoint Path</th>
                <th className="px-4 py-2.5 font-semibold">기능 설명</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {API_ENDPOINTS.map((api) => (
                <tr key={api.path}>
                  <td className="px-4 py-3 font-mono font-bold text-blue-700 whitespace-nowrap">
                    {api.method}
                  </td>
                  <td className="px-4 py-3 font-mono text-slate-900 whitespace-nowrap">
                    {api.path}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{api.desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Development Priority Roadmap */}
      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <div className="flex items-center gap-2 text-blue-700 text-xs font-semibold">
          <ShieldCheck className="h-4 w-4" />
          <span>구축 단계 및 기대효과</span>
        </div>
        <h2 className="mt-1 text-base font-bold text-slate-900">개발 우선순위 (MVP → 고도화)</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3 text-xs">
          <div className="rounded-md border border-slate-200 p-4">
            <div className="font-bold text-slate-900">Phase 1 · MVP (현재 구현 완료)</div>
            <ul className="mt-2 space-y-1 text-slate-600 list-disc pl-4">
              <li>다중 화학물질 자동완성 검색 (한/영/약어/CAS)</li>
              <li>11개 항목 MSDS 조회 (탭/아코디언)</li>
              <li>특수검진 1년 유효기간 자동 계산 및 5단계 경고</li>
              <li>진단서 PDF 업로드 및 출입 판정 연동</li>
            </ul>
          </div>
          <div className="rounded-md border border-slate-200 p-4">
            <div className="font-bold text-slate-900">Phase 2 · 자동화 연동</div>
            <ul className="mt-2 space-y-1 text-slate-600 list-disc pl-4">
              <li>공장 출입 게이트(RFID/모바일 출입증) 실시간 차단 API 연동</li>
              <li>검진 만료 D-90 / D-30 / D-0 자동 이메일·알림톡 스케줄러</li>
              <li>협력사 포털 자가 진단서 등록 및 승인 워크플로우</li>
            </ul>
          </div>
          <div className="rounded-md border border-slate-200 p-4">
            <div className="font-bold text-slate-900">Phase 3 · 고도화</div>
            <ul className="mt-2 space-y-1 text-slate-600 list-disc pl-4">
              <li>PDF OCR 기반 검진일·판정결과(A/C1/D1) 자동 추출</li>
              <li>작업환경측정 결과 및 생물학적 노출지수(BEI) 통합 추세 분석</li>
              <li>안전보건공단 MSDS 최신 개정 API 자동 동기화</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
