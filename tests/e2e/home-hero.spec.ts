import { test, expect } from '@playwright/test';

for (const [w, h] of [[1280, 800], [360, 740]] as const)
  test(`no clipped ticker phrase at ${w}x${h}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await page.goto('');
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    const bad = await page.$$eval('.tick__word', (els) =>
      els.filter((e) => e.scrollWidth > (e.parentElement as HTMLElement).clientWidth + 1).map((e) => e.textContent));
    expect(bad).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });

test('reduced motion keeps the first phrase of each row', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('');
  await page.waitForTimeout(4000);
  await expect(page.locator('.tick__word.in')).toHaveText(['Spiking neural networks.', 'An EIT Digital–backed startup.']);
});

test('rotation advances the tech row', async ({ page }) => {
  await page.goto('');
  await expect(page.locator('.tick__row[data-kind="tech"] .tick__word.in')).toHaveText('Gesture-driven robots.', { timeout: 6000 });
});

test('hero has sr-only h1, contact button and three social links', async ({ page }) => {
  await page.goto('');
  await expect(page.locator('h1')).toHaveText('Tytus Felbor — engineer and founder');
  for (const n of ['LinkedIn', 'GitHub', 'Substack']) await expect(page.locator('.hero').getByRole('link', { name: n })).toBeVisible();
});
