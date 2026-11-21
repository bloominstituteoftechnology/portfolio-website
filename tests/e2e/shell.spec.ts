import { test, expect, type Page } from '@playwright/test';

for (const [path, world, h1] of [
  ['', 'home', /Tytus Felbor — engineer and founder/],
  ['technical/', 'tech', /Engineering/],
  ['business/', 'biz', /Ventures/],
] as const)
  test(`route ${path || '/'} renders ${world}`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('html')).toHaveAttribute('data-world', world);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveText(h1);
    await expect(page.locator('#contact a[href^="mailto:tytus.felbor@icloud.com"]').first()).toBeVisible();
    await expect(page.locator('footer')).toContainText('Based in Stockholm');
    await expect(page.locator('a[target="_blank"]')).toHaveCount(0);
  });

test('Get in touch scrolls to contact without changing route', async ({ page }) => {
  await page.goto('technical/');
  await page.getByRole('link', { name: 'Get in touch' }).first().click();
  await expect(page).toHaveURL(/\/technical\/$/);
  await expect(page.locator('#contact')).toBeInViewport();
});

// Short viewport so #contact starts below the fold even while the home page is still short.
async function openHomeWithContactOffscreen(page: Page) {
  await page.setViewportSize({ width: 1280, height: 560 });
  await page.goto('');
  await expect(page.locator('#contact')).not.toBeInViewport();
}

test('Get in touch on home (nav) scrolls #contact into view without changing route', async ({ page }) => {
  await openHomeWithContactOffscreen(page);
  await page.getByRole('link', { name: 'Get in touch' }).first().click();
  await expect(page).toHaveURL(/\/portfolio-website\/$/);
  await expect(page.locator('#contact')).toBeInViewport();
});

test('hero Get in touch button scrolls to contact', async ({ page }) => {
  await openHomeWithContactOffscreen(page);
  await page.locator('.hero a[data-scroll-contact]').click();
  await expect(page).toHaveURL(/\/portfolio-website\/$/);
  await expect(page.locator('#contact')).toBeInViewport();
});

test('Get in touch via keyboard moves focus into the contact section', async ({ page }) => {
  await page.goto('technical/');
  await page.getByRole('link', { name: 'Get in touch' }).first().focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#contact')).toBeInViewport();
  await expect.poll(() => page.evaluate(() => !!document.activeElement?.closest('#contact'))).toBe(true);
  await page.keyboard.press('Tab');
  expect(await page.evaluate(() => document.activeElement?.closest('#contact') !== null && document.activeElement?.tagName)).toBe('A');
});
