# PhishLens Architecture

## 1. High-Level Design

PhishLens is designed around a **zero-backend, privacy-preserving browser architecture**:

```text
+-------------------------------------------------------------------+
|                        User Browser (Client)                      |
|                                                                   |
|  +------------------+   +--------------------------------------+  |
|  |  React + Vite UI |-->|  sanitizeInput() & defangText()      |  |
|  +------------------+   +------------------+-------------------+  |
|                                            |                      |
|                         +------------------+-------------------+  |
|                         v                                      v  |
|           +---------------------------+      +-----------------+  |
|           | Deterministic Heuristics  |      | Browser ML      |  |
|           | - urlAnalyzer.ts          |      | mlClassifier.ts |  |
|           | - textAnalyzer.ts         |      | (JSON weights)  |  |
|           +-------------+-------------+      +--------+--------+  |
|                         |                             |           |
|                         +--------------+--------------+           |
|                                        v                          |
|                         +-----------------------------+           |
|                         | riskEngine.ts (0-100 Score) |           |
|                         | + Evidence Spans + Advice   |           |
|                         +--------------+--------------+           |
|                                        |                          |
|                    +-------------------+-------------------+      |
|                    v                                       v      |
|        +-----------------------+             +-----------------+  |
|        | localStorage History  |             | .JSON / .MD     |  |
|        | (Client-Only)         |             | Report Export   |  |
|        +-----------------------+             +-----------------+  |
+-------------------------------------------------------------------+

Offline Build Step (Developer / CI):
ml/dataset.py --> ml/train_model.py (scikit-learn) --> src/data/mlModelWeights.json
                                                   --> ml/model_report.json
```

## 2. Core Modules

- `src/engine/sanitize.ts`: Strips control and zero-width characters, enforces length limits (`10,000` chars), strips HTML tags, and provides URL defanging (`hxxp://`, `[.]`).
- `src/engine/urlAnalyzer.ts`: Pure text URL parser using the standard `URL` constructor (never making network calls). Checks scheme safety, HTTP vs HTTPS, `@` userinfo traps, IPv4/IPv6 literal hosts, Punycode/non-ASCII homographs, URL shorteners, suspicious TLDs, deeply nested subdomains, Levenshtein typosquatting against protected brands, and credential-harvesting path keywords.
- `src/engine/textAnalyzer.ts`: Scans emails/SMS for urgency/threat framing, credential/identity requests, financial lures, and authority impersonation, while extracting embedded URLs for recursive `urlAnalyzer` inspection.
- `src/engine/mlClassifier.ts`: Reimplements `scikit-learn`'s `TfidfVectorizer(analyzer="char_wb", ngram_range=(3, 5), sublinear_tf=True)` + `LogisticRegression` dot-product inference in pure TypeScript using `src/data/mlModelWeights.json`.
- `src/engine/riskEngine.ts`: Combines heuristic points (70%) and ML probability (30%), preserving strong deterministic red flags when `heuristicScore >= 60`, and generates severity levels (`low`, `moderate`, `high`, `critical`), safe recommendations, and limitations.
