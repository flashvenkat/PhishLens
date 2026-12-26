import { test, expect } from '@playwright/test';

test.describe('PhishLens E2E', () => {
  test('verifies privacy (zero external requests), scanning, report export, history deletion, and methodology', async ({
    page,
  }) => {
    const externalRequests: string[] = [];
    page.on('request', (req) => {
      const url = req.url();
      if (!url.startsWith('http://localhost:4175') && !url.startsWith('http://localhost:4173') && !url.startsWith('data:') && !url.startsWith('blob:')) {
        externalRequests.push(url);
      }
    });

    await page.goto('/');

    // Landing page
    await expect(page.getByRole('heading', { name: /Inspect suspicious links/i })).toBeVisible();

    // Navigate to URL Scanner
    await page.getByRole('button', { name: /Scan a Suspicious URL/i }).click();
    const urlInput = page.locator('#phishlens-input');
    await urlInput.fill('http://paypa1-security-update.tk/login/verify');
    await page.getByRole('button', { name: /Analyze URL/i }).click();

    // Report rendered with high/critical score, findings, and defanged URL
    await expect(page.getByRole('heading', { name: /Security Assessment Report/i })).toBeVisible();
    await expect(page.getByText(/Lookalike Domain/i).first()).toBeVisible();
    await expect(page.getByText(/never guarantees safety/i)).toBeVisible();

    // Verify Export .MD and Export .JSON trigger downloads
    const [mdDownload] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: /Export \.MD/i }).click(),
    ]);
    expect(mdDownload.suggestedFilename()).toMatch(/^phishlens-report-.*\.md$/);

    const [jsonDownload] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: /Export \.JSON/i }).click(),
    ]);
    expect(jsonDownload.suggestedFilename()).toMatch(/^phishlens-report-.*\.json$/);

    // Empty input validation
    await page.getByRole('button', { name: /Clear/i }).click();
    await page.getByRole('button', { name: /Analyze URL/i }).click();
    await expect(page.getByRole('alert')).toContainText(/Please enter a URL/i);

    // Email/SMS Scanner with synthetic sample
    await page.getByRole('button', { name: /Email \/ SMS/i }).click();
    await page.getByRole('button', { name: /Parcel Delivery Fee Smishing/i }).click();
    await page.getByRole('button', { name: /Analyze Message/i }).click();
    await expect(page.getByRole('heading', { name: /Security Assessment Report/i })).toBeVisible();

    // History tab shows both scans, and supports single delete + clear all
    await page.getByRole('button', { name: /History/i }).click();
    await expect(page.getByRole('heading', { name: /Local Analysis History/i })).toBeVisible();
    await expect(page.getByText(/hxxp:\/\/paypa1-security-update/i)).toBeVisible();

    await page.getByRole('button', { name: /Delete history item/i }).first().click();
    await page.getByRole('button', { name: /Clear All History/i }).click();
    await expect(page.getByText(/No scans recorded yet/i)).toBeVisible();

    // Examples tab
    await page.getByRole('button', { name: /Examples/i }).click();
    await expect(page.getByRole('heading', { name: /Interactive Phishing Awareness/i })).toBeVisible();

    // Methodology tab
    await page.getByRole('button', { name: /Methodology/i }).click();
    await expect(page.getByRole('heading', { name: /Model Methodology/i })).toBeVisible();
    await expect(page.getByText(/90\.0%/)).toBeVisible();

    // Privacy guarantee: zero outbound network requests to suspicious or external hosts
    expect(externalRequests).toEqual([]);
  });
});
