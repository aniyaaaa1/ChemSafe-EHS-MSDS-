import type { OshLawItem } from '../types/ehs';

export const OSH_LAW_ITEMS: OshLawItem[] = [
  {
    id: 'LAW-UPD-2026-01',
    articleNo: '산안법 제110조 · 부칙',
    lawName: '산업안전보건법 · 시행규칙',
    title: 'MSDS 제조·수입자 전량 제출 유예 종료 및 전면 시행 업데이트',
    category: 'UPDATE_NOTICE',
    updateStatus: 'NEW_UPDATE',
    revisionDate: '2025-12-30',
    effectiveDate: '2026-01-16',
    summary:
      '연간 1톤 미만 소량 제조·수입 화학물질에 대한 MSDS 공단 시스템 제출 유예기간이 종료되어, 모든 취급·유통 대상 물질의 MSDS 번호 부여 및 최신본 비치가 의무화되었습니다.',
    fullClause:
      '제110조(물질안전보건자료의 작성 및 제출) ① 물질안전보건자료대상물질을 제조하거나 수입하려는 자는 물질안전보건자료를 작성하여 고용노동부장관(안전보건공단 MSDS 시스템)에게 제출하여야 한다. 시행규칙 제156조 및 부칙에 따라 1톤 미만 소량 물질까지 단계적 유예가 종료되어 전 품목 제출 번호 확인이 필수입니다.',
    ehsActionGuide:
      '신규 화학물질 반입 및 사내 물질 등록 시 공급업체로부터 KOSHA MSDS 제출번호가 기재된 최신 개정본을 반드시 수령하여 시스템에 등록하세요.',
    lawUrl: 'https://www.law.go.kr/법령/산업안전보건법/제110조',
    relatedMenu: 'chem-list',
    relatedActionLabel: '취급 물질목록 확인',
  },
  {
    id: 'LAW-UPD-2026-02',
    articleNo: '고시 제2025-84호',
    lawName: '화학물질 및 물리적 인자의 노출기준',
    title: '일부 발암성·특별관리물질 노출기준(TWA/STEL) 하향 및 특수검진 연동',
    category: 'UPDATE_NOTICE',
    updateStatus: 'NEW_UPDATE',
    revisionDate: '2026-03-10',
    effectiveDate: '2026-07-01',
    summary:
      '트리클로로에틸렌(TCE), 포름알데히드, 크롬산 등 특별관리물질 및 유기용제류에 대한 작업환경 노출기준과 생물학적 노출지수(BEI) 기준이 강화되었습니다.',
    fullClause:
      '산업안전보건법 제106조 및 고용노동부 고시 「화학물질 및 물리적 인자의 노출기준」 개정에 따라 고위험 발암성·생식독성 물질의 8시간 시간가중평균노출기준(TWA) 및 단시간노출기준(STEL) 관리가 강화되며, 노출 공정 작업자는 배치 전 및 정기 특수건강검진 대상에서 누락되지 않도록 관리해야 합니다.',
    ehsActionGuide:
      '크롬산·TCE·포름알데히드 등 특별관리물질 취급 공정 작업자의 특수건강검진 누락 및 1년 유효기간 만료 여부를 우선 점검하세요.',
    lawUrl: 'https://www.law.go.kr/행정규칙/화학물질및물리적인자의노출기준',
    relatedMenu: 'chem-hazardous',
    relatedActionLabel: '위험물질 현황 보기',
  },
  {
    id: 'LAW-UPD-2026-03',
    articleNo: '산안법 제130조 · 시행규칙 별표22',
    lawName: '산업안전보건법 시행규칙',
    title: '특수건강진단 요관찰자(C1)·유소견자(D1) 사후관리 및 재진단 통보 기준 강화',
    category: 'UPDATE_NOTICE',
    updateStatus: 'NEW_UPDATE',
    revisionDate: '2026-08-20',
    effectiveDate: '2026-10-01',
    summary:
      '유해화학물질 노출 근로자 중 요관찰(C1) 및 유소견(D1) 판정자에 대한 추적검사(재진단) 실시 및 사후관리 조치 기록 보관 의무가 명확화되었습니다.',
    fullClause:
      '제132조(건강진단에 관한 사업주의 의무) 및 시행규칙 제209조에 따라 사업주는 특수건강진단 결과 질병 요관찰자(C1) 또는 유소견자(D1)로 판정된 근로자에 대하여 의사의 소견에 따른 작업 전환, 근로시간 단축, 작업환경측정 및 추적 재진단 실시 안내 등 사후관리 조치를 지체 없이 이행하여야 합니다.',
    ehsActionGuide:
      '좌측 [건강검진 관리 > 재진단 대상자] 화면에서 C1/D1 판정자 및 만료 임박 인원을 선택해 재진단 안내 메일을 즉시 발송하고 이력을 보관하세요.',
    lawUrl: 'https://www.law.go.kr/법령/산업안전보건법/제132조',
    relatedMenu: 'checkup-retest',
    relatedActionLabel: '재진단 대상자 관리',
  },
  {
    id: 'LAW-UPD-2026-04',
    articleNo: '산안법 제63조·제64조',
    lawName: '산업안전보건법',
    title: '도급인(협력사) 유해·위험정보 제공 및 공정 출입 전 적격성 확인 의무',
    category: 'UPDATE_NOTICE',
    updateStatus: 'AMENDED_SOON',
    revisionDate: '2026-11-05',
    effectiveDate: '2027-01-01',
    summary:
      '사내 상주·출입 협력사 근로자의 화학물질 취급 작업 전 MSDS 정보 제공 및 배치전·특수건강검진 수검 확인 절차 기록을 강화하는 개정 안내입니다.',
    fullClause:
      '제64조(도급에 따른 산업재해 예방조치) 및 제65조에 따라 도급인은 유해·위험한 화학물질을 취급하는 작업을 도급줄 때 수급인에게 MSDS 및 안전·보건에 관한 정보를 문서로 제공하여야 하며, 수급인 소속 근로자의 건강진단 실시 및 보호구 착용 여부를 확인·관리하여야 합니다.',
    ehsActionGuide:
      '협력사 작업자 중 검진 만료자 및 미등록자(출입 제한 대상)는 공장 출입 게이트 승인 전 PDF 진단서 등록을 완료하도록 협력사 관리자에게 통보하세요.',
    lawUrl: 'https://www.law.go.kr/법령/산업안전보건법/제64조',
    relatedMenu: 'checkup-expired',
    relatedActionLabel: '출입 제한 대상 확인',
  },
  {
    id: 'LAW-130',
    articleNo: '산안법 제130조',
    lawName: '산업안전보건법',
    title: '특수건강진단·배치전건강진단·수시건강진단의 실시 의무',
    category: 'CHECKUP',
    updateStatus: 'ACTIVE',
    revisionDate: '2024-05-17',
    effectiveDate: '2024-05-17',
    summary:
      '유해인자(화학물질 160여 종 등)에 노출되는 업무에 종사하는 근로자에 대해 사업주가 주기적으로 특수건강진단을 실시해야 함을 규정한 핵심 조문입니다.',
    fullClause:
      '제130조(특수건강진단 등) ① 사업주는 다음 각 호의 어느 하나에 해당하는 근로자의 건강관리를 위하여 건강진단(특수건강진단)을 실시하여야 한다.\n1. 고용노동부령으로 정하는 유해인자에 노출되는 업무에 종사하는 근로자\n② 사업주는 특수건강진단 대상업무에 종사할 근로자에 대하여 배치하기 전에 배치전건강진단을 실시하여야 한다.',
    ehsActionGuide:
      '당사 기준: 검진일로부터 1년(365일) 유효기간 산정. 잔여 3개월(90일) 이하 주황색 경고, 만료 또는 미등록 시 공장 출입 즉시 제한.',
    lawUrl: 'https://www.law.go.kr/법령/산업안전보건법/제130조',
    relatedMenu: 'checkup-all',
    relatedActionLabel: '검진 대상자 전체 보기',
  },
  {
    id: 'LAW-130-CYCLE',
    articleNo: '시행규칙 별표 23',
    lawName: '산업안전보건법 시행규칙',
    title: '유해인자별 특수건강진단 배치 후 첫 검사 및 기본 주기 기준',
    category: 'CHECKUP',
    updateStatus: 'ACTIVE',
    revisionDate: '2024-08-07',
    effectiveDate: '2024-08-07',
    summary:
      '벤젠 등 발암성·특별관리물질은 배치 후 첫 검진(1~3개월 이내) 및 기본 6~12개월 주기, 일반 유기용제·산·알칼리는 기본 12개월 주기로 관리됩니다.',
    fullClause:
      '시행규칙 제202조 [별표 23] 특수건강진단의 시기 및 주기에 따라 유해화학물질 노출 업무는 배치전 건강진단 후 첫 번째 특수건강진단은 1~6개월 이내, 이후 유해인자별 주기(6개월, 12개월 또는 24개월)에 따라 정기 실시해야 합니다.',
    ehsActionGuide:
      '상단 관리자 설정에서 표준 실무형(6개월 이하 임박) 또는 엄격 기준(1년 미만 임박)을 전환하여 선제적 모니터링이 가능합니다.',
    lawUrl: 'https://www.law.go.kr/법령/산업안전보건법시행규칙',
    relatedMenu: 'checkup-expiring',
    relatedActionLabel: '만료 예정자 모니터링',
  },
  {
    id: 'LAW-114',
    articleNo: '산안법 제114조',
    lawName: '산업안전보건법',
    title: '물질안전보건자료(MSDS)의 게시·비치 및 근로자 교육 의무',
    category: 'MSDS_CHEM',
    updateStatus: 'ACTIVE',
    revisionDate: '2023-08-08',
    effectiveDate: '2023-08-08',
    summary:
      '화학물질을 취급하는 작업장 내에 근로자가 쉽게 볼 수 있도록 MSDS를 게시·비치하고, 취급 전 유해성·응급조치·보호구 착용법을 교육해야 합니다.',
    fullClause:
      '제114조(물질안전보건자료의 게시 및 교육) ① 물질안전보건자료대상물질을 취급하려는 사업주는 제110조제1항 또는 제3항에 따라 작성하였거나 제111조제1항에 따라 제공받은 물질안전보건자료를 고용노동부령으로 정하는 방법에 따라 취급근로자가 쉽게 볼 수 있는 장소에 게시하거나 갖추어 두어야 하며, 정기적으로 또는 수시로 안전·보건 교육을 하여야 한다.',
    ehsActionGuide:
      '통합 검색창에서 물질명·CAS No.·약어 검색 시 11개 핵심 MSDS 항목(응급조치, 누출대처, 보호구 등)을 현장에서 즉시 조회·전파할 수 있습니다.',
    lawUrl: 'https://www.law.go.kr/법령/산업안전보건법/제114조',
    relatedMenu: 'integrated-search',
    relatedActionLabel: 'MSDS 통합 조회로 이동',
  },
  {
    id: 'LAW-115',
    articleNo: '산안법 제115조',
    lawName: '산업안전보건법',
    title: '물질안전보건자료대상물질 용기 등의 경고표시(GHS) 의무',
    category: 'MSDS_CHEM',
    updateStatus: 'ACTIVE',
    revisionDate: '2023-08-08',
    effectiveDate: '2023-08-08',
    summary:
      '화학물질 용기·포장에 명칭, 그림문자(GHS), 신호어(위험/경고), 유해·위험문구 및 예방조치문구를 명확히 부착하여야 합니다.',
    fullClause:
      '제115조(물질안전보건자료대상물질 용기 등의 경고표시) ① 물질안전보건자료대상물질을 양도하거나 제공하는 자 또는 이를 취급하는 사업주는 고용노동부령으로 정하는 방법에 따라 이를 담은 용기 및 포장에 경고표시를 하여야 한다.',
    ehsActionGuide:
      '물질 상세 화면 상단에서 물질별 GHS 그림문자(부식성, 급성독성, 인화성, 건강유해성 등) 및 신호어를 대조 확인하세요.',
    lawUrl: 'https://www.law.go.kr/법령/산업안전보건법/제115조',
    relatedMenu: 'chem-list',
    relatedActionLabel: '물질별 GHS 표시 확인',
  },
  {
    id: 'LAW-125',
    articleNo: '산안법 제125조',
    lawName: '산업안전보건법',
    title: '유해화학물질 취급 작업장 작업환경측정 실시 의무',
    category: 'MSDS_CHEM',
    updateStatus: 'ACTIVE',
    revisionDate: '2024-05-17',
    effectiveDate: '2024-05-17',
    summary:
      '작업환경측정 대상 유해인자에 노출되는 근로자가 있는 작업장은 원칙적으로 6개월에 1회 이상 작업환경측정을 실시하고 결과를 근로자에게 알려야 합니다.',
    fullClause:
      '제125조(작업환경측정) ① 사업주는 유해인자로부터 근로자의 건강을 보호하고 쾌적한 작업환경을 조성하기 위하여 인체에 해로운 작업을 하는 작업장으로서 고용노동부령으로 정하는 작업장에 대하여 작업환경측정을 실시하고 그 결과를 고용노동부장관에게 보고하여야 한다.',
    ehsActionGuide:
      '통계 > 물질별 노출인원 화면에서 다수 근로자가 노출된 고위험 화학물질 공정을 식별해 작업환경측정 계획을 수립하세요.',
    lawUrl: 'https://www.law.go.kr/법령/산업안전보건법/제125조',
    relatedMenu: 'stats-exposure',
    relatedActionLabel: '물질별 노출인원 통계',
  },
  {
    id: 'LAW-017',
    articleNo: '산안법 제17조 · 제18조',
    lawName: '산업안전보건법',
    title: '안전관리자 및 보건관리자의 직무와 지도·조언 권한',
    category: 'CONTRACTOR_ADMIN',
    updateStatus: 'ACTIVE',
    revisionDate: '2024-05-17',
    effectiveDate: '2024-05-17',
    summary:
      '안전보건관리자는 위험성평가, MSDS 관리, 보호구 적격 선정, 건강진단 사후관리 및 산업재해 예방 교육에 관한 보좌·지도·조언을 수행합니다.',
    fullClause:
      '제17조(안전관리자) 및 제18조(보건관리자)에 따라 안전·보건관리자는 사업장의 물질안전보건자료 게시·비치, 작업환경측정 및 건강진단 결과 검토·사후관리, 보호구 지급 및 착용 지도 업무를 총괄·보좌합니다.',
    ehsActionGuide:
      'EHS 담당자·생산관리자·공장 출입 관리자는 본 시스템을 통해 유해인자 노출 근로자 현황과 출입 통제 리스트를 실시간 공유합니다.',
    lawUrl: 'https://www.law.go.kr/법령/산업안전보건법/제17조',
    relatedMenu: 'stats-checkup',
    relatedActionLabel: '검진 현황 대시보드',
  },
];
