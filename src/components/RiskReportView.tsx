import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileText,
  Info,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { RiskReport } from '../engine/types';
import { downloadTextFile, reportToMarkdown } from '../engine/reportExport';
import { EvidenceHighlighter } from './EvidenceHighlighter';
import { LEVEL_STYLES, RiskBadge } from './RiskBadge';

interface RiskReportViewProps {
  report: RiskReport;
}

export const RiskReportView: React.FC<RiskReportViewProps> = ({ report }) => {
  const style = LEVEL_STYLES[report.level];

  const handleDownloadJson = () => {
    downloadTextFile(
      `phishlens-report-${report.id}.json`,
      JSON.stringify(report, null, 2),
      'application/json'
    );
  };

  const handleDownloadMarkdown = () => {
    downloadTextFile(
      `phishlens-report-${report.id}.md`,
      reportToMarkdown(report),
      'text/markdown'
    );
  };

  return (
    <section
      aria-label="Risk Assessment Report"
      className="mt-6 space-y-5 rounded-2xl border border-slate-800 bg-slate-900/70 p-5 sm:p-6 shadow-xl"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-xl font-bold text-white">Security Assessment Report</h2>
            <RiskBadge level={report.level} />
          </div>
          <p className="text-xs text-slate-400">
            Report ID: <span className="font-mono text-slate-300">{report.id}</span> ·{' '}
            {new Date(report.timestamp).toLocaleString()}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadMarkdown}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 transition-colors"
          >
            <FileText className="h-3.5 w-3.5 text-cyan-400" />
            Export .MD
          </button>
          <button
            type="button"
            onClick={handleDownloadJson}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 transition-colors"
          >
            <Download className="h-3.5 w-3.5 text-cyan-400" />
            Export .JSON
          </button>
        </div>
      </div>

      {/* Score & Breakdown */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Overall Risk Score
          </p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className={`text-4xl font-extrabold tabular-nums ${style.text}`}>
              {report.score}
            </span>
            <span className="text-sm text-slate-400">/ 100</span>
          </div>
          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className={`h-full transition-all duration-500 ${style.bar}`}
              style={{ width: `${report.score}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Heuristic Engine
          </p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-100 tabular-nums">
              {report.heuristicScore}
            </span>
            <span className="text-xs text-slate-400">/ 100</span>
          </div>
          <p className="mt-2 text-xs text-slate-400">
            {report.findings.filter((f) => f.category !== 'ml-signal').length} deterministic rule(s)
            matched
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Browser ML Classifier
            </p>
            <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
          </div>
          {report.mlScore !== null ? (
            <>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-bold text-slate-100 tabular-nums">
                  {report.mlScore}%
                </span>
                <span className="text-xs text-slate-400">phishing similarity</span>
              </div>
              <p className="mt-2 text-xs text-slate-400">
                Local TF-IDF + Logistic Regression (zero network calls)
              </p>
            </>
          ) : (
            <p className="mt-3 text-sm text-slate-400">ML classifier disabled for this scan.</p>
          )}
        </div>
      </div>

      {/* Highlighted Evidence */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-200">
            Highlighted Evidence (Safe Non-Clickable View)
          </h3>
          <span className="text-xs text-slate-400">
            Defanged: <code className="text-slate-300">{report.defangedInput.slice(0, 60)}{report.defangedInput.length > 60 ? '...' : ''}</code>
          </span>
        </div>
        <EvidenceHighlighter text={report.sanitizedInput} spans={report.allSpans} />
      </div>

      {/* Findings List */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-slate-200">
          Explainable Findings ({report.findings.length})
        </h3>

        {report.findings.length === 0 ? (
          <div className="flex items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-200">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
            <div>
              <p className="font-semibold">No known phishing indicators triggered</p>
              <p className="mt-1 text-xs text-emerald-200/80">
                Our static rules and local ML model did not detect obvious red flags. However,
                novel or context-dependent scams may still exist—always verify unexpected requests.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
            {report.findings.map((finding) => (
              <div
                key={finding.id}
                className="rounded-xl border border-slate-800 bg-slate-950/60 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ShieldAlert className={`h-4 w-4 shrink-0 ${LEVEL_STYLES[finding.severity].text}`} />
                    <span className="font-semibold text-slate-100 text-sm">{finding.title}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <RiskBadge level={finding.severity} />
                    <span className="text-xs font-mono text-slate-400">+{finding.points} pts</span>
                  </div>
                </div>
                <p className="mt-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {finding.description}
                </p>
                {finding.evidence.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                      Evidence:
                    </span>
                    {finding.evidence.map((ev, idx) => (
                      <code
                        key={idx}
                        className="rounded bg-slate-800/90 px-2 py-0.5 text-xs text-cyan-200 border border-slate-700"
                      >
                        {ev}
                      </code>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recommendations */}
      <div className="rounded-xl border border-cyan-500/25 bg-cyan-500/5 p-4">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-cyan-200">
          <AlertTriangle className="h-4 w-4 text-cyan-400" />
          Recommended Safe Actions
        </h3>
        <ul className="mt-2 space-y-1.5 text-xs sm:text-sm text-slate-200 list-disc pl-5">
          {report.recommendations.map((rec, idx) => (
            <li key={idx}>{rec}</li>
          ))}
        </ul>
      </div>

      {/* Uncertainty & Limitations */}
      <div className="flex items-start gap-2.5 rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 text-xs text-slate-400">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
        <p>{report.limitationsNote}</p>
      </div>
    </section>
  );
};
