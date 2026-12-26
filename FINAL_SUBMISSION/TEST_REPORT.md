# PhishLens Test & Validation Report

**Date:** December 26, 2026  
**Environment:** Windows (Node v24.12.0, npm 11.7.0, Python 3.12.10, scikit-learn 1.10.0)

---

## 1. TypeScript & Production Build
Command: `npm run build` (`tsc -b && vite build`)
- **Result:** Passed (`0` TypeScript errors, built `dist/` in `1.93s`).

## 2. Automated Unit & Integration Tests (Vitest)
Command: `npm test` (`vitest run`)
- **Result:** **4 test files passed, 18/18 tests passed** (`640ms`).
  - `src/__tests__/sanitize.test.ts` (3 tests): Control/zero-width char stripping, URL defanging (`hxxps://`, `[.]`), HTML tag stripping.
  - `src/__tests__/urlAnalyzer.test.ts` (7 tests): Empty input handling, malformed IPv6 URL handling, `@` userinfo trap, raw IPv4 host, Punycode/IDN homograph, brand lookalike + suspicious TLD, legitimate HTTPS URL.
  - `src/__tests__/textAnalyzer.test.ts` (3 tests): SMS smishing with urgency + financial lure + impersonation + embedded `.xyz` URL, credential harvesting keywords, benign workplace message.
  - `src/__tests__/riskEngine.test.ts` (5 tests): Empty input error handling, high/critical scoring with evidence spans, low-risk legitimate scoring, ML toggle disable, Markdown report export with defanged URLs.

## 3. End-to-End Tests (Playwright)
Command: `npx playwright test`
- **Result:** **2/2 tests passed** (`6.2s`) across:
  - `chromium` (Desktop Chrome)
  - `mobile` (Pixel 5)
- **Verified Flows:** Landing overview, URL scanner with synthetic phishing URL, evidence highlighting & limitations disclaimer, empty input validation alert, Email/SMS scanner with synthetic smishing fixture, LocalStorage history persistence, Educational Examples tab, and Methodology tab metrics display.

## 4. Machine Learning Validation (`ml/train_model.py` -> `ml/model_report.json`)
- **Dataset:** 120 balanced synthetic + public-pattern samples (60 phishing, 60 legitimate), stratified 90 train / 30 test split (`random_state=42`).
- **Model:** `TF-IDF (char_wb 3-5 grams, max 800 features) + LogisticRegression`
- **Held-Out Test Metrics (n = 30):**
  - **Accuracy:** `90.0%` (`0.9000`)
  - **Precision:** `87.5%` (`0.8750`)
  - **Recall:** `93.3%` (`0.9333`)
  - **F1 Score:** `90.3%` (`0.9032`)
  - **ROC-AUC:** `92.0%` (`0.9200`)
  - **Confusion Matrix:** `TN = 13`, `FP = 2`, `FN = 1`, `TP = 14`
- **5-Fold Stratified CV F1:** `94.2% ± 5.1%` (from `ml/model_report.json`)
- **Simple Keyword Baseline (`>= 2` hardcoded keywords):**
  - **Accuracy:** `73.3%`, **Precision:** `100.0%`, **Recall:** `46.7%`, **F1 Score:** `63.6%` (`0.6364`)
- **Limitations:** Compact 120-sample dataset; static text/URL analysis without live DNS/WHOIS/TLS inspection; concept drift in real-world phishing; low risk never guarantees safety.
