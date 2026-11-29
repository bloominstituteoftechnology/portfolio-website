import { N, aiMove, winner, type Board } from './hex';

const NS = 'http://www.w3.org/2000/svg';
const S = 22;
const H = S * Math.sqrt(3);
const cx = (x: number, y: number) => 40 + x * H + (y * H) / 2;
const cy = (y: number) => 40 + y * S * 1.5;

function points(x: number, y: number): string {
  return Array.from({ length: 6 }, (_, k) => {
    const a = Math.PI / 6 + (k * Math.PI) / 3;
    return `${(cx(x, y) + S * Math.cos(a)).toFixed(1)},${(cy(y) + S * Math.sin(a)).toFixed(1)}`;
  }).join(' ');
}

function line(x1: number, y1: number, x2: number, y2: number, colour: string): SVGLineElement {
  const l = document.createElementNS(NS, 'line');
  l.setAttribute('x1', String(x1));
  l.setAttribute('y1', String(y1));
  l.setAttribute('x2', String(x2));
  l.setAttribute('y2', String(y2));
  l.setAttribute('style', `stroke:${colour};stroke-width:4`);
  return l;
}

export function mountHex(root: HTMLElement): () => void {
  const b: Board = new Uint8Array(N * N);
  let over = false;
  let busy = false;
  let dead = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let focus = ((N * N) / 2) | 0;
  const where = (c: number) => `row ${((c / N) | 0) + 1}, column ${(c % N) + 1}`;

  const W = cx(N - 1, N - 1) + 40;
  const Ht = cy(N - 1) + 40;
  root.innerHTML = `<div class="hex">
    <div class="hex__bar"><span class="label" data-msg role="status">Your move · connect top ↔ bottom</span><button type="button" class="btn btn--ghost" data-reset>New game</button></div>
    <svg viewBox="0 0 ${W} ${Ht}" class="hex__board" tabindex="0" role="application" aria-label="Hex board. Arrow keys move, Enter or Space places a stone."></svg>
    <p class="hex__note label">You: lime, top to bottom · AI: white, left to right</p>
  </div>`;
  const svg = root.querySelector('svg')!;
  const edgeY0 = cy(0) - S - 6;
  const edgeY1 = cy(N - 1) + S + 6;
  svg.append(
    line(cx(0, 0) - H / 2, edgeY0, cx(N - 1, 0) + H / 2, edgeY0, 'var(--accent)'),
    line(cx(0, N - 1) - H / 2, edgeY1, cx(N - 1, N - 1) + H / 2, edgeY1, 'var(--accent)'),
    line(cx(0, 0) - H / 2 - 8, cy(0) - 6, cx(0, N - 1) - H / 2 - 8, cy(N - 1) + 6, 'var(--ink)'),
    line(cx(N - 1, 0) + H / 2 + 8, cy(0) - 6, cx(N - 1, N - 1) + H / 2 + 8, cy(N - 1) + 6, 'var(--ink)'),
  );
  const cells: SVGPolygonElement[] = [];
  for (let c = 0; c < N * N; c++) {
    const p = document.createElementNS(NS, 'polygon');
    p.setAttribute('data-c', String(c));
    p.setAttribute('points', points(c % N, (c / N) | 0));
    svg.append(p);
    cells.push(p);
  }
  const msg = root.querySelector<HTMLElement>('[data-msg]')!;
  const reset = root.querySelector<HTMLButtonElement>('[data-reset]')!;

  const paint = () =>
    cells.forEach((p, c) => {
      const cls = [b[c] === 1 ? 'you' : b[c] === 2 ? 'ai' : '', c === focus && document.activeElement === svg ? 'focus' : '']
        .filter(Boolean)
        .join(' ');
      p.setAttribute('class', cls);
    });

  function place(c: number): void {
    if (dead || over || busy || b[c]) return;
    b[c] = 1;
    focus = c;
    paint();
    if (winner(b) === 1) {
      over = true;
      msg.textContent = `You: ${where(c)} · You win. The AI is a bit embarrassed.`;
      return;
    }
    busy = true;
    msg.textContent = `You: ${where(c)} · AI thinking…`;
    timer = setTimeout(() => {
      timer = undefined;
      if (dead) return;
      const m = aiMove(b);
      if (m >= 0) b[m] = 2;
      busy = false;
      paint();
      const said = `You: ${where(c)} · AI: ${m >= 0 ? where(m) : 'no move'}`;
      if (winner(b) === 2) {
        over = true;
        msg.textContent = `${said} · AI wins. New game?`;
      } else msg.textContent = `${said} · Your move`;
    }, 260);
  }

  const onClick = (e: Event) => {
    const t = e.target as Element;
    if (t.tagName !== 'polygon') return;
    const c = Number((t as SVGElement).dataset.c);
    if (Number.isNaN(c)) return;
    place(c);
  };
  const onKey = (e: KeyboardEvent) => {
    const x = focus % N;
    const y = (focus / N) | 0;
    let nx = x;
    let ny = y;
    if (e.key === 'ArrowLeft') nx--;
    else if (e.key === 'ArrowRight') nx++;
    else if (e.key === 'ArrowUp') ny--;
    else if (e.key === 'ArrowDown') ny++;
    else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      place(focus);
      return;
    } else return;
    e.preventDefault();
    focus = Math.max(0, Math.min(N - 1, ny)) * N + Math.max(0, Math.min(N - 1, nx));
    paint();
  };
  const onReset = () => {
    if (timer) clearTimeout(timer);
    timer = undefined;
    b.fill(0);
    over = false;
    busy = false;
    msg.textContent = 'Your move · connect top ↔ bottom';
    paint();
  };

  svg.addEventListener('click', onClick);
  svg.addEventListener('keydown', onKey);
  svg.addEventListener('focus', paint);
  svg.addEventListener('blur', paint);
  reset.addEventListener('click', onReset);
  paint();

  return () => {
    dead = true;
    if (timer) clearTimeout(timer);
    timer = undefined;
    svg.removeEventListener('click', onClick);
    svg.removeEventListener('keydown', onKey);
    svg.removeEventListener('focus', paint);
    svg.removeEventListener('blur', paint);
    reset.removeEventListener('click', onReset);
  };
}
