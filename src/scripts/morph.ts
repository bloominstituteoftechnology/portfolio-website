// Cross-document theme morph: remember where the user clicked, reveal from there.
const KEY = 'tf:morph';

document.addEventListener('click', (e) => {
  try {
    const link = (e.target as Element | null)?.closest?.('[data-morph]');
    if (!link) return;
    // Keyboard (0,0) and modified clicks: drop any stale point so the reveal centres.
    if ((e.clientX === 0 && e.clientY === 0) || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) {
      sessionStorage.removeItem(KEY);
      return;
    }
    sessionStorage.setItem(KEY, JSON.stringify({ x: e.clientX, y: e.clientY }));
  } catch {
    /* storage unavailable: reveal from the centre */
  }
});

window.addEventListener('pagereveal', (e) => {
  const vt = (e as Event & { viewTransition?: unknown }).viewTransition;
  if (!vt) return;
  const root = document.documentElement;
  try {
    const raw = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
    const p = raw ? JSON.parse(raw) : null;
    if (p && Number.isFinite(p.x) && Number.isFinite(p.y)) {
      root.style.setProperty('--x', `${p.x}px`);
      root.style.setProperty('--y', `${p.y}px`);
    } else {
      root.style.removeProperty('--x');
      root.style.removeProperty('--y');
    }
  } catch {
    root.style.removeProperty('--x');
    root.style.removeProperty('--y');
  }
});
