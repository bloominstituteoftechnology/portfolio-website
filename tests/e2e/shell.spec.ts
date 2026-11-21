import { test, expect } from '@playwright/test';

for (const [path, world, h1] of [
  ['', 'home', /./],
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
