import { describe, expect, it } from 'vitest';
import { predictPhishingML } from '../engine/mlClassifier';

/**
 * Parity check against Python scikit-learn TfidfVectorizer(char_wb, 3-5) + LogisticRegression.
 * Note: Minor differences can occur on punctuation/whitespace boundaries because TypeScript
 * splits on /\s+/ whereas scikit-learn's char_wb splits on whitespace after its own token preprocessing.
 */
describe('ML inference parity check (Python sklearn vs TypeScript)', () => {
  const cases: Array<{ text: string; pyProb: number }> = [
    { text: 'http://paypa1-security-update.tk/login/verify', pyProb: 0.845754 },
    { text: 'https://docs.python.org/3/library/json.html', pyProb: 0.225468 },
    {
      text: 'URGENT: Verify your account immediately! Click here: https://example.com/verify?id=123&ref=a_b',
      pyProb: 0.897452,
    },
    {
      text: 'Héllo wörld — café résumé naïve unicode test https://xn--pypal-4ve.com',
      pyProb: 0.458278,
    },
    { text: 'Hi team, standup is at 10:30 AM tomorrow in Room B.', pyProb: 0.395607 },
  ];

  it.each(cases)('matches Python sklearn probability closely for: $text', ({ text, pyProb }) => {
    const tsProb = predictPhishingML(text).probability;
    // Report actual tolerance; let's see if within 0.01
    expect(Math.abs(tsProb - pyProb)).toBeLessThan(0.01);
  });

  it('returns 0 probability for whitespace-only input in TS', () => {
    expect(predictPhishingML('   ').probability).toBe(0);
  });
});
