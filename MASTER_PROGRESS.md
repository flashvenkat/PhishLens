# PhishLens – Master Progress Tracker

**Project:** PhishLens – Intelligent Phishing Detection  
**Hackathon:** GenHacks 2026 (`https://genhacks-open.devpost.com/`)  
**Track:** AI, Agentic Systems, Cybersecurity, and Dev Tools  
**Deadline:** December 27, 2026, 3:30 AM IST (December 26, 2026, 5:00 PM EST)  
**Project Directory:** `C:\Users\mrush\PhishLens`  

---

## 1. Research & Hackathon Rules Summary

### Official GenHacks 2026 Rules & Requirements
- **Eligibility:** Open globally to students age 13+ (solo or any team size). Companies/professional organizations excluded.
- **Timing:** Project must be built during the hackathon window (Nov 1 – Dec 26, 2026, 5:00 PM ET / Dec 27, 3:30 AM IST).
- **Allowed Tools:** Open-source libraries, APIs, templates, and AI tools are permitted **provided they are explicitly disclosed** in the project description.
- **Track:** AI, Agentic Systems, Cybersecurity, and Dev Tools.
- **Submission Deliverables:** Project story, Built With list, public GitHub repository, live deployed link, demo video (< 3 minutes), thumbnail, 3:2 screenshots (< 5 MB each), AI usage disclosure.

### Existing Phishing Detection Tools & Their Limitations
1. **Cloud-only URL/Email Scanners (e.g., VirusTotal, urlscan.io, cloud email gateways):**
   - Require uploading potentially sensitive emails, private links, or internal tokens to third-party servers.
   - Often return opaque "malicious / clean" verdicts without explaining *why* to non-technical users.
   - Cannot inspect offline or pre-click SMS/DM text without server roundtrips.
2. **Blocklist-based Browser Protections (e.g., Safe Browsing):**
   - Lag behind newly registered lookalike domains, typosquats, and zero-hour phishing kits.
   - Do not analyze social-engineering text (urgency, credential harvesting, financial fraud phrasing) in emails or SMS.
3. **Black-box LLM/ML Classifiers:**
   - High hosting cost or paid API key dependencies.
   - Susceptible to overconfident false negatives, making users think a "low risk" score guarantees safety.

### PhishLens Original Contributions
1. **100% Browser-Side Privacy-First Architecture:** Zero server uploads for URLs, emails, or SMS text. Never fetches, visits, or executes suspicious URLs, scripts, or attachments.
2. **Hybrid Explainable Engine (Heuristic + In-Browser ML):** Combines deterministic cybersecurity signals (Unicode/IDN homographs, Punycode, brand typosquatting via Levenshtein similarity, IP-literal hosts, `@` userinfo traps, suspicious TLDs, URL shorteners, urgency/financial/credential-harvesting NLP indicators) with a lightweight Logistic Regression TF-IDF + feature model trained in Python (`scikit-learn`) and exported as pure JSON weights for zero-dependency TypeScript inference.
3. **Evidence-Highlighted Risk Assessment (0–100):** Every finding maps to exact highlighted substrings/tokens in the user's input, severity level, and plain-English explanation + safe next steps.
4. **Honest Uncertainty & Limitations:** Explicitly communicates that a low-risk score does **not** guarantee safety, documents dataset/model limitations, and includes interactive educational awareness examples.

---

## 2. Execution Checklist

- [x] **Phase 1: Research & Planning**
  - [x] Review GenHacks 2026 rules and track requirements
  - [x] Analyze existing phishing detection limitations & document original contributions
  - [x] Create `MASTER_PROGRESS.md`
- [ ] **Phase 2: Core Detection Engine & Optional ML Classifier**
  - [ ] Build pure TypeScript URL & Text heuristic analyzer with evidence span extraction
  - [ ] Build Python `scikit-learn` training pipeline on openly licensed/reproducible synthetic + public-pattern phishing dataset, export JSON weights, and record exact metrics (Precision, Recall, F1, Confusion Matrix, baseline comparison)
  - [ ] Integrate browser-side ML inference alongside heuristic scoring (0–100)
- [ ] **Phase 3: Frontend Dashboard (React + TypeScript + Vite)**
  - [ ] Initialize Vite + React + TypeScript + Tailwind CSS + Lucide icons
  - [ ] Implement distinctive dark-slate cybersecurity UI with accessible contrast
  - [ ] Build Landing Overview, URL Scanner, Email/SMS Scanner, Explainable Risk Report, Analysis History (`localStorage`), Educational Examples, and Model Methodology & Limitations pages
  - [ ] Add downloadable JSON / Markdown security assessment reports
- [ ] **Phase 4: Validation & QA**
  - [ ] Unit & integration tests (Vitest) covering malformed URLs, empty inputs, legitimate & suspicious samples, sanitization, and ML inference
  - [ ] End-to-end tests (Playwright) covering desktop & mobile viewports
  - [ ] Document actual results in `TEST_REPORT.md`
- [ ] **Phase 5: Deployment**
  - [ ] Security audit of all files (no secrets/credentials)
  - [ ] Create public GitHub repository (`flashvenkat/PhishLens`) with `README.md`, `LICENSE`, `.gitignore`, `ARCHITECTURE.md`
  - [ ] Deploy live web app (GitHub Pages / Vercel) and verify fresh-input functionality
- [ ] **Phase 6: GenHacks Submission Package (`FINAL_SUBMISSION/`)**
  - [ ] `DEVPOST_PROJECT_STORY.md`
  - [ ] `BUILT_WITH.txt`
  - [ ] `SUBMISSION_LINKS.md`
  - [ ] `TEST_REPORT.md`
  - [ ] `AI_USAGE_DISCLOSURE.md`
  - [ ] `PROJECT_THUMBNAIL.png`
  - [ ] 3:2 product screenshots (< 5 MB each)
  - [ ] Architecture diagram
  - [ ] Demo video narration script & `< 3 min` demo video (`demo_video.mp4`)
  - [ ] `FINAL_SUBMISSION_CHECKLIST.md`
