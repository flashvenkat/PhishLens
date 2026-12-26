# AI Usage & Third-Party Disclosure

In accordance with **GenHacks 2026** rules, all AI tools, open-source libraries, and data sources used to build **PhishLens** are disclosed below.

## 1. AI Coding & Productivity Tools
- **Google Antigravity (Gemini):** Used for architecture planning, TypeScript/React component scaffolding, Python `scikit-learn` training script authoring, test authoring, and documentation drafting. All generated code was reviewed, built, and verified with automated unit, integration, and Playwright E2E tests.

## 2. Open-Source Libraries & Frameworks
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Lucide React
- **Machine Learning:** Python 3.12, `scikit-learn`, NumPy
- **Testing:** Vitest, Playwright

## 3. Data Sources & Attribution
- **Training & Demonstration Fixtures (`ml/dataset.py`, `src/data/sampleFixtures.ts`):** 100% synthetic URLs and messages modeled after publicly documented phishing taxonomies (APWG Phishing Activity Trends, NIST/CISA phishing awareness guidance, and standard URL/SMS phishing structural patterns). No private user data or live malicious payloads were used.
