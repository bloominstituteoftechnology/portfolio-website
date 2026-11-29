/** Scale factor that makes a phrase of `textWidth` fit in `available` (1 when it already fits). */
export function fitScale(textWidth: number, available: number): number {
  return textWidth <= available ? 1 : (available / textWidth) * 0.98;
}

interface Opts { intervalMs: number; delayMs: number; reducedMotion: boolean }

/** Rotate the `.tick__word` children of `row`'s window, updating the chip and fitting each phrase. */
export function mountTicker(row: HTMLElement, opts: Opts): void {
  const win = row.querySelector<HTMLElement>('.tick__win');
  const chip = row.querySelector<HTMLElement>('.tick__chip');
  if (!win || !chip) return;
  const els = [...win.querySelectorAll<HTMLElement>('.tick__word')];
  const chips = els.map((e) => e.dataset.phraseChip ?? '');
  if (!els.length) return;

  const wraps = matchMedia('(max-width: 640px)');
  const fit = () => {
    for (const s of els) {
      s.style.fontSize = '';
      if (wraps.matches) continue; // phones: wrap instead of shrinking
      const scale = fitScale(s.scrollWidth, win.clientWidth);
      if (scale < 1) s.style.fontSize = `${(parseFloat(getComputedStyle(s).fontSize) * scale).toFixed(1)}px`;
    }
  };
  fit();
  new ResizeObserver(fit).observe(win);
  document.fonts?.ready.then(fit);

  if (opts.reducedMotion || els.length < 2) return;
  let i = 0;
  setTimeout(() => setInterval(() => {
    const prev = els[i];
    prev.className = 'tick__word out';
    prev.setAttribute('aria-hidden', 'true');
    setTimeout(() => { prev.className = 'tick__word wait'; }, 700);
    i = (i + 1) % els.length;
    els[i].className = 'tick__word in';
    els[i].removeAttribute('aria-hidden');
    chip.textContent = chips[i];
  }, opts.intervalMs), opts.delayMs);
}
