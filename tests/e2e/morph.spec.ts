import { test, expect } from '@playwright/test';

test('nav click swaps theme, back restores it', async ({ page }) => {
  await page.goto('');
  await page.getByRole('link', { name: 'Technical', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-world', 'tech');
  await page.goBack();
  await expect(page.locator('html')).toHaveAttribute('data-world', 'home');
});

test('no console errors during navigation', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('');
  await page.getByRole('link', { name: 'Business', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-world', 'biz');
  await page.getByRole('link', { name: 'Technical', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-world', 'tech');
  await page.goBack();
  await expect(page.locator('html')).toHaveAttribute('data-world', 'biz');
  expect(errors).toEqual([]);
});

test('nav links are tagged data-morph', async ({ page }) => {
  await page.goto('');
  await expect(page.locator('.nav a[data-morph]')).toHaveCount(4);
});

test('view-transition rule present', async ({ page, request }) => {
  await page.goto('');
  const hrefs = await page.locator('link[rel=stylesheet]').evaluateAll((els) => els.map((e) => (e as HTMLLinkElement).href));
  let css = await page.locator('style').allTextContents().then((a) => a.join('\n'));
  for (const h of hrefs) css += await (await request.get(h)).text();
  expect(css).toContain('@view-transition');
  expect(css).toContain('circle(');
});

test('phone nav fits at 360px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('');
  for (const n of ['Home', 'Technical', 'Business'])
    await expect(page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: n, exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: /get in touch|contact/i }).first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});

test.describe('reveal origin', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'cross-document view transitions: chromium only');
  const probe = (page: import('@playwright/test').Page) =>
    page.evaluate(() => ({
      x: document.documentElement.style.getPropertyValue('--x'),
      key: sessionStorage.getItem('tf:morph'),
    }));

  for (const [from, to, world] of [
    ['', 'Technical', 'tech'],
    ['technical/', 'Home', 'home'],
    ['', 'Business', 'biz'],
  ] as const)
    test(`mouse click on ${to} from ${from || 'home'} reveals from the click point`, async ({ page }) => {
      await page.goto(from);
      await page.locator('.nav__links').getByRole('link', { name: to, exact: true }).click();
      await expect(page.locator('html')).toHaveAttribute('data-world', world);
      const p = await probe(page);
      expect(p.x).not.toBe('');
      expect(p.key).toBeNull();
    });

  test('back after a click navigation reveals from the centre', async ({ page }) => {
    await page.goto('');
    await page.locator('.nav__links').getByRole('link', { name: 'Technical', exact: true }).click();
    await expect(page.locator('html')).toHaveAttribute('data-world', 'tech');
    await page.goBack();
    await expect(page.locator('html')).toHaveAttribute('data-world', 'home');
    expect((await probe(page)).x).toBe('');
  });
});

for (const path of ['', 'technical/', 'business/'])
  test(`phone nav bar contains its content at 360px on /${path}`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto(path);
    const m = await page.evaluate(() => {
      const nav = document.querySelector('.nav') as HTMLElement;
      const btn = document.querySelector('.nav .btn') as HTMLElement;
      return { sw: nav.scrollWidth, cw: nav.clientWidth, btnRight: btn.getBoundingClientRect().right, navRight: nav.getBoundingClientRect().right };
    });
    expect(m.sw).toBeLessThanOrEqual(m.cw);
    expect(m.btnRight).toBeLessThanOrEqual(m.navRight);
  });
