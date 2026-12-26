# AI Usage & Third-Party Disclosure

In accordance with **GenHacks 2026** rules, all AI tools, open-source libraries, and data sources used to build **PhishLens** are explicitly disclosed below.

## 1. AI Tools Used
- **Google Antigravity / Gemini:** Used for software development, React/TypeScript/Vite implementation, Python `scikit-learn` training script authoring, automated test authoring, media packaging, and documentation.
- **ChatGPT:** Used for initial project planning, architectural guidance, and independent review/audit of deliverables.

All generated code and documentation were reviewed, built, and verified against automated unit, integration, and Playwright end-to-end tests.

## 2. Open-Source Libraries & Frameworks
- **Frontend:** React 18, TypeScript, Vite 6, Tailwind CSS v4, Lucide React
- **Machine Learning:** Python 3.12, `scikit-learn`, NumPy
- **Testing & Media:** Vitest, Playwright, FFmpeg

## 3. Data Sources & Attribution
- **Training & Demonstration Fixtures (`ml/dataset.py`, `src/data/sampleFixtures.ts`):** 120-sample balanced synthetic + public-pattern corpus (60 phishing, 60 legitimate; 90 training / 30 held-out test) modeled after publicly documented phishing taxonomies (APWG Phishing Activity Trends, NIST/CISA phishing awareness guidance, and standard URL/SMS phishing structural patterns). No private user data or live malicious payloads were used.
