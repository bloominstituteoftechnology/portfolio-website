import { test, expect } from '@playwright/test';
import { PROJECTS } from '../../src/data/projects';

test('section order on the home page', async ({ page }) => {
  await page.goto('');
  const order = await page.$$eval('main > section', (els) => els.map((e) => (e.id ? '#' + e.id : '.' + e.classList[0])));
  expect(order).toEqual(['.hero', '#origins', '#work', '#beyond']);
});

test('doors: copy, soon card, morph links', async ({ page }) => {
  await page.goto('');
  const work = page.locator('#work');
  await expect(work).toContainText('02 · Work');
  await expect(work).toContainText('Two sides of the work');
  const co = PROJECTS.filter((p) => p.coauthor).length;
  await expect(work.locator('.door--tech')).toContainText(`${PROJECTS.length} projects · ${co} co-authored`);
  await expect(work.locator('.door--tech')).toContainText('38 projects · 3 co-authored');
  await expect(work.locator('.door--tech .term')).toContainText(`+${PROJECTS.length - 5}`);
  await expect(work.locator('.door--biz')).toContainText('3 chapters');
  await expect(work.locator('.door--biz')).toContainText('Code and dataset, open-sourced');
  for (const [sel, path] of [['.door--tech', '/technical/'], ['.door--biz', '/business/']] as const) {
    const a = work.locator(sel);
    await expect(a).toHaveAttribute('href', new RegExp(path + '$'));
    await expect(a).toHaveAttribute('data-morph', /.*/);
  }
  const soon = work.locator('.door--soon');
  await expect(soon).toHaveAttribute('aria-disabled', 'true');
  expect(await soon.evaluate((e) => e.tagName)).toBe('DIV');
  expect(await soon.locator('a, button, [tabindex]').count()).toBe(0);
  await expect(soon).toContainText('More coming soon');
  await expect(soon).toContainText('Not open yet');
  expect(await soon.textContent()).not.toContain('—');
});

test('doors are equal-sized at 1280 and stack at 360', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('');
  const boxes = await page.$$eval('#work .door', (els) => els.map((e) => { const r = e.getBoundingClientRect(); return [r.width, r.height, r.top]; }));
  expect(boxes).toHaveLength(3);
  for (const b of boxes) {
    expect(Math.abs(b[0] - boxes[0][0])).toBeLessThanOrEqual(1);
    expect(Math.abs(b[1] - boxes[0][1])).toBeLessThanOrEqual(1);
    expect(b[1]).toBeGreaterThanOrEqual(419);
    expect(Math.abs(b[2] - boxes[0][2])).toBeLessThanOrEqual(1);
  }
  await page.setViewportSize({ width: 360, height: 740 });
  const tops = await page.$$eval('#work .door', (els) => els.map((e) => e.getBoundingClientRect().top));
  expect(tops[1]).toBeGreaterThan(tops[0]);
  expect(tops[2]).toBeGreaterThan(tops[1]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('beyond the work', async ({ page }) => {
  await page.goto('');
  const sec = page.locator('#beyond');
  await expect(sec).toContainText('03 · Beyond the work');
  await expect(sec.locator('article')).toHaveCount(4);
  for (const t of ['Treasurer, then president', '$2,500+', 'Real grants', 'NCAA D-III squash']) await expect(sec).toContainText(t);
  await expect(sec).toContainText('Treasurer for two years, then president for one');
  await expect(sec).toContainText('Raised by the whole chapter');
  await expect(sec).toContainText('Sport · Hobart');
  await expect(sec).toContainText('freshman and senior years');
  const txt = (await sec.textContent()) ?? '';
  expect(txt).not.toContain('Four seasons');
  expect(txt).not.toContain('bring back');
  expect(txt).not.toContain('2021–25');
  expect(txt).not.toContain('Trident');
  expect(txt).not.toContain('Triton');
});

test('beyond marks are decorative, unfocusable and in the right cards', async ({ page }) => {
  await page.goto('');
  const art = (i: number) => page.locator('#beyond article').nth(i);
  const lead = art(0).locator('.mark');
  await expect(lead).toHaveCount(1);
  await expect(lead).toHaveAttribute('alt', '');
  const sport = art(3).locator('.mark');
  await expect(sport).toHaveCount(2);
  await expect(art(3).locator('svg.mark--ball')).toHaveCount(1);
  await expect(art(3).locator('img.mark--ncaa')).toHaveAttribute('alt', '');
  for (const el of [lead, sport.nth(0), sport.nth(1)]) {
    await expect(el).toHaveAttribute('aria-hidden', 'true');
    expect(await el.evaluate((e) => (e as HTMLElement & SVGElement).tabIndex)).toBe(-1);
  }
  await expect(art(1).locator('.mark')).toHaveCount(0);
  await expect(art(2).locator('.mark')).toHaveCount(0);
});

for (const width of [1280, 820, 360]) {
  test(`beyond marks never overlap text at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('');
    await page.locator('#beyond').scrollIntoViewIfNeeded();
    const bad = await page.locator('#beyond article').evaluateAll((arts) => arts.flatMap((a) => {
      const texts = [...a.querySelectorAll('.label, b, p')].map((t) => t.getBoundingClientRect());
      return [...a.querySelectorAll('.mark')].flatMap((m) => {
        const r = m.getBoundingClientRect(), box = a.getBoundingClientRect();
        const out = r.left < box.left - 0.5 || r.right > box.right + 0.5;
        const hit = texts.some((t) => r.left < t.right && r.right > t.left && r.top < t.bottom && r.bottom > t.top);
        return out || hit || r.width === 0 ? [m.getAttribute('class')] : [];
      });
    }));
    expect(bad).toEqual([]);
  });
}

test('nav says Tech and the technical page title starts with Tech', async ({ page }) => {
  await page.goto('');
  await expect(page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Tech', exact: true })).toBeVisible();
  await expect(page.locator('.door--tech .label').first()).toHaveText('Tech');
  await page.goto('technical/');
  await expect(page).toHaveTitle(/^Tech \| /);
});
