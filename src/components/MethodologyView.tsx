import React from 'react';
import { AlertCircle, Cpu, Lock, Scale } from 'lucide-react';
import modelReport from '../../ml/model_report.json';

export const MethodologyView: React.FC = () => {
  const m = modelReport.test_metrics;
  const b = modelReport.baseline_keyword_rule;
  const cm = m.confusion_matrix;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 sm:p-6 shadow-xl">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-300">
            <Cpu className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Model Methodology, Validation &amp; Limitations</h1>
            <p className="text-xs sm:text-sm text-slate-400">
              Transparent architecture, reproducible scikit-learn benchmarks, and honest security boundaries.
            </p>
          </div>
        </div>
      </div>

      {/* Hybrid Architecture */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 space-y-3">
          <h2 className="flex items-center gap-2 text-base font-bold text-white">
            <Scale className="h-4 w-4 text-cyan-400" />
            Hybrid Risk Scoring (0–100)
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            PhishLens combines two complementary layers entirely inside your browser:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-slate-300">
            <li>
              <strong>Deterministic Cybersecurity Heuristics (70% weight):</strong> Inspects URL syntax for{' '}
              <code>@</code> userinfo traps, raw IP hosts, Punycode/IDN homographs, high-abuse TLDs, nested
              subdomains, brand typosquatting (Levenshtein distance &le; 2), and text cues for urgency,
              credential requests, and financial lures.
            </li>
            <li>
              <strong>In-Browser ML Classifier (30% weight):</strong> A{' '}
              <code>{modelReport.model_type}</code> model trained offline in Python and exported as static JSON
              weights for zero-dependency TypeScript inference.
            </li>
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 space-y-3">
          <h2 className="flex items-center gap-2 text-base font-bold text-white">
            <Lock className="h-4 w-4 text-emerald-400" />
            Privacy &amp; Safety Guarantees
          </h2>
          <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-slate-300">
            <li>Never sends URLs, email text, or SMS messages to any external API or database.</li>
            <li>Never fetches, resolves, or visits supplied URLs—all URL inspection is pure text parsing.</li>
            <li>Never executes scripts, HTML, or attachments; inputs are sanitized and defanged.</li>
            <li>Analysis history is stored only in your browser&apos;s local storage and can be cleared anytime.</li>
          </ul>
        </div>
      </div>

      {/* Validation Metrics */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 sm:p-6 space-y-4">
        <h2 className="text-base font-bold text-white">
          Reproducible ML Validation Metrics ({modelReport.dataset_size}-Sample Balanced Corpus: {modelReport.train_size} Train / {modelReport.test_size} Held-Out Test)
        </h2>

        <div className="grid gap-3 sm:grid-cols-5">
          {[
            { label: 'Accuracy', value: `${(m.accuracy * 100).toFixed(1)}%` },
            { label: 'Precision', value: `${(m.precision * 100).toFixed(1)}%` },
            { label: 'Recall', value: `${(m.recall * 100).toFixed(1)}%` },
            { label: 'F1 Score', value: `${(m.f1_score * 100).toFixed(1)}%` },
            { label: 'ROC-AUC', value: `${(m.roc_auc * 100).toFixed(1)}%` },
          ].map((stat) => (
            <div key={stat.label} className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5 text-center">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">{stat.label}</p>
              <p className="mt-1 text-xl font-extrabold text-cyan-300 tabular-nums">{stat.value}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <h3 className="text-sm font-semibold text-slate-200 mb-2">
              Test Split Confusion Matrix (n = {modelReport.test_size})
            </h3>
            <div className="grid grid-cols-2 gap-2 text-center text-xs">
              <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/30 p-3">
                <p className="text-slate-400">True Negative (Legitimate)</p>
                <p className="text-lg font-bold text-emerald-300">{cm.tn}</p>
              </div>
              <div className="rounded-lg bg-amber-500/10 border border-amber-500/30 p-3">
                <p className="text-slate-400">False Positive</p>
                <p className="text-lg font-bold text-amber-300">{cm.fp}</p>
              </div>
              <div className="rounded-lg bg-rose-500/10 border border-rose-500/30 p-3">
                <p className="text-slate-400">False Negative</p>
                <p className="text-lg font-bold text-rose-300">{cm.fn}</p>
              </div>
              <div className="rounded-lg bg-cyan-500/10 border border-cyan-500/30 p-3">
                <p className="text-slate-400">True Positive (Phishing)</p>
                <p className="text-lg font-bold text-cyan-300">{cm.tp}</p>
              </div>
            </div>
            <p className="mt-2.5 text-xs text-slate-400">
              5-Fold Stratified Cross-Validation F1: {(modelReport.five_fold_cv_f1_mean * 100).toFixed(1)}% &plusmn;{' '}
              {(modelReport.five_fold_cv_f1_std * 100).toFixed(1)}%
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-2">
            <h3 className="text-sm font-semibold text-slate-200">
              Comparison vs. Simple Keyword Baseline
            </h3>
            <p className="text-xs text-slate-400">{b.description}</p>
            <div className="mt-2 space-y-1.5 text-xs text-slate-300">
              <div className="flex justify-between">
                <span>Baseline Accuracy:</span>
                <span className="font-mono">{(b.accuracy * 100).toFixed(1)}%</span>
              </div>
              <div className="flex justify-between">
                <span>Baseline Precision / Recall:</span>
                <span className="font-mono">
                  {(b.precision * 100).toFixed(1)}% / {(b.recall * 100).toFixed(1)}%
                </span>
              </div>
              <div className="flex justify-between font-semibold text-cyan-300">
                <span>Baseline F1 vs. PhishLens ML F1:</span>
                <span className="font-mono">
                  {(b.f1_score * 100).toFixed(1)}% vs. {(m.f1_score * 100).toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Limitations */}
      <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-5 space-y-2.5">
        <h2 className="flex items-center gap-2 text-base font-bold text-amber-200">
          <AlertCircle className="h-4 w-4 text-amber-400" />
          Known Limitations &amp; Uncertainty
        </h2>
        <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-slate-300">
          {modelReport.limitations.map((lim, idx) => (
            <li key={idx}>{lim}</li>
          ))}
        </ul>
      </div>
    </div>
  );
};
