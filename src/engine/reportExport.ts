import { RiskReport } from './types';

export function reportToMarkdown(report: RiskReport): string {
  const lines: string[] = [
    '# PhishLens Security Assessment Report',
    '',
    `- **Report ID:** ${report.id}`,
    `- **Timestamp (UTC):** ${report.timestamp}`,
    `- **Analysis Mode:** ${report.mode === 'url' ? 'URL Analysis' : 'Email / SMS Message Analysis'}`,
    `- **Overall Risk Score:** ${report.score}/100 (${report.level.toUpperCase()})`,
    `- **Heuristic Score:** ${report.heuristicScore}/100`,
    `- **ML Classifier Score:** ${report.mlScore !== null ? `${report.mlScore}/100 (${Math.round(report.mlAssessment.probability * 100)}% probability)` : 'Disabled'}`,
    '',
    '## Defanged Input (Safe Non-Clickable Representation)',
    '```text',
    report.defangedInput,
    '```',
    '',
    `## Findings (${report.findings.length})`,
  ];

  if (report.findings.length === 0) {
    lines.push('- No heuristic or ML phishing indicators were triggered on this input.');
  } else {
    for (const f of report.findings) {
      lines.push(`### [${f.severity.toUpperCase()}] ${f.title} (+${f.points} pts)`);
      lines.push(f.description);
      if (f.evidence.length > 0) {
        lines.push(`- **Evidence:** ${f.evidence.map((e) => `\`${e}\``).join(', ')}`);
      }
      lines.push('');
    }
  }

  lines.push('## Recommended Next Steps');
  for (const rec of report.recommendations) {
    lines.push(`- ${rec}`);
  }

  lines.push('', '## Limitations & Disclaimer', report.limitationsNote);
  return lines.join('\n');
}

export function downloadTextFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
