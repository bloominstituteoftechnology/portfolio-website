import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// Stands in for the axe half of the Lighthouse accessibility audit and also covers the open game dialogs.
for (const route of ['', 'technical/', 'business/']) {
  test(`axe: no serious or critical violations on /${route}`, async ({ page }) => {
    await page.goto(route);
    const { violations } = await new AxeBuilder({ page }).analyze();
    const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  });
}

for (const game of ['uno', 'hangman', 'hex']) {
  test(`axe: ${game} dialog has no serious or critical violations`, async ({ page }) => {
    await page.goto('technical/');
    await page.locator(`.idx .pcard[data-play="${game}"]`).click();
    await expect(page.locator('#tf-dialog')).toBeVisible();
    await page.waitForTimeout(400);
    const { violations } = await new AxeBuilder({ page }).include('#tf-dialog').analyze();
    const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  });
}

test('hangman masked word is exposed to screen readers', async ({ page }) => {
  await page.goto('technical/');
  await page.locator('.idx .pcard[data-play="hangman"]').click();
  const word = page.locator('#tf-dialog [data-word]');
  await expect(word).toHaveAttribute('role', 'img');
  await expect(word).toHaveAttribute('aria-label', /^Word: (_ )*_, \d+ letters$/);
  await expect(page.locator('#tf-dialog .hang__art')).not.toHaveAttribute('role', /./);
});

test('uno cards carry a colour letter as a non-colour cue', async ({ page }) => {
  await page.goto('technical/');
  await page.locator('.idx .pcard[data-play="uno"]').click();
  const cards = page.locator('#tf-dialog .uno__hand .uno-card[data-color]:not([data-color="wild"])');
  const n = await cards.count();
  for (let i = 0; i < n; i++) {
    const c = cards.nth(i);
    const color = (await c.getAttribute('data-color'))!;
    await expect(c).toHaveAttribute('data-cue', color[0].toUpperCase());
    expect(await c.evaluate((el) => getComputedStyle(el, '::before').content)).toBe(`"${color[0].toUpperCase()}"`);
  }
});

test('technical stats at 360px: no doubled borders (separators do not shift nth-child)', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('technical/');
  const second = page.locator('.stats > div').nth(1);
  await expect(second).toHaveCSS('border-right-width', '0px');
  await expect(page.locator('.stats > div').nth(2)).toHaveCSS('border-bottom-width', '0px');
});
