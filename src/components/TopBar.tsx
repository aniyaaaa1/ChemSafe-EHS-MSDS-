import { useEffect, useRef, useState } from 'react';
import { Globe, Loader2, Menu, RefreshCw, Search, SlidersHorizontal, UserCheck, X } from 'lucide-react';
import type { ChemicalMaster, RuleMode } from '../types/ehs';

interface TopBarProps {
  chemicals: ChemicalMaster[];
  selectedChemicalIds: string[];
  onAddChemical: (chemicalId: string) => void;
  onRemoveChemical: (chemicalId: string) => void;
  onSelectSingleChemical: (chemicalId: string) => void;
  onClearChemicals: () => void;
  onOpenMobileSidebar: () => void;
  ruleMode: RuleMode;
  onChangeRuleMode: (mode: RuleMode) => void;
  onLookupExternalChemical: (query: string) => Promise<boolean>;
  isLookingUp: boolean;
  lookupError: string | null;
  onClearLookupError: () => void;
  todayDisplayDate: string;
  todayIsoDate: string;
  retestCount: number;
  onOpenRetestMenu: () => void;
}

export function TopBar({
  chemicals,
  selectedChemicalIds,
  onAddChemical,
  onRemoveChemical,
  onSelectSingleChemical,
  onClearChemicals,
  onOpenMobileSidebar,
  ruleMode,
  onChangeRuleMode,
  onLookupExternalChemical,
  isLookingUp,
  lookupError,
  onClearLookupError,
  todayDisplayDate,
  todayIsoDate,
  retestCount,
  onOpenRetestMenu,
}: TopBarProps) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [highlightIndex, setHighlightIndex] = useState(0);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const searchWrapperRef = useRef<HTMLDivElement>(null);
  const profileWrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const trimmed = query.trim().toLowerCase();

  const suggestions = chemicals.filter((chem) => {
    if (!trimmed) return true;
    return (
      chem.nameKo.toLowerCase().includes(trimmed) ||
      chem.nameEn.toLowerCase().includes(trimmed) ||
      chem.abbr.toLowerCase().includes(trimmed) ||
      chem.casNo.toLowerCase().includes(trimmed) ||
      chem.formula.toLowerCase().includes(trimmed)
    );
  });

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (searchWrapperRef.current && !searchWrapperRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
      if (profileWrapperRef.current && !profileWrapperRef.current.contains(e.target as Node)) {
        setShowProfileMenu(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleSelectSuggestion = (chemicalId: string, multiAdd = false) => {
    if (multiAdd || selectedChemicalIds.length > 0) {
      onAddChemical(chemicalId);
    } else {
      onSelectSingleChemical(chemicalId);
    }
    setQuery('');
    setIsOpen(false);
    setHighlightIndex(0);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setIsOpen(true);
      setHighlightIndex((prev) => Math.min(prev + 1, Math.max(suggestions.length - 1, 0)));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      // Support comma-separated multi-chemical search input (e.g. "HCl, HF")
      if (query.includes(',')) {
        const terms = query
          .split(',')
          .map((t) => t.trim().toLowerCase())
          .filter(Boolean);
        let matchedAny = false;
        terms.forEach((term) => {
          const found = chemicals.find(
            (c) =>
              c.abbr.toLowerCase() === term ||
              c.casNo.toLowerCase() === term ||
              c.nameKo.toLowerCase().includes(term) ||
              c.nameEn.toLowerCase().includes(term)
          );
          if (found) {
            onAddChemical(found.chemicalId);
            matchedAny = true;
          }
        });
        if (matchedAny) {
          setQuery('');
          setIsOpen(false);
        }
        return;
      }
      if (suggestions.length > 0) {
        const picked = suggestions[highlightIndex] ?? suggestions[0];
        handleSelectSuggestion(picked.chemicalId, e.shiftKey);
      } else if (query.trim().length > 0 && !isLookingUp) {
        void onLookupExternalChemical(query.trim()).then((success) => {
          if (success) {
            setQuery('');
            setIsOpen(false);
          }
        });
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    } else if (e.key === 'Backspace' && query === '' && selectedChemicalIds.length > 0) {
      onRemoveChemical(selectedChemicalIds[selectedChemicalIds.length - 1]);
    }
  };

  const selectedChems = selectedChemicalIds
    .map((id) => chemicals.find((c) => c.chemicalId === id))
    .filter((c): c is ChemicalMaster => Boolean(c));

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
      <div className="flex h-14 items-center justify-between gap-4 px-4 lg:gap-8 lg:px-6">
        {/* Zone 1: Brand Wordmark + Mobile Sidebar Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            aria-label="메뉴 열기"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 text-slate-700 hover:bg-slate-100 lg:hidden"
          >
            <Menu className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onSelectSingleChemical('CHEM-001')}
            className="text-left text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 hover:text-blue-700 transition-colors"
          >
            ChemSafe EHS
          </button>
        </div>

        {/* Zone 2: Center Integrated Search (Chemical Name, CAS No., Abbr, EN/KO + Multi-search) */}
        <div ref={searchWrapperRef} className="relative flex-1 max-w-2xl">
          <div
            onClick={() => {
              inputRef.current?.focus();
              setIsOpen(true);
            }}
            className={`flex min-h-9 w-full items-center gap-1.5 rounded-md border bg-slate-50 px-2.5 py-1 transition-colors ${
              isOpen ? 'border-blue-600 bg-white ring-2 ring-blue-600/15' : 'border-slate-300 hover:border-slate-400'
            }`}
          >
            <Search className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />

            {selectedChems.length > 0 && (
              <div className="flex items-center gap-1 overflow-x-auto max-w-[45%] shrink-0">
                {selectedChems.map((chem) => (
                  <span
                    key={chem.chemicalId}
                    className="inline-flex items-center gap-1 rounded bg-blue-50 border border-blue-200 px-1.5 py-0.5 text-xs font-medium text-blue-800 whitespace-nowrap shrink-0"
                  >
                    <span className="font-mono">{chem.abbr}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveChemical(chem.chemicalId);
                      }}
                      aria-label={`${chem.nameKo} 검색 제외`}
                      className="text-blue-600 hover:text-blue-900"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <input
              ref={inputRef}
              type="text"
              value={query}
              onFocus={() => setIsOpen(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                setIsOpen(true);
                setHighlightIndex(0);
                if (lookupError) onClearLookupError();
              }}
              onKeyDown={handleKeyDown}
              placeholder={
                selectedChems.length > 0
                  ? '추가 물질 검색 (예: HF, 황산, 7664-93-9)...'
                  : '화학물질명, CAS No., 약어, 영문명 검색 (예: HCl, Hydrochloric Acid, 염산)'
              }
              className="w-full min-w-[120px] bg-transparent text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              aria-label="화학물질 통합 검색"
            />

            {(query || selectedChems.length > 0) && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setQuery('');
                  onClearChemicals();
                }}
                className="text-xs text-slate-400 hover:text-slate-700 whitespace-nowrap shrink-0 px-1"
              >
                초기화
              </button>
            )}
          </div>

          {/* Autocomplete Dropdown */}
          {isOpen && (
            <div className="absolute left-0 right-0 top-full z-50 mt-1.5 max-h-80 overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg">
              <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-3 py-1.5 text-[11px] text-slate-500">
                <span>
                  검색 결과 <strong className="font-mono tabular-nums text-slate-800">{suggestions.length}</strong>건 · 클릭 시 다중 검색 추가
                </span>
                <span className="hidden sm:inline">쉼표(,)로 다중 입력 가능</span>
              </div>

              {suggestions.length === 0 ? (
                <div className="px-4 py-4 text-center text-xs text-slate-500">
                  등록된 사내 물질목록에 일치하는 항목이 없습니다. 아래 버튼으로 전체 화학물질(KOSHA MSDS · 독성정보)을 실시간 조회할 수 있습니다.
                </div>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {suggestions.map((chem, idx) => {
                    const isSelected = selectedChemicalIds.includes(chem.chemicalId);
                    const isActive = idx === highlightIndex;
                    return (
                      <li key={chem.chemicalId}>
                        <button
                          type="button"
                          onClick={() => handleSelectSuggestion(chem.chemicalId, true)}
                          className={`flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors ${
                            isActive ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 text-sm font-medium text-slate-900">
                              <span className="font-mono text-xs font-semibold text-blue-700">{chem.abbr}</span>
                              <span className="truncate">{chem.nameKo}</span>
                            </div>
                            <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-500">
                              <span className="truncate">{chem.nameEn}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">CAS {chem.casNo}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {chem.isSpecialManaged && (
                              <span className="text-[11px] font-medium text-red-700">특별관리</span>
                            )}
                            {isSelected ? (
                              <span className="rounded bg-blue-600 px-2 py-0.5 text-[11px] font-medium text-white">
                                선택됨
                              </span>
                            ) : (
                              <span className="rounded border border-slate-200 px-2 py-0.5 text-[11px] text-slate-600">
                                + 추가
                              </span>
                            )}
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}

              {query.trim().length > 0 && (
                <div className="border-t border-slate-200 bg-slate-50 p-2">
                  <button
                    type="button"
                    disabled={isLookingUp}
                    onClick={() => {
                      void onLookupExternalChemical(query.trim()).then((success) => {
                        if (success) {
                          setQuery('');
                          setIsOpen(false);
                        }
                      });
                    }}
                    className="flex w-full items-center justify-between gap-2 rounded-md border border-blue-200 bg-blue-50 px-3 py-2 text-left text-xs font-semibold text-blue-800 hover:bg-blue-100 disabled:opacity-60 transition-colors"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      {isLookingUp ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0 text-blue-700" />
                      ) : (
                        <Globe className="h-3.5 w-3.5 shrink-0 text-blue-700" />
                      )}
                      <span className="truncate">
                        {isLookingUp
                          ? `'${query.trim()}' KOSHA MSDS · 독성정보 조회 중...`
                          : `'${query.trim()}' KOSHA MSDS · 독성정보 전체 DB 실시간 조회`}
                      </span>
                    </span>
                    <span className="text-[11px] font-medium text-blue-700 whitespace-nowrap shrink-0">
                      Enter / 클릭
                    </span>
                  </button>
                  {lookupError && (
                    <p className="mt-1.5 px-1 text-[11px] text-red-600">{lookupError}</p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Zone 3: Right Retest Quick Trigger + Live Date & Safety Manager Profile */}
        <div ref={profileWrapperRef} className="relative flex items-center gap-2 shrink-0">
          {retestCount > 0 && (
            <button
              type="button"
              onClick={onOpenRetestMenu}
              className="hidden md:inline-flex items-center gap-1.5 rounded-md border border-orange-200 bg-orange-50 px-2.5 py-1.5 text-xs font-semibold text-orange-800 hover:bg-orange-100 transition-colors whitespace-nowrap shrink-0"
              title="재진단 필요 대상자 목록으로 이동"
            >
              <RefreshCw className="h-3.5 w-3.5 text-orange-600" />
              <span>재진단 대상</span>
              <span className="font-mono tabular-nums">{retestCount}명</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowProfileMenu((prev) => !prev)}
            className="flex items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
            title="금일 기준일 및 안전보건관리자 정보"
          >
            <span className="font-mono tabular-nums text-slate-600">{todayDisplayDate}</span>
            <span className="text-slate-300" aria-hidden="true">|</span>
            <span className="hidden sm:inline text-slate-500">안전보건관리자</span>
            <span className="font-semibold text-slate-900">박은서</span>
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 top-full z-50 mt-1.5 w-80 rounded-lg border border-slate-200 bg-white p-4 shadow-lg">
              <div className="flex items-start gap-3 border-b border-slate-100 pb-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-blue-50 text-blue-700">
                  <UserCheck className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">박은서 · 안전보건관리자</p>
                  <p className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
                    EHS 환경안전보건팀 · 기준일 {todayIsoDate}
                  </p>
                </div>
              </div>

              <div className="pt-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-2">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-slate-500" />
                  <span>유효기간 임박(노란색) 판정 기준</span>
                </div>
                <div className="space-y-1.5">
                  <button
                    type="button"
                    onClick={() => onChangeRuleMode('STANDARD_180')}
                    className={`w-full rounded-md border px-3 py-2 text-left text-xs transition-colors ${
                      ruleMode === 'STANDARD_180'
                        ? 'border-blue-600 bg-blue-50 text-blue-900'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="font-semibold">표준 실무형 (6개월 이하 임박)</div>
                    <div className="mt-0.5 text-[11px] text-slate-500">
                      정상(&gt;180일) · 임박(91~180일) · 3개월 이하(1~90일) · 만료(≤0일)
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeRuleMode('STRICT_365')}
                    className={`w-full rounded-md border px-3 py-2 text-left text-xs transition-colors ${
                      ruleMode === 'STRICT_365'
                        ? 'border-blue-600 bg-blue-50 text-blue-900'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="font-semibold">엄격 기준 (잔여 1년 미만 임박)</div>
                    <div className="mt-0.5 text-[11px] text-slate-500">
                      유효기간 1년 기준 365일 미만 시 노란색 모니터링 적용
                    </div>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
