import { useState } from 'react';
import {
  ArrowRight,
  CheckSquare,
  FlaskConical,
  Plus,
  ShieldAlert,
  Square,
  Undo2,
} from 'lucide-react';
import type { ChemicalMaster, ComputedEmployeeCheckup } from '../types/ehs';
import { GhsDiamondIcon } from './StatusIndicator';

interface ChemicalDirectoryViewProps {
  mode: 'all' | 'hazardous' | 'recent';
  chemicals: ChemicalMaster[];
  customChemicalIds: string[];
  recentChemicalIds: string[];
  computedEmployees: ComputedEmployeeCheckup[];
  onInspectChemical: (chemicalId: string) => void;
  onInspectMultipleChemicals: (chemicalIds: string[]) => void;
  onOpenAddChemical: () => void;
  onCancelNewChemical: (chemicalId: string) => void;
}

export function ChemicalDirectoryView({
  mode,
  chemicals,
  customChemicalIds,
  recentChemicalIds,
  computedEmployees,
  onInspectChemical,
  onInspectMultipleChemicals,
  onOpenAddChemical,
  onCancelNewChemical,
}: ChemicalDirectoryViewProps) {
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [pendingCancelId, setPendingCancelId] = useState<string | null>(null);

  const filteredChemicals =
    mode === 'hazardous'
      ? chemicals.filter(
          (c) => c.hazardLevel === 'CRITICAL' || c.isSpecialManaged || c.isAccidentPreparedness
        )
      : mode === 'recent'
        ? recentChemicalIds
            .map((id) => chemicals.find((c) => c.chemicalId === id))
            .filter((c): c is ChemicalMaster => Boolean(c))
        : chemicals;

  const title =
    mode === 'hazardous'
      ? '고위험 · 법적 관리대상 위험물질'
      : mode === 'recent'
        ? '최근 조회한 화학물질'
        : '전체 취급 화학물질 목록';

  const subtitle =
    mode === 'hazardous'
      ? '사고대비물질, 특별관리물질 및 급성/부식성 고위험 물질 현황입니다.'
      : mode === 'recent'
        ? '안전보건관리자가 최근 검색하거나 열람한 화학물질 이력입니다.'
        : '공장 내 보관 및 공정에서 취급 중인 전체 화학물질 마스터와 노출 인원 요약입니다.';

  const toggleCheck = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-lg font-bold text-slate-900">{title}</h1>
          <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {checkedIds.length > 0 && (
            <button
              type="button"
              onClick={() => onInspectMultipleChemicals(checkedIds)}
              className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              <span>선택 {checkedIds.length}종 다중 조회</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={onOpenAddChemical}
            className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>신규 물질 등록</span>
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="w-10 px-4 py-3 text-center">선택</th>
                <th className="px-4 py-3 whitespace-nowrap">약어 / 화학식</th>
                <th className="px-4 py-3 whitespace-nowrap">물질명 (한글 / 영문)</th>
                <th className="px-4 py-3 whitespace-nowrap">CAS No.</th>
                <th className="px-4 py-3 whitespace-nowrap">GHS 유해성</th>
                <th className="px-4 py-3 whitespace-nowrap">규제 구분</th>
                <th className="px-4 py-3 text-right whitespace-nowrap">노출 인원</th>
                <th className="px-4 py-3 text-right whitespace-nowrap">출입 제한자</th>
                <th className="px-4 py-3 text-right whitespace-nowrap">상세</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredChemicals.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-10 text-center text-xs text-slate-500">
                    최근 조회한 화학물질이 없습니다. 상단 검색창에서 물질을 검색해 보세요.
                  </td>
                </tr>
              ) : (
                filteredChemicals.map((chem) => {
                  const exposed = computedEmployees.filter((emp) =>
                    emp.exposedChemicals.some((c) => c.chemicalId === chem.chemicalId)
                  );
                  const restrictedCount = exposed.filter(
                    (e) => e.accessCode === 'RESTRICTED'
                  ).length;
                  const isChecked = checkedIds.includes(chem.chemicalId);
                  const isCustom = customChemicalIds.includes(chem.chemicalId);
                  const isPendingCancel = pendingCancelId === chem.chemicalId;

                  return (
                    <tr key={chem.chemicalId} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3 text-center">
                        <button
                          type="button"
                          onClick={() => toggleCheck(chem.chemicalId)}
                          aria-label={`${chem.nameKo} 다중 비교 선택`}
                          className="text-slate-500 hover:text-blue-600"
                        >
                          {isChecked ? (
                            <CheckSquare className="h-4 w-4 text-blue-600" />
                          ) : (
                            <Square className="h-4 w-4" />
                          )}
                        </button>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="font-mono font-bold text-blue-700">{chem.abbr}</div>
                        <div className="font-mono text-[11px] text-slate-500">{chem.formula}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-1.5 font-semibold text-slate-900">
                          <span>{chem.nameKo}</span>
                          {isCustom && (
                            <span className="rounded border border-blue-200 bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700">
                              {chem.isDynamicLookup ? 'KOSHA 조회' : '신규 등록'}
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500">{chem.nameEn}</div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs tabular-nums text-slate-700 whitespace-nowrap">
                        {chem.casNo}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-2">
                          {chem.ghsCodes.slice(0, 2).map((code) => (
                            <GhsDiamondIcon key={code} code={code} />
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs whitespace-nowrap">
                        <div className="flex items-center gap-1.5 text-slate-700">
                          {chem.hazardLevel === 'CRITICAL' ? (
                            <ShieldAlert className="h-3.5 w-3.5 text-red-600 shrink-0" />
                          ) : (
                            <FlaskConical className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          )}
                          <span>
                            {[
                              chem.isSpecialManaged ? '특별관리' : null,
                              chem.isAccidentPreparedness ? '사고대비' : null,
                              !chem.isSpecialManaged && !chem.isAccidentPreparedness
                                ? '관리대상'
                                : null,
                            ]
                              .filter(Boolean)
                              .join(' · ')}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-xs font-semibold tabular-nums text-slate-900 whitespace-nowrap">
                        {exposed.length}명
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-xs font-semibold tabular-nums whitespace-nowrap">
                        {restrictedCount > 0 ? (
                          <span className="text-red-600">{restrictedCount}명</span>
                        ) : (
                          <span className="text-slate-400">0명</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => onInspectChemical(chem.chemicalId)}
                            className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-blue-600 hover:text-blue-700 transition-colors"
                          >
                            MSDS · 검진 보기
                          </button>

                          {isCustom &&
                            (isPendingCancel ? (
                              <span className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    onCancelNewChemical(chem.chemicalId);
                                    setPendingCancelId(null);
                                  }}
                                  className="rounded bg-red-600 px-2 py-1 text-xs font-semibold text-white hover:bg-red-700"
                                >
                                  취소 확정
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setPendingCancelId(null)}
                                  className="rounded border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
                                >
                                  유지
                                </button>
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setPendingCancelId(chem.chemicalId)}
                                className="inline-flex items-center gap-1 rounded border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-100 transition-colors"
                                title="잘못 등록한 신규 물질을 목록에서 취소(삭제)합니다"
                              >
                                <Undo2 className="h-3 w-3" />
                                <span>등록 취소</span>
                              </button>
                            ))}
                        </div>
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
