import { describe, expect, it } from 'vitest';
import { analyzeMessageText } from '../engine/textAnalyzer';

describe('analyzeMessageText', () => {
  it('detects urgency, financial lure, impersonation, and embedded phishing URL', () => {
    const msg =
      'USPS: Your package cannot be delivered due to unpaid customs fee of $2.99. Pay now within 12 hours at https://usps-fee-update.xyz';
    const res = analyzeMessageText(msg);
    expect(res.extractedUrls).toContain('https://usps-fee-update.xyz');
    expect(res.findings.some((f) => f.category === 'urgency')).toBe(true);
    expect(res.findings.some((f) => f.category === 'financial-fraud')).toBe(true);
    expect(res.findings.some((f) => f.category === 'impersonation')).toBe(true);
    expect(res.findings.some((f) => f.id.includes('suspicious-tld'))).toBe(true);
  });

  it('detects credential harvesting keywords', () => {
    const msg = 'URGENT: Verify your Apple ID password and SSN immediately or your account will be locked.';
    const res = analyzeMessageText(msg);
    expect(res.findings.some((f) => f.category === 'credential-harvesting')).toBe(true);
    expect(res.findings.some((f) => f.category === 'urgency')).toBe(true);
  });

  it('produces zero findings for benign team message', () => {
    const msg = 'Hi team, our weekly engineering standup is moved to 10:30 AM tomorrow in Conference Room B.';
    const res = analyzeMessageText(msg);
    expect(res.findings).toHaveLength(0);
    expect(res.extractedUrls).toHaveLength(0);
  });
});
