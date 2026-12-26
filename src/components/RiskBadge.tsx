import React from 'react';
import { RiskLevel } from '../engine/types';

export const LEVEL_STYLES: Record<
  RiskLevel,
  { badge: string; bar: string; text: string; label: string }
> = {
  low: {
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
    bar: 'bg-emerald-400',
    text: 'text-emerald-300',
    label: 'Low Risk',
  },
  moderate: {
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
    bar: 'bg-amber-400',
    text: 'text-amber-300',
    label: 'Moderate Risk',
  },
  high: {
    badge: 'bg-orange-500/15 text-orange-300 border-orange-500/40',
    bar: 'bg-orange-400',
    text: 'text-orange-300',
    label: 'High Risk',
  },
  critical: {
    badge: 'bg-rose-500/15 text-rose-300 border-rose-500/40',
    bar: 'bg-rose-500',
    text: 'text-rose-300',
    label: 'Critical Risk',
  },
};

export const RiskBadge: React.FC<{ level: RiskLevel }> = ({ level }) => {
  const style = LEVEL_STYLES[level];
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide ${style.badge}`}
    >
      {style.label}
    </span>
  );
};
