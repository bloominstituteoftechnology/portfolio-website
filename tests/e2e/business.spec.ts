import { test, expect } from '@playwright/test';

test.describe('business page', () => {
  test.beforeEach(async ({ page }) => { await page.goto('business/'); });

  test('h1 is Ventures with no subtitle', async ({ page }) => {
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveText('Ventures');
    await expect(page.locator('.phead p')).toHaveCount(0);
  });

  test('stats row', async ({ page }) => {
    const stats = (await page.locator('.bstats').textContent())!.replace(/\s+/g, ' ').trim();
    expect(stats).toBe('9 mo · idea to the end of the EIT Digital VIP 3 · founders, 3 countries 129 · merged PRs, 30 written by AI agents 4 · open-source releases');
    for (const [n, t] of [['9 mo', 'idea to the end of the EIT Digital VIP'], ['3', 'founders, 3 countries'], ['129', 'merged PRs, 30 written by AI agents'], ['4', 'open-source releases']]) {
      const d = page.locator('.bstats > div', { hasText: t });
      await expect(d.locator('b')).toHaveText(n);
    }
  });

  test('Daedal entry', async ({ page }) => {
    const e = page.locator('.entry', { has: page.getByRole('heading', { name: 'Daedal Studio' }) });
    await expect(e).toContainText('Co-founder & CEO');
    await expect(e).toContainText('Venture Incubation Programme (VIP) 2026');
    await expect(page.locator('blockquote')).toHaveCount(0);
    await expect(e.getByRole('link', { name: 'daedal.studio' })).toHaveAttribute('href', 'https://daedal.studio');
    await expect(e.getByRole('link', { name: 'Archived codebase' })).toHaveAttribute('href', 'https://github.com/TFelbor/daedal-studio');
  });

  test('Daedal mark is decorative and the heading stays the name', async ({ page }) => {
    const e = page.locator('.entry', { has: page.getByRole('heading', { name: 'Daedal Studio' }) });
    const mark = e.locator('h2 img');
    await expect(mark).toHaveCount(1);
    await expect(mark).toHaveAttribute('aria-hidden', 'true');
    await expect(mark).toHaveAttribute('alt', '');
    await expect(e.locator('figure, ol')).toHaveCount(0);
  });

  test('no horizontal overflow at 360px', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto('business/');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });

  test('four open-source tiles', async ({ page }) => {
    await expect(page.locator('.oss a')).toHaveCount(4);
    await expect(page.locator('.oss a b')).toHaveText(['daedal-studio', 'tcg-dimensions', 'claude-issue-to-pr-template', 'deck-box-calculator']);
  });

  test('current venture card', async ({ page }) => {
    const v = page.locator('.venture');
    await expect(v.getByRole('heading', { name: 'In the works' })).toBeVisible();
    await expect(v).toContainText("Something new, still taking shape. We're working out the idea now; next comes hard stress-testing and validating our assumptions. Details once that's done.");
    await expect(v).toContainText('Current venture · Stockholm');
    const soon = v.locator('.soon');
    await expect(soon).toHaveText('Link coming soon');
    await expect(soon).toHaveAttribute('aria-disabled', 'true');
    expect(await soon.evaluate((el) => el.tagName)).not.toBe('A');
    await expect(v.getByRole('link')).toHaveCount(0);
  });

  test('venture card is sticky from 900px up', async ({ page }) => {
    await page.setViewportSize({ width: 1200, height: 800 });
    await expect(page.locator('.side')).toHaveCSS('position', 'sticky');
    await page.setViewportSize({ width: 800, height: 800 });
    await expect(page.locator('.side')).toHaveCSS('position', 'static');
  });

  test('no horizontal scroll at 360px', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
});
