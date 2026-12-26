import React, { useState } from 'react';
import { BookOpen, Eye, EyeOff, Play } from 'lucide-react';
import { SAMPLE_FIXTURES, SampleFixture } from '../data/sampleFixtures';

interface EducationalExamplesProps {
  onTestInScanner: (fixture: SampleFixture) => void;
}

export const EducationalExamples: React.FC<EducationalExamplesProps> = ({ onTestInScanner }) => {
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 sm:p-6 shadow-xl">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-300">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Interactive Phishing Awareness Examples</h1>
            <p className="text-xs sm:text-sm text-slate-400">
              Practice spotting real-world social engineering and URL tricks using safe, 100% synthetic fixtures.
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {SAMPLE_FIXTURES.map((item) => {
          const revealed = !!revealedIds[item.id];
          const isPhish = item.category.startsWith('Phishing');
          return (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/70 p-5 shadow-lg"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase ${
                      isPhish
                        ? 'border-rose-500/40 bg-rose-500/15 text-rose-200'
                        : 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
                    }`}
                  >
                    {item.category}
                  </span>
                  <span className="rounded bg-slate-800 px-2 py-0.5 text-[11px] font-mono uppercase text-slate-300">
                    {item.mode}
                  </span>
                </div>

                <h2 className="text-base font-bold text-white">{item.title}</h2>

                <pre className="whitespace-pre-wrap break-all rounded-xl border border-slate-800 bg-slate-950 p-3 font-mono text-xs text-slate-200">
                  {item.input}
                </pre>

                {revealed && (
                  <div className="space-y-2 rounded-xl border border-cyan-500/25 bg-cyan-500/5 p-3.5 text-xs sm:text-sm text-slate-200">
                    <p>
                      <strong className="text-cyan-300">Why it&apos;s {isPhish ? 'suspicious' : 'safe'}:</strong>{' '}
                      {item.explanation}
                    </p>
                    <p className="text-slate-300">
                      <strong className="text-cyan-300">Defense takeaway:</strong> {item.takeaway}
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 pt-3 border-t border-slate-800/80">
                <button
                  type="button"
                  onClick={() => toggleReveal(item.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 transition-colors"
                >
                  {revealed ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  {revealed ? 'Hide Explanation' : 'Reveal Red Flags'}
                </button>
                <button
                  type="button"
                  onClick={() => onTestInScanner(item)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500/20 border border-cyan-500/40 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/30 transition-colors"
                >
                  <Play className="h-3.5 w-3.5" />
                  Run in Scanner
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
