import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Download,
  ExternalLink,
  FileText,
  Mail,
  Plus,
  Search,
  Square,
  Undo2,
  Upload,
  UserPlus,
} from 'lucide-react';
import type {
  CheckupStatusCode,
  ChemicalMaster,
  ComputedEmployeeCheckup,
  MSDSInfo,
} from '../types/ehs';
import { exportCheckupsToCsv } from '../utils/checkupStatus';
import {
  CheckupStatusBadge,
  GhsDiamondIcon,
  PlantAccessBadge,
} from './StatusIndicator';

interface ChemicalIntegratedViewProps {
  chemicals: ChemicalMaster[];
  customChemicalIds: string[];
  msdsList: MSDSInfo[];
  selectedChemicalIds: string[];
  computedEmployees: ComputedEmployeeCheckup[];
  todayIsoDate: string;
  onSelectSingleChemical: (chemicalId: string) => void;
  onAddChemical: (chemicalId: string) => void;
  onCancelNewChemical: (chemicalId: string) => void;
  onOpenPdfModal: (employee: ComputedEmployeeCheckup) => void;
  onOpenEmailModal: (employees: ComputedEmployeeCheckup[]) => void;
  onAssignWorkerToChemical: (employeeId: string, chemicalId: string) => void;
}

const MSDS_SECTIONS: {
  key: keyof Pick<
    MSDSInfo,
    | 'composition'
    | 'firstAid'
    | 'fireFighting'
    | 'accidentalRelease'
    | 'handlingStorage'
    | 'exposurePpe'
    | 'stabilityReactivity'
    | 'toxicologicalInfo'
    | 'disposalInfo'
    | 'regulatoryInfo'
    | 'otherInfo'
  >;
  label: string;
  shortLabel: string;
}[] = [
  { key: 'composition', label: '구성성분의 명칭 및 함유량', shortLabel: '구성성분' },
  { key: 'firstAid', label: '응급조치요령', shortLabel: '응급조치' },
  { key: 'fireFighting', label: '폭발·화재 시 대처방법', shortLabel: '폭발·화재' },
  { key: 'accidentalRelease', label: '누출사고 시 대처방법', shortLabel: '누출대처' },
  { key: 'handlingStorage', label: '취급 및 저장방법', shortLabel: '취급·저장' },
  { key: 'exposurePpe', label: '노출방지 및 개인보호구', shortLabel: '보호구' },
  { key: 'stabilityReactivity', label: '안정성 및 반응성', shortLabel: '안정·반응' },
  { key: 'toxicologicalInfo', label: '독성정보', shortLabel: '독성정보' },
  { key: 'disposalInfo', label: '폐기 시 주의사항', shortLabel: '폐기주의' },
  { key: 'regulatoryInfo', label: '법적 규제현황', shortLabel: '법적규제' },
  { key: 'otherInfo', label: '기타 참고사항', shortLabel: '기타참고' },
];

export function ChemicalIntegratedView({
  chemicals,
  customChemicalIds,
  msdsList,
  selectedChemicalIds,
  computedEmployees,
  todayIsoDate,
  onSelectSingleChemical,
  onCancelNewChemical,
  onOpenPdfModal,
  onOpenEmailModal,
  onAssignWorkerToChemical,
}: ChemicalIntegratedViewProps) {
  const [activeChemId, setActiveChemId] = useState<string>(
    selectedChemicalIds[0] ?? 'CHEM-001'
  );
  const [assignEmployeeId, setAssignEmployeeId] = useState<string>('');
  const [msdsViewMode, setMsdsViewMode] = useState<'tab' | 'accordion'>('tab');
  const [activeMsdsTab, setActiveMsdsTab] = useState<string>('composition');
  const [expandedAccordions, setExpandedAccordions] = useState<Record<string, boolean>>({
    composition: true,
    firstAid: true,
    exposurePpe: true,
  });
  const [workerFilterScope, setWorkerFilterScope] = useState<'all_selected' | 'active_only'>('all_selected');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'RETEST' | CheckupStatusCode>('ALL');
  const [selectedWorkerIds, setSelectedWorkerIds] = useState<string[]>([]);
  const [confirmCancelChemId, setConfirmCancelChemId] = useState<string | null>(null);

  useEffect(() => {
    if (selectedChemicalIds.length > 0) {
      setActiveChemId(selectedChemicalIds[selectedChemicalIds.length - 1]);
    }
    setSelectedWorkerIds([]);
    setConfirmCancelChemId(null);
  }, [selectedChemicalIds]);

  const selectedChemicals = selectedChemicalIds
    .map((id) => chemicals.find((c) => c.chemicalId === id))
    .filter((c): c is ChemicalMaster => Boolean(c));

  const effectiveActiveChem =
    selectedChemicals.find((c) => c.chemicalId === activeChemId) ??
    selectedChemicals[0] ??
    null;

  if (selectedChemicals.length === 0 || !effectiveActiveChem) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-8 text-center">
        <Search className="mx-auto h-8 w-8 text-slate-400" />
        <h2 className="mt-3 text-base font-semibold text-slate-900">
          조회할 화학물질을 선택해 주세요
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          상단 검색창에서 물질명(염산, HCl, Hydrochloric Acid) 또는 CAS No.를 입력하면 MSDS와 노출 근로자 특수건강검진 현황을 동시에 확인할 수 있습니다.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {chemicals.slice(0, 5).map((chem) => (
            <button
              key={chem.chemicalId}
              type="button"
              onClick={() => onSelectSingleChemical(chem.chemicalId)}
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-blue-500 hover:text-blue-700 transition-colors"
            >
              <span className="font-mono font-semibold">{chem.abbr}</span> · {chem.nameKo}
            </button>
          ))}
        </div>
      </div>
    );
  }

  const msds = msdsList.find((m) => m.chemicalId === effectiveActiveChem.chemicalId);

  const scopeChemicalIds =
    workerFilterScope === 'active_only'
      ? [effectiveActiveChem.chemicalId]
      : selectedChemicals.map((c) => c.chemicalId);

  const exposedWorkersAll = computedEmployees.filter((emp) =>
    emp.exposedChemicals.some((c) => scopeChemicalIds.includes(c.chemicalId))
  );

  const exposedWorkersFiltered = exposedWorkersAll.filter((emp) => {
    if (statusFilter === 'ALL') return true;
    if (statusFilter === 'RETEST') return emp.retestRequired;
    return emp.status === statusFilter;
  });

  const restrictedWorkers = exposedWorkersAll.filter((e) => e.accessCode === 'RESTRICTED');
  const warningWorkers = exposedWorkersAll.filter(
    (e) => e.status === 'UNDER_3_MONTHS' || e.status === 'EXPIRING_SOON'
  );
  const emailTargets = exposedWorkersAll.filter(
    (e) => e.status !== 'NORMAL' || e.retestRequired
  );
  const selectedWorkerRows = exposedWorkersFiltered.filter((e) =>
    selectedWorkerIds.includes(e.employee.employeeId)
  );

  const toggleWorkerSelect = (employeeId: string) => {
    setSelectedWorkerIds((prev) =>
      prev.includes(employeeId)
        ? prev.filter((id) => id !== employeeId)
        : [...prev, employeeId]
    );
  };

  const toggleSelectAllWorkers = () => {
    const visibleIds = exposedWorkersFiltered.map((e) => e.employee.employeeId);
    if (visibleIds.length > 0 && visibleIds.every((id) => selectedWorkerIds.includes(id))) {
      setSelectedWorkerIds([]);
    } else {
      setSelectedWorkerIds(visibleIds);
    }
  };

  const toggleAccordion = (key: string) => {
    setExpandedAccordions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const expandAllAccordions = () => {
    const next: Record<string, boolean> = {};
    MSDS_SECTIONS.forEach((s) => {
      next[s.key] = true;
    });
    setExpandedAccordions(next);
  };

  const collapseAllAccordions = () => {
    setExpandedAccordions({});
  };

  return (
    <div className="space-y-6">
      {/* Multi-Chemical Selector Strip (if multiple selected or quick switch) */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">조회 중인 물질</span>
          {selectedChemicals.map((chem) => {
            const isCurrent = chem.chemicalId === effectiveActiveChem.chemicalId;
            return (
              <button
                key={chem.chemicalId}
                type="button"
                onClick={() => setActiveChemId(chem.chemicalId)}
                className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isCurrent
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className="font-mono font-semibold">{chem.abbr}</span>
                <span className="mx-1.5 opacity-60">/</span>
                <span>{chem.nameKo}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span>노출 근로자</span>
          <strong className="font-mono tabular-nums text-slate-900">{exposedWorkersAll.length}명</strong>
          {restrictedWorkers.length > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-red-600">
                출입 제한 {restrictedWorkers.length}명
              </span>
            </>
          )}
        </div>
      </div>

      {/* SECTION 1: MSDS Information Panel */}
      <section className="rounded-lg border border-slate-200 bg-white">
        {/* Chemical Header */}
        <div className="border-b border-slate-200 p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="font-mono font-semibold text-blue-700">
                  CAS {effectiveActiveChem.casNo}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono">{effectiveActiveChem.formula}</span>
                <span aria-hidden="true">·</span>
                <span>신호어: <strong className="text-red-700">{effectiveActiveChem.signalWord}</strong></span>
                {effectiveActiveChem.isAccidentPreparedness && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-orange-700">사고대비물질</span>
                  </>
                )}
                {effectiveActiveChem.isSpecialManaged && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-red-700">특별관리물질</span>
                  </>
                )}
              </div>

              <h1 className="mt-1.5 text-xl font-bold tracking-tight text-slate-900">
                {effectiveActiveChem.nameKo}{' '}
                <span className="font-normal text-slate-500 text-base">
                  ({effectiveActiveChem.nameEn})
                </span>
              </h1>

              <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
                <span>
                  노출기준(TWA):{' '}
                  <strong className="font-mono tabular-nums text-slate-900">
                    {effectiveActiveChem.exposureLimitTwa}
                  </strong>
                </span>
                <span aria-hidden="true" className="text-slate-300">|</span>
                <span>
                  STEL:{' '}
                  <strong className="font-mono tabular-nums text-slate-900">
                    {effectiveActiveChem.exposureLimitStel}
                  </strong>
                </span>
                <span aria-hidden="true" className="text-slate-300">|</span>
                <span>보관위치: {effectiveActiveChem.storageLocation}</span>
              </div>
            </div>

            <div className="flex flex-col items-start lg:items-end gap-2.5 shrink-0">
              <div className="flex flex-wrap items-center gap-3">
                {effectiveActiveChem.ghsCodes.map((code) => (
                  <GhsDiamondIcon key={code} code={code} />
                ))}
              </div>
              {msds && (
                <div className="flex flex-wrap items-center justify-end gap-2 text-[11px] text-slate-500 font-mono tabular-nums">
                  <span>{msds.revisionNo} · 개정일 {msds.revisionDate}</span>
                  <a
                    href={`https://msds.kosha.or.kr/MSDSInfo/kcic/msdssearchToxinfo.do`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-0.5 font-sans font-medium text-blue-700 hover:underline"
                  >
                    <span>KOSHA 원문</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              )}

              {customChemicalIds.includes(effectiveActiveChem.chemicalId) && (
                <div className="flex items-center gap-1.5">
                  {confirmCancelChemId === effectiveActiveChem.chemicalId ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          onCancelNewChemical(effectiveActiveChem.chemicalId);
                          setConfirmCancelChemId(null);
                        }}
                        className="rounded bg-red-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-700"
                      >
                        등록 취소 확정
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmCancelChemId(null)}
                        className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
                      >
                        유지
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmCancelChemId(effectiveActiveChem.chemicalId)}
                      className="inline-flex items-center gap-1 rounded border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-100 transition-colors"
                    >
                      <Undo2 className="h-3 w-3" />
                      <span>신규물질 등록 취소</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* KOSHA Physicochemical & Toxicity Summary Strip */}
          {effectiveActiveChem.koshaToxSummary && (
            <div className="mt-4 grid grid-cols-1 gap-x-6 gap-y-2 border-t border-slate-100 pt-3.5 text-xs sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <span className="text-slate-500">성상/외관: </span>
                <span className="font-medium text-slate-800">
                  {effectiveActiveChem.koshaToxSummary.appearance}
                </span>
              </div>
              <div>
                <span className="text-slate-500">끓는점 / 인화점: </span>
                <span className="font-mono tabular-nums font-medium text-slate-800">
                  {effectiveActiveChem.koshaToxSummary.boilingPoint} /{' '}
                  {effectiveActiveChem.koshaToxSummary.flashPoint}
                </span>
              </div>
              <div>
                <span className="text-slate-500">급성독성(경구/흡입): </span>
                <span className="font-mono tabular-nums font-medium text-slate-800">
                  {effectiveActiveChem.koshaToxSummary.ld50Oral} ·{' '}
                  {effectiveActiveChem.koshaToxSummary.lc50Inhalation}
                </span>
              </div>
              <div>
                <span className="text-slate-500">표적장기 / 발암성: </span>
                <span className="font-medium text-slate-800">
                  {effectiveActiveChem.koshaToxSummary.targetOrgans} (
                  {effectiveActiveChem.koshaToxSummary.carciClass})
                </span>
              </div>
            </div>
          )}
        </div>

        {/* MSDS Mode Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-5 py-2.5">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-slate-500" />
            <span className="text-xs font-semibold text-slate-800">
              물질안전보건자료 (MSDS) 11개 핵심 항목
            </span>
          </div>

          <div className="flex items-center gap-2">
            {msdsViewMode === 'accordion' && (
              <div className="flex items-center gap-1.5 mr-2 text-xs">
                <button
                  type="button"
                  onClick={expandAllAccordions}
                  className="text-slate-600 hover:text-slate-900 underline-offset-2 hover:underline"
                >
                  모두 펼치기
                </button>
                <span className="text-slate-300">/</span>
                <button
                  type="button"
                  onClick={collapseAllAccordions}
                  className="text-slate-600 hover:text-slate-900 underline-offset-2 hover:underline"
                >
                  모두 접기
                </button>
              </div>
            )}

            <div className="inline-flex rounded-md border border-slate-200 bg-white p-0.5">
              <button
                type="button"
                onClick={() => setMsdsViewMode('tab')}
                className={`rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  msdsViewMode === 'tab'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                탭 보기
              </button>
              <button
                type="button"
                onClick={() => setMsdsViewMode('accordion')}
                className={`rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  msdsViewMode === 'accordion'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                아코디언 보기
              </button>
            </div>
          </div>
        </div>

        {/* MSDS Body */}
        {msds ? (
          msdsViewMode === 'tab' ? (
            <div>
              <div className="flex overflow-x-auto border-b border-slate-200 bg-white px-4">
                {MSDS_SECTIONS.map((sec, idx) => {
                  const isActive = activeMsdsTab === sec.key;
                  return (
                    <button
                      key={sec.key}
                      type="button"
                      onClick={() => setActiveMsdsTab(sec.key)}
                      className={`border-b-2 px-3 py-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'border-blue-600 text-blue-700 font-semibold'
                          : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                      }`}
                    >
                      <span className="font-mono text-[11px] opacity-60 mr-1">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      {sec.shortLabel}
                    </button>
                  );
                })}
              </div>
              <div className="p-5">
                {MSDS_SECTIONS.filter((s) => s.key === activeMsdsTab).map((sec, _) => (
                  <div key={sec.key}>
                    <h3 className="text-sm font-bold text-slate-900 mb-2.5">{sec.label}</h3>
                    <div className="whitespace-pre-line text-sm leading-relaxed text-slate-700 bg-slate-50 rounded-md border border-slate-200 p-4">
                      {msds[sec.key]}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {MSDS_SECTIONS.map((sec, idx) => {
                const isExpanded = Boolean(expandedAccordions[sec.key]);
                return (
                  <div key={sec.key}>
                    <button
                      type="button"
                      onClick={() => toggleAccordion(sec.key)}
                      aria-expanded={isExpanded}
                      className="flex w-full items-center justify-between px-5 py-3 text-left hover:bg-slate-50 transition-colors"
                    >
                      <span className="text-xs sm:text-sm font-semibold text-slate-800">
                        <span className="font-mono text-xs text-slate-400 mr-2">
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        {sec.label}
                      </span>
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4 text-slate-400 shrink-0" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" />
                      )}
                    </button>
                    {isExpanded && (
                      <div className="bg-slate-50/70 px-5 pb-4 pt-1">
                        <div className="whitespace-pre-line text-xs sm:text-sm leading-relaxed text-slate-700 border border-slate-200 bg-white rounded-md p-3.5">
                          {msds[sec.key]}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )
        ) : (
          <div className="p-6 text-sm text-slate-500">MSDS 상세 데이터가 등록되지 않았습니다.</div>
        )}
      </section>

      {/* SECTION 2: Exposed Workers Special Health Checkup Status Table */}
      <section className="rounded-lg border border-slate-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              노출 근로자 특수건강검진 및 공장 출입 판정 현황
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              유효기간은 최근 검진일 기준 1년으로 산정되며, 만료자 및 미등록자는 공장 출입이 즉시 제한됩니다.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {selectedChemicals.length > 1 && (
              <div className="inline-flex rounded-md border border-slate-200 bg-slate-50 p-0.5">
                <button
                  type="button"
                  onClick={() => setWorkerFilterScope('all_selected')}
                  className={`rounded px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
                    workerFilterScope === 'all_selected'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  검색물질 전체 ({selectedChemicals.length})
                </button>
                <button
                  type="button"
                  onClick={() => setWorkerFilterScope('active_only')}
                  className={`rounded px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
                    workerFilterScope === 'active_only'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  {effectiveActiveChem.abbr}만 보기
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() =>
                onOpenEmailModal(selectedWorkerRows.length > 0 ? selectedWorkerRows : emailTargets)
              }
              disabled={selectedWorkerRows.length === 0 && emailTargets.length === 0}
              className="inline-flex items-center gap-1.5 rounded-md border border-orange-300 bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-800 hover:bg-orange-100 disabled:opacity-40 transition-colors whitespace-nowrap"
            >
              <Mail className="h-3.5 w-3.5" />
              {selectedWorkerRows.length > 0
                ? `선택 인원 재진단 메일 발송 (${selectedWorkerRows.length})`
                : `재진단·만료자 알림 (${emailTargets.length})`}
            </button>

            <button
              type="button"
              onClick={() =>
                exportCheckupsToCsv(
                  exposedWorkersFiltered,
                  `특수검진현황_${effectiveActiveChem.abbr}_${todayIsoDate.replace(/-/g, '')}.csv`
                )
              }
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              CSV 내보내기
            </button>
          </div>
        </div>

        {/* Access Restriction Alert Callout (No border-l-4; crisp hairline border) */}
        {restrictedWorkers.length > 0 && (
          <div className="mx-5 mt-4 flex flex-col gap-2 rounded-md border border-red-200 bg-red-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5 text-xs text-red-900">
              <AlertTriangle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
              <div>
                <span className="font-bold">
                  공장 출입 제한 대상자 {restrictedWorkers.length}명 식별됨:
                </span>{' '}
                <span>
                  {restrictedWorkers.map((w) => `${w.employee.name}(${w.employee.employeeId})`).join(', ')}
                </span>
                <span className="block sm:inline sm:ml-1 text-red-700">
                  — 유효기간 만료 또는 검진정보 미등록 상태입니다.
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onOpenEmailModal(restrictedWorkers)}
              className="self-start sm:self-center rounded bg-red-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-700 whitespace-nowrap shrink-0"
            >
              출입제한 통보 발송
            </button>
          </div>
        )}

        {/* Status Filter Bar */}
        <div className="flex flex-wrap items-center gap-1.5 px-5 pt-4 pb-3">
          {(
            [
              { key: 'ALL', label: `전체 (${exposedWorkersAll.length})` },
              {
                key: 'NORMAL',
                label: `정상 (${exposedWorkersAll.filter((w) => w.status === 'NORMAL').length})`,
              },
              {
                key: 'EXPIRING_SOON',
                label: `유효기간 임박 (${exposedWorkersAll.filter((w) => w.status === 'EXPIRING_SOON').length})`,
              },
              {
                key: 'UNDER_3_MONTHS',
                label: `3개월 이하 (${exposedWorkersAll.filter((w) => w.status === 'UNDER_3_MONTHS').length})`,
              },
              {
                key: 'EXPIRED',
                label: `만료 (${exposedWorkersAll.filter((w) => w.status === 'EXPIRED').length})`,
              },
              {
                key: 'NO_RECORD',
                label: `검진정보 없음 (${exposedWorkersAll.filter((w) => w.status === 'NO_RECORD').length})`,
              },
              {
                key: 'RETEST',
                label: `재진단 필요 (${exposedWorkersAll.filter((w) => w.retestRequired).length})`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                statusFilter === tab.key
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-y border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="w-10 px-3 py-2.5 text-center">
                  <button
                    type="button"
                    onClick={toggleSelectAllWorkers}
                    aria-label="노출 근로자 전체 선택"
                    className="text-slate-500 hover:text-blue-600"
                  >
                    {exposedWorkersFiltered.length > 0 &&
                    exposedWorkersFiltered.every((w) =>
                      selectedWorkerIds.includes(w.employee.employeeId)
                    ) ? (
                      <CheckSquare className="h-4 w-4 text-blue-600" />
                    ) : (
                      <Square className="h-4 w-4" />
                    )}
                  </button>
                </th>
                <th className="px-4 py-2.5 whitespace-nowrap">사번</th>
                <th className="px-4 py-2.5 whitespace-nowrap">성명</th>
                <th className="px-4 py-2.5 whitespace-nowrap">부서</th>
                <th className="px-4 py-2.5 whitespace-nowrap">노출물질</th>
                <th className="px-4 py-2.5 whitespace-nowrap">최근 검진일</th>
                <th className="px-4 py-2.5 whitespace-nowrap">만료일</th>
                <th className="px-4 py-2.5 whitespace-nowrap">상태</th>
                <th className="px-4 py-2.5 whitespace-nowrap">출입판정</th>
                <th className="px-4 py-2.5 text-right whitespace-nowrap">진단서</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {exposedWorkersFiltered.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-4 py-8 text-center text-xs text-slate-500">
                    {exposedWorkersAll.length === 0 ? (
                      <div className="mx-auto max-w-md space-y-3">
                        <p>
                          현재 <strong className="text-slate-800">{effectiveActiveChem.nameKo}</strong> 취급 공정에 배정된 근로자가 없습니다.
                        </p>
                        <div className="flex flex-wrap items-center justify-center gap-2">
                          <select
                            value={assignEmployeeId}
                            onChange={(e) => setAssignEmployeeId(e.target.value)}
                            className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-blue-600 focus:outline-none"
                          >
                            <option value="">배정할 근로자 선택...</option>
                            {computedEmployees.map((emp) => (
                              <option key={emp.employee.employeeId} value={emp.employee.employeeId}>
                                {emp.employee.name} ({emp.employee.employeeId}) · {emp.employee.department}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            disabled={!assignEmployeeId}
                            onClick={() => {
                              if (!assignEmployeeId) return;
                              onAssignWorkerToChemical(assignEmployeeId, effectiveActiveChem.chemicalId);
                              setAssignEmployeeId('');
                            }}
                            className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-40"
                          >
                            <UserPlus className="h-3.5 w-3.5" />
                            노출물질 배정
                          </button>
                        </div>
                      </div>
                    ) : (
                      '선택한 상태 필터에 해당하는 노출 근로자가 없습니다.'
                    )}
                  </td>
                </tr>
              ) : (
                exposedWorkersFiltered.map((row) => {
                  const isChecked = selectedWorkerIds.includes(row.employee.employeeId);
                  return (
                    <tr
                      key={row.employee.employeeId}
                      className={`hover:bg-slate-50 transition-colors ${
                        row.accessCode === 'RESTRICTED' ? 'bg-red-50/30' : ''
                      }`}
                    >
                      <td className="px-3 py-3 text-center">
                        <button
                          type="button"
                          onClick={() => toggleWorkerSelect(row.employee.employeeId)}
                          aria-label={`${row.employee.name} 선택`}
                          className="text-slate-500 hover:text-blue-600"
                        >
                          {isChecked ? (
                            <CheckSquare className="h-4 w-4 text-blue-600" />
                          ) : (
                            <Square className="h-4 w-4" />
                          )}
                        </button>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs tabular-nums text-slate-700 whitespace-nowrap">
                        {row.employee.employeeId}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="font-semibold text-slate-900">{row.employee.name}</div>
                        <div className="text-[11px] text-slate-500">
                          {row.employee.companyType} · {row.employee.companyName}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-700 whitespace-nowrap">
                        <div>{row.employee.department}</div>
                        <div className="text-[11px] text-slate-400">{row.employee.role}</div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-700">
                        <div className="flex flex-wrap gap-x-1.5 gap-y-0.5">
                          {row.exposedChemicals.map((c, idx) => (
                            <span key={c.chemicalId} className="whitespace-nowrap">
                              <span className="font-mono font-semibold text-slate-800">{c.abbr}</span>
                              <span className="text-slate-500">({c.nameKo.split(' ')[0]})</span>
                              {idx < row.exposedChemicals.length - 1 && (
                                <span className="text-slate-300 ml-1">/</span>
                              )}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs tabular-nums text-slate-700 whitespace-nowrap">
                        {row.checkup?.checkupDate ?? (
                          <span className="text-slate-400">미등록</span>
                        )}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs tabular-nums text-slate-700 whitespace-nowrap">
                        {row.expiryDate ?? <span className="text-slate-400">-</span>}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <CheckupStatusBadge status={row.status} remainingDays={row.remainingDays} />
                        {row.retestRequired && (
                          <div className="mt-1 text-[11px] font-medium text-orange-700">
                            재진단 필요 · {row.retestReason}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <PlantAccessBadge accessCode={row.accessCode} />
                      </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onOpenPdfModal(row)}
                        className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-blue-500 hover:text-blue-700 transition-colors"
                      >
                        {row.checkup?.certificateFileName ? (
                          <>
                            <Upload className="h-3 w-3" />
                            <span>갱신/PDF</span>
                          </>
                        ) : (
                          <>
                            <Plus className="h-3 w-3" />
                            <span>PDF 등록</span>
                          </>
                        )}
                      </button>
                    </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Visual Alert Legend Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-5 py-3 text-xs text-slate-600">
          <div className="flex flex-wrap items-center gap-4">
            <span className="font-semibold text-slate-700">상태 색상 기준:</span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-emerald-600" /> 정상
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-yellow-500" /> 유효기간 임박
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-orange-600" /> 3개월 이하
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-red-600" /> 만료 (출입 제한)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-slate-500" /> 검진정보 없음
            </span>
          </div>
          {warningWorkers.length > 0 && (
            <span className="text-[11px] text-slate-500 tabular-nums">
              만료 예정 모니터링 대상 {warningWorkers.length}명
            </span>
          )}
        </div>
      </section>
    </div>
  );
}
