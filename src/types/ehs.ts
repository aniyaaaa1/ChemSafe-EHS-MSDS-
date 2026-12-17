export type HazardSeverity = 'CRITICAL' | 'HIGH' | 'MODERATE';

export type CheckupStatusCode =
  | 'NORMAL'
  | 'EXPIRING_SOON'
  | 'UNDER_3_MONTHS'
  | 'EXPIRED'
  | 'NO_RECORD';

export type PlantAccessCode = 'ALLOWED' | 'WARNING' | 'RESTRICTED';

export interface KoshaToxSummary {
  appearance: string;
  boilingPoint: string;
  meltingPoint: string;
  flashPoint: string;
  ld50Oral: string;
  lc50Inhalation: string;
  targetOrgans: string;
  carciClass: string;
}

export interface ChemicalMaster {
  chemicalId: string;
  casNo: string;
  abbr: string;
  nameKo: string;
  nameEn: string;
  formula: string;
  hazardLevel: HazardSeverity;
  isSpecialManaged: boolean; // 특별관리물질 여부
  isAccidentPreparedness: boolean; // 사고대비물질 여부
  ghsCodes: ('CORROSIVE' | 'TOXIC' | 'FLAMMABLE' | 'HEALTH_HAZARD' | 'IRRITANT')[];
  signalWord: '위험' | '경고';
  exposureLimitTwa: string;
  exposureLimitStel: string;
  storageLocation: string;
  isDynamicLookup?: boolean;
  koshaToxSummary?: KoshaToxSummary;
}

export interface MSDSInfo {
  msdsId: string;
  chemicalId: string;
  revisionDate: string;
  revisionNo: string;
  composition: string; // 구성성분의 명칭 및 함유량
  firstAid: string; // 응급조치요령
  fireFighting: string; // 폭발·화재 시 대처방법
  accidentalRelease: string; // 누출사고 시 대처방법
  handlingStorage: string; // 취급 및 저장방법
  exposurePpe: string; // 노출방지 및 개인보호구
  stabilityReactivity: string; // 안정성 및 반응성
  toxicologicalInfo: string; // 독성정보
  disposalInfo: string; // 폐기 시 주의사항
  regulatoryInfo: string; // 법적 규제현황
  otherInfo: string; // 기타 참고사항
}

export interface Employee {
  employeeId: string; // 사번
  name: string; // 성명
  department: string; // 부서
  role: string;
  companyType: '정규직' | '협력사';
  companyName: string;
  email: string;
  phone: string;
}

export interface HealthCheckup {
  checkupId: string;
  employeeId: string;
  checkupDate: string | null; // YYYY-MM-DD
  hospitalName: string;
  judgment: '정상(A)' | '요관찰(C1)' | '유소견(D1)' | '미검진';
  certificateFileName: string | null;
  certificateFileSize: number | null;
  certificateUrl: string | null;
  uploadedAt: string | null;
  uploadedBy: string | null;
  retestScheduledDate?: string | null;
}

export interface ExposureHistory {
  exposureId: string;
  employeeId: string;
  chemicalId: string;
  processName: string;
  exposureLevel: '고노출' | '중노출' | '저노출';
  assignedDate: string;
}

export interface PlantAccessStatus {
  accessId: string;
  employeeId: string;
  accessCode: PlantAccessCode;
  reason: string;
  gateZone: string;
  updatedAt: string;
}

export interface ComputedEmployeeCheckup {
  employee: Employee;
  checkup: HealthCheckup | null;
  exposedChemicals: ChemicalMaster[];
  exposures: ExposureHistory[];
  expiryDate: string | null;
  remainingDays: number | null;
  status: CheckupStatusCode;
  accessCode: PlantAccessCode;
  accessReason: string;
  retestRequired: boolean;
  retestReason: string | null;
}

export interface EmailAlertLog {
  logId: string;
  sentAt: string;
  recipientCount: number;
  recipients: { employeeId: string; name: string; email: string; status: CheckupStatusCode }[];
  subject: string;
  messagePreview: string;
  sentBy: string;
}

export type ActiveMenuKey =
  | 'integrated-search'
  | 'chem-list'
  | 'chem-hazardous'
  | 'chem-recent'
  | 'checkup-all'
  | 'checkup-expiring'
  | 'checkup-expired'
  | 'checkup-retest'
  | 'stats-exposure'
  | 'stats-checkup'
  | 'law-osh'
  | 'system-erd'
  | 'system-api';

export type RuleMode = 'STANDARD_180' | 'STRICT_365';

export type OshLawCategory = 'CHECKUP' | 'MSDS_CHEM' | 'CONTRACTOR_ADMIN' | 'UPDATE_NOTICE';

export type OshLawUpdateStatus = 'NEW_UPDATE' | 'AMENDED_SOON' | 'ACTIVE';

export interface OshLawItem {
  id: string;
  articleNo: string;
  lawName: string;
  title: string;
  category: OshLawCategory;
  updateStatus: OshLawUpdateStatus;
  revisionDate: string;
  effectiveDate: string;
  summary: string;
  fullClause: string;
  ehsActionGuide: string;
  lawUrl: string;
  relatedMenu?: ActiveMenuKey;
  relatedActionLabel?: string;
}

