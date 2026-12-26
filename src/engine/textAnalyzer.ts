import { EvidenceSpan, Finding, RiskLevel } from './types';
import { analyzeUrlText } from './urlAnalyzer';

interface PatternRule {
  id: string;
  category: Finding['category'];
  title: string;
  description: string;
  severity: RiskLevel;
  points: number;
  patterns: RegExp[];
  label: string;
}

const TEXT_RULES: PatternRule[] = [
  {
    id: 'urgency-pressure',
    category: 'urgency',
    title: 'Artificial Urgency or Account Threat',
    description:
      'Uses time pressure or threats of account suspension/legal action to rush you into acting before verifying.',
    severity: 'high',
    points: 24,
    label: 'Urgency / Threat',
    patterns: [
      /\b(urgent|immediately|right away|within \d+ hours?|before midnight|act now|final notice|last warning)\b/gi,
      /\b(account (?:has been )?(?:suspended|locked|limited|restricted|deactivated|frozen)|permanent closure|avoid lockout)\b/gi,
    ],
  },
  {
    id: 'credential-request',
    category: 'credential-harvesting',
    title: 'Sensitive Credential or Identity Request',
    description:
      'Asks to verify, confirm, or enter passwords, PINs, SSNs, seed phrases, or 2FA codes—legitimate services never ask for secrets via links.',
    severity: 'critical',
    points: 30,
    label: 'Credential request',
    patterns: [
      /\b(verify (?:your )?(?:account|identity|password|apple id|kyc)|confirm (?:your )?(?:pin|password|card|cvv|identity))\b/gi,
      /\b(seed phrase|recovery phrase|ssn|social security|routing number|cvv|credit card|bank login|verification code)\b/gi,
    ],
  },
  {
    id: 'financial-fraud',
    category: 'financial-fraud',
    title: 'Financial Lure, Fee, or Gift Card Fraud',
    description:
      'References unexpected refunds, unpaid delivery/toll fees, wire transfers, crypto withdrawals, or gift card purchases.',
    severity: 'high',
    points: 25,
    label: 'Financial lure',
    patterns: [
      /\b(unclaimed (?:tax )?refund|customs fee|redelivery fee|unpaid toll|wire transfer|gift cards?|prize|you won)\b/gi,
      /\b(\$\d[\d,]*(?:\.\d{2})?|btc|eth|usdt)\b/gi,
    ],
  },
  {
    id: 'brand-authority-impersonation',
    category: 'impersonation',
    title: 'Authority or Brand Impersonation Cue',
    description:
      'Claims to be from a bank, government agency, courier, IT helpdesk, or executive requesting immediate action.',
    severity: 'moderate',
    points: 16,
    label: 'Impersonation cue',
    patterns: [
      /\b(irs notice|it helpdesk|security warning|ceo request|hr payroll|fraud department|docusign|usps|fedex|dhl|paypal|apple id|microsoft 365|binance|metamask)\b/gi,
    ],
  },
];

const URL_IN_TEXT_RE = /(?:https?:\/\/|www\.)[^\s<>"')]+/gi;

export interface TextAnalysisResult {
  findings: Finding[];
  extractedUrls: string[];
}

export function analyzeMessageText(sanitizedText: string): TextAnalysisResult {
  const findings: Finding[] = [];
  const extractedUrls: string[] = [];

  for (const rule of TEXT_RULES) {
    const matchedStrings = new Set<string>();
    const spans: EvidenceSpan[] = [];

    for (const regex of rule.patterns) {
      regex.lastIndex = 0;
      let match: RegExpExecArray | null;
      while ((match = regex.exec(sanitizedText)) !== null) {
        const text = match[0];
        matchedStrings.add(text);
        spans.push({
          start: match.index,
          end: match.index + text.length,
          text,
          label: rule.label,
          severity: rule.severity,
        });
      }
    }

    if (matchedStrings.size > 0) {
      findings.push({
        id: rule.id,
        category: rule.category,
        title: rule.title,
        description: rule.description,
        severity: rule.severity,
        points: rule.points,
        evidence: Array.from(matchedStrings).slice(0, 5),
        spans,
      });
    }
  }

  // Extract embedded URLs and analyze each without fetching
  URL_IN_TEXT_RE.lastIndex = 0;
  let urlMatch: RegExpExecArray | null;
  const seenUrls = new Set<string>();
  while ((urlMatch = URL_IN_TEXT_RE.exec(sanitizedText)) !== null) {
    const rawUrl = urlMatch[0].replace(/[.,;!?]+$/, '');
    if (seenUrls.has(rawUrl)) continue;
    seenUrls.add(rawUrl);
    extractedUrls.push(rawUrl);

    const urlRes = analyzeUrlText(rawUrl, urlMatch.index);
    for (const f of urlRes.findings) {
      findings.push({
        ...f,
        id: `embedded-${f.id}-${extractedUrls.length}`,
      });
    }
  }

  return { findings, extractedUrls };
}
