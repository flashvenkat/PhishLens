import { useEffect, useState } from 'react';
import { Navbar, NavTab } from './components/Navbar';
import { OverviewLanding } from './components/OverviewLanding';
import { ScannerPanel } from './components/ScannerPanel';
import { HistoryPanel } from './components/HistoryPanel';
import { EducationalExamples } from './components/EducationalExamples';
import { MethodologyView } from './components/MethodologyView';
import { analyzeInput } from './engine/riskEngine';
import { HistoryEntry, RiskReport } from './engine/types';
import { SampleFixture } from './data/sampleFixtures';

const STORAGE_KEY = 'phishlens_history_v1';

function loadHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [urlInput, setUrlInput] = useState('');
  const [msgInput, setMsgInput] = useState('');
  const [useMl, setUseMl] = useState(true);
  const [urlReport, setUrlReport] = useState<RiskReport | null>(null);
  const [msgReport, setMsgReport] = useState<RiskReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>(() => loadHistory());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history.slice(0, 50)));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [history]);

  const handleAnalyze = (mode: 'url' | 'message') => {
    setError(null);
    const raw = mode === 'url' ? urlInput : msgInput;
    try {
      const report = analyzeInput(raw, mode, { useMl });
      if (mode === 'url') {
        setUrlReport(report);
      } else {
        setMsgReport(report);
      }
      const entry: HistoryEntry = {
        id: report.id,
        timestamp: report.timestamp,
        mode,
        preview: report.defangedInput.slice(0, 120),
        score: report.score,
        level: report.level,
        findingsCount: report.findings.length,
        report,
      };
      setHistory((prev) => [entry, ...prev].slice(0, 50));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to analyze input.');
    }
  };

  const handleTestFixture = (fixture: SampleFixture) => {
    setError(null);
    const report = analyzeInput(fixture.input, fixture.mode, { useMl });
    if (fixture.mode === 'url') {
      setUrlInput(fixture.input);
      setUrlReport(report);
      setActiveTab('url');
    } else {
      setMsgInput(fixture.input);
      setMsgReport(report);
      setActiveTab('message');
    }
  };

  const handleLoadHistoryEntry = (entry: HistoryEntry) => {
    setError(null);
    if (entry.mode === 'url') {
      setUrlInput(entry.report.sanitizedInput);
      setUrlReport(entry.report);
      setActiveTab('url');
    } else {
      setMsgInput(entry.report.sanitizedInput);
      setMsgReport(entry.report);
      setActiveTab('message');
    }
  };

  const handleTabChange = (tab: NavTab) => {
    setError(null);
    setActiveTab(tab);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <Navbar activeTab={activeTab} onSelectTab={handleTabChange} historyCount={history.length} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {activeTab === 'overview' && <OverviewLanding onNavigate={handleTabChange} />}

        {activeTab === 'url' && (
          <ScannerPanel
            mode="url"
            inputValue={urlInput}
            onChangeInput={setUrlInput}
            useMl={useMl}
            onToggleMl={setUseMl}
            onAnalyze={() => handleAnalyze('url')}
            error={error}
            report={urlReport}
          />
        )}

        {activeTab === 'message' && (
          <ScannerPanel
            mode="message"
            inputValue={msgInput}
            onChangeInput={setMsgInput}
            useMl={useMl}
            onToggleMl={setUseMl}
            onAnalyze={() => handleAnalyze('message')}
            error={error}
            report={msgReport}
          />
        )}

        {activeTab === 'history' && (
          <HistoryPanel
            entries={history}
            onLoadEntry={handleLoadHistoryEntry}
            onDeleteEntry={(id) => setHistory((prev) => prev.filter((e) => e.id !== id))}
            onClearAll={() => setHistory([])}
          />
        )}

        {activeTab === 'examples' && <EducationalExamples onTestInScanner={handleTestFixture} />}

        {activeTab === 'methodology' && <MethodologyView />}
      </main>

      <footer className="border-t border-slate-800/80 bg-slate-950 py-5 px-4 text-center text-xs text-slate-500">
        PhishLens · Privacy-First Defensive Cybersecurity Tool · All analysis runs locally in your browser. Low-risk scores never guarantee safety.
      </footer>
    </div>
  );
}

export default App;
