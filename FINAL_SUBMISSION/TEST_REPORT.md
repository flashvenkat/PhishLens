# PhishLens Test & Validation Report

**Date:** December 26, 2026  
**Source of Truth for ML Metrics:** `ml/model_report.json`  
**Environment:** Windows (Node v24.12.0, npm 11.7.0, Python 3.12.10, scikit-learn 1.10.0)

---

## 1. TypeScript & Production Build
- **Command:** `npm run build` (`tsc -b && vite build`)
- **Result:** Passed (`0` TypeScript errors).

## 2. Automated Unit & Integration Tests (Vitest)
- **Command:** `npm test` (`vitest run`)
- **Files Covered:**
  - `src/__tests__/sanitize.test.ts` (3 tests): Control/zero-width char stripping, URL defanging (`hxxps://`, `[.]`), HTML tag stripping.
  - `src/__tests__/urlAnalyzer.test.ts` (7 tests): Empty input handling, malformed IPv6 URL handling, `@` userinfo trap, raw IPv4 host, Punycode/IDN homograph, brand lookalike + suspicious TLD, legitimate HTTPS URL.
  - `src/__tests__/textAnalyzer.test.ts` (3 tests): SMS smishing with urgency + financial lure + impersonation + embedded `.xyz` URL, credential harvesting keywords, benign workplace message.
  - `src/__tests__/mlParity.test.ts` (6 tests): Python `scikit-learn` vs. TypeScript `predictPhishingML` parity check across URLs, punctuation (`?id=123&ref=a_b`), and Unicode (`Héllo wörld — café résumé naïve`). Verified within `±0.01` probability on all 5 non-empty inputs (whitespace-only input intentionally returns `0` in TypeScript).
  - `src/__tests__/riskEngine.test.ts` (5 tests): Empty input error handling, high/critical scoring with evidence spans, low-risk legitimate scoring, ML toggle disable, Markdown report export with defanged URLs.

## 3. End-to-End Tests (Playwright)
- **Command:** `npx playwright test`
- **Projects:** `chromium` (Desktop Chrome) and `mobile` (Pixel 5)
- **Verified Flows:**
  - Zero outbound network requests to suspicious or external hosts during analysis (`page.on('request')` assertion).
  - URL scanner with synthetic phishing URL, evidence highlighting, and limitations disclaimer.
  - `.MD` and `.JSON` security report downloads.
  - Empty input validation alert.
  - Email/SMS scanner with synthetic smishing fixture.
  - `localStorage` history persistence, single-item deletion, and Clear All History.
  - Educational Examples and Methodology & Limitations pages.

## 4. Machine Learning Validation (`ml/model_report.json`)
- **Dataset:** 120 balanced synthetic + public-pattern samples (60 phishing, 60 legitimate), split into **90 training samples** and **30 held-out test samples** (`random_state=42`, stratified).
- **Model:** `TF-IDF (char_wb 3-5 grams, max 800 features) + LogisticRegression`
- **Held-Out Test Metrics (n = 30):**
  - **Accuracy:** `90.0%` (`0.9000`)
  - **Precision:** `87.5%` (`0.8750`)
  - **Recall:** `93.33%` (`0.9333`)
  - **F1 Score:** `90.32%` (`0.9032`)
  - **ROC-AUC:** `92.0%` (`0.9200`)
  - **Confusion Matrix:** `TN = 13`, `FP = 2`, `FN = 1`, `TP = 14`
- **5-Fold Stratified Cross-Validation:** **86.86% mean F1** (`0.8686`) with **3.07 percentage points standard deviation** (`0.0307`).
- **Simple Keyword Baseline (`>= 2` hardcoded keywords, n = 30):**
  - **Accuracy:** `73.33%` (`0.7333`), **Precision:** `100.0%` (`1.0000`), **Recall:** `46.67%` (`0.4667`), **F1 Score:** `63.64%` (`0.6364`).
- **Dataset & Accuracy Limitations:** These metrics reflect performance on our compact 120-sample synthetic + public-pattern corpus (90 train / 30 test) and **do not represent real-world phishing detection accuracy**. Static text analysis does not perform live DNS, WHOIS, TLS, or DOM checks, and a low-risk score never guarantees safety.
