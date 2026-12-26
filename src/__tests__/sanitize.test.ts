import { describe, expect, it } from 'vitest';
import { defangText, sanitizeInput, stripHtmlTags } from '../engine/sanitize';

describe('sanitizeInput & defangText', () => {
  it('strips control characters and zero-width characters', () => {
    const dirty = '  https://example.com/\u200Blogin\u0007  ';
    expect(sanitizeInput(dirty)).toBe('https://example.com/login');
  });

  it('defangs http and https URLs and dots safely', () => {
    expect(defangText('https://paypa1.tk/login')).toBe('hxxps://paypa1[.]tk/login');
    expect(defangText('http://evil.xyz')).toBe('hxxp://evil[.]xyz');
  });

  it('strips HTML tags from text', () => {
    expect(stripHtmlTags('<script>alert(1)</script>Hello')).toBe('alert(1)Hello');
  });
});
