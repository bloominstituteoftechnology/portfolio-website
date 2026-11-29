import { test, expect } from '@playwright/test';
import { PROJECTS } from '../../src/data/projects';

const idx = (page: import('@playwright/test').Page) => page.locator('.idx .pcard:visible');

test('?f=robotics shows 6 cards and presses the chip', async ({ page }) => {
  await page.goto('technical/?f=robotics');
  await expect(idx(page)).toHaveCount(6);
  await expect(page.getByRole('button', { name: /^Robotics/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: /^All/ })).toHaveAttribute('aria-pressed', 'false');
});

test('clicking Coursework updates the URL and the grid', async ({ page }) => {
  await page.goto('technical/');
  await expect(idx(page)).toHaveCount(38);
  await page.getByRole('button', { name: /^Coursework/ }).click();
  await expect(page).toHaveURL(/\?f=course$/);
  await expect(idx(page)).toHaveCount(23);
  await page.getByRole('button', { name: /^All/ }).click();
  expect(new URL(page.url()).search).toBe('');
  await expect(idx(page)).toHaveCount(38);
});

test('a bad ?f= falls back to all with no page error', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('technical/?f=nonsense');
  await expect(idx(page)).toHaveCount(38);
  await expect(page.getByRole('button', { name: /^All/ })).toHaveAttribute('aria-pressed', 'true');
  expect(errors).toEqual([]);
});

test('Back restores filter and scroll', async ({ page }) => {
  await page.route('https://github.com/**', (r) => r.fulfill({ body: '<h1>repo</h1>', contentType: 'text/html' }));
  await page.goto('technical/?f=robotics');
  await page.evaluate(() => window.scrollTo({ top: 1200, behavior: 'instant' }));
  const card = page.locator('.idx .pcard', { hasText: 'ROS 2 & Gazebo' });
  // The card sits below y=1200 + viewport, so bring it into view first and record where we are.
  await card.scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => scrollY);
  expect(before).toBeGreaterThanOrEqual(1200);
  await card.click();
  await expect(page).toHaveURL(/github\.com/);
  await page.goBack();
  await expect(page).toHaveURL(/\?f=robotics$/);
  await expect(idx(page)).toHaveCount(6);
  await expect.poll(async () => Math.abs((await page.evaluate(() => scrollY)) - before)).toBeLessThanOrEqual(50);
});

test('detail card opens a dialog; Escape closes and returns focus', async ({ page }) => {
  await page.goto('technical/');
  const card = page.locator('.idx .pcard', { hasText: '3D machine vision' });
  await card.click();
  const dlg = page.locator('#tf-dialog');
  await expect(dlg).toBeVisible();
  await expect(dlg.locator('img')).toBeVisible();
  await expect(dlg).toContainText('Polytech Nice-Sophia · 3D Machine Vision');
  await expect(dlg).toContainText('Coursework without a public repository.');
  await page.keyboard.press('Escape');
  await expect(dlg).toBeHidden();
  await expect(card).toBeFocused();
});

test('backdrop click closes the dialog', async ({ page }) => {
  await page.goto('technical/');
  await page.locator('.idx .pcard', { hasText: 'Sensor fusion' }).click();
  await expect(page.locator('#tf-dialog')).toBeVisible();
  await page.mouse.click(5, 5);
  await expect(page.locator('#tf-dialog')).toBeHidden();
});

test('play cards open the dialog with a game slot', async ({ page }) => {
  await page.goto('technical/');
  await page.locator('.idx .pcard[data-play="hex"]').click();
  await expect(page.locator('#tf-dialog')).toBeVisible();
  await expect(page).toHaveURL(/technical\/$/);
  await page.keyboard.press('Escape');
  await expect(page.locator('#tf-dialog')).toBeHidden();
});

test('stats row and header copy', async ({ page }) => {
  await page.goto('technical/');
  const co = PROJECTS.filter((p) => p.coauthor).length;
  const stats = (await page.locator('.stats').textContent())!.replace(/\s+/g, ' ').trim();
  expect(stats).toBe(`${PROJECTS.length} projects · ${co} co-authored · 1 paper in progress`);
  expect(stats).toBe('38 projects · 3 co-authored · 1 paper in progress');
  expect(stats.toLowerCase()).not.toContain('languages');
  await expect(page.locator('.phead p')).toContainText('Cards open the repo, a playable game, or the coursework details.');
  await expect(page.locator('.feat .pcard')).toHaveCount(6);
});

test('repo cards are same-tab links; co-authored ones show the owner', async ({ page }) => {
  await page.goto('technical/');
  await expect(page.locator('a[target="_blank"]')).toHaveCount(0);
  await expect(page.locator('.feat .pcard').first()).toContainText('@liviacardaccia02 ↗');
});

test.describe('javascript disabled', () => {
  test.use({ javaScriptEnabled: false });
  test('all cards visible, repo links work, chips hidden', async ({ page }) => {
    await page.goto('technical/?f=robotics');
    await expect(idx(page)).toHaveCount(38);
    expect(await page.locator('.pcard').first().getAttribute('href')).toMatch(/^https:\/\/github\.com\//);
    await expect(page.locator('#filters')).toBeHidden();
    await expect(page.locator('.idx .pcard[data-play]').first()).toHaveAttribute('href', /^https:\/\/github\.com\//);
  });
});

test('360px: no horizontal scroll', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('technical/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
