import React from 'react';
import { EvidenceSpan, RiskLevel } from '../engine/types';

const SPAN_COLORS: Record<RiskLevel, string> = {
  low: 'bg-sky-500/20 text-sky-200 border-b-2 border-sky-400',
  moderate: 'bg-amber-500/25 text-amber-200 border-b-2 border-amber-400',
  high: 'bg-orange-500/25 text-orange-200 border-b-2 border-orange-400',
  critical: 'bg-rose-500/30 text-rose-100 border-b-2 border-rose-400',
};

interface EvidenceHighlighterProps {
  text: string;
  spans: EvidenceSpan[];
}

export const EvidenceHighlighter: React.FC<EvidenceHighlighterProps> = ({ text, spans }) => {
  if (!spans || spans.length === 0) {
    return (
      <pre className="whitespace-pre-wrap break-all rounded-lg border border-slate-800 bg-slate-950/80 p-3.5 font-mono text-xs sm:text-sm text-slate-200">
        {text}
      </pre>
    );
  }

  // Merge overlapping spans conservatively by keeping earliest non-overlapping
  const sorted = [...spans].sort((a, b) => a.start - b.start || b.end - a.end);
  const nonOverlapping: EvidenceSpan[] = [];
  let cursor = 0;
  for (const sp of sorted) {
    if (sp.start >= cursor && sp.end > sp.start && sp.end <= text.length) {
      nonOverlapping.push(sp);
      cursor = sp.end;
    }
  }

  const segments: React.ReactNode[] = [];
  let pos = 0;
  nonOverlapping.forEach((sp, i) => {
    if (sp.start > pos) {
      segments.push(<span key={`plain-${i}`}>{text.slice(pos, sp.start)}</span>);
    }
    segments.push(
      <mark
        key={`span-${i}`}
        title={sp.label}
        className={`rounded px-1 py-0.5 font-semibold ${SPAN_COLORS[sp.severity]}`}
      >
        {text.slice(sp.start, sp.end)}
      </mark>
    );
    pos = sp.end;
  });

  if (pos < text.length) {
    segments.push(<span key="tail">{text.slice(pos)}</span>);
  }

  return (
    <pre className="whitespace-pre-wrap break-all rounded-lg border border-slate-800 bg-slate-950/80 p-3.5 font-mono text-xs sm:text-sm leading-relaxed text-slate-200">
      {segments}
    </pre>
  );
};
