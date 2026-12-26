import React from 'react';
import { History, Trash2, ArrowUpRight } from 'lucide-react';
import { HistoryEntry } from '../engine/types';
import { RiskBadge } from './RiskBadge';

interface HistoryPanelProps {
  entries: HistoryEntry[];
  onLoadEntry: (entry: HistoryEntry) => void;
  onDeleteEntry: (id: string) => void;
  onClearAll: () => void;
}

export const HistoryPanel: React.FC<HistoryPanelProps> = ({
  entries,
  onLoadEntry,
  onDeleteEntry,
  onClearAll,
}) => {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 sm:p-6 shadow-xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-300">
            <History className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Local Analysis History</h1>
            <p className="text-xs sm:text-sm text-slate-400">
              Stored exclusively in your browser&apos;s <code className="text-slate-300">localStorage</code>. Never synced to any remote server.
            </p>
          </div>
        </div>

        {entries.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-200 hover:bg-rose-500/20 transition-colors"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear All History
          </button>
        )}
      </div>

      {entries.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-800 bg-slate-950/40 p-10 text-center">
          <p className="text-sm font-medium text-slate-300">No scans recorded yet.</p>
          <p className="mt-1 text-xs text-slate-500">
            Run a URL or Email/SMS scan and it will appear here for quick review and export.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {entries.map((entry) => (
            <div
              key={entry.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/60 p-4 hover:border-slate-700 transition-colors"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-slate-800 px-2 py-0.5 text-[11px] font-semibold uppercase text-cyan-300">
                    {entry.mode === 'url' ? 'URL' : 'Message'}
                  </span>
                  <RiskBadge level={entry.level} />
                  <span className="text-xs font-mono font-bold text-slate-200">
                    {entry.score}/100
                  </span>
                  <span className="text-xs text-slate-500">
                    {new Date(entry.timestamp).toLocaleString()}
                  </span>
                </div>
                <p className="truncate font-mono text-xs sm:text-sm text-slate-200">
                  {entry.preview}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onLoadEntry(entry)}
                  className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/20 transition-colors"
                >
                  Open Report
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Delete history item"
                  onClick={() => onDeleteEntry(entry.id)}
                  className="rounded-lg border border-slate-800 p-1.5 text-slate-400 hover:border-rose-500/40 hover:text-rose-300 transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
