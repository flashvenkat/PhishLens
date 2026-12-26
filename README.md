# PhishLens – Intelligent Phishing Detection

**PhishLens** is a privacy-first, 100% browser-side defensive cybersecurity application that helps ordinary users inspect suspicious URLs, emails, and SMS messages **before** clicking or replying.

Built for **GenHacks 2026** (Track: *AI, Agentic Systems, Cybersecurity, and Dev Tools*).

---

## Key Features

- **Suspicious URL Analyzer (Pure Text):** Detects lookalike brand domains, typosquatting (Levenshtein edit distance + homoglyph normalization), Punycode/IDN homographs (`xn--`), `@` userinfo redirect traps, raw IP-literal hosts, high-abuse TLDs, URL shorteners, deeply nested subdomains, and credential-harvesting paths—**without ever visiting or fetching the URL**.
- **Email & SMS Message Analyzer:** Identifies artificial urgency/account threats, credential/identity harvesting, financial lures (customs fees, tax refunds, gift cards, wire transfers), authority impersonation, and automatically extracts & analyzes embedded URLs.
- **Hybrid Explainable Risk Score (0–100):** Combines deterministic cybersecurity heuristics (70% weight) with an in-browser **TF-IDF + Logistic Regression** classifier (30% weight, toggleable) trained offline in Python (`scikit-learn`) and exported as static JSON weights.
- **Evidence Highlighting & Defanging:** Highlights exact suspicious substrings directly in a safe, non-clickable view and defangs URLs (`hxxps://...[.]...`) in reports and history.
- **Local History & Exportable Reports:** Stores analysis history strictly in browser `localStorage` and exports downloadable `.json` and `.md` security assessment reports.
- **Interactive Educational Examples & Methodology:** Includes safe synthetic phishing/legitimate awareness examples and transparent ML validation metrics & limitations.

---

## Security & Privacy Guarantees

- **Zero Server Uploads:** All URL and message analysis executes locally in your browser.
- **No Network Fetching of Targets:** PhishLens never visits, resolves, or loads suspicious URLs.
- **No Script/Attachment Execution:** Inputs are sanitized, HTML-stripped, and rendered as plain text.
- **Honest Uncertainty:** A low-risk score never guarantees safety; PhishLens clearly documents static-analysis and dataset limitations.

---

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite 6, Tailwind CSS v4, Lucide Icons
- **ML Training (Offline):** Python 3.12, `scikit-learn` (char_wb 3–5 gram TF-IDF + Logistic Regression), NumPy
- **Testing:** Vitest (unit/integration), Playwright (Desktop Chrome & Mobile Pixel 5 E2E)

---

## Local Setup

```bash
# 1. Install frontend dependencies
npm install

# 2. (Optional) Re-train the ML model and regenerate weights & metrics
python ml/train_model.py

# 3. Start development server
npm run dev

# 4. Run unit & integration tests
npm test

# 5. Build production bundle & run Playwright E2E tests
npm run build
npm run test:e2e
```

---

## License

MIT License — see [LICENSE](./LICENSE).
