import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = path.resolve('FINAL_SUBMISSION');
const SHOT_DIR = path.join(OUT_DIR, 'screenshots');
fs.mkdirSync(SHOT_DIR, { recursive: true });

// Start vite preview
const server = spawn('npx', ['vite', 'preview', '--port', '4175'], {
  shell: true,
  stdio: 'ignore',
});

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function run() {
  await wait(2500);

  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 1200, height: 800 }, // Exact 3:2 ratio
    recordVideo: {
      dir: OUT_DIR,
      size: { width: 1200, height: 800 },
    },
  });

  const page = await context.newPage();
  await page.goto('http://localhost:4175/', { waitUntil: 'networkidle' });
  await wait(1200);
  await page.screenshot({ path: path.join(SHOT_DIR, '01_overview_3x2.png') });

  // 2. URL Scanner with synthetic phishing URL
  await page.getByRole('button', { name: /Scan a Suspicious URL/i }).click();
  await wait(600);
  await page.locator('#phishlens-input').fill('http://paypa1-security-update.tk/login/verify');
  await wait(600);
  await page.getByRole('button', { name: /Analyze URL/i }).click();
  await wait(1500);
  await page.screenshot({ path: path.join(SHOT_DIR, '02_url_scanner_report_3x2.png') });

  // Scroll down slightly to show findings & recommendations
  await page.evaluate(() => window.scrollBy(0, 380));
  await wait(1200);
  await page.screenshot({ path: path.join(SHOT_DIR, '03_explainable_findings_3x2.png') });
  await page.evaluate(() => window.scrollTo(0, 0));

  // 3. Email/SMS Scanner
  await page.getByRole('button', { name: /Email \/ SMS/i }).click();
  await wait(600);
  await page.getByRole('button', { name: /Parcel Delivery Fee Smishing/i }).click();
  await wait(600);
  await page.getByRole('button', { name: /Analyze Message/i }).click();
  await wait(1500);
  await page.screenshot({ path: path.join(SHOT_DIR, '04_message_scanner_3x2.png') });

  // 4. History
  await page.getByRole('button', { name: /History/i }).click();
  await wait(1000);

  // 5. Examples
  await page.getByRole('button', { name: /Examples/i }).click();
  await wait(1000);
  await page.getByRole('button', { name: /Reveal Red Flags/i }).first().click();
  await wait(1000);

  // 6. Methodology
  await page.getByRole('button', { name: /Methodology/i }).click();
  await wait(1500);
  await page.screenshot({ path: path.join(SHOT_DIR, '05_methodology_metrics_3x2.png') });

  const videoPath = await page.video().path();
  await context.close();

  // Render crisp 1200x800 Architecture Diagram PNG
  const archPage = await browser.newPage({ viewport: { width: 1200, height: 800 } });
  await archPage.setContent(`
    <html>
      <body style="margin:0;background:#020617;color:#f1f5f9;font-family:Inter,Segoe UI,sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;">
        <div style="width:1100px;padding:36px;border:1px solid #1e293b;border-radius:20px;background:#0f172a;">
          <h1 style="margin:0 0 8px 0;font-size:28px;color:#22d3ee;">PhishLens – Privacy-First Browser Architecture</h1>
          <p style="margin:0 0 24px 0;color:#94a3b8;font-size:14px;">100% Client-Side Execution · Zero Server Uploads · Never Visits Suspicious URLs</p>
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:18px;">
            <div style="border:1px solid #334155;border-radius:14px;padding:18px;background:#020617;">
              <div style="color:#38bdf8;font-weight:700;font-size:14px;margin-bottom:8px;">1. INPUT & SANITIZATION</div>
              <div style="font-size:13px;color:#cbd5e1;line-height:1.6;">
                • React + Vite Dashboard<br/>
                • <code>sanitizeInput()</code> strips control &amp; zero-width chars<br/>
                • <code>defangText()</code> converts links to <code>hxxp://</code> / <code>[.]</code><br/>
                • Zero HTML/script execution
              </div>
            </div>
            <div style="border:1px solid #334155;border-radius:14px;padding:18px;background:#020617;">
              <div style="color:#38bdf8;font-weight:700;font-size:14px;margin-bottom:8px;">2. HYBRID ANALYSIS ENGINE</div>
              <div style="font-size:13px;color:#cbd5e1;line-height:1.6;">
                • <b>URL Heuristics (70%):</b> @ traps, IP hosts, Punycode, Levenshtein typosquatting, TLDs<br/>
                • <b>Text NLP:</b> Urgency, credential &amp; financial lures<br/>
                • <b>Browser ML (30%):</b> TF-IDF + LogisticRegression JSON weights
              </div>
            </div>
            <div style="border:1px solid #334155;border-radius:14px;padding:18px;background:#020617;">
              <div style="color:#38bdf8;font-weight:700;font-size:14px;margin-bottom:8px;">3. EXPLAINABLE OUTPUT</div>
              <div style="font-size:13px;color:#cbd5e1;line-height:1.6;">
                • 0–100 Risk Score &amp; Severity<br/>
                • Highlighted Evidence Spans<br/>
                • Safe Action Recommendations<br/>
                • <code>localStorage</code> History<br/>
                • Downloadable .JSON / .MD Report
              </div>
            </div>
          </div>
          <div style="margin-top:22px;padding:16px;border:1px dashed #334155;border-radius:12px;background:#020617;display:flex;justify-content:space-between;align-items:center;">
            <div>
              <span style="color:#34d399;font-weight:700;font-size:13px;">OFFLINE ML PIPELINE (PYTHON / SCIKIT-LEARN):</span>
              <span style="color:#cbd5e1;font-size:13px;margin-left:8px;">ml/dataset.py → ml/train_model.py → src/data/mlModelWeights.json (90.0% Acc, 0.9032 F1)</span>
            </div>
          </div>
        </div>
      </body>
    </html>
  `);
  await archPage.screenshot({ path: path.join(OUT_DIR, 'ARCHITECTURE_DIAGRAM.png') });

  await browser.close();
  server.kill();

  // Rename webm to temp name for ffmpeg conversion
  const rawWebm = path.join(OUT_DIR, 'raw_demo.webm');
  if (fs.existsSync(rawWebm)) fs.unlinkSync(rawWebm);
  fs.renameSync(videoPath, rawWebm);
  console.log('Captured screenshots, architecture diagram, and raw_demo.webm');
}

run().catch((err) => {
  console.error(err);
  server.kill();
  process.exit(1);
});
