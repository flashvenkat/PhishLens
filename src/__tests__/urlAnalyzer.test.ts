import { describe, expect, it } from 'vitest';
import { analyzeUrlText } from '../engine/urlAnalyzer';

describe('analyzeUrlText', () => {
  it('handles empty input safely', () => {
    const res = analyzeUrlText('   ');
    expect(res.validFormat).toBe(false);
    expect(res.findings).toHaveLength(0);
  });

  it('flags malformed URLs without throwing', () => {
    const res = analyzeUrlText('http://[invalid-ipv6');
    expect(res.validFormat).toBe(false);
    expect(res.findings.some((f) => f.id === 'malformed-url')).toBe(true);
  });

  it('detects @ userinfo redirect trap', () => {
    const res = analyzeUrlText('http://wellsfargo.com@evil-redirect.work/login');
    expect(res.findings.some((f) => f.id === 'userinfo-at-trap')).toBe(true);
  });

  it('detects raw IPv4 host', () => {
    const res = analyzeUrlText('http://192.168.1.45/microsoft365/auth');
    expect(res.findings.some((f) => f.id === 'ip-literal-host')).toBe(true);
  });

  it('detects Punycode / IDN homograph', () => {
    const res = analyzeUrlText('https://xn--pypal-4ve.com/signin');
    expect(res.findings.some((f) => f.id === 'idn-homograph')).toBe(true);
  });

  it('detects brand lookalike and suspicious TLD', () => {
    const res = analyzeUrlText('http://paypa1-security-update.tk/login/verify');
    expect(res.findings.some((f) => f.category === 'lookalike-domain')).toBe(true);
    expect(res.findings.some((f) => f.id === 'suspicious-tld')).toBe(true);
  });

  it('gives zero findings for official HTTPS documentation URL', () => {
    const res = analyzeUrlText('https://docs.python.org/3/library/json.html');
    expect(res.validFormat).toBe(true);
    expect(res.findings).toHaveLength(0);
  });
});
