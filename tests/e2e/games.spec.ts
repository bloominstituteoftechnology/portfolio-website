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

  test('status announces both moves with coordinates', async ({ page }) => {
    await openHex(page);
    await cells(page).nth(24).click(); // row 4, column 4
    await expect(page.locator('#tf-dialog [data-msg]')).toHaveText(/^You: row 4, column 4 · AI: row \d, column \d · Your move$/, {
      timeout: 1000,
    });
  });

  test('clicks while the AI is thinking are ignored', async ({ page }) => {
    await openHex(page);
    await cells(page).nth(24).click();
    await cells(page).nth(0).dispatchEvent('click');
    // assert right away, before the AI's 260ms timer can fire
    await expect(page.locator('#tf-dialog polygon.you')).toHaveCount(1);
    expect(await cells(page).nth(0).evaluate((e) => e.getAttribute('class') || '')).toBe('');
    await expect(page.locator('#tf-dialog [data-msg]')).toContainText('Your move');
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
    // a play key with no src/games/nope-ui.ts module
    await page.evaluate(() => {
      const a = document.createElement('a');
      a.id = 'fake-game';
      a.dataset.play = 'nope';
      a.dataset.title = 'Nope';
      a.href = '#';
      document.querySelector('.idx')!.append(a);
      a.click();
    });
    await expect(page.locator('#tf-dialog')).toContainText('This game is not available right now.');
  });
});

test('opening again while open, then closing once, still tears down and returns focus', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('technical/');
  const card = page.locator('.idx .pcard[data-play="hex"]');
  await card.click();
  await expect(page.locator('#tf-dialog .hex__board')).toBeVisible();
  await page.evaluate(() => document.querySelector<HTMLElement>('.idx .pcard[data-play="hex"]')!.click());
  await expect(page.locator('#tf-dialog .hex__board')).toBeVisible();
  await page.waitForTimeout(200);
  await expect(page.locator('#tf-dialog .hex__board')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#tf-dialog')).toBeHidden();
  await expect(page.locator('#tf-dialog [data-m-body] > *')).toHaveCount(0);
  await expect(card).toBeFocused();
  expect(errors).toEqual([]);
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

const hand = (page: Page) => page.locator('#tf-dialog .uno__hand button');
const status = (page: Page) => page.locator('#tf-dialog [data-msg]');
const turn = (page: Page) => page.locator('#tf-dialog .uno');
const openUno = async (page: Page) => {
  await page.goto('technical/');
  await page.locator('.idx .pcard[data-play="uno"]').click();
  await expect(hand(page).first()).toBeVisible();
};
/** Do one thing as the player: pick a colour, keep a drawn card, play the first legal card, or draw. */
const act = async (page: Page) => {
  const dlg = page.locator('#tf-dialog');
  const colour = dlg.getByRole('group', { name: 'Choose a colour' }).getByRole('button', { name: 'Green' });
  if (await colour.isVisible()) return colour.click();
  const keep = dlg.getByRole('button', { name: 'Keep card' });
  if (await keep.isVisible()) return keep.click();
  const legal = page.locator('#tf-dialog .uno__hand button:not([aria-disabled="true"])');
  if (await legal.count()) return legal.first().click();
  return dlg.getByRole('button', { name: 'Draw', exact: true }).click();
};
const untilBotTurn = async (page: Page) => {
  for (let i = 0; i < 12 && (await turn(page).getAttribute('data-turn')) !== 'bot'; i++) await act(page);
  await expect(turn(page)).toHaveAttribute('data-turn', 'bot');
};

test.describe('uno', () => {
  test('deals seven cards with accessible names; illegal ones are aria-disabled', async ({ page }) => {
    await openUno(page);
    await expect(hand(page)).toHaveCount(7);
    const info = await hand(page).evaluateAll((bs) =>
      bs.map((b) => ({ name: b.getAttribute('aria-label'), dis: b.getAttribute('aria-disabled') })),
    );
    for (const i of info) {
      expect(i.name).toMatch(/^(Red|Yellow|Green|Blue) (\d|Skip|Reverse|Draw Two)$|^Wild( Draw Four)?$/);
      expect([null, 'true']).toContain(i.dis);
    }
    await expect(page.locator('#tf-dialog')).toContainText('Bot');
  });

  test('on open, focus lands on a playable card when one exists', async ({ page }) => {
    await openUno(page);
    const playable = page.locator('#tf-dialog .uno__hand button:not([aria-disabled="true"])');
    if (await playable.count()) await expect(playable.first()).toBeFocused();
  });

  test('the bot answers within 1.5s of my move', async ({ page }) => {
    await openUno(page);
    await untilBotTurn(page);
    await expect(status(page)).toContainText(/Bot (played|draws)/, { timeout: 1500 });
  });

  test('clicks while the bot is thinking are ignored', async ({ page }) => {
    await openUno(page);
    await untilBotTurn(page);
    const n = await hand(page).count();
    await hand(page).first().dispatchEvent('click');
    await page.locator('#tf-dialog [data-draw]').dispatchEvent('click');
    expect(await hand(page).count()).toBe(n);
    await expect(turn(page)).toHaveAttribute('data-turn', 'bot');
    await expect(hand(page).first()).toHaveAttribute('aria-disabled', 'true');
  });

  test('New game deals a fresh hand', async ({ page }) => {
    await openUno(page);
    await untilBotTurn(page);
    await page.getByRole('button', { name: 'New game' }).click();
    await expect(hand(page)).toHaveCount(7);
    await expect(turn(page)).toHaveAttribute('data-turn', 'you');
  });

  test('Escape mid-bot-turn causes no page error', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await openUno(page);
    await untilBotTurn(page);
    await page.keyboard.press('Escape');
    await expect(page.locator('#tf-dialog')).toBeHidden();
    await page.waitForTimeout(1500);
    expect(errors).toEqual([]);
  });
});

const openHangman = async (page: Page) => {
  await page.goto('technical/');
  await page.locator('.idx .pcard[data-play="hangman"]').click();
  await expect(page.locator('#tf-dialog .hang__keys')).toBeVisible();
};
const key = (page: Page, l: string) => page.locator(`#tf-dialog .hang__key[data-k="${l}"]`);

test.describe('hangman', () => {
  test('shows hint, blanks and a full on-screen keyboard', async ({ page }) => {
    await openHangman(page);
    await expect(page.locator('#tf-dialog .hang__key')).toHaveCount(26);
    await expect(page.locator('#tf-dialog [data-hint]')).toContainText('Hint:');
    expect(await page.locator('#tf-dialog .hang__ch').count()).toBeGreaterThan(2);
  });

  test('typing a letter on the physical keyboard disables the matching key', async ({ page }) => {
    await openHangman(page);
    await expect(key(page, 'E')).toBeEnabled();
    await page.keyboard.press('e');
    await expect(key(page, 'E')).toBeDisabled();
    await expect(page.locator('#tf-dialog [data-msg]')).toContainText(/^E is (not )?in the word/);
  });

  test('clicking an on-screen key guesses it', async ({ page }) => {
    await openHangman(page);
    await key(page, 'Q').click();
    await expect(key(page, 'Q')).toBeDisabled();
  });

  test('six wrong guesses lose, reveal the word, and ignore further input', async ({ page }) => {
    await page.addInitScript(() => (Math.random = () => 0)); // KINEMATICS
    await openHangman(page);
    for (const l of 'ZQXJWV') await page.keyboard.press(l);
    await expect(page.locator('#tf-dialog [data-msg]')).toContainText('Out of guesses. The word was KINEMATICS.');
    await page.keyboard.press('k');
    await expect(key(page, 'K')).toBeDisabled();
    await expect(key(page, 'K')).not.toHaveAttribute('data-state', /.+/); // the press was ignored
    await expect(page.locator('#tf-dialog .hang__ch--miss')).toHaveCount(10);
  });

  test('a correct guess fills every occurrence and costs nothing; solving wins', async ({ page }) => {
    await page.addInitScript(() => (Math.random = () => 0)); // KINEMATICS
    await openHangman(page);
    await page.keyboard.press('i');
    await expect(page.locator('#tf-dialog .hang__ch', { hasText: 'I' })).toHaveCount(2);
    await expect(page.locator('#tf-dialog [data-msg]')).toHaveText('I is in the word');
    for (const l of 'KNEMATCS') await page.keyboard.press(l);
    await expect(page.locator('#tf-dialog [data-msg]')).toContainText('You win. The word was KINEMATICS.');
  });

  test('modifier combos are ignored and Escape still closes the dialog', async ({ page }) => {
    await openHangman(page);
    await page.keyboard.press('Control+a');
    await expect(page.locator('#tf-dialog .hang__key[aria-disabled="true"]')).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(page.locator('#tf-dialog')).toBeHidden();
  });

  test('keys typed after closing do nothing and cause no error; New game resets', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await openHangman(page);
    await page.keyboard.press('z');
    await page.getByRole('button', { name: 'New game' }).click();
    await expect(page.locator('#tf-dialog .hang__key[aria-disabled="true"]')).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(page.locator('#tf-dialog')).toBeHidden();
    await page.keyboard.press('a');
    await page.waitForTimeout(200);
    expect(errors).toEqual([]);
  });
});
