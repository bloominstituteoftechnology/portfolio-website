import { test, expect, type Page } from '@playwright/test';

const openHex = async (page: Page) => {
  await page.goto('technical/');
  await page.locator('.idx .pcard[data-play="hex"]').click();
  await expect(page.locator('#tf-dialog .hex__board')).toBeVisible();
};
const cells = (page: Page) => page.locator('#tf-dialog .hex__board polygon[data-c]');
const stones = (page: Page) => page.locator('#tf-dialog .hex__board polygon.you, #tf-dialog .hex__board polygon.ai');

test.describe('hex', () => {
  test('click places a lime stone and the AI answers', async ({ page }) => {
    await openHex(page);
    await expect(page.locator('#tf-dialog')).toContainText('You: lime, top to bottom · AI: white, left to right');
    await cells(page).nth(24).click();
    await expect(page.locator('#tf-dialog polygon.you')).toHaveCount(1);
    await expect(page.locator('#tf-dialog polygon.ai')).toHaveCount(1, { timeout: 1000 });
  });

  test('clicks while the AI is thinking are ignored', async ({ page }) => {
    await openHex(page);
    await cells(page).nth(24).click();
    await expect(page.locator('#tf-dialog [data-msg]')).toHaveText('AI thinking…');
    await cells(page).nth(0).dispatchEvent('click');
    await expect(stones(page)).toHaveCount(1);
    await expect(page.locator('#tf-dialog [data-msg]')).toHaveText('Your move');
    await expect(stones(page)).toHaveCount(2);
  });

  test('Escape mid-AI-turn causes no page error', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await openHex(page);
    await cells(page).nth(24).click();
    await page.keyboard.press('Escape');
    await expect(page.locator('#tf-dialog')).toBeHidden();
    await page.waitForTimeout(1000);
    expect(errors).toEqual([]);
  });

  test('keyboard: arrows move the focus ring, Enter places', async ({ page }) => {
    await openHex(page);
    const board = page.locator('#tf-dialog .hex__board');
    await board.focus();
    const ring = page.locator('#tf-dialog polygon.focus');
    await expect(ring).toHaveCount(1);
    const start = await ring.getAttribute('data-c');
    await page.keyboard.press('ArrowRight');
    expect(Number(await ring.getAttribute('data-c'))).toBe(Number(start) + 1);
    await page.keyboard.press('ArrowDown');
    expect(Number(await ring.getAttribute('data-c'))).toBe(Number(start) + 1 + 7);
    await page.keyboard.press('Enter');
    await expect(page.locator('#tf-dialog polygon.you')).toHaveCount(1);
    await expect(page.locator('#tf-dialog polygon.you')).toHaveAttribute('data-c', String(Number(start) + 8));
  });

  test('New game resets the board', async ({ page }) => {
    await openHex(page);
    await cells(page).nth(24).click();
    await expect(stones(page)).toHaveCount(2);
    await page.getByRole('button', { name: 'New game' }).click();
    await expect(stones(page)).toHaveCount(0);
  });

  test('re-open is safe: switching games keeps the new content', async ({ page }) => {
    await openHex(page);
    await page.keyboard.press('Escape');
    await page.locator('.idx .pcard[data-play="hex"]').click();
    await expect(page.locator('#tf-dialog .hex__board')).toBeVisible();
    await page.waitForTimeout(200);
    await expect(page.locator('#tf-dialog .hex__board')).toBeVisible();
  });

  test('missing game modules show the placeholder', async ({ page }) => {
    await page.goto('technical/');
    await page.locator('.idx .pcard[data-play="uno"]').click();
    await expect(page.locator('#tf-dialog')).toContainText('This game is not available right now.');
  });
});

test('closing returns focus to the clicked card (even a game card)', async ({ page }) => {
  await page.goto('technical/');
  const card = page.locator('.idx .pcard[data-play="hex"]');
  await card.click();
  await page.keyboard.press('Escape');
  await expect(card).toBeFocused();
});

test('details dialog is named after the project', async ({ page }) => {
  await page.goto('technical/');
  await page.locator('.idx .pcard', { hasText: '3D machine vision' }).click();
  const dlg = page.locator('#tf-dialog');
  await expect(dlg).toHaveAccessibleName(/3D machine vision/i);
  await expect(dlg).toContainText('Polytech Nice-Sophia · 3D Machine Vision');
  await expect(dlg.locator('[data-m-title]')).toContainText(/3D machine vision/i);
});
