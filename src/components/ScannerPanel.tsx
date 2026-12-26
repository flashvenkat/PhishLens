import React, { useState } from 'react';
import { Link2, MailWarning, Search, Shield, Sparkles, Trash2 } from 'lucide-react';
import { AnalysisMode, RiskReport } from '../engine/types';
import { SAMPLE_FIXTURES } from '../data/sampleFixtures';
import { RiskReportView } from './RiskReportView';

interface ScannerPanelProps {
  mode: AnalysisMode;
  inputValue: string;
  onChangeInput: (val: string) => void;
  useMl: boolean;
  onToggleMl: (val: boolean) => void;
  onAnalyze: () => void;
  error: string | null;
  report: RiskReport | null;
}

export const ScannerPanel: React.FC<ScannerPanelProps> = ({
  mode,
  inputValue,
  onChangeInput,
  useMl,
  onToggleMl,
  onAnalyze,
  error,
  report,
}) => {
  const [showSamples, setShowSamples] = useState(true);
  const samples = SAMPLE_FIXTURES.filter((s) => s.mode === mode);
  const isUrl = mode === 'url';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAnalyze();
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 sm:p-6 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-300">
              {isUrl ? <Link2 className="h-5 w-5" /> : <MailWarning className="h-5 w-5" />}
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">
                {isUrl ? 'Suspicious URL Analyzer' : 'Email & SMS Message Analyzer'}
              </h1>
              <p className="text-xs sm:text-sm text-slate-400">
                {isUrl
                  ? 'Paste any link to inspect lookalike domains, homographs, @ traps, and TLD risk—never visited or fetched.'
                  : 'Paste email or SMS text to detect urgency, impersonation, financial lures, and embedded URLs locally.'}
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
            <Shield className="h-3.5 w-3.5" />
            Offline &amp; Private
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="phishlens-input" className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
              {isUrl ? 'URL to Inspect (Text Only)' : 'Email or SMS Content to Inspect'}
            </label>
            {isUrl ? (
              <input
                id="phishlens-input"
                type="text"
                value={inputValue}
                onChange={(e) => onChangeInput(e.target.value)}
                placeholder="e.g., http://paypa1-security-update.tk/login/verify"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 font-mono text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/30"
              />
            ) : (
              <textarea
                id="phishlens-input"
                rows={5}
                value={inputValue}
                onChange={(e) => onChangeInput(e.target.value)}
                placeholder="Paste the suspicious email or SMS text here..."
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/30"
              />
            )}
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-200"
            >
              {error}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-xs sm:text-sm text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={useMl}
                onChange={(e) => onToggleMl(e.target.checked)}
                className="h-4 w-4 rounded border-slate-600 bg-slate-900 text-cyan-500 focus:ring-cyan-400"
              />
              <Sparkles className="h-4 w-4 text-cyan-400" />
              Enable browser-side ML classifier (TF-IDF + Logistic Regression)
            </label>

            <div className="flex items-center gap-2">
              {inputValue && (
                <button
                  type="button"
                  onClick={() => onChangeInput('')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-700 transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                  Clear
                </button>
              )}
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-300 transition-colors"
              >
                <Search className="h-4 w-4" />
                Analyze {isUrl ? 'URL' : 'Message'}
              </button>
            </div>
          </div>
        </form>

        {/* Quick Safe Synthetic Fixtures */}
        <div className="mt-5 border-t border-slate-800 pt-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Try Safe Synthetic Test Samples
            </span>
            <button
              type="button"
              onClick={() => setShowSamples((v) => !v)}
              className="text-xs text-cyan-400 hover:text-cyan-300"
            >
              {showSamples ? 'Hide samples' : 'Show samples'}
            </button>
          </div>
          {showSamples && (
            <div className="mt-2.5 flex flex-wrap gap-2">
              {samples.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => onChangeInput(sample.input)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    sample.category.startsWith('Phishing')
                      ? 'border-rose-500/30 bg-rose-500/10 text-rose-200 hover:bg-rose-500/20'
                      : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200 hover:bg-emerald-500/20'
                  }`}
                >
                  {sample.title}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {report && <RiskReportView report={report} />}
    </div>
  );
};
