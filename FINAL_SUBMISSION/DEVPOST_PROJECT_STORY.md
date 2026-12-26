# PhishLens – Intelligent Phishing Detection

## Inspiration
Ordinary users receive suspicious links, delivery fee SMS messages, and urgent "account suspended" emails every day. Existing security tools either require uploading private messages and sensitive URLs to third-party cloud servers—creating a privacy risk—or return opaque "safe/unsafe" verdicts without explaining *why*. We built **PhishLens** to give everyday users a fast, zero-upload, explainable way to inspect suspicious links and messages directly in their browser before clicking.

## What it does
PhishLens is a privacy-first defensive cybersecurity dashboard that runs **100% locally in the browser**:
- **Suspicious URL Analyzer:** Inspects URLs purely as text (never fetching or visiting them) to detect lookalike brand domains, typosquatting, Punycode/IDN homographs (`xn--`), `@` userinfo redirect traps, raw IPv4/IPv6 hosts, high-abuse TLDs, URL shorteners, deeply nested subdomains, and credential-harvesting path keywords.
- **Email & SMS Analyzer:** Scans message text for artificial urgency, credential/identity requests (passwords, PINs, SSNs, seed phrases), financial lures (customs fees, tax refunds, gift cards), and authority impersonation, while extracting and analyzing embedded URLs.
- **Hybrid Explainable Risk Score (0–100):** Combines deterministic cybersecurity heuristics (70% weight) with an in-browser **TF-IDF + Logistic Regression** classifier (30% weight, toggleable).
- **Evidence Highlighting & Defanging:** Highlights exact suspicious substrings in a safe, non-clickable view and defangs URLs (`hxxps://...[.]...`) in reports and history.
- **Local History & Exportable Reports:** Saves scan history strictly in `localStorage` and exports `.json` and `.md` security assessment reports.
- **Interactive Educational Examples & Methodology:** Lets users practice spotting red flags on safe synthetic fixtures and transparently documents model validation metrics and limitations.

## How we built it
- **Frontend & UI:** Built with **React 18**, **TypeScript**, **Vite**, **Tailwind CSS**, and **Lucide Icons** using an accessible dark-slate cybersecurity palette.
- **Detection Engine:** Implemented pure TypeScript analyzers (`urlAnalyzer.ts`, `textAnalyzer.ts`, `sanitize.ts`, `riskEngine.ts`) with Levenshtein distance typosquatting checks and span-based evidence extraction.
- **Browser-Side ML:** Trained a `TfidfVectorizer(analyzer="char_wb", ngram_range=(3, 5))` + `LogisticRegression` model in Python (`scikit-learn`) on a 120-sample balanced synthetic/public-pattern corpus, exported the vocabulary, IDF, and coefficients to `mlModelWeights.json`, and wrote a matching TypeScript inference engine (`mlClassifier.ts`).
- **Testing & Deployment:** Verified with **18 Vitest unit/integration tests** and **Playwright E2E tests** across desktop and mobile viewports, and deployed via **GitHub Actions** to **GitHub Pages**.

## Challenges we ran into
- **Exact Parity Between Python and TypeScript TF-IDF:** `scikit-learn`'s `char_wb` analyzer pads tokens with spaces and applies sublinear TF (`1 + log(tf)`) plus L2 normalization. Replicating this exact pipeline in TypeScript ensured our browser inference matches Python training probabilities.
- **Balancing Sensitivity vs. False Positives:** We tuned heuristic weights and combined them with ML probabilities so strong deterministic red flags (like `@` userinfo traps or brand lookalikes) are never masked by a low ML score, while keeping benign documentation URLs and normal workplace messages in the Low Risk tier.
- **Honest Uncertainty:** Static text analysis cannot inspect live DNS, TLS certificates, or cloaked web pages. Designing the UI to clearly state that a low-risk score *never guarantees safety* was essential.

## Accomplishments that we're proud of
- Achieved **100% browser-side execution** with zero paid APIs, zero backend servers, and zero network requests to suspicious URLs.
- Outperformed a simple keyword-count baseline (**0.6364 F1**) with our lightweight TF-IDF + Logistic Regression model (**0.9032 F1**, **90.0% accuracy**, **87.5% precision**, **93.3% recall**, **0.9200 ROC-AUC** on the held-out test split).
- Delivered a complete, tested, responsive application with automated Vitest + Playwright coverage and exportable security reports.

## What we learned
- Explainability is most useful when tied directly to highlighted evidence spans in the user's own text rather than abstract model weights.
- Security tools must be designed defensively from the start—sanitizing inputs, defanging URLs, and communicating limitations clearly.

## What's next
- Expand training and evaluation onto larger openly licensed phishing URL and SMS datasets (e.g., PhishTank/UCI SMS corpora) with periodic weight updates.
- Add optional, user-initiated client-side `.eml` header parsing (SPF/DKIM/DMARC alignment explanation) while keeping all processing strictly local.
