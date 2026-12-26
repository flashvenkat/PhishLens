import React from 'react';
import {
  ArrowRight,
  BookOpen,
  FileCheck2,
  Link2,
  Lock,
  MailWarning,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { NavTab } from './Navbar';

interface OverviewLandingProps {
  onNavigate: (tab: NavTab) => void;
}

export const OverviewLanding: React.FC<OverviewLandingProps> = ({ onNavigate }) => {
  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-cyan-950/40 p-6 sm:p-10 shadow-2xl">
        <div className="max-w-3xl space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1 text-xs font-semibold text-cyan-300">
            <Lock className="h-3.5 w-3.5" />
            Privacy-First · Zero Server Uploads · Open Source
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
            Inspect suspicious links &amp; messages <span className="text-cyan-400">before you click.</span>
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            PhishLens analyzes URLs, emails, and SMS messages 100% locally in your browser. It combines
            explainable cybersecurity heuristics with an in-browser machine learning classifier to highlight
            exact red flags—without ever visiting suspicious links or uploading your private messages.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('url')}
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-cyan-400 transition-colors"
            >
              <Link2 className="h-4 w-4" />
              Scan a Suspicious URL
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('message')}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-700 transition-colors"
            >
              <MailWarning className="h-4 w-4 text-cyan-400" />
              Scan Email / SMS Text
            </button>
            <button
              type="button"
              onClick={() => onNavigate('examples')}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm font-medium text-slate-300 hover:text-white hover:border-slate-700 transition-colors"
            >
              <BookOpen className="h-4 w-4 text-cyan-400" />
              Try Interactive Examples
            </button>
          </div>
        </div>
      </section>

      {/* Feature Cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            icon: ShieldCheck,
            title: 'Lookalike & URL Traps',
            desc: 'Detects typosquatting, Punycode/IDN homographs, @ userinfo redirects, raw IP hosts, and high-abuse TLDs.',
          },
          {
            icon: MailWarning,
            title: 'Social Engineering NLP',
            desc: 'Flags artificial urgency, credential harvesting, gift card / fee fraud, and authority impersonation.',
          },
          {
            icon: Sparkles,
            title: 'Explainable 0–100 Score',
            desc: 'Highlights exact suspicious substrings in your input with plain-English rationale and safe next steps.',
          },
          {
            icon: FileCheck2,
            title: 'Local History & Reports',
            desc: 'Saves scan history in browser localStorage and exports defanged JSON or Markdown security reports.',
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-2.5"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyan-500/15 border border-cyan-500/30 text-cyan-300">
                <Icon className="h-4 w-4" />
              </div>
              <h2 className="text-sm font-bold text-white">{card.title}</h2>
              <p className="text-xs text-slate-400 leading-relaxed">{card.desc}</p>
            </div>
          );
        })}
      </section>
    </div>
  );
};
