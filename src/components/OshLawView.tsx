import { useState } from 'react';
import {
  ArrowUpRight,
  BellRing,
  BookMarked,
  Check,
  CheckCheck,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  RefreshCw,
  Scale,
  Search,
} from 'lucide-react';
import type { ActiveMenuKey, OshLawCategory, OshLawItem } from '../types/ehs';

interface OshLawViewProps {
  laws: OshLawItem[];
  readLawIds: string[];
  lastCheckedAt: string;
  onMarkLawRead: (lawId: string) => void;
  onMarkAllLawsRead: () => void;
  onRefreshLawUpdates: () => void;
  onNavigateMenu: (menu: ActiveMenuKey) => void;
}

const CATEGORY_TABS: { key: 'ALL' | 'NEW_ONLY' | OshLawCategory; label: string }[] = [
  { key: 'ALL', label: '전체 법령' },
  { key: 'NEW_ONLY', label: '신규 개정·업데이트' },
  { key: 'CHECKUP', label: '특수건강검진' },
  { key: 'MSDS_CHEM', label: 'MSDS·화학물질' },
  { key: 'CONTRACTOR_ADMIN', label: '도급·관리자 직무' },
];

export function OshLawView({
  laws,
  readLawIds,
  lastCheckedAt,
  onMarkLawRead,
  onMarkAllLawsRead,
  onRefreshLawUpdates,
  onNavigateMenu,
}: OshLawViewProps) {
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | 'NEW_ONLY' | OshLawCategory>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    laws
      .filter((l) => l.updateStatus !== 'ACTIVE')
      .slice(0, 2)
      .forEach((l) => {
        initial[l.id] = true;
      });
    return initial;
  });

  const newOrAmendedLaws = laws.filter((l) => l.updateStatus !== 'ACTIVE');
  const unreadNewLaws = newOrAmendedLaws.filter((l) => !readLawIds.includes(l.id));

  const filteredLaws = laws.filter((law) => {
    if (categoryFilter === 'NEW_ONLY') {
      if (law.updateStatus === 'ACTIVE') return false;
    } else if (categoryFilter !== 'ALL' && law.category !== categoryFilter) {
      return false;
    }

    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    return (
      law.articleNo.toLowerCase().includes(q) ||
      law.lawName.toLowerCase().includes(q) ||
      law.title.toLowerCase().includes(q) ||
      law.summary.toLowerCase().includes(q) ||
      law.fullClause.toLowerCase().includes(q) ||
      law.ehsActionGuide.toLowerCase().includes(q)
    );
  });

  const toggleExpand = (law: OshLawItem) => {
    setExpandedIds((prev) => ({ ...prev, [law.id]: !prev[law.id] }));
    if (law.updateStatus !== 'ACTIVE' && !readLawIds.includes(law.id)) {
      onMarkLawRead(law.id);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header Panel */}
      <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-700">
            <Scale className="h-4 w-4" />
            <span>산업안전보건법 · 시행규칙 · 고용노동부 고시 통합 법령집</span>
          </div>
          <h1 className="mt-1 text-lg font-bold text-slate-900">
            산업안전보건법 법령 및 신규 개정 업데이트 현황
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            MSDS·특수건강검진·도급인 출입통제 관련 핵심 법령 조문과 최근 개정·시행 예정 사항을 실시간으로 확인합니다.{' '}
            <span className="font-mono tabular-nums text-slate-600">
              (최종 확인: {lastCheckedAt})
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {unreadNewLaws.length > 0 && (
            <button
              type="button"
              onClick={onMarkAllLawsRead}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              <CheckCheck className="h-3.5 w-3.5 text-emerald-600" />
              <span>신규 알림 모두 읽음 ({unreadNewLaws.length})</span>
            </button>
          )}

          <button
            type="button"
            onClick={onRefreshLawUpdates}
            className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>법령 개정 업데이트 확인</span>
          </button>

          <a
            href="https://www.law.go.kr/법령/산업안전보건법"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:border-blue-600 hover:text-blue-700 transition-colors whitespace-nowrap"
          >
            <span>국가법령정보센터</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Unread Update Notice Banner */}
      {unreadNewLaws.length > 0 && (
        <div className="flex flex-col gap-2 rounded-lg border border-orange-200 bg-orange-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5 text-xs text-orange-900">
            <BellRing className="h-4 w-4 shrink-0 text-orange-600 mt-0.5" />
            <div>
              <span className="font-bold">
                미확인 개정·업데이트 법령 {unreadNewLaws.length}건이 있습니다:
              </span>{' '}
              <span>{unreadNewLaws.map((l) => l.articleNo).join(', ')}</span>
              <span className="block sm:inline sm:ml-1 text-orange-800">
                — 조문을 펼쳐 실무 적용 포인트를 확인하세요.
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setCategoryFilter('NEW_ONLY')}
            className="self-start sm:self-center rounded bg-orange-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-orange-700 whitespace-nowrap shrink-0"
          >
            업데이트만 보기
          </button>
        </div>
      )}

      {/* Search & Category Toolbar */}
      <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="조문번호(제130조, 제114조), MSDS, 특수건강검진, 도급 검색..."
            className="w-full rounded-md border border-slate-300 bg-slate-50 py-1.5 pl-9 pr-3 text-xs sm:text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORY_TABS.map((tab) => {
            const isActive = categoryFilter === tab.key;
            const badgeCount =
              tab.key === 'NEW_ONLY'
                ? newOrAmendedLaws.length
                : tab.key === 'ALL'
                  ? laws.length
                  : laws.filter((l) => l.category === tab.key).length;

            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setCategoryFilter(tab.key)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900'
                }`}
              >
                {tab.label} ({badgeCount})
              </button>
            );
          })}
        </div>
      </div>

      {/* Laws Accordion List */}
      <div className="space-y-3">
        {filteredLaws.length === 0 ? (
          <div className="rounded-lg border border-slate-200 bg-white p-10 text-center text-xs text-slate-500">
            검색 조건에 일치하는 산업안전보건법 조문이 없습니다.
          </div>
        ) : (
          filteredLaws.map((law) => {
            const isExpanded = Boolean(expandedIds[law.id]);
            const isUpdateItem = law.updateStatus !== 'ACTIVE';
            const isUnread = isUpdateItem && !readLawIds.includes(law.id);

            return (
              <article
                key={law.id}
                className={`rounded-lg border bg-white transition-colors ${
                  isUnread ? 'border-orange-300' : 'border-slate-200'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleExpand(law)}
                  aria-expanded={isExpanded}
                  className="flex w-full items-start justify-between gap-4 p-4 text-left hover:bg-slate-50/70 transition-colors"
                >
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono font-bold text-blue-700">{law.articleNo}</span>
                      <span className="text-slate-300" aria-hidden="true">|</span>
                      <span className="text-slate-500">{law.lawName}</span>

                      {law.updateStatus === 'NEW_UPDATE' && (
                        <span className="rounded border border-orange-300 bg-orange-50 px-1.5 py-0.5 text-[11px] font-semibold text-orange-800">
                          신규 개정·시행
                        </span>
                      )}
                      {law.updateStatus === 'AMENDED_SOON' && (
                        <span className="rounded border border-blue-300 bg-blue-50 px-1.5 py-0.5 text-[11px] font-semibold text-blue-800">
                          시행 예정 업데이트
                        </span>
                      )}
                      {isUnread && (
                        <span className="text-[11px] font-bold text-red-600">• NEW</span>
                      )}
                    </div>

                    <h2 className="text-sm sm:text-base font-bold text-slate-900">
                      {law.title}
                    </h2>
                    <p className="text-xs leading-relaxed text-slate-600">{law.summary}</p>
                  </div>

                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <div className="text-right font-mono text-[11px] tabular-nums text-slate-500">
                      <div>개정 {law.revisionDate}</div>
                      <div>시행 {law.effectiveDate}</div>
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="h-4 w-4 text-slate-400" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-slate-400" />
                    )}
                  </div>
                </button>

                {isExpanded && (
                  <div className="border-t border-slate-200 bg-slate-50/70 p-4 space-y-3 text-xs">
                    <div className="rounded-md border border-slate-200 bg-white p-3.5">
                      <div className="flex items-center gap-1.5 font-semibold text-slate-800 mb-1.5">
                        <BookMarked className="h-3.5 w-3.5 text-slate-500" />
                        <span>법령 조문 및 핵심 내용</span>
                      </div>
                      <p className="whitespace-pre-line leading-relaxed text-slate-700">
                        {law.fullClause}
                      </p>
                    </div>

                    <div className="rounded-md border border-blue-200 bg-blue-50/70 p-3.5">
                      <div className="font-semibold text-blue-900 mb-1">
                        EHS 현장 실무 적용 포인트 (안전보건관리자 박은서 체크)
                      </div>
                      <p className="leading-relaxed text-blue-800">{law.ehsActionGuide}</p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {law.relatedMenu && law.relatedActionLabel && (
                          <button
                            type="button"
                            onClick={() => onNavigateMenu(law.relatedMenu!)}
                            className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:border-blue-600 hover:text-blue-700 transition-colors"
                          >
                            <span>{law.relatedActionLabel}</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <a
                          href={law.lawUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-blue-600 hover:text-blue-700 transition-colors"
                        >
                          <span>법제처 원문 보기</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </div>

                      {isUpdateItem && (
                        <button
                          type="button"
                          onClick={() => onMarkLawRead(law.id)}
                          disabled={!isUnread}
                          className={`inline-flex items-center gap-1 rounded px-2.5 py-1.5 text-xs font-medium transition-colors ${
                            isUnread
                              ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                              : 'bg-slate-200 text-slate-500 cursor-default'
                          }`}
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>{isUnread ? '업데이트 확인 완료' : '확인 완료됨'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
