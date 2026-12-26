import { AnalysisMode } from '../engine/types';

export interface SampleFixture {
  id: string;
  title: string;
  mode: AnalysisMode;
  category: 'Phishing (Synthetic)' | 'Legitimate (Safe)';
  input: string;
  explanation: string;
  takeaway: string;
}

export const SAMPLE_FIXTURES: SampleFixture[] = [
  {
    id: 'ex-paypal-lookalike',
    title: 'Lookalike Brand Domain + Suspicious TLD',
    mode: 'url',
    category: 'Phishing (Synthetic)',
    input: 'http://paypa1-security-update.tk/login/verify',
    explanation:
      'Uses "1" instead of "l" in PayPal (homoglyph typosquatting), unencrypted http://, a high-abuse .tk TLD, and credential-harvesting path keywords (/login/verify).',
    takeaway: 'Always check the exact spelling of the registered domain before entering credentials.',
  },
  {
    id: 'ex-userinfo-trap',
    title: '"@" Userinfo Redirect Trap',
    mode: 'url',
    category: 'Phishing (Synthetic)',
    input: 'http://wellsfargo.com@evil-redirect.work/login',
    explanation:
      'Browsers treat everything before "@" as a username and actually navigate to "evil-redirect.work".',
    takeaway: 'Any URL containing "@" before the domain path is a classic redirection trick.',
  },
  {
    id: 'ex-nested-subdomain',
    title: 'Nested Brand Subdomain Spoof',
    mode: 'url',
    category: 'Phishing (Synthetic)',
    input: 'https://apple.com.verify-id-support.xyz/unlock',
    explanation:
      'Even though "apple.com" appears at the start, the actual registered domain is "verify-id-support.xyz".',
    takeaway: 'Read domains from right to left—the last two labels before the "/" determine who owns the site.',
  },
  {
    id: 'ex-usps-sms',
    title: 'Parcel Delivery Fee Smishing (SMS)',
    mode: 'message',
    category: 'Phishing (Synthetic)',
    input:
      'USPS: Your package cannot be delivered due to unpaid customs fee of $2.99. Pay now within 12 hours at https://usps-fee-update.xyz to avoid return.',
    explanation:
      'Combines artificial urgency ("within 12 hours"), a small financial lure ("$2.99"), courier impersonation ("USPS"), and a suspicious .xyz lookalike URL.',
    takeaway: 'Couriers do not demand small card payments via random .xyz links.',
  },
  {
    id: 'ex-ceo-giftcard',
    title: 'Executive Gift Card & Urgency Scams',
    mode: 'message',
    category: 'Phishing (Synthetic)',
    input:
      'CEO Request: I am in a confidential board meeting and need you to purchase 5 Apple gift cards urgently for a client. Send the codes ASAP.',
    explanation:
      'Uses authority impersonation ("CEO Request"), urgency ("urgently", "ASAP"), and gift card payment—a hallmark of Business Email Compromise (BEC).',
    takeaway: 'Verify unusual executive or payroll requests via voice call or an existing internal channel.',
  },
  {
    id: 'ex-legit-github',
    title: 'Legitimate Developer Documentation URL',
    mode: 'url',
    category: 'Legitimate (Safe)',
    input: 'https://docs.python.org/3/library/json.html',
    explanation:
      'Uses HTTPS, an official .org domain (python.org), no homoglyphs, and no credential-harvesting paths.',
    takeaway: 'Remember: even when a URL scores low risk, always verify context if a link arrived unexpectedly.',
  },
  {
    id: 'ex-legit-meeting',
    title: 'Normal Workplace Team Update',
    mode: 'message',
    category: 'Legitimate (Safe)',
    input:
      'Hi team, our weekly engineering standup is moved to 10:30 AM tomorrow in Conference Room B. Please review the pull request comments when you have a moment.',
    explanation:
      'Contains no urgency threats, no credential or financial requests, and no suspicious links.',
    takeaway: 'Normal workplace messages do not threaten account closure or demand immediate password resets.',
  },
];
