import { useState } from 'react';
import {
  Ban,
  CheckSquare,
  Download,
  Mail,
  Search,
  Square,
  Upload,
} from 'lucide-react';
import type { ComputedEmployeeCheckup } from '../types/ehs';
import { exportCheckupsToCsv } from '../utils/checkupStatus';
import { CheckupStatusBadge, PlantAccessBadge } from './StatusIndicator';

interface CheckupManagementViewProps {
  mode: 'all' | 'expiring' | 'expired' | 'retest';
  computedEmployees: ComputedEmployeeCheckup[];
  todayIsoDate: string;
  onOpenPdfModal: (employee: ComputedEmployeeCheckup) => void;
  onOpenEmailModal: (employees: ComputedEmployeeCheckup[]) => void;
  onInspectChemical: (chemicalId: string) => void;
}

export function CheckupManagementView({
  mode,
  computedEmployees,
  todayIsoDate,
  onOpenPdfModal,
  onOpenEmailModal,
  onInspectChemical,
}: CheckupManagementViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [companyFilter, setCompanyFilter] = useState<'ALL' | '정규직' | '협력사'>('ALL');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const baseList =
    mode === 'expiring'
      ? computedEmployees.filter(
          (e) => e.status === 'EXPIRING_SOON' || e.status === 'UNDER_3_MONTHS'
        )
      : mode === 'expired'
        ? computedEmployees.filter(
            (e) => e.status === 'EXPIRED' || e.status === 'NO_RECORD'
          )
        : mode === 'retest'
          ? computedEmployees.filter((e) => e.retestRequired)
          : computedEmployees;

  const filteredList = baseList.filter((item) => {
    const matchesCompany =
      companyFilter === 'ALL' || item.employee.companyType === companyFilter;
    const q = searchTerm.trim().toLowerCase();
    if (!q) return matchesCompany;
    return (
      matchesCompany &&
      (item.employee.name.toLowerCase().includes(q) ||
        item.employee.employeeId.toLowerCase().includes(q) ||
        item.employee.department.toLowerCase().includes(q) ||
        item.employee.companyName.toLowerCase().includes(q) ||
        item.exposedChemicals.some(
          (c) =>
            c.nameKo.toLowerCase().includes(q) || c.abbr.toLowerCase().includes(q)
        ))
    );
  });

  const title =
    mode === 'expiring'
      ? '특수건강검진 만료 예정자 관리'
      : mode === 'expired'
        ? '특수검진 만료자 · 미등록자 (공장 출입 제한 대상)'
        : mode === 'retest'
          ? '특수건강검진 재진단 대상자 관리'
          : '전체 특수건강검진 대상자 현황';

  const subtitle =
    mode === 'expiring'
      ? '만료까지 3개월 이하(주황) 및 유효기간 임박(노랑) 대상자를 사전 식별하여 재검진 안내를 발송합니다.'
      : mode === 'expired'
        ? '특수건강검진 유효기간 1년이 만료되었거나 미등록된 인원입니다. 출입 게이트 연동 기준 출입 제한 대상자입니다.'
        : mode === 'retest'
          ? '요관찰(C1)·유소견(D1) 판정, 만료/미실시, 만료 3개월 이하 등 재진단이 필요한 인원을 추출하여 안내 메일을 발송합니다.'
          : '유해화학물질 노출 공정 전체 근로자(본사 및 협력사)의 특수건강검진 및 공장 출입 판정 목록입니다.';

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredList.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredList.map((e) => e.employee.employeeId));
    }
  };

  const selectedRows = filteredList.filter((e) =>
    selectedIds.includes(e.employee.employeeId)
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-lg font-bold text-slate-900">{title}</h1>
          <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() =>
              onOpenEmailModal(
                selectedRows.length > 0
                  ? selectedRows
                  : filteredList.filter((e) => e.retestRequired || e.status !== 'NORMAL')
              )
            }
            disabled={
              selectedRows.length === 0 &&
              filteredList.filter((e) => e.retestRequired || e.status !== 'NORMAL').length === 0
            }
            className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-40 transition-colors whitespace-nowrap"
          >
            <Mail className="h-3.5 w-3.5" />
            {selectedRows.length > 0
              ? `선택 인원 재진단 메일 발송 (${selectedRows.length})`
              : mode === 'retest'
                ? '재진단 대상자 일괄 메일 발송'
                : '대상자 일괄 이메일 알림'}
          </button>

          <button
            type="button"
            onClick={() =>
              exportCheckupsToCsv(
                filteredList,
                `건강검진관리_${mode}_${todayIsoDate.replace(/-/g, '')}.csv`
              )
            }
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            CSV 다운로드
          </button>
        </div>
      </div>

      {mode === 'expired' && filteredList.length > 0 && (
        <div className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-900">
          <div className="flex items-center gap-2">
            <Ban className="h-4 w-4 text-red-600 shrink-0" />
            <span>
              현재 <strong>{filteredList.length}명</strong>의 근로자가 공장 출입 게이트 제한 상태입니다. 특수건강검진 진단서 PDF를 업로드하면 즉시 출입 가능 상태로 전환됩니다.
            </span>
          </div>
        </div>
      )}

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="사번, 성명, 부서, 협력사, 노출물질 검색..."
            className="w-full rounded-md border border-slate-300 bg-slate-50 py-1.5 pl-9 pr-3 text-xs sm:text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5">
          {(['ALL', '정규직', '협력사'] as const).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setCompanyFilter(type)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                companyFilter === type
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {type === 'ALL' ? '전체 소속' : type}
            </button>
          ))}
        </div>
      </div>

      {/* Checkup Table */}
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="w-10 px-4 py-3 text-center">
                  <button
                    type="button"
                    onClick={toggleSelectAll}
                    aria-label="전체 선택"
                    className="text-slate-500 hover:text-blue-600"
                  >
                    {filteredList.length > 0 && selectedIds.length === filteredList.length ? (
                      <CheckSquare className="h-4 w-4 text-blue-600" />
                    ) : (
                      <Square className="h-4 w-4" />
                    )}
                  </button>
                </th>
                <th className="px-4 py-3 whitespace-nowrap">사번</th>
                <th className="px-4 py-3 whitespace-nowrap">성명 / 소속</th>
                <th className="px-4 py-3 whitespace-nowrap">부서</th>
                <th className="px-4 py-3 whitespace-nowrap">노출물질</th>
                <th className="px-4 py-3 whitespace-nowrap">최근 검진일</th>
                <th className="px-4 py-3 whitespace-nowrap">만료일</th>
                <th className="px-4 py-3 whitespace-nowrap">상태</th>
                <th className="px-4 py-3 whitespace-nowrap">출입판정</th>
                <th className="px-4 py-3 text-right whitespace-nowrap">진단서 관리</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredList.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-4 py-10 text-center text-xs text-slate-500">
                    해당 조건의 검진 대상자가 없습니다.
                  </td>
                </tr>
              ) : (
                filteredList.map((row) => {
                  const isChecked = selectedIds.includes(row.employee.employeeId);
                  return (
                    <tr
                      key={row.employee.employeeId}
                      className={`hover:bg-slate-50 transition-colors ${
                        row.accessCode === 'RESTRICTED' ? 'bg-red-50/25' : ''
                      }`}
                    >
                      <td className="px-4 py-3 text-center">
                        <button
                          type="button"
                          onClick={() => toggleSelect(row.employee.employeeId)}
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
                        {row.employee.department}
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <div className="flex flex-wrap gap-1.5">
                          {row.exposedChemicals.map((chem) => (
                            <button
                              key={chem.chemicalId}
                              type="button"
                              onClick={() => onInspectChemical(chem.chemicalId)}
                              className="font-mono text-xs font-medium text-blue-700 hover:underline"
                            >
                              {chem.abbr}
                            </button>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs tabular-nums text-slate-700 whitespace-nowrap">
                        {row.checkup?.checkupDate ?? <span className="text-slate-400">미등록</span>}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs tabular-nums text-slate-700 whitespace-nowrap">
                        {row.expiryDate ?? <span className="text-slate-400">-</span>}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <CheckupStatusBadge status={row.status} remainingDays={row.remainingDays} />
                        {row.retestRequired && (
                          <div className="mt-1 text-[11px] font-medium text-orange-700">
                            {row.retestReason}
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
                          className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-blue-600 hover:text-blue-700 transition-colors"
                        >
                          <Upload className="h-3 w-3" />
                          <span>PDF 업로드</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
