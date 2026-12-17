import { ArrowUpRight, Mail } from 'lucide-react';
import type {
  CheckupStatusCode,
  ChemicalMaster,
  ComputedEmployeeCheckup,
  EmailAlertLog,
} from '../types/ehs';
import { STATUS_META } from '../utils/checkupStatus';

interface StatisticsDashboardViewProps {
  mode: 'exposure' | 'checkup';
  chemicals: ChemicalMaster[];
  computedEmployees: ComputedEmployeeCheckup[];
  alertLogs: EmailAlertLog[];
  onInspectChemical: (chemicalId: string) => void;
  onOpenEmailModal: (employees: ComputedEmployeeCheckup[]) => void;
}

export function StatisticsDashboardView({
  mode,
  chemicals,
  computedEmployees,
  alertLogs,
  onInspectChemical,
  onOpenEmailModal,
}: StatisticsDashboardViewProps) {
  const totalWorkers = computedEmployees.length;
  const statusCounts: Record<CheckupStatusCode, number> = {
    NORMAL: computedEmployees.filter((e) => e.status === 'NORMAL').length,
    EXPIRING_SOON: computedEmployees.filter((e) => e.status === 'EXPIRING_SOON').length,
    UNDER_3_MONTHS: computedEmployees.filter((e) => e.status === 'UNDER_3_MONTHS').length,
    EXPIRED: computedEmployees.filter((e) => e.status === 'EXPIRED').length,
    NO_RECORD: computedEmployees.filter((e) => e.status === 'NO_RECORD').length,
  };

  const restrictedCount = statusCounts.EXPIRED + statusCounts.NO_RECORD;
  const complianceRate =
    totalWorkers > 0
      ? Math.round(((totalWorkers - restrictedCount) / totalWorkers) * 100)
      : 0;

  // Chemical exposure metrics
  const chemStats = chemicals
    .map((chem) => {
      const exposed = computedEmployees.filter((emp) =>
        emp.exposedChemicals.some((c) => c.chemicalId === chem.chemicalId)
      );
      const restricted = exposed.filter((e) => e.accessCode === 'RESTRICTED').length;
      const under3 = exposed.filter((e) => e.status === 'UNDER_3_MONTHS').length;
      const normalOrSoon = exposed.length - restricted - under3;
      return { chem, total: exposed.length, restricted, under3, normalOrSoon };
    })
    .sort((a, b) => b.total - a.total);

  const maxExposure = Math.max(...chemStats.map((s) => s.total), 1);

  // Department breakdown
  const deptMap = new Map<
    string,
    { dept: string; companyType: string; total: number; restricted: number; warning: number }
  >();
  computedEmployees.forEach((emp) => {
    const key = emp.employee.department;
    const prev = deptMap.get(key) ?? {
      dept: key,
      companyType: emp.employee.companyType,
      total: 0,
      restricted: 0,
      warning: 0,
    };
    prev.total += 1;
    if (emp.accessCode === 'RESTRICTED') prev.restricted += 1;
    if (emp.status === 'UNDER_3_MONTHS' || emp.status === 'EXPIRING_SOON') prev.warning += 1;
    deptMap.set(key, prev);
  });
  const deptRows = Array.from(deptMap.values()).sort((a, b) => b.restricted - a.restricted);

  const atRiskWorkers = computedEmployees.filter((e) => e.status !== 'NORMAL');

  return (
    <div className="space-y-6">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">전체 노출 근로자</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900">
            {totalWorkers}명
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            정규직 {computedEmployees.filter((e) => e.employee.companyType === '정규직').length} · 협력사{' '}
            {computedEmployees.filter((e) => e.employee.companyType === '협력사').length}
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">공장 출입 적합률</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-emerald-700">
            {complianceRate}%
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            출입 가능 {totalWorkers - restrictedCount}명 / {totalWorkers}명
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">만료 임박 (3개월 이하)</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-orange-600">
            {statusCounts.UNDER_3_MONTHS}명
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            유효기간 임박(노랑) {statusCounts.EXPIRING_SOON}명 별도
          </div>
        </div>

        <div className="rounded-lg border border-red-200 bg-red-50/60 p-4">
          <div className="text-xs font-medium text-red-800">출입 제한 대상 (만료/미등록)</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-red-700">
            {restrictedCount}명
          </div>
          <div className="mt-1 text-[11px] text-red-700">
            만료 {statusCounts.EXPIRED}명 · 미등록 {statusCounts.NO_RECORD}명
          </div>
        </div>
      </div>

      {mode === 'exposure' ? (
        <section className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">화학물질별 노출 근로자 분포</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                항목을 클릭하면 해당 물질의 MSDS와 노출 근로자 상세 현황으로 즉시 이동합니다.
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-blue-600" /> 정상/모니터링
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-orange-500" /> 3개월 이하
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-red-600" /> 출입 제한(만료/미등록)
              </span>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {chemStats.map(({ chem, total, restricted, under3, normalOrSoon }) => {
              const normalPct = (normalOrSoon / maxExposure) * 100;
              const under3Pct = (under3 / maxExposure) * 100;
              const restrictedPct = (restricted / maxExposure) * 100;

              return (
                <button
                  key={chem.chemicalId}
                  type="button"
                  onClick={() => onInspectChemical(chem.chemicalId)}
                  className="group flex w-full flex-col gap-1.5 rounded-md border border-slate-100 bg-slate-50/70 p-3 text-left hover:border-blue-300 hover:bg-blue-50/30 transition-colors"
                >
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-blue-700">{chem.abbr}</span>
                      <span className="font-semibold text-slate-900">{chem.nameKo}</span>
                      <span className="font-mono text-[11px] text-slate-400">
                        CAS {chem.casNo}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 font-mono tabular-nums">
                      <span className="font-semibold text-slate-900">{total}명</span>
                      {restricted > 0 && (
                        <span className="text-red-600 font-semibold">(제한 {restricted})</span>
                      )}
                      <ArrowUpRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-blue-600" />
                    </div>
                  </div>
                  <div className="flex h-3 w-full overflow-hidden rounded bg-slate-200">
                    {normalPct > 0 && (
                      <div
                        style={{ width: `${normalPct}%` }}
                        className="bg-blue-600 transition-all"
                      />
                    )}
                    {under3Pct > 0 && (
                      <div
                        style={{ width: `${under3Pct}%` }}
                        className="bg-orange-500 transition-all"
                      />
                    )}
                    {restrictedPct > 0 && (
                      <div
                        style={{ width: `${restrictedPct}%` }}
                        className="bg-red-600 transition-all"
                      />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Status Distribution Breakdown */}
          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">특수검진 상태별 분포</h2>
                <p className="mt-0.5 text-xs text-slate-500">5단계 시각적 경고 기준 집계</p>
              </div>
              <button
                type="button"
                onClick={() => onOpenEmailModal(atRiskWorkers)}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Mail className="h-3.5 w-3.5" />
                대상자 알림
              </button>
            </div>

            <div className="mt-4 space-y-3.5">
              {(
                [
                  'NORMAL',
                  'EXPIRING_SOON',
                  'UNDER_3_MONTHS',
                  'EXPIRED',
                  'NO_RECORD',
                ] as CheckupStatusCode[]
              ).map((code) => {
                const count = statusCounts[code];
                const pct = totalWorkers > 0 ? Math.round((count / totalWorkers) * 100) : 0;
                const meta = STATUS_META[code];
                return (
                  <div key={code}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-semibold text-slate-800">{meta.label}</span>
                      <span className="font-mono tabular-nums text-slate-700">
                        {count}명 ({pct}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded bg-slate-100">
                      <div
                        style={{ width: `${pct}%`, backgroundColor: meta.hex }}
                        className="h-full rounded transition-all"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Department / Partner Compliance Table */}
          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="border-b border-slate-200 pb-3">
              <h2 className="text-base font-bold text-slate-900">부서 · 협력사별 출입 리스크 현황</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                출입 제한 인원이 발생한 부서 우선 정렬
              </p>
            </div>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 font-semibold">부서명</th>
                    <th className="py-2 font-semibold">구분</th>
                    <th className="py-2 text-right font-semibold">인원</th>
                    <th className="py-2 text-right font-semibold">만료예정</th>
                    <th className="py-2 text-right font-semibold">출입제한</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {deptRows.map((d) => (
                    <tr key={d.dept}>
                      <td className="py-2.5 font-medium text-slate-900">{d.dept}</td>
                      <td className="py-2.5 text-slate-500">{d.companyType}</td>
                      <td className="py-2.5 text-right font-mono tabular-nums">{d.total}</td>
                      <td className="py-2.5 text-right font-mono tabular-nums text-orange-600">
                        {d.warning}
                      </td>
                      <td className="py-2.5 text-right font-mono tabular-nums font-semibold text-red-600">
                        {d.restricted}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* Email Alert Dispatch Audit History */}
      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="text-sm font-bold text-slate-900">최근 만료 예정자 이메일 알림 발송 이력</h2>
        <div className="mt-3 divide-y divide-slate-200">
          {alertLogs.map((log) => (
            <div key={log.logId} className="py-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-slate-900">{log.subject}</span>
                <span className="font-mono tabular-nums text-slate-500">
                  {log.sentAt} · {log.sentBy}
                </span>
              </div>
              <p className="mt-1 text-slate-600">{log.messagePreview}</p>
              <div className="mt-1.5 text-[11px] text-slate-500">
                수신자({log.recipientCount}명):{' '}
                {log.recipients.map((r) => `${r.name}(${r.email})`).join(', ')}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
