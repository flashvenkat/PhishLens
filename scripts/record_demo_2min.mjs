import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = path.resolve('FINAL_SUBMISSION');
const AUDIO_DIR = path.join(OUT_DIR, 'audio_tmp');
const meta = JSON.parse(fs.readFileSync(path.join(AUDIO_DIR, 'narration_meta.json'), 'utf8').replace(/^\uFEFF/, ''));

const server = spawn('npx', ['vite', 'preview', '--port', '4176'], {
  shell: true,
  stdio: 'ignore',
});

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const durMs = (id) => {
  const item = meta.find((m) => m.id === id);
  return Math.round((item?.paddedSec ?? 12) * 1000);
};

async function run() {
  await wait(2500);

  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 1200, height: 800 },
    recordVideo: {
      dir: AUDIO_DIR,
      size: { width: 1200, height: 800 },
    },
  });

  const page = await context.newPage();
  const t0 = Date.now();
  const sleepUntil = async (targetTotalMs) => {
    const rem = targetTotalMs - (Date.now() - t0);
    if (rem > 0) await wait(rem);
  };

  let acc = 0;

  // Scene 01: Problem statement & Overview
  await page.goto('http://localhost:4176/', { waitUntil: 'networkidle' });
  acc += durMs('01');
  await sleepUntil(acc);

  // Scene 02: URL Scanner & entering synthetic lookalike URL
  await page.getByRole('button', { name: /Scan a Suspicious URL/i }).click();
  await wait(600);
  await page.locator('#phishlens-input').fill('http://paypa1-security-update.tk/login/verify');
  acc += durMs('02');
  await sleepUntil(acc);

  // Scene 03: Analyze URL -> Risk Score & Highlighted Evidence
  await page.getByRole('button', { name: /Analyze URL/i }).click();
  acc += durMs('03');
  await sleepUntil(acc);

  // Scene 04: Scroll to Findings, Recommendations, Limitations & Export
  await page.evaluate(() => window.scrollBy({ top: 380, behavior: 'smooth' }));
  await wait(1200);
  await page.getByRole('button', { name: /Export \.MD/i }).click();
  acc += durMs('04');
  await sleepUntil(acc);

  // Scene 05: Email / SMS Scanner
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.getByRole('button', { name: /Email \/ SMS/i }).click();
  await wait(600);
  await page.getByRole('button', { name: /Parcel Delivery Fee Smishing/i }).click();
  await wait(500);
  await page.getByRole('button', { name: /Analyze Message/i }).click();
  acc += durMs('05');
  await sleepUntil(acc);

  // Scene 06: Browser-side ML & Local History
  await page.getByRole('button', { name: /History/i }).click();
  acc += durMs('06');
  await sleepUntil(acc);

  // Scene 07: Educational Examples
  await page.getByRole('button', { name: /Examples/i }).click();
  await wait(800);
  await page.getByRole('button', { name: /Reveal Red Flags/i }).first().click();
  acc += durMs('07');
  await sleepUntil(acc);

  // Scene 08: Methodology & Model Validation
  await page.getByRole('button', { name: /Methodology/i }).click();
  await wait(1000);
  await page.evaluate(() => window.scrollBy({ top: 320, behavior: 'smooth' }));
  acc += durMs('08');
  await sleepUntil(acc);

  // Scene 09: Privacy & Limitations
  await page.evaluate(() => window.scrollBy({ top: 380, behavior: 'smooth' }));
  acc += durMs('09');
  await sleepUntil(acc);

  // Scene 10: Overview & Future Roadmap closing
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.getByRole('button', { name: /Overview/i }).click();
  acc += durMs('10');
  await sleepUntil(acc);

  const videoPath = await page.video().path();
  await context.close();
  await browser.close();
  server.kill();

  const rawWebm = path.join(AUDIO_DIR, 'demo_2min.webm');
  if (fs.existsSync(rawWebm)) fs.unlinkSync(rawWebm);
  fs.renameSync(videoPath, rawWebm);
  console.log('Recorded 2-min demo video:', rawWebm);
}

run().catch((err) => {
  console.error(err);
  server.kill();
  process.exit(1);
});
