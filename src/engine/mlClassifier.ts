import modelWeights from '../data/mlModelWeights.json';
import { MLAssessment } from './types';

interface ModelWeights {
  version: string;
  ngramMin: number;
  ngramMax: number;
  sublinearTf: boolean;
  intercept: number;
  vocab: Record<string, number>;
  idf: number[];
  coef: number[];
}

const weights = modelWeights as ModelWeights;

/**
 * Exact scikit-learn `analyzer="char_wb"` tokenizer + L2-normalized TF-IDF + LogisticRegression
 * running 100% locally in the browser.
 */
export function predictPhishingML(text: string): MLAssessment {
  const cleaned = text.trim().toLowerCase();
  if (!cleaned) {
    return { enabled: true, probability: 0, label: 'legitimate', topSignals: [] };
  }

  // scikit-learn char_wb pads each whitespace-delimited token with single spaces
  const tokens = cleaned.split(/\s+/).filter(Boolean);
  const tfCounts = new Map<number, number>();
  const idxToGram = new Map<number, string>();

  for (const token of tokens) {
    const padded = ` ${token} `;
    for (let n = weights.ngramMin; n <= weights.ngramMax; n++) {
      if (padded.length < n) continue;
      for (let i = 0; i <= padded.length - n; i++) {
        const gram = padded.slice(i, i + n);
        const idx = weights.vocab[gram];
        if (idx !== undefined) {
          tfCounts.set(idx, (tfCounts.get(idx) ?? 0) + 1);
          if (!idxToGram.has(idx)) idxToGram.set(idx, gram);
        }
      }
    }
  }

  if (tfCounts.size === 0) {
    const prob = 1 / (1 + Math.exp(-weights.intercept));
    return {
      enabled: true,
      probability: Number(prob.toFixed(4)),
      label: prob >= 0.5 ? 'phishing' : 'legitimate',
      topSignals: [],
    };
  }

  // Compute sublinear TF * IDF and L2 norm
  const tfidf = new Map<number, number>();
  let normSq = 0;
  for (const [idx, count] of tfCounts.entries()) {
    const tf = weights.sublinearTf ? 1 + Math.log(count) : count;
    const val = tf * weights.idf[idx];
    tfidf.set(idx, val);
    normSq += val * val;
  }

  const norm = Math.sqrt(normSq) || 1;
  let logit = weights.intercept;
  const contributions: Array<{ gram: string; contrib: number }> = [];

  for (const [idx, val] of tfidf.entries()) {
    const normalizedVal = val / norm;
    const contrib = normalizedVal * weights.coef[idx];
    logit += contrib;
    if (contrib > 0.02) {
      contributions.push({ gram: idxToGram.get(idx) ?? '', contrib });
    }
  }

  const probability = 1 / (1 + Math.exp(-logit));
  contributions.sort((a, b) => b.contrib - a.contrib);

  return {
    enabled: true,
    probability: Number(probability.toFixed(4)),
    label: probability >= 0.5 ? 'phishing' : 'legitimate',
    topSignals: contributions.slice(0, 5).map((c) => `"${c.gram.trim()}" (+${c.contrib.toFixed(2)})`),
  };
}
