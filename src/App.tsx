/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { AddChemicalModal } from './components/AddChemicalModal';
import { CheckupManagementView } from './components/CheckupManagementView';
import { ChemicalDirectoryView } from './components/ChemicalDirectoryView';
import { ChemicalIntegratedView } from './components/ChemicalIntegratedView';
import { EmailAlertModal } from './components/EmailAlertModal';
import { OshLawView } from './components/OshLawView';
import { PdfUploadModal } from './components/PdfUploadModal';
import { SidebarTree } from './components/SidebarTree';
import { StatisticsDashboardView } from './components/StatisticsDashboardView';
import { SystemBlueprintView } from './components/SystemBlueprintView';
import { TopBar } from './components/TopBar';
import {
  INITIAL_ALERT_LOGS,
  INITIAL_CHECKUPS,
  INITIAL_CHEMICALS,
  INITIAL_EMPLOYEES,
  INITIAL_EXPOSURES,
  INITIAL_MSDS_LIST,
} from './data/mockEhsData';
import { OSH_LAW_ITEMS } from './data/oshLawData';
import type {
  ActiveMenuKey,
  ChemicalMaster,
  ComputedEmployeeCheckup,
  EmailAlertLog,
  ExposureHistory,
  HealthCheckup,
  MSDSInfo,
  RuleMode,
} from './types/ehs';
import { buildComputedEmployees, getTodayDateInfo } from './utils/checkupStatus';
import { lookupChemicalSafe } from './utils/koshaApiClient';

const STORAGE_KEYS = {
  CHECKUPS: 'chemsafe_ehs_checkups_v1',
  RECENT: 'chemsafe_ehs_recent_v1',
  ALERTS: 'chemsafe_ehs_alerts_v1',
  RULE: 'chemsafe_ehs_rule_v1',
  CUSTOM_CHEM: 'chemsafe_ehs_custom_chemicals_v1',
  CUSTOM_MSDS: 'chemsafe_ehs_custom_msds_v1',
  EXPOSURES: 'chemsafe_ehs_exposures_v1',
  READ_LAWS: 'chemsafe_ehs_read_laws_v1',
};

export default function App() {
  const [activeMenu, setActiveMenu] = useState<ActiveMenuKey>('integrated-search');
  const [selectedChemicalIds, setSelectedChemicalIds] = useState<string[]>(['CHEM-001']);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [ruleMode, setRuleMode] = useState<RuleMode>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.RULE);
    return saved === 'STRICT_365' ? 'STRICT_365' : 'STANDARD_180';
  });

  const [checkups, setCheckups] = useState<HealthCheckup[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CHECKUPS);
      if (saved) return JSON.parse(saved) as HealthCheckup[];
    } catch {
      // ignore storage errors
    }
    return INITIAL_CHECKUPS;
  });

  const [recentChemicalIds, setRecentChemicalIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.RECENT);
      if (saved) return JSON.parse(saved) as string[];
    } catch {
      // ignore storage errors
    }
    return ['CHEM-001', 'CHEM-002', 'CHEM-003'];
  });

  const [alertLogs, setAlertLogs] = useState<EmailAlertLog[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ALERTS);
      if (saved) return JSON.parse(saved) as EmailAlertLog[];
    } catch {
      // ignore storage errors
    }
    return INITIAL_ALERT_LOGS;
  });

  const [customChemicals, setCustomChemicals] = useState<ChemicalMaster[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CUSTOM_CHEM);
      if (saved) return JSON.parse(saved) as ChemicalMaster[];
    } catch {
      // ignore
    }
    return [];
  });

  const [customMsdsList, setCustomMsdsList] = useState<MSDSInfo[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CUSTOM_MSDS);
      if (saved) return JSON.parse(saved) as MSDSInfo[];
    } catch {
      // ignore
    }
    return [];
  });

  const [exposures, setExposures] = useState<ExposureHistory[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.EXPOSURES);
      if (saved) return JSON.parse(saved) as ExposureHistory[];
    } catch {
      // ignore
    }
    return INITIAL_EXPOSURES;
  });

  const [readLawIds, setReadLawIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.READ_LAWS);
      if (saved) return JSON.parse(saved) as string[];
    } catch {
      // ignore
    }
    return [];
  });

  const [todayInfo, setTodayInfo] = useState(() => getTodayDateInfo());
  const [lastLawCheckedAt, setLastLawCheckedAt] = useState(() => getTodayDateInfo().timestampStr);
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);

  const [isAddChemModalOpen, setIsAddChemModalOpen] = useState(false);
  const [pdfModalTarget, setPdfModalTarget] = useState<ComputedEmployeeCheckup | null>(null);
  const [emailModalTargets, setEmailModalTargets] = useState<ComputedEmployeeCheckup[]>([]);
  const [toast, setToast] = useState<{
    message: string;
    actionLabel?: string;
    onAction?: () => void;
  } | null>(null);

  useEffect(() => {
    const syncDate = () => {
      const next = getTodayDateInfo();
      setTodayInfo((prev) =>
        prev.isoDate === next.isoDate && prev.displayDate === next.displayDate ? prev : next
      );
    };
    const intervalId = window.setInterval(syncDate, 30000);
    document.addEventListener('visibilitychange', syncDate);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', syncDate);
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CHECKUPS, JSON.stringify(checkups));
    } catch {
      // ignore
    }
  }, [checkups]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.RECENT, JSON.stringify(recentChemicalIds));
    } catch {
      // ignore
    }
  }, [recentChemicalIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ALERTS, JSON.stringify(alertLogs));
    } catch {
      // ignore
    }
  }, [alertLogs]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.RULE, ruleMode);
    } catch {
      // ignore
    }
  }, [ruleMode]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CUSTOM_CHEM, JSON.stringify(customChemicals));
    } catch {
      // ignore
    }
  }, [customChemicals]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CUSTOM_MSDS, JSON.stringify(customMsdsList));
    } catch {
      // ignore
    }
  }, [customMsdsList]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.EXPOSURES, JSON.stringify(exposures));
    } catch {
      // ignore
    }
  }, [exposures]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.READ_LAWS, JSON.stringify(readLawIds));
    } catch {
      // ignore
    }
  }, [readLawIds]);

  const chemicals = useMemo(
    () => [...INITIAL_CHEMICALS, ...customChemicals],
    [customChemicals]
  );

  const customChemicalIds = useMemo(
    () => customChemicals.map((c) => c.chemicalId),
    [customChemicals]
  );

  const msdsList = useMemo(
    () => [...INITIAL_MSDS_LIST, ...customMsdsList],
    [customMsdsList]
  );

  const computedEmployees = useMemo(
    () =>
      buildComputedEmployees(
        INITIAL_EMPLOYEES,
        checkups,
        exposures,
        chemicals,
        ruleMode,
        todayInfo.isoDate
      ),
    [checkups, exposures, chemicals, ruleMode, todayInfo.isoDate]
  );

  const counts = useMemo(() => {
    const hazardousChemicals = chemicals.filter(
      (c) => c.hazardLevel === 'CRITICAL' || c.isSpecialManaged || c.isAccidentPreparedness
    ).length;

    const expiringEmployees = computedEmployees.filter(
      (e) => e.status === 'EXPIRING_SOON' || e.status === 'UNDER_3_MONTHS'
    ).length;

    const expiredOrMissingEmployees = computedEmployees.filter(
      (e) => e.status === 'EXPIRED' || e.status === 'NO_RECORD'
    ).length;

    const retestEmployees = computedEmployees.filter((e) => e.retestRequired).length;

    const unreadLawUpdates = OSH_LAW_ITEMS.filter(
      (l) => l.updateStatus !== 'ACTIVE' && !readLawIds.includes(l.id)
    ).length;

    return {
      totalChemicals: chemicals.length,
      hazardousChemicals,
      recentChemicals: recentChemicalIds.length,
      totalEmployees: computedEmployees.length,
      expiringEmployees,
      expiredOrMissingEmployees,
      retestEmployees,
      unreadLawUpdates,
    };
  }, [chemicals, computedEmployees, recentChemicalIds.length, readLawIds]);

  const recordRecentChemical = (chemicalId: string) => {
    setRecentChemicalIds((prev) => [
      chemicalId,
      ...prev.filter((id) => id !== chemicalId),
    ].slice(0, 8));
  };

  const handleSelectSingleChemical = (chemicalId: string) => {
    setSelectedChemicalIds([chemicalId]);
    recordRecentChemical(chemicalId);
    setActiveMenu('integrated-search');
  };

  const handleAddChemical = (chemicalId: string) => {
    setSelectedChemicalIds((prev) =>
      prev.includes(chemicalId) ? prev : [...prev, chemicalId]
    );
    recordRecentChemical(chemicalId);
    setActiveMenu('integrated-search');
  };

  const handleRemoveChemical = (chemicalId: string) => {
    setSelectedChemicalIds((prev) => prev.filter((id) => id !== chemicalId));
  };

  const handleInspectMultipleChemicals = (chemicalIds: string[]) => {
    if (chemicalIds.length === 0) return;
    setSelectedChemicalIds(chemicalIds);
    chemicalIds.forEach(recordRecentChemical);
    setActiveMenu('integrated-search');
  };

  const handleSaveCheckup = (employeeId: string, updated: Partial<HealthCheckup>) => {
    setCheckups((prev) => {
      const exists = prev.some((c) => c.employeeId === employeeId);
      if (exists) {
        return prev.map((c) =>
          c.employeeId === employeeId ? { ...c, ...updated } : c
        );
      }
      const newRecord: HealthCheckup = {
        checkupId: `CHK-${Date.now()}`,
        employeeId,
        checkupDate: updated.checkupDate ?? null,
        hospitalName: updated.hospitalName ?? '지정 검진기관',
        judgment: updated.judgment ?? '정상(A)',
        certificateFileName: updated.certificateFileName ?? null,
        certificateFileSize: updated.certificateFileSize ?? null,
        certificateUrl: updated.certificateUrl ?? null,
        uploadedAt: updated.uploadedAt ?? null,
        uploadedBy: updated.uploadedBy ?? '박은서',
      };
      return [...prev, newRecord];
    });
    setToast({ message: '특수건강검진 진단서 및 출입 판정 상태가 갱신되었습니다.' });
  };

  const handleDispatchAlerts = (log: EmailAlertLog) => {
    setAlertLogs((prev) => [log, ...prev]);
    setToast({ message: `총 ${log.recipientCount}명에게 재진단·검진 안내 메일을 발송했습니다.` });
  };

  const handleCancelNewChemical = (chemicalId: string) => {
    const targetChem = customChemicals.find((c) => c.chemicalId === chemicalId);
    if (!targetChem) return;

    setCustomChemicals((prev) => prev.filter((c) => c.chemicalId !== chemicalId));
    setCustomMsdsList((prev) => prev.filter((m) => m.chemicalId !== chemicalId));
    setExposures((prev) => prev.filter((e) => e.chemicalId !== chemicalId));
    setRecentChemicalIds((prev) => prev.filter((id) => id !== chemicalId));
    setSelectedChemicalIds((prev) => {
      const remaining = prev.filter((id) => id !== chemicalId);
      return remaining.length > 0 ? remaining : ['CHEM-001'];
    });
    setToast({
      message: `신규 물질 '${targetChem.nameKo}' 등록이 취소(삭제)되었습니다.`,
    });
  };

  const handleAddChemicalRecord = (payload: {
    chemical: ChemicalMaster;
    msds: MSDSInfo;
    exposures: ExposureHistory[];
  }) => {
    setCustomChemicals((prev) => [...prev, payload.chemical]);
    setCustomMsdsList((prev) => [...prev, payload.msds]);
    if (payload.exposures.length > 0) {
      setExposures((prev) => [...prev, ...payload.exposures]);
    }
    handleSelectSingleChemical(payload.chemical.chemicalId);
    setToast({
      message: `신규 화학물질 '${payload.chemical.nameKo}' 및 MSDS가 등록되었습니다.`,
      actionLabel: '등록 취소',
      onAction: () => handleCancelNewChemical(payload.chemical.chemicalId),
    });
  };

  const handleMarkLawRead = (lawId: string) => {
    setReadLawIds((prev) => (prev.includes(lawId) ? prev : [...prev, lawId]));
  };

  const handleMarkAllLawsRead = () => {
    const allUpdateIds = OSH_LAW_ITEMS.filter((l) => l.updateStatus !== 'ACTIVE').map(
      (l) => l.id
    );
    setReadLawIds((prev) => Array.from(new Set([...prev, ...allUpdateIds])));
    setToast({ message: '신규 개정 산업안전보건법 알림을 모두 확인 처리했습니다.' });
  };

  const handleRefreshLawUpdates = () => {
    const nowInfo = getTodayDateInfo();
    setLastLawCheckedAt(nowInfo.timestampStr);
    const unreadCount = OSH_LAW_ITEMS.filter(
      (l) => l.updateStatus !== 'ACTIVE' && !readLawIds.includes(l.id)
    ).length;
    setToast({
      message:
        unreadCount > 0
          ? `법령 업데이트 점검 완료 (${nowInfo.timestampStr}) · 미확인 개정사항 ${unreadCount}건`
          : `법령 업데이트 점검 완료 (${nowInfo.timestampStr}) · 최신 상태입니다.`,
    });
  };

  const handleAssignWorkerToChemical = (employeeId: string, chemicalId: string) => {
    setExposures((prev) => {
      const exists = prev.some(
        (e) => e.employeeId === employeeId && e.chemicalId === chemicalId
      );
      if (exists) return prev;
      return [
        ...prev,
        {
          exposureId: `EXP-${Date.now()}`,
          employeeId,
          chemicalId,
          processName: '신규 취급 공정 배정',
          exposureLevel: '중노출',
          assignedDate: todayInfo.isoDate,
        },
      ];
    });
  };

  const handleLookupExternalChemical = async (rawQuery: string): Promise<boolean> => {
    const q = rawQuery.trim();
    if (!q) return false;
    setIsLookingUp(true);
    setLookupError(null);
    try {
      const { result, error } = await lookupChemicalSafe(q, chemicals);
      if (error || !result) {
        setLookupError(error || '화학물질 정보를 조회하지 못했습니다.');
        return false;
      }

      if (result.source === 'local-fuzzy') {
        handleAddChemical(result.chemical.chemicalId);
        return true;
      }

      const existing = chemicals.find(
        (c) =>
          c.casNo.toLowerCase() === result.chemical.casNo.toLowerCase() ||
          c.chemicalId === result.chemical.chemicalId
      );

      if (existing) {
        handleAddChemical(existing.chemicalId);
      } else {
        setCustomChemicals((prev) => [...prev, result.chemical]);
        if (result.msds) {
          setCustomMsdsList((prev) => [...prev, result.msds!]);
        }
        handleAddChemical(result.chemical.chemicalId);
      }
      setToast({
        message: `KOSHA · 외부 DB에서 '${result.chemical.nameKo}' 정보를 조회했습니다.`,
      });
      return true;
    } catch {
      setLookupError('화학물질 조회 중 오류가 발생했습니다. 내장 물질목록을 확인해 주세요.');
      return false;
    } finally {
      setIsLookingUp(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <TopBar
        chemicals={chemicals}
        selectedChemicalIds={selectedChemicalIds}
        onAddChemical={handleAddChemical}
        onRemoveChemical={handleRemoveChemical}
        onSelectSingleChemical={handleSelectSingleChemical}
        onClearChemicals={() => setSelectedChemicalIds([])}
        onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
        ruleMode={ruleMode}
        onChangeRuleMode={setRuleMode}
        onLookupExternalChemical={handleLookupExternalChemical}
        isLookingUp={isLookingUp}
        lookupError={lookupError}
        onClearLookupError={() => setLookupError(null)}
        todayDisplayDate={todayInfo.displayDate}
        todayIsoDate={todayInfo.isoDate}
        retestCount={counts.retestEmployees}
        onOpenRetestMenu={() => setActiveMenu('checkup-retest')}
      />

      <div className="flex min-h-[calc(100vh-3.5rem)]">
        <SidebarTree
          activeMenu={activeMenu}
          onSelectMenu={setActiveMenu}
          counts={counts}
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
          onOpenAddChemical={() => setIsAddChemModalOpen(true)}
        />

        <main className="flex-1 min-w-0 p-4 sm:p-6">
          <div className="mx-auto max-w-6xl">
            {activeMenu === 'integrated-search' && (
              <ChemicalIntegratedView
                chemicals={chemicals}
                customChemicalIds={customChemicalIds}
                msdsList={msdsList}
                selectedChemicalIds={selectedChemicalIds}
                computedEmployees={computedEmployees}
                todayIsoDate={todayInfo.isoDate}
                onSelectSingleChemical={handleSelectSingleChemical}
                onAddChemical={handleAddChemical}
                onCancelNewChemical={handleCancelNewChemical}
                onOpenPdfModal={setPdfModalTarget}
                onOpenEmailModal={setEmailModalTargets}
                onAssignWorkerToChemical={handleAssignWorkerToChemical}
              />
            )}

            {activeMenu === 'chem-list' && (
              <ChemicalDirectoryView
                mode="all"
                chemicals={chemicals}
                customChemicalIds={customChemicalIds}
                recentChemicalIds={recentChemicalIds}
                computedEmployees={computedEmployees}
                onInspectChemical={handleSelectSingleChemical}
                onInspectMultipleChemicals={handleInspectMultipleChemicals}
                onOpenAddChemical={() => setIsAddChemModalOpen(true)}
                onCancelNewChemical={handleCancelNewChemical}
              />
            )}

            {activeMenu === 'chem-hazardous' && (
              <ChemicalDirectoryView
                mode="hazardous"
                chemicals={chemicals}
                customChemicalIds={customChemicalIds}
                recentChemicalIds={recentChemicalIds}
                computedEmployees={computedEmployees}
                onInspectChemical={handleSelectSingleChemical}
                onInspectMultipleChemicals={handleInspectMultipleChemicals}
                onOpenAddChemical={() => setIsAddChemModalOpen(true)}
                onCancelNewChemical={handleCancelNewChemical}
              />
            )}

            {activeMenu === 'chem-recent' && (
              <ChemicalDirectoryView
                mode="recent"
                chemicals={chemicals}
                customChemicalIds={customChemicalIds}
                recentChemicalIds={recentChemicalIds}
                computedEmployees={computedEmployees}
                onInspectChemical={handleSelectSingleChemical}
                onInspectMultipleChemicals={handleInspectMultipleChemicals}
                onOpenAddChemical={() => setIsAddChemModalOpen(true)}
                onCancelNewChemical={handleCancelNewChemical}
              />
            )}

            {activeMenu === 'checkup-all' && (
              <CheckupManagementView
                mode="all"
                computedEmployees={computedEmployees}
                todayIsoDate={todayInfo.isoDate}
                onOpenPdfModal={setPdfModalTarget}
                onOpenEmailModal={setEmailModalTargets}
                onInspectChemical={handleSelectSingleChemical}
              />
            )}

            {activeMenu === 'checkup-expiring' && (
              <CheckupManagementView
                mode="expiring"
                computedEmployees={computedEmployees}
                todayIsoDate={todayInfo.isoDate}
                onOpenPdfModal={setPdfModalTarget}
                onOpenEmailModal={setEmailModalTargets}
                onInspectChemical={handleSelectSingleChemical}
              />
            )}

            {activeMenu === 'checkup-expired' && (
              <CheckupManagementView
                mode="expired"
                computedEmployees={computedEmployees}
                todayIsoDate={todayInfo.isoDate}
                onOpenPdfModal={setPdfModalTarget}
                onOpenEmailModal={setEmailModalTargets}
                onInspectChemical={handleSelectSingleChemical}
              />
            )}

            {activeMenu === 'checkup-retest' && (
              <CheckupManagementView
                mode="retest"
                computedEmployees={computedEmployees}
                todayIsoDate={todayInfo.isoDate}
                onOpenPdfModal={setPdfModalTarget}
                onOpenEmailModal={setEmailModalTargets}
                onInspectChemical={handleSelectSingleChemical}
              />
            )}

            {activeMenu === 'stats-exposure' && (
              <StatisticsDashboardView
                mode="exposure"
                chemicals={chemicals}
                computedEmployees={computedEmployees}
                alertLogs={alertLogs}
                onInspectChemical={handleSelectSingleChemical}
                onOpenEmailModal={setEmailModalTargets}
              />
            )}

            {activeMenu === 'stats-checkup' && (
              <StatisticsDashboardView
                mode="checkup"
                chemicals={chemicals}
                computedEmployees={computedEmployees}
                alertLogs={alertLogs}
                onInspectChemical={handleSelectSingleChemical}
                onOpenEmailModal={setEmailModalTargets}
              />
            )}

            {activeMenu === 'law-osh' && (
              <OshLawView
                laws={OSH_LAW_ITEMS}
                readLawIds={readLawIds}
                lastCheckedAt={lastLawCheckedAt}
                onMarkLawRead={handleMarkLawRead}
                onMarkAllLawsRead={handleMarkAllLawsRead}
                onRefreshLawUpdates={handleRefreshLawUpdates}
                onNavigateMenu={setActiveMenu}
              />
            )}

            {activeMenu === 'system-erd' && <SystemBlueprintView mode="erd" />}

            {activeMenu === 'system-api' && <SystemBlueprintView mode="api" />}
          </div>
        </main>
      </div>

      {/* Modals */}
      {isAddChemModalOpen && (
        <AddChemicalModal
          employees={INITIAL_EMPLOYEES}
          onClose={() => setIsAddChemModalOpen(false)}
          onAddChemicalRecord={handleAddChemicalRecord}
        />
      )}

      {pdfModalTarget && (
        <PdfUploadModal
          target={pdfModalTarget}
          onClose={() => setPdfModalTarget(null)}
          onSaveCheckup={handleSaveCheckup}
        />
      )}

      {emailModalTargets.length > 0 && (
        <EmailAlertModal
          recipients={emailModalTargets}
          onClose={() => setEmailModalTargets([])}
          onDispatchAlerts={handleDispatchAlerts}
        />
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-lg border border-emerald-200 bg-slate-900 px-4 py-3 text-xs font-medium text-white shadow-lg"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>{toast.message}</span>
          {toast.actionLabel && toast.onAction && (
            <button
              type="button"
              onClick={toast.onAction}
              className="rounded border border-red-400/50 bg-red-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-red-700 whitespace-nowrap"
            >
              {toast.actionLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
