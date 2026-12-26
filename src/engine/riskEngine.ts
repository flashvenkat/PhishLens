import { analyzeMessageText } from './textAnalyzer';
import { analyzeUrlText } from './urlAnalyzer';
import { predictPhishingML } from './mlClassifier';
import { defangText, sanitizeInput } from './sanitize';
import { AnalysisMode, EvidenceSpan, Finding, RiskLevel, RiskReport } from './types';

export interface AnalyzeOptions {
  useMl?: boolean;
}

export function scoreToLevel(score: number): RiskLevel {
  if (score >= 75) return 'critical';
  if (score >= 50) return 'high';
  if (score >= 25) return 'moderate';
  return 'low';
}

function buildRecommendations(level: RiskLevel, mode: AnalysisMode, findings: Finding[]): string[] {
  const recs: string[] = [];

  if (level === 'critical' || level === 'high') {
    recs.push('Do NOT click any links, download attachments, or reply with personal or financial information.');
    recs.push('Verify the request independently by typing the organization’s official website manually or calling the number on the back of your card/official site.');
  } else if (level === 'moderate') {
    recs.push('Treat this item with caution. Confirm the sender or destination domain through a trusted second channel before interacting.');
  } else {
    recs.push('No strong phishing indicators were detected, but always verify unexpected requests—a low risk score does not guarantee safety.');
  }

  if (findings.some((f) => f.category === 'credential-harvesting')) {
    recs.push('Never enter passwords, 2FA codes, SSNs, or wallet recovery phrases from an email or SMS link.');
  }
  if (findings.some((f) => f.category === 'lookalike-domain' || f.id.includes('homograph'))) {
    recs.push('Inspect the registered domain carefully for lookalike characters (e.g., "1" vs "l", "0" vs "o", or nested subdomains).');
  }
  if (mode === 'url' && findings.some((f) => f.id.includes('url-shortener'))) {
    recs.push('Avoid opening shortened URLs from unknown senders unless you can confirm the final destination.');
  }
  return recs;
}

export function analyzeInput(
  rawInput: string,
  mode: AnalysisMode,
  options: AnalyzeOptions = { useMl: true }
): RiskReport {
  const sanitized = sanitizeInput(rawInput);
  if (!sanitized) {
    throw new Error('Please enter a URL, email, or SMS message to analyze.');
  }

  const useMl = options.useMl !== false;
  let findings: Finding[] = [];
  let extractedUrls: string[] = [];

  if (mode === 'url') {
    const res = analyzeUrlText(sanitized);
    findings = res.findings;
    extractedUrls = [sanitized];
  } else {
    const res = analyzeMessageText(sanitized);
    findings = res.findings;
    extractedUrls = res.extractedUrls;
  }

  const heuristicRaw = findings.reduce((sum, f) => sum + f.points, 0);
  const heuristicScore = Math.min(100, heuristicRaw);

  const mlAssessment = useMl
    ? predictPhishingML(sanitized)
    : { enabled: false, probability: 0, label: 'legitimate' as const, topSignals: [] };

  const mlScore = useMl ? Math.round(mlAssessment.probability * 100) : null;

  if (useMl && mlAssessment.probability >= 0.65) {
    findings.push({
      id: 'ml-classifier-high',
      category: 'ml-signal',
      title: `Browser ML Classifier Flagged High Phishing Similarity (${mlScore}%)`,
      description:
        'Our local TF-IDF + Logistic Regression model detected character/token patterns strongly associated with phishing lures.',
      severity: mlAssessment.probability >= 0.85 ? 'high' : 'moderate',
      points: Math.round((mlAssessment.probability - 0.5) * 30),
      evidence: mlAssessment.topSignals.length > 0 ? mlAssessment.topSignals : [`Probability: ${mlScore}%`],
      spans: [],
    });
  }

  // Hybrid score: weighted combination that preserves strong deterministic red flags
  let combinedScore = heuristicScore;
  if (mlScore !== null) {
    combinedScore = Math.round(0.7 * heuristicScore + 0.3 * mlScore);
    if (heuristicScore >= 60) {
      combinedScore = Math.max(combinedScore, heuristicScore);
    }
  }
  const score = Math.max(0, Math.min(100, combinedScore));
  const level = scoreToLevel(score);

  const allSpans: EvidenceSpan[] = findings
    .flatMap((f) => f.spans)
    .sort((a, b) => a.start - b.start);

  return {
    id: `pl-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    mode,
    sanitizedInput: sanitized,
    defangedInput: defangText(sanitized),
    score,
    level,
    heuristicScore,
    mlScore,
    mlAssessment,
    findings,
    allSpans,
    recommendations: buildRecommendations(level, mode, findings),
    limitationsNote:
      'PhishLens performs 100% static, browser-side text analysis without visiting URLs or checking live DNS/TLS records. A low-risk result never guarantees safety.',
    extractedUrls,
  };
}
