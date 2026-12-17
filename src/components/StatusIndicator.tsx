import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  Clock,
  Flame,
  HelpCircle,
  Skull,
  ShieldAlert,
} from 'lucide-react';
import type { CheckupStatusCode, ChemicalMaster, PlantAccessCode } from '../types/ehs';
import { STATUS_META } from '../utils/checkupStatus';

export function CheckupStatusBadge({
  status,
  remainingDays,
}: {
  status: CheckupStatusCode;
  remainingDays?: number | null;
}) {
  const meta = STATUS_META[status];

  const Icon =
    status === 'NORMAL'
      ? CheckCircle2
      : status === 'EXPIRING_SOON'
        ? Clock
        : status === 'UNDER_3_MONTHS'
          ? AlertTriangle
          : status === 'EXPIRED'
            ? Ban
            : HelpCircle;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-medium whitespace-nowrap shrink-0 ${meta.badgeBg} ${meta.badgeText} ${meta.badgeBorder}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{meta.label}</span>
      {remainingDays !== undefined && remainingDays !== null && (
        <span className="font-mono text-[11px] tabular-nums opacity-85">
          {remainingDays <= 0 ? `(${Math.abs(remainingDays)}일 경과)` : `(D-${remainingDays})`}
        </span>
      )}
    </span>
  );
}

export function PlantAccessBadge({ accessCode }: { accessCode: PlantAccessCode }) {
  if (accessCode === 'RESTRICTED') {
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-red-300 bg-red-600 px-2 py-1 text-xs font-semibold text-white whitespace-nowrap shrink-0">
        <Ban className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        출입 제한
      </span>
    );
  }
  if (accessCode === 'WARNING') {
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-orange-300 bg-orange-50 px-2 py-1 text-xs font-medium text-orange-800 whitespace-nowrap shrink-0">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        조건부 출입
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-800 whitespace-nowrap shrink-0">
      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      출입 가능
    </span>
  );
}

export function GhsDiamondIcon({
  code,
}: {
  code: ChemicalMaster['ghsCodes'][number];
}) {
  const labelMap: Record<ChemicalMaster['ghsCodes'][number], string> = {
    CORROSIVE: '부식성',
    TOXIC: '급성독성',
    FLAMMABLE: '인화성',
    HEALTH_HAZARD: '건강유해성(발암성 등)',
    IRRITANT: '자극성/경고',
  };

  return (
    <div
      title={`GHS: ${labelMap[code]}`}
      className="inline-flex items-center gap-1.5 text-xs text-slate-700"
    >
      <span className="relative flex h-6 w-6 items-center justify-center">
        <span className="absolute h-4 w-4 rotate-45 border-2 border-red-600 bg-white" />
        {code === 'FLAMMABLE' && <Flame className="relative z-10 h-3 w-3 text-slate-900" />}
        {code === 'TOXIC' && <Skull className="relative z-10 h-3 w-3 text-slate-900" />}
        {code === 'CORROSIVE' && <ShieldAlert className="relative z-10 h-3 w-3 text-slate-900" />}
        {code === 'HEALTH_HAZARD' && <AlertTriangle className="relative z-10 h-3 w-3 text-slate-900" />}
        {code === 'IRRITANT' && <span className="relative z-10 text-[10px] font-bold text-slate-900">!</span>}
      </span>
      <span className="text-[11px] font-medium text-slate-600 whitespace-nowrap">
        {labelMap[code]}
      </span>
    </div>
  );
}
