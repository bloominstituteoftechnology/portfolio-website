import { test, expect } from '@playwright/test';

test('clicking a row marks only it as pressed', async ({ page }) => {
  await page.goto('');
  const rows = page.locator('#origins .atlas__row');
  await expect(rows).toHaveCount(5);
  await expect(rows.nth(4)).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#origins').getByRole('button', { name: /Geneva/ }).click();
  await expect(rows.nth(2)).toHaveAttribute('aria-pressed', 'true');
  for (const i of [0, 1, 3, 4]) await expect(rows.nth(i)).toHaveAttribute('aria-pressed', 'false');
});

test('timeline copy and stats', async ({ page }) => {
  await page.goto('');
  const sec = page.locator('#origins');
  await expect(sec).toContainText('President, Phi Sigma Kappa');
  await expect(sec).toContainText('01 · Origins');
  await expect(sec.locator('.atlas__stats')).toContainText('5 cities');
  await expect(sec.locator('.now')).toHaveText('NOW');
  await expect(sec.locator('ol > li')).toHaveCount(5);
});

test('globe canvas has size, an aria-label, and a drag leaves page scroll alone (360px)', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('');
  const canvas = page.locator('#globe');
  await canvas.scrollIntoViewIfNeeded();
  await expect(canvas).toHaveAttribute('aria-label', /globe/i);
  const box = (await canvas.boundingBox())!;
  expect(box.width).toBeGreaterThan(0);
  expect(box.height).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(await canvas.evaluate((c) => getComputedStyle(c).touchAction)).toBe('none');
  await page.waitForTimeout(500);
  const y0 = await page.evaluate(() => scrollY);
  await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.5);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.7, box.y + box.height * 0.6, { steps: 10 });
  await page.mouse.up();
  expect(await page.evaluate(() => scrollY)).toBe(y0);
});

test('globe actually renders ink pixels once in view', async ({ page }) => {
  await page.goto('');
  await page.locator('#globe').scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);
  const dark = await page.locator('#globe').evaluate((c: HTMLCanvasElement) => {
    const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
    let n = 0;
    for (let i = 3; i < d.length; i += 4) if (d[i]! > 0) n++;
    return n;
  });
  expect(dark).toBeGreaterThan(1000);
});

test('clicking a row turns the globe without errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('');
  await page.locator('#globe').scrollIntoViewIfNeeded();
  await page.getByRole('button', { name: /Poznań/ }).click();
  await page.waitForTimeout(1500);
  expect(errors).toEqual([]);
});

test('globe canvas is an img and a failed land fetch does not break the page', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.route(/land.*\.(json|png|svg|topojson|geojson)$/i, (r) => r.abort());
  await page.route(/globe.*\.(json|png)$/i, (r) => r.abort());
  await page.goto('');
  await expect(page.locator('#globe')).toHaveAttribute('role', 'img');
  await page.locator('#origins').scrollIntoViewIfNeeded();
  await page.locator('#origins').getByRole('button', { name: /Geneva/ }).click();
  await expect(page.locator('#origins .atlas__row').nth(2)).toHaveAttribute('aria-pressed', 'true');
  expect(errors).toEqual([]);
});

const LOGOS: Record<number, string[]> = {
  1: ['hill'],
  2: ['hobart'],
  3: ['polytech', '28digital'],
  4: ['kth', '28digital'],
};

test('rows carry their logos (decorative); Poznań has none; button names stay clean', async ({ page }) => {
  await page.goto('');
  const rows = page.locator('#origins .atlas__row');
  await expect(rows.nth(0).locator('img')).toHaveCount(0);
  for (const [i, ids] of Object.entries(LOGOS)) {
    const imgs = rows.nth(Number(i)).locator('img');
    await expect(imgs).toHaveCount(ids.length);
    for (const [k, id] of ids.entries()) {
      await expect(imgs.nth(k)).toHaveAttribute('data-logo', id);
      await expect(imgs.nth(k)).toHaveAttribute('aria-hidden', 'true');
      await expect(imgs.nth(k)).toHaveAttribute('alt', '');
    }
  }
  for (const n of [/Nice/, /Stockholm/, /Geneva/]) {
    const name = await page.locator('#origins').getByRole('button', { name: n }).getAttribute('aria-label');
    expect(name).not.toMatch(/28DIGITAL|Statesmen/);
  }
  await expect(page.locator('#origins').getByRole('button', { name: /Geneva/ })).toHaveAccessibleName(/^03 Geneva New York.*2021–25$/);
});

test('logos follow selection and hover', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('');
  const rows = page.locator('#origins .atlas__row');
  await rows.nth(0).scrollIntoViewIfNeeded();
  const op = (i: number) => rows.nth(i).locator('.logos').evaluate((e) => Number(getComputedStyle(e).opacity));
  // Stockholm is selected on load; Geneva is neither selected nor hovered
  await expect.poll(() => op(4)).toBeGreaterThan(0.3);
  await expect.poll(() => op(2)).toBeLessThan(0.1);
  await rows.nth(2).hover();
  await expect.poll(() => op(2)).toBeGreaterThan(0.3);
  await page.mouse.move(2, 2);
  await expect.poll(() => op(2)).toBeLessThan(0.1);
  await rows.nth(2).click();
  await page.mouse.move(2, 2);
  await expect.poll(() => op(2)).toBeGreaterThan(0.3);
  await expect.poll(() => op(4)).toBeLessThan(0.1);
});

test('logos do not overflow at 360px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('');
  await page.locator('#origins .atlas__list').scrollIntoViewIfNeeded();
  const rows = page.locator('#origins .atlas__row');
  await rows.nth(3).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const inside = await rows.nth(3).evaluate((r) => {
    const rr = r.getBoundingClientRect();
    return [...r.querySelectorAll('img')].every((i) => { const b = i.getBoundingClientRect(); return b.right <= rr.right + 0.5 && b.left >= rr.left - 0.5; });
  });
  expect(inside).toBe(true);
});
