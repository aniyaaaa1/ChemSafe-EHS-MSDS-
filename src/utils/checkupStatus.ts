import type {
  CheckupStatusCode,
  ChemicalMaster,
  ComputedEmployeeCheckup,
  Employee,
  ExposureHistory,
  HealthCheckup,
  PlantAccessCode,
  RuleMode,
} from '../types/ehs';

/**
 * 브라우저 시스템 시간 기준 오늘 날짜 반환 (YYYY-MM-DD 및 YY.MM.DD)
 */
export function getTodayDateInfo(now: Date = new Date()): {
  isoDate: string;
  displayDate: string;
  timestampStr: string;
} {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const mins = String(now.getMinutes()).padStart(2, '0');
  const shortYear = String(year).slice(-2);

  return {
    isoDate: `${year}-${month}-${day}`,
    displayDate: `${shortYear}.${month}.${day}`,
    timestampStr: `${year}-${month}-${day} ${hours}:${mins}`,
  };
}

/**
 * 특수건강검진 유효기간은 검진일 기준 1년으로 계산
 */
export function calculateExpiryDate(checkupDateStr: string | null): string | null {
  if (!checkupDateStr) return null;
  const [y, m, d] = checkupDateStr.split('-').map(Number);
  if (!y || !m || !d) return null;
  const expiry = new Date(Date.UTC(y + 1, m - 1, d));
  return expiry.toISOString().slice(0, 10);
}

/**
 * 기준일 대비 만료일까지 남은 일수 계산
 */
export function calculateRemainingDays(
  expiryDateStr: string | null,
  referenceDateStr: string = getTodayDateInfo().isoDate
): number | null {
  if (!expiryDateStr) return null;
  const [ey, em, ed] = expiryDateStr.split('-').map(Number);
  const [ry, rm, rd] = referenceDateStr.split('-').map(Number);
  const expiryMs = Date.UTC(ey, em - 1, ed);
  const refMs = Date.UTC(ry, rm - 1, rd);
  return Math.round((expiryMs - refMs) / (1000 * 60 * 60 * 24));
}

/**
 * 비즈니스 규칙에 따른 검진 상태 및 공장 출입 판정
 */
export function evaluateCheckupStatus(
  checkupDateStr: string | null,
  ruleMode: RuleMode = 'STANDARD_180',
  referenceDateStr: string = getTodayDateInfo().isoDate
): {
  expiryDate: string | null;
  remainingDays: number | null;
  status: CheckupStatusCode;
  accessCode: PlantAccessCode;
  accessReason: string;
} {
  if (!checkupDateStr) {
    return {
      expiryDate: null,
      remainingDays: null,
      status: 'NO_RECORD',
      accessCode: 'RESTRICTED',
      accessReason: '특수건강검진 미등록 — 공장 출입 제한',
    };
  }

  const expiryDate = calculateExpiryDate(checkupDateStr);
  const remainingDays = calculateRemainingDays(expiryDate, referenceDateStr);

  if (remainingDays === null) {
    return {
      expiryDate: null,
      remainingDays: null,
      status: 'NO_RECORD',
      accessCode: 'RESTRICTED',
      accessReason: '검진일 형식 오류 — 출입 보류',
    };
  }

  if (remainingDays <= 0) {
    return {
      expiryDate,
      remainingDays,
      status: 'EXPIRED',
      accessCode: 'RESTRICTED',
      accessReason: `유효기간 ${Math.abs(remainingDays)}일 경과 — 공장 출입 제한 대상자`,
    };
  }

  if (remainingDays <= 90) {
    return {
      expiryDate,
      remainingDays,
      status: 'UNDER_3_MONTHS',
      accessCode: 'WARNING',
      accessReason: `만료 ${remainingDays}일 전(3개월 이하) — 재검 예약 필수`,
    };
  }

  const yellowThreshold = ruleMode === 'STRICT_365' ? 364 : 180;
  if (remainingDays <= yellowThreshold) {
    return {
      expiryDate,
      remainingDays,
      status: 'EXPIRING_SOON',
      accessCode: 'ALLOWED',
      accessReason: `만료 ${remainingDays}일 전 — 유효기간 임박 모니터링`,
    };
  }

  return {
    expiryDate,
    remainingDays,
    status: 'NORMAL',
    accessCode: 'ALLOWED',
    accessReason: '출입 허가 (특수검진 유효)',
  };
}

/**
 * 재진단(재검/추적검사) 필요 여부 및 사유 판별
 */
export function evaluateRetestRequirement(
  status: CheckupStatusCode,
  judgment: HealthCheckup['judgment'] | undefined,
  remainingDays: number | null
): { retestRequired: boolean; retestReason: string | null } {
  const reasons: string[] = [];

  if (judgment === '유소견(D1)') {
    reasons.push('유소견(D1) 정밀 재진단 필요');
  } else if (judgment === '요관찰(C1)') {
    reasons.push('요관찰(C1) 추적 재진단 대상');
  }

  if (status === 'EXPIRED') {
    reasons.push(`유효기간 만료(${Math.abs(remainingDays ?? 0)}일 경과)`);
  } else if (status === 'UNDER_3_MONTHS') {
    reasons.push(`만료 3개월 이하 임박(D-${remainingDays})`);
  } else if (status === 'NO_RECORD') {
    reasons.push('특수건강검진 미실시(신규 수검 필요)');
  }

  return {
    retestRequired: reasons.length > 0,
    retestReason: reasons.length > 0 ? reasons.join(' · ') : null,
  };
}

export const STATUS_META: Record<
  CheckupStatusCode,
  {
    label: string;
    shortLabel: string;
    badgeBg: string;
    badgeText: string;
    badgeBorder: string;
    dotColor: string;
    hex: string;
  }
> = {
  NORMAL: {
    label: '정상',
    shortLabel: '정상',
    badgeBg: 'bg-emerald-50',
    badgeText: 'text-emerald-800',
    badgeBorder: 'border-emerald-200',
    dotColor: 'bg-emerald-600',
    hex: '#16A34A',
  },
  EXPIRING_SOON: {
    label: '유효기간 임박',
    shortLabel: '임박',
    badgeBg: 'bg-yellow-50',
    badgeText: 'text-yellow-800',
    badgeBorder: 'border-yellow-300',
    dotColor: 'bg-yellow-500',
    hex: '#CA8A04',
  },
  UNDER_3_MONTHS: {
    label: '3개월 이하',
    shortLabel: '3개월 이하',
    badgeBg: 'bg-orange-50',
    badgeText: 'text-orange-800',
    badgeBorder: 'border-orange-300',
    dotColor: 'bg-orange-600',
    hex: '#EA580C',
  },
  EXPIRED: {
    label: '만료',
    shortLabel: '만료',
    badgeBg: 'bg-red-50',
    badgeText: 'text-red-800',
    badgeBorder: 'border-red-300',
    dotColor: 'bg-red-600',
    hex: '#DC2626',
  },
  NO_RECORD: {
    label: '검진정보 없음',
    shortLabel: '미등록',
    badgeBg: 'bg-slate-100',
    badgeText: 'text-slate-700',
    badgeBorder: 'border-slate-300',
    dotColor: 'bg-slate-500',
    hex: '#64748B',
  },
};

export function buildComputedEmployees(
  employees: Employee[],
  checkups: HealthCheckup[],
  exposures: ExposureHistory[],
  chemicals: ChemicalMaster[],
  ruleMode: RuleMode,
  referenceDateStr: string = getTodayDateInfo().isoDate
): ComputedEmployeeCheckup[] {
  const chemMap = new Map(chemicals.map((c) => [c.chemicalId, c]));
  const checkupMap = new Map<string, HealthCheckup>();

  for (const ch of checkups) {
    const existing = checkupMap.get(ch.employeeId);
    if (!existing) {
      checkupMap.set(ch.employeeId, ch);
    } else if (ch.checkupDate && (!existing.checkupDate || ch.checkupDate > existing.checkupDate)) {
      checkupMap.set(ch.employeeId, ch);
    }
  }

  return employees.map((employee) => {
    const checkup = checkupMap.get(employee.employeeId) ?? null;
    const empExposures = exposures.filter((e) => e.employeeId === employee.employeeId);
    const exposedChemicals = empExposures
      .map((e) => chemMap.get(e.chemicalId))
      .filter((c): c is ChemicalMaster => Boolean(c));

    const evaluation = evaluateCheckupStatus(
      checkup?.checkupDate ?? null,
      ruleMode,
      referenceDateStr
    );
    const retest = evaluateRetestRequirement(
      evaluation.status,
      checkup?.judgment,
      evaluation.remainingDays
    );

    return {
      employee,
      checkup,
      exposedChemicals,
      exposures: empExposures,
      ...evaluation,
      ...retest,
    };
  });
}

export function exportCheckupsToCsv(rows: ComputedEmployeeCheckup[], filename: string) {
  const header = [
    '사번',
    '성명',
    '소속구분',
    '부서/협력사',
    '노출물질',
    '최근 검진일',
    '만료일',
    '잔여일수',
    '상태',
    '재진단여부',
    '공장출입판정',
  ];
  const lines = rows.map((row) => [
    row.employee.employeeId,
    row.employee.name,
    row.employee.companyType,
    `${row.employee.department} (${row.employee.companyName})`,
    row.exposedChemicals.map((c) => `${c.nameKo}(${c.abbr})`).join(' / '),
    row.checkup?.checkupDate ?? '미등록',
    row.expiryDate ?? '-',
    row.remainingDays !== null ? `${row.remainingDays}일` : '-',
    STATUS_META[row.status].label,
    row.retestRequired ? row.retestReason ?? '재진단 필요' : '해당없음',
    row.accessCode === 'RESTRICTED'
      ? '출입 제한 대상'
      : row.accessCode === 'WARNING'
        ? '조건부 출입(재검필요)'
        : '출입 가능',
  ]);

  const csvContent =
    '\uFEFF' +
    [header, ...lines]
      .map((cols) => cols.map((val) => `"${String(val).replace(/"/g, '""')}"`).join(','))
      .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
