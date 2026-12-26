import { describe, expect, it } from 'vitest';
import { analyzeInput } from '../engine/riskEngine';
import { reportToMarkdown } from '../engine/reportExport';

describe('riskEngine & ML integration', () => {
  it('throws friendly error on empty input', () => {
    expect(() => analyzeInput('   ', 'url')).toThrow(/Please enter/);
  });

  it('scores synthetic phishing URL high/critical with evidence spans', () => {
    const report = analyzeInput('http://paypa1-security-update.tk/login/verify', 'url', { useMl: true });
    expect(report.score).toBeGreaterThanOrEqual(70);
    expect(['high', 'critical']).toContain(report.level);
    expect(report.allSpans.length).toBeGreaterThan(0);
    expect(report.mlScore).not.toBeNull();
    expect(report.limitationsNote).toContain('never guarantees safety');
  });

  it('scores legitimate URL low risk', () => {
    const report = analyzeInput('https://docs.python.org/3/library/json.html', 'url', { useMl: true });
    expect(report.score).toBeLessThan(25);
    expect(report.level).toBe('low');
  });

  it('supports disabling ML classifier', () => {
    const report = analyzeInput('https://docs.python.org/3/library/json.html', 'url', { useMl: false });
    expect(report.mlScore).toBeNull();
    expect(report.mlAssessment.enabled).toBe(false);
  });

  it('exports valid defanged Markdown report', () => {
    const report = analyzeInput('https://evil-phish.tk/login', 'url', { useMl: true });
    const md = reportToMarkdown(report);
    expect(md).toContain('# PhishLens Security Assessment Report');
    expect(md).toContain('hxxps://evil-phish[.]tk/login');
  });
});
