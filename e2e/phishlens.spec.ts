import { test, expect } from '@playwright/test';

test.describe('PhishLens E2E', () => {
  test('navigates tabs, scans suspicious URL, verifies evidence & history, and checks methodology', async ({
    page,
  }) => {
    await page.goto('/');

    // Landing page
    await expect(page.getByRole('heading', { name: /Inspect suspicious links/i })).toBeVisible();

    // Navigate to URL Scanner
    await page.getByRole('button', { name: /Scan a Suspicious URL/i }).click();
    const urlInput = page.locator('#phishlens-input');
    await urlInput.fill('http://paypa1-security-update.tk/login/verify');
    await page.getByRole('button', { name: /Analyze URL/i }).click();

    // Report rendered with high/critical score and findings
    await expect(page.getByRole('heading', { name: /Security Assessment Report/i })).toBeVisible();
    await expect(page.getByText(/Lookalike Domain/i).first()).toBeVisible();
    await expect(page.getByText(/never guarantees safety/i)).toBeVisible();

    // Empty input validation
    await page.getByRole('button', { name: /Clear/i }).click();
    await page.getByRole('button', { name: /Analyze URL/i }).click();
    await expect(page.getByRole('alert')).toContainText(/Please enter a URL/i);

    // Email/SMS Scanner with synthetic sample
    await page.getByRole('button', { name: /Email \/ SMS/i }).click();
    await page.getByRole('button', { name: /Parcel Delivery Fee Smishing/i }).click();
    await page.getByRole('button', { name: /Analyze Message/i }).click();
    await expect(page.getByRole('heading', { name: /Security Assessment Report/i })).toBeVisible();

    // History tab shows both scans
    await page.getByRole('button', { name: /History/i }).click();
    await expect(page.getByRole('heading', { name: /Local Analysis History/i })).toBeVisible();
    await expect(page.getByText(/hxxp:\/\/paypa1-security-update/i)).toBeVisible();

    // Examples tab
    await page.getByRole('button', { name: /Examples/i }).click();
    await expect(page.getByRole('heading', { name: /Interactive Phishing Awareness/i })).toBeVisible();

    // Methodology tab
    await page.getByRole('button', { name: /Methodology/i }).click();
    await expect(page.getByRole('heading', { name: /Model Methodology/i })).toBeVisible();
    await expect(page.getByText(/90\.0%/)).toBeVisible();
  });
});
