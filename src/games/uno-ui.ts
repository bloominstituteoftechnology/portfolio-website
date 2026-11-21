import { COLORS, botMove, createGame, drawCard, isLegal, pass, play, type Card, type Color, type Uno } from './uno';

const BOT_DELAY = 700;
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const KIND: Record<string, string> = { skip: 'Skip', reverse: 'Reverse', draw2: 'Draw Two', wild: 'Wild', wild4: 'Wild Draw Four' };
const GLYPH: Record<string, string> = { skip: '⊘', reverse: '⇄', draw2: '+2', wild: 'W', wild4: '+4' };

const kindName = (c: Card) => (typeof c.kind === 'number' ? String(c.kind) : KIND[c.kind]);
const cardName = (c: Card) => (c.color ? `${cap(c.color)} ${kindName(c)}` : kindName(c));
const isWild = (c: Card) => c.color === null;
const plural = (n: number) => `${n} card${n === 1 ? '' : 's'}`;

function cardHtml(c: Card, tag: 'button' | 'span', extra = ''): string {
  const glyph = typeof c.kind === 'number' ? String(c.kind) : GLYPH[c.kind];
  return `<${tag} class="uno-card" data-glyph="${glyph}" data-color="${c.color ?? 'wild'}"${c.color ? ` data-cue="${c.color[0].toUpperCase()}"` : ''} ${extra}></${tag}>`;
}

export function mountUno(root: HTMLElement): () => void {
  let s: Uno = createGame(Math.random);
  let busy = false; // the bot is moving (or about to): the player's clicks are ignored
  let pending: number | null = null; // index of a Wild awaiting its colour
  let dead = false;
  let timer: ReturnType<typeof setTimeout> | undefined;

  root.innerHTML = `<div class="uno" data-turn="you">
    <div class="uno__bar"><span class="label" data-msg role="status"></span><button type="button" class="btn btn--ghost" data-reset>New game</button></div>
    <p class="uno__bot label" data-bot></p>
    <div class="uno__table">
      <div class="uno__pile" data-top></div>
      <div class="uno__side">
        <p class="label" data-colour></p>
        <div class="uno__actions">
          <button type="button" class="btn" data-draw>Draw</button>
          <button type="button" class="btn btn--ghost" data-keep hidden>Keep card</button>
        </div>
      </div>
    </div>
    <div class="uno__pick" role="group" aria-label="Choose a colour" hidden>
      ${COLORS.map((c) => `<button type="button" class="uno__swatch" data-pick="${c}" data-color="${c}">${cap(c)}</button>`).join('')}
    </div>
    <div class="uno__hand" role="group" aria-label="Your hand"></div>
  </div>`;
  const q = <T extends HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
  const ui = q('.uno');
  const msg = q('[data-msg]');
  const handEl = q('.uno__hand');
  const drawBtn = q<HTMLButtonElement>('[data-draw]');
  const keepBtn = q<HTMLButtonElement>('[data-keep]');
  const picker = q('.uno__pick');

  const mine = () => !dead && !busy && s.winner === null && s.turn === 0;

  function render(): void {
    const top = s.discard[s.discard.length - 1];
    const was = [...handEl.children].indexOf(document.activeElement as Element);
    const lockedOut = !mine() || pending !== null;
    handEl.innerHTML = s.hands[0]
      .map((c, i) => {
        const ok = !lockedOut && isLegal(c, top, s.color) && (s.drawnPlayable === null || s.drawnPlayable === i);
        return cardHtml(c, 'button', `type="button" data-i="${i}" aria-label="${cardName(c)}"${ok ? '' : ' aria-disabled="true"'}`);
      })
      .join('');
    q('[data-top]').innerHTML = cardHtml(top, 'span', `role="img" aria-label="Top card: ${cardName(top)}"`);
    q('[data-colour]').textContent = `Active colour: ${cap(s.color)}`;
    q('[data-colour]').setAttribute('data-color', s.color);
    q('[data-bot]').textContent = `Bot: ${plural(s.hands[1].length)} · draw pile: ${s.draw.length}`;
    const anyLegal = s.hands[0].some((c) => isLegal(c, top, s.color));
    const canDraw = mine() && pending === null && s.drawnPlayable === null && !anyLegal;
    drawBtn.setAttribute('aria-disabled', String(!canDraw));
    keepBtn.hidden = !(mine() && s.drawnPlayable !== null && pending === null);
    picker.hidden = pending === null;
    ui.setAttribute('data-turn', s.winner !== null ? 'over' : mine() ? 'you' : 'bot');
    // keep keyboard focus somewhere useful when the focused card was replaced
    if (!dead && !root.contains(document.activeElement)) {
      const target =
        pending !== null
          ? picker.querySelector<HTMLElement>('button')
          : (was >= 0 ? (handEl.children[Math.min(was, handEl.children.length - 1)] as HTMLElement) : null) ??
            (keepBtn.hidden
              ? handEl.querySelector<HTMLElement>('button:not([aria-disabled="true"])') ?? drawBtn
              : keepBtn);
      target?.focus();
    }
  }

  const finish = (text: string): void => {
    if (s.winner === 0) text += ' — you win! New game?';
    else if (s.winner === 1) text += ' — Bot wins. New game?';
    else if (s.turn === 1) text += ' · Bot is thinking…';
    msg.textContent = text;
    if (s.winner === null && s.turn === 1) {
      busy = true;
      schedule();
    }
    render();
  };

  function schedule(): void {
    timer = setTimeout(botStep, BOT_DELAY);
  }

  function botStep(): void {
    timer = undefined;
    if (dead) return;
    const before = s;
    const topBefore = before.discard[before.discard.length - 1];
    s = botMove(before);
    const top = s.discard[s.discard.length - 1];
    const played = top !== topBefore;
    const drew = s.hands[1].length - before.hands[1].length + (played ? 1 : 0);
    let text: string;
    if (!played) text = `Bot draws ${drew === 1 ? '1 card' : plural(drew)}, no play`;
    else if (drew) text = `Bot draws ${drew} and plays ${cardName(top)}`;
    else text = `Bot played ${cardName(top)}`;
    if (played) {
      if (top.kind === 'skip' || top.kind === 'reverse') text += ' — your turn is skipped';
      else if (top.kind === 'draw2') text += ' — you draw 2 and lose a turn';
      else if (top.kind === 'wild4') text += ` — Bot chose ${cap(s.color)}, you draw 4 and lose a turn`;
      else if (top.kind === 'wild') text += ` — Bot chose ${cap(s.color)}`;
    }
    if (s.winner !== null || s.turn === 0) {
      busy = false;
      if (s.winner === null) text += ' · Your turn';
    }
    if (s.winner === null && s.turn === 1) schedule();
    msg.textContent = s.winner === 1 ? `${text} — Bot wins. New game?` : text;
    render();
  }

  function humanPlay(i: number, chosen?: Color): void {
    const card = s.hands[0][i];
    s = play(s, i, chosen);
    pending = null;
    let text = `You played ${cardName(card)}`;
    if (card.kind === 'skip' || card.kind === 'reverse') text += " — Bot's turn is skipped";
    else if (card.kind === 'draw2') text += ' — Bot draws 2 and loses a turn';
    else if (card.kind === 'wild4') text += ` — you chose ${cap(s.color)}, Bot draws 4 and loses a turn`;
    else if (card.kind === 'wild') text += ` — you chose ${cap(s.color)}`;
    finish(text);
  }

  const onClick = (e: Event) => {
    if (dead) return;
    const t = e.target as Element;
    const cardBtn = t.closest<HTMLElement>('.uno__hand button');
    const pick = t.closest<HTMLElement>('[data-pick]');
    if (!mine()) return;
    if (pick && pending !== null) {
      humanPlay(pending, pick.dataset.pick as Color);
    } else if (cardBtn && pending === null) {
      if (cardBtn.getAttribute('aria-disabled') === 'true') return;
      const i = Number(cardBtn.dataset.i);
      if (isWild(s.hands[0][i])) {
        pending = i;
        msg.textContent = 'Choose a colour for your Wild';
        render();
      } else humanPlay(i);
    } else if (t.closest('[data-draw]') && pending === null) {
      if (drawBtn.getAttribute('aria-disabled') === 'true') return;
      s = drawCard(s);
      if (s.drawnPlayable !== null) {
        msg.textContent = `You drew ${cardName(s.hands[0][s.drawnPlayable])} — play it or keep it`;
        render();
      } else finish(`You drew ${cardName(s.hands[0][s.hands[0].length - 1])}, no play`);
    } else if (t.closest('[data-keep]') && pending === null && s.drawnPlayable !== null) {
      s = pass(s);
      finish('You kept the card');
    }
  };
  const onReset = () => {
    if (dead) return;
    if (timer) clearTimeout(timer);
    timer = undefined;
    s = createGame(Math.random);
    busy = false;
    pending = null;
    msg.textContent = 'Your turn · match the colour or number, or draw';
    render();
  };

  root.addEventListener('click', onClick);
  q('[data-reset]').addEventListener('click', onReset);
  msg.textContent = 'Your turn · match the colour or number, or draw';
  render();

  return () => {
    dead = true;
    if (timer) clearTimeout(timer);
    timer = undefined;
    root.removeEventListener('click', onClick);
    q('[data-reset]').removeEventListener('click', onReset);
  };
}
