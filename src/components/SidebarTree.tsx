import { useState } from 'react';
import {
  AlertOctagon,
  BarChart3,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Clock,
  Database,
  FlaskConical,
  History,
  ListChecks,
  PieChart,
  Plus,
  RefreshCw,
  Scale,
  ShieldAlert,
  Users,
  X,
} from 'lucide-react';
import type { ActiveMenuKey } from '../types/ehs';

interface SidebarTreeProps {
  activeMenu: ActiveMenuKey;
  onSelectMenu: (key: ActiveMenuKey) => void;
  counts: {
    totalChemicals: number;
    hazardousChemicals: number;
    recentChemicals: number;
    totalEmployees: number;
    expiringEmployees: number;
    expiredOrMissingEmployees: number;
    retestEmployees: number;
    unreadLawUpdates: number;
  };
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenAddChemical: () => void;
}

interface TreeGroup {
  id: string;
  label: string;
  items: {
    key: ActiveMenuKey;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    count?: number;
    tone?: 'default' | 'warning' | 'danger';
  }[];
}

export function SidebarTree({
  activeMenu,
  onSelectMenu,
  counts,
  mobileOpen,
  onCloseMobile,
  onOpenAddChemical,
}: SidebarTreeProps) {
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    chemicals: true,
    checkups: true,
    stats: true,
    laws: true,
    architecture: true,
  });

  const toggleGroup = (id: string) => {
    setExpandedGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const groups: TreeGroup[] = [
    {
      id: 'chemicals',
      label: '화학물질 정보',
      items: [
        { key: 'chem-list', label: '물질목록', icon: FlaskConical, count: counts.totalChemicals },
        { key: 'chem-hazardous', label: '위험물질', icon: ShieldAlert, count: counts.hazardousChemicals, tone: 'warning' },
        { key: 'chem-recent', label: '최근 조회', icon: History, count: counts.recentChemicals },
      ],
    },
    {
      id: 'checkups',
      label: '건강검진 관리',
      items: [
        { key: 'checkup-all', label: '검진 대상자', icon: Users, count: counts.totalEmployees },
        { key: 'checkup-expiring', label: '검진 만료 예정자', icon: Clock, count: counts.expiringEmployees, tone: 'warning' },
        { key: 'checkup-expired', label: '검진 만료자', icon: AlertOctagon, count: counts.expiredOrMissingEmployees, tone: 'danger' },
        { key: 'checkup-retest', label: '재진단 대상자', icon: RefreshCw, count: counts.retestEmployees, tone: 'warning' },
      ],
    },
    {
      id: 'stats',
      label: '통계',
      items: [
        { key: 'stats-exposure', label: '물질별 노출인원', icon: BarChart3 },
        { key: 'stats-checkup', label: '검진 현황', icon: PieChart },
      ],
    },
    {
      id: 'laws',
      label: '법령 및 규제정보',
      items: [
        {
          key: 'law-osh',
          label: '산업안전보건법 법령',
          icon: Scale,
          count: counts.unreadLawUpdates > 0 ? counts.unreadLawUpdates : undefined,
          tone: counts.unreadLawUpdates > 0 ? 'warning' : 'default',
        },
      ],
    },
    {
      id: 'architecture',
      label: '시스템 설계서',
      items: [
        { key: 'system-erd', label: 'DB ERD · 테이블', icon: Database },
        { key: 'system-api', label: 'API · 흐름도 · 명세', icon: BookOpen },
      ],
    },
  ];

  const renderContent = () => (
    <nav aria-label="주 메뉴" className="flex h-full flex-col bg-white">
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 lg:hidden">
        <span className="text-sm font-bold text-slate-900">EHS 메뉴 탐색</span>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="메뉴 닫기"
          className="rounded-md p-1 text-slate-500 hover:bg-slate-100"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Quick jump to Integrated Search & Add Chemical */}
      <div className="border-b border-slate-100 p-3 space-y-1.5">
        <button
          type="button"
          onClick={() => {
            onSelectMenu('integrated-search');
            onCloseMobile();
          }}
          className={`flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-xs font-semibold transition-colors ${
            activeMenu === 'integrated-search'
              ? 'bg-blue-600 text-white'
              : 'bg-slate-100 text-slate-800 hover:bg-slate-200/70'
          }`}
        >
          <ListChecks className="h-4 w-4 shrink-0" />
          <span className="truncate">MSDS · 검진 통합 조회</span>
        </button>
        <button
          type="button"
          onClick={() => {
            onOpenAddChemical();
            onCloseMobile();
          }}
          className="flex w-full items-center gap-2.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-left text-xs font-medium text-slate-700 hover:border-blue-500 hover:text-blue-700 transition-colors"
        >
          <Plus className="h-3.5 w-3.5 shrink-0 text-blue-600" />
          <span className="truncate">신규 화학물질 등록</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
        {groups.map((group) => {
          const isOpen = expandedGroups[group.id];
          return (
            <div key={group.id}>
              <button
                type="button"
                onClick={() => toggleGroup(group.id)}
                aria-expanded={isOpen}
                className="flex w-full items-center gap-1.5 rounded px-1.5 py-1 text-left text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
              >
                {isOpen ? (
                  <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                ) : (
                  <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                )}
                <span className="truncate">{group.label}</span>
              </button>

              {isOpen && (
                <ul className="mt-1 space-y-0.5 pl-2">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeMenu === item.key;
                    const countTone =
                      item.tone === 'danger'
                        ? 'text-red-600 font-semibold'
                        : item.tone === 'warning'
                          ? 'text-orange-600 font-semibold'
                          : 'text-slate-400';

                    return (
                      <li key={item.key}>
                        <button
                          type="button"
                          onClick={() => {
                            onSelectMenu(item.key);
                            onCloseMobile();
                          }}
                          className={`flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-2 text-xs transition-colors ${
                            isActive
                              ? 'bg-blue-50 font-semibold text-blue-700'
                              : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                          }`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <Icon
                              className={`h-3.5 w-3.5 shrink-0 ${
                                isActive ? 'text-blue-600' : 'text-slate-400'
                              }`}
                            />
                            <span className="truncate">{item.label}</span>
                          </span>
                          {item.count !== undefined && (
                            <span
                              className={`font-mono text-[11px] tabular-nums shrink-0 ${
                                isActive ? 'text-blue-700' : countTone
                              }`}
                            >
                              {item.count}
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </nav>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-slate-200 bg-white">
        <div className="sticky top-14 h-[calc(100vh-3.5rem)]">{renderContent()}</div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] border-r border-slate-200 bg-white shadow-xl">
            {renderContent()}
          </aside>
        </div>
      )}
    </>
  );
}
