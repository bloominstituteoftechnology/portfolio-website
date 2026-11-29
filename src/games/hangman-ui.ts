import { guess, newRound, type Round } from './hangman';

const NS = 'http://www.w3.org/2000/svg';
const LETTERS = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
const STROKE = 'fill:none;stroke:var(--ink);stroke-width:4;stroke-linecap:round';
/** Gallows is always drawn; these appear one per wrong guess. */
const PARTS = [
  `<circle cx="150" cy="70" r="16" style="${STROKE}"/>`,
  `<line x1="150" y1="86" x2="150" y2="136" style="${STROKE}"/>`,
  `<line x1="150" y1="98" x2="126" y2="120" style="${STROKE}"/>`,
  `<line x1="150" y1="98" x2="174" y2="120" style="${STROKE}"/>`,
  `<line x1="150" y1="136" x2="130" y2="170" style="${STROKE}"/>`,
  `<line x1="150" y1="136" x2="170" y2="170" style="${STROKE}"/>`,
];

export function mountHangman(root: HTMLElement): () => void {
  let r: Round = newRound(Math.random);
  let dead = false;

  root.innerHTML = `<div class="hang">
    <div class="hang__bar"><span class="label" data-msg role="status"></span><button type="button" class="btn btn--ghost" data-reset>New game</button></div>
    <svg viewBox="0 0 220 190" class="hang__art" aria-hidden="true" focusable="false"></svg>
    <p class="hang__word" data-word role="img"></p>
    <p class="hang__hint label" data-hint></p>
    <div class="hang__keys" role="group" aria-label="Letters">
      ${LETTERS.map((l) => `<button type="button" class="hang__key" data-k="${l}" aria-label="${l}">${l}</button>`).join('')}
    </div>
  </div>`;
  const q = <T extends HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
  const msg = q('[data-msg]');
  const wordEl = q('[data-word]');
  const hintEl = q('[data-hint]');
  const art = root.querySelector<SVGSVGElement>('.hang__art')!;
  const keys = [...root.querySelectorAll<HTMLButtonElement>('.hang__key')];
  const reset = q<HTMLButtonElement>('[data-reset]');

  const gallows = document.createElementNS(NS, 'g');
  gallows.innerHTML = `<path d="M30 180 H110 M70 180 V20 H150 V54" style="${STROKE}"/>`;
  art.append(gallows);
  const parts = PARTS.map((svg) => {
    const g = document.createElementNS(NS, 'g');
    g.innerHTML = svg;
    art.append(g);
    return g;
  });

  function render(): void {
    const lost = r.status === 'lost';
    wordEl.innerHTML = [...r.word]
      .map((c) => {
        const shown = r.guessed.includes(c);
        return `<span class="hang__ch${!shown && lost ? ' hang__ch--miss' : ''}" aria-hidden="true">${shown || lost ? c : ''}</span>`;
      })
      .join('');
    wordEl.setAttribute(
      'aria-label',
      `Word: ${[...r.word].map((c) => (r.guessed.includes(c) || lost ? c : '_')).join(' ')}, ${r.word.length} letters`,
    );
    hintEl.textContent = `Hint: ${r.hint} · ${r.word.length} letters · ${r.wrong} of ${r.max} wrong`;
    parts.forEach((g, i) => g.setAttribute('style', i < r.wrong ? '' : 'display:none'));
    const over = r.status !== 'playing';
    for (const k of keys) {
      const l = k.dataset.k!;
      const used = r.guessed.includes(l);
      k.setAttribute('aria-disabled', String(used || over));
      if (used) k.dataset.state = r.word.includes(l) ? 'hit' : 'miss';
      else delete k.dataset.state;
    }
  }

  function press(raw: string): void {
    if (dead || r.status !== 'playing') return;
    const l = raw.toUpperCase();
    const next = guess(r, l);
    if (next === r) return;
    r = next;
    render();
    if (r.status === 'won') msg.textContent = `${l} is in the word · You win. The word was ${r.word}.`;
    else if (r.status === 'lost') msg.textContent = `${l} is not in the word · Out of guesses. The word was ${r.word}.`;
    else if (r.word.includes(l)) msg.textContent = `${l} is in the word`;
    else msg.textContent = `${l} is not in the word — ${r.wrong} of ${r.max} wrong`;
  }

  const onClick = (e: Event) => {
    const k = (e.target as Element).closest<HTMLElement>('[data-k]');
    if (k) press(k.dataset.k!);
  };
  const onKey = (e: KeyboardEvent) => {
    if (dead || e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1 || !/^[a-z]$/i.test(e.key)) return;
    // only while this game is on screen inside an open dialog
    if (!root.isConnected || !root.closest('dialog')?.hasAttribute('open')) return;
    const t = e.target as HTMLElement | null;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    press(e.key);
  };
  const onReset = () => {
    r = newRound(Math.random);
    msg.textContent = 'New word. Pick a letter.';
    render();
  };

  root.addEventListener('click', onClick);
  document.addEventListener('keydown', onKey);
  reset.addEventListener('click', onReset);
  msg.textContent = 'Guess the word. Six wrong guesses and it is over.';
  render();

  return () => {
    dead = true;
    root.removeEventListener('click', onClick);
    document.removeEventListener('keydown', onKey);
    reset.removeEventListener('click', onReset);
  };
}
