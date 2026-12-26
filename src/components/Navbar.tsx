import React from 'react';
import { ShieldCheck, Link2, MailWarning, History, BookOpen, Cpu } from 'lucide-react';

export type NavTab = 'overview' | 'url' | 'message' | 'history' | 'examples' | 'methodology';

interface NavbarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  historyCount: number;
}

const NAV_ITEMS: Array<{ id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'overview', label: 'Overview', icon: ShieldCheck },
  { id: 'url', label: 'URL Scanner', icon: Link2 },
  { id: 'message', label: 'Email / SMS', icon: MailWarning },
  { id: 'history', label: 'History', icon: History },
  { id: 'examples', label: 'Examples', icon: BookOpen },
  { id: 'methodology', label: 'Methodology', icon: Cpu },
];

export const Navbar: React.FC<NavbarProps> = ({ activeTab, onSelectTab, historyCount }) => {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => onSelectTab('overview')}
          className="flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-lg"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyan-500/15 border border-cyan-400/30 text-cyan-300">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-white">
              Phish<span className="text-cyan-400">Lens</span>
            </span>
            <p className="text-[11px] text-slate-400 leading-none">100% Browser-Side Defensive Analysis</p>
          </div>
        </button>

        <nav aria-label="Primary Navigation" className="flex flex-wrap items-center gap-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                  active
                    ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40'
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white border border-transparent'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
                {item.id === 'history' && historyCount > 0 && (
                  <span className="ml-0.5 rounded-full bg-slate-800 px-1.5 py-0.5 text-[11px] font-semibold text-cyan-300">
                    {historyCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
