import { EvidenceSpan, Finding, RiskLevel } from './types';

const PROTECTED_BRANDS: Array<{ name: string; domains: string[] }> = [
  { name: 'PayPal', domains: ['paypal.com'] },
  { name: 'Microsoft', domains: ['microsoft.com', 'microsoftonline.com', 'office.com', 'live.com'] },
  { name: 'Apple', domains: ['apple.com', 'icloud.com'] },
  { name: 'Google', domains: ['google.com', 'gmail.com', 'accounts.google.com'] },
  { name: 'Amazon', domains: ['amazon.com', 'aws.amazon.com'] },
  { name: 'Netflix', domains: ['netflix.com'] },
  { name: 'Chase', domains: ['chase.com'] },
  { name: 'Bank of America', domains: ['bankofamerica.com'] },
  { name: 'Wells Fargo', domains: ['wellsfargo.com'] },
  { name: 'USPS', domains: ['usps.com'] },
  { name: 'DHL', domains: ['dhl.com'] },
  { name: 'FedEx', domains: ['fedex.com'] },
  { name: 'Coinbase', domains: ['coinbase.com'] },
  { name: 'MetaMask', domains: ['metamask.io'] },
  { name: 'Dropbox', domains: ['dropbox.com'] },
  { name: 'LinkedIn', domains: ['linkedin.com'] },
  { name: 'Instagram', domains: ['instagram.com'] },
  { name: 'Stripe', domains: ['stripe.com'] },
  { name: 'DocuSign', domains: ['docusign.com'] },
];

const SUSPICIOUS_TLDS = new Set([
  'tk', 'ml', 'ga', 'cf', 'gq', 'xyz', 'top', 'click', 'work', 'buzz',
  'club', 'icu', 'online', 'win', 'zip', 'mov', 'support', 'info', 'loan',
]);

const URL_SHORTENERS = new Set([
  'bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'ow.ly', 'is.gd', 'buff.ly',
  'tiny.cc', 'rb.gy', 'shorturl.at', 'cutt.ly',
]);

const SENSITIVE_URL_KEYWORDS = [
  'login', 'signin', 'verify', 'update', 'confirm', 'unlock', 'suspend',
  'billing', 'password', 'wallet', 'seed', 'oauth', 'kyc', 'security', 'reset',
];

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

function normalizeHomoglyphs(s: string): string {
  return s
    .replace(/0/g, 'o')
    .replace(/1/g, 'l')
    .replace(/3/g, 'e')
    .replace(/4/g, 'a')
    .replace(/5/g, 's')
    .replace(/rn/g, 'm')
    .replace(/vv/g, 'w');
}

function makeSpan(input: string, token: string, label: string, severity: RiskLevel): EvidenceSpan[] {
  if (!token) return [];
  const idx = input.toLowerCase().indexOf(token.toLowerCase());
  if (idx === -1) return [];
  return [{ start: idx, end: idx + token.length, text: input.slice(idx, idx + token.length), label, severity }];
}

export interface UrlAnalysisResult {
  findings: Finding[];
  validFormat: boolean;
  parsedHost: string | null;
}

/**
 * Pure text URL analyzer. Never performs network requests or DNS lookups.
 */
export function analyzeUrlText(rawInput: string, baseOffset = 0): UrlAnalysisResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { findings: [], validFormat: false, parsedHost: null };
  }

  // Allow scheme-less domains like "paypa1-login.tk/verify" by prepending http:// for parsing only
  const hasScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed);
  const candidate = hasScheme ? trimmed : `http://${trimmed}`;

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return {
      validFormat: false,
      parsedHost: null,
      findings: [
        {
          id: 'malformed-url',
          category: 'suspicious-url-structure',
          title: 'Malformed or Unparseable URL',
          description:
            'The supplied text could not be parsed as a standard web URL. Attackers sometimes use malformed syntax to confuse parsers or hide destinations.',
          severity: 'moderate',
          points: 20,
          evidence: [trimmed.slice(0, 80)],
          spans: [],
        },
      ],
    };
  }

  const findings: Finding[] = [];
  const host = parsed.hostname.toLowerCase();
  const fullLower = trimmed.toLowerCase();

  const shiftSpans = (spans: EvidenceSpan[]): EvidenceSpan[] =>
    spans.map((sp) => ({ ...sp, start: sp.start + baseOffset, end: sp.end + baseOffset }));

  // 1. Non-HTTP(S) dangerous schemes (javascript:, data:, vbscript:)
  if (hasScheme && !['http:', 'https:'].includes(parsed.protocol)) {
    findings.push({
      id: 'dangerous-scheme',
      category: 'suspicious-url-structure',
      title: `Non-Standard URL Scheme (${parsed.protocol})`,
      description: `Uses "${parsed.protocol}" instead of https://. Schemes like javascript: or data: can execute code or disguise payloads.`,
      severity: 'critical',
      points: 45,
      evidence: [parsed.protocol],
      spans: shiftSpans(makeSpan(trimmed, parsed.protocol, 'Dangerous scheme', 'critical')),
    });
  }

  // 2. Unencrypted HTTP on sensitive-looking URL
  if (hasScheme && parsed.protocol === 'http:') {
    findings.push({
      id: 'insecure-http',
      category: 'suspicious-url-structure',
      title: 'Unencrypted HTTP Connection',
      description: 'Uses plain http:// instead of https://. Legitimate login, banking, and payment portals enforce HTTPS encryption.',
      severity: 'moderate',
      points: 12,
      evidence: ['http://'],
      spans: shiftSpans(makeSpan(trimmed, 'http://', 'Unencrypted HTTP', 'moderate')),
    });
  }

  // 3. @ Userinfo Trap (e.g. http://wellsfargo.com@evil.work)
  if (parsed.username || parsed.password || trimmed.includes('@')) {
    const atIdx = trimmed.indexOf('@');
    const beforeAt = atIdx > 0 ? trimmed.slice(0, atIdx + 1) : '@';
    findings.push({
      id: 'userinfo-at-trap',
      category: 'suspicious-url-structure',
      title: 'Embedded "@" Userinfo Redirect Trap',
      description:
        'Contains an "@" symbol before the real host. Browsers ignore everything before "@" as a username, making a trusted domain appear at the start while navigating to the domain after "@".',
      severity: 'critical',
      points: 40,
      evidence: [beforeAt],
      spans: shiftSpans(makeSpan(trimmed, '@', '"@" Userinfo trap', 'critical')),
    });
  }

  // 4. Raw IP Address Host (IPv4 or IPv6)
  const isIpv4 = /^(\d{1,3}\.){3}\d{1,3}$/.test(host);
  const isIpv6 = host.startsWith('[') || host.includes(':');
  if (isIpv4 || isIpv6) {
    findings.push({
      id: 'ip-literal-host',
      category: 'suspicious-url-structure',
      title: 'Raw IP Address Used Instead of Domain Name',
      description:
        'Links directly to a numeric IP address rather than a registered domain name, a common tactic to evade domain-based reputation checks.',
      severity: 'high',
      points: 32,
      evidence: [host],
      spans: shiftSpans(makeSpan(trimmed, host, 'IP-literal host', 'high')),
    });
  }

  // 5. Punycode / IDN Homograph or Non-ASCII Unicode in Host
  const hasNonAscii = /[^\x00-\x7F]/.test(trimmed);
  if (host.includes('xn--') || hasNonAscii) {
    findings.push({
      id: 'idn-homograph',
      category: 'lookalike-domain',
      title: 'Punycode / Unicode Homograph Indicator',
      description:
        'Contains Punycode ("xn--") or non-ASCII characters that can visually mimic familiar Latin letters (e.g., Cyrillic "а" vs Latin "a").',
      severity: 'high',
      points: 35,
      evidence: [host],
      spans: shiftSpans(makeSpan(trimmed, host.includes('xn--') ? 'xn--' : host, 'Homograph / IDN', 'high')),
    });
  }

  // 6. URL Shortener
  if (URL_SHORTENERS.has(host)) {
    findings.push({
      id: 'url-shortener',
      category: 'suspicious-url-structure',
      title: 'Obfuscated Destination via URL Shortener',
      description: `Uses "${host}", which hides the true destination domain until clicked. Verify shortened links before opening.`,
      severity: 'moderate',
      points: 18,
      evidence: [host],
      spans: shiftSpans(makeSpan(trimmed, host, 'URL shortener', 'moderate')),
    });
  }

  // 7. Suspicious / High-Abuse TLD
  const parts = host.split('.').filter(Boolean);
  const tld = parts.length >= 2 ? parts[parts.length - 1] : '';
  if (SUSPICIOUS_TLDS.has(tld) && !isIpv4) {
    findings.push({
      id: 'suspicious-tld',
      category: 'suspicious-url-structure',
      title: `High-Risk Top-Level Domain (.${tld})`,
      description: `The ".${tld}" TLD is frequently abused in low-cost phishing campaigns. Verify whether the official organization actually uses this TLD.`,
      severity: 'moderate',
      points: 18,
      evidence: [`.${tld}`],
      spans: shiftSpans(makeSpan(trimmed, `.${tld}`, 'Suspicious TLD', 'moderate')),
    });
  }

  // 8. Excessive Subdomains (e.g. apple.com.verify-id-support.xyz)
  if (parts.length >= 4 && !isIpv4) {
    findings.push({
      id: 'excessive-subdomains',
      category: 'suspicious-url-structure',
      title: 'Deeply Nested Subdomain Structure',
      description: `Domain has ${parts.length} labels (${host}). Attackers place trusted brand names in subdomains while the real registered domain sits at the far right.`,
      severity: 'high',
      points: 22,
      evidence: [host],
      spans: shiftSpans(makeSpan(trimmed, host, 'Nested subdomains', 'high')),
    });
  }

  // 9. Brand Impersonation & Lookalike Typosquatting
  const registeredDomain = parts.length >= 2 ? `${parts[parts.length - 2]}.${parts[parts.length - 1]}` : host;
  for (const brand of PROTECTED_BRANDS) {
    const isOfficial = brand.domains.some(
      (official) => host === official || host.endsWith(`.${official}`)
    );
    if (isOfficial) continue;

    const brandSlug = brand.name.toLowerCase().replace(/\s+/g, '');
    const normalizedHost = normalizeHomoglyphs(host);

    // Case A: Brand name appears in subdomain or hyphenated spoofed domain (e.g. paypal-security.tk or apple.com.evil.xyz)
    if (host.includes(brandSlug) || normalizedHost.includes(brandSlug)) {
      findings.push({
        id: `brand-lookalike-${brandSlug}`,
        category: 'lookalike-domain',
        title: `Potential ${brand.name} Lookalike Domain`,
        description: `The domain "${host}" references or visually mimics "${brand.name}" but is NOT an official ${brand.name} domain (${brand.domains.join(', ')}).`,
        severity: 'critical',
        points: 38,
        evidence: [host],
        spans: shiftSpans(makeSpan(trimmed, host, `${brand.name} lookalike`, 'critical')),
      });
      break;
    }

    // Case B: Edit distance typosquatting on main domain label (e.g. gogle.com, paypel.com)
    const mainLabel = parts.length >= 2 ? parts[parts.length - 2] : host;
    if (mainLabel.length >= 4 && Math.abs(mainLabel.length - brandSlug.length) <= 2) {
      const dist = levenshtein(mainLabel, brandSlug);
      if (dist > 0 && dist <= 2 && registeredDomain !== brand.domains[0]) {
        findings.push({
          id: `typosquat-${brandSlug}`,
          category: 'lookalike-domain',
          title: `Possible Typosquatted ${brand.name} Domain`,
          description: `Domain label "${mainLabel}" is within ${dist} character edit(s) of "${brandSlug}", suggesting a typosquatting attempt.`,
          severity: 'high',
          points: 32,
          evidence: [mainLabel],
          spans: shiftSpans(makeSpan(trimmed, mainLabel, 'Typosquatting', 'high')),
        });
        break;
      }
    }
  }

  // 10. Sensitive credential/action keywords in URL path or host
  const matchedKeywords = SENSITIVE_URL_KEYWORDS.filter((kw) => fullLower.includes(kw));
  if (matchedKeywords.length >= 2) {
    findings.push({
      id: 'sensitive-url-keywords',
      category: 'credential-harvesting',
      title: 'Credential-Harvesting Keywords in URL',
      description: `URL contains multiple account-action terms (${matchedKeywords.slice(0, 4).join(', ')}), commonly seen in fake login and verification pages.`,
      severity: 'moderate',
      points: 15,
      evidence: matchedKeywords.slice(0, 4),
      spans: shiftSpans(makeSpan(trimmed, matchedKeywords[0], 'Sensitive keyword', 'moderate')),
    });
  }

  // 11. Unusually long URL or encoded obfuscation
  if (trimmed.length > 110 || (trimmed.match(/%[0-9a-f]{2}/gi)?.length ?? 0) >= 4) {
    findings.push({
      id: 'obfuscated-length',
      category: 'suspicious-url-structure',
      title: 'Long or Percent-Encoded Obfuscated URL',
      description: 'URL is unusually long or contains heavy percent-encoding, which can obscure redirect targets.',
      severity: 'low',
      points: 10,
      evidence: [`Length: ${trimmed.length} chars`],
      spans: [],
    });
  }

  return {
    findings,
    validFormat: true,
    parsedHost: host,
  };
}
