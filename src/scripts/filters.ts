import { FILTERS, type FilterKey } from '../data/projects';

const KEYS = new Set<string>(FILTERS.map((f) => f.key));

/** Parse `?f=<key>`; anything unknown or missing is `all`. */
export function readFilter(search: string): FilterKey {
  const f = new URLSearchParams(search).get('f');
  return f !== null && KEYS.has(f) ? (f as FilterKey) : 'all';
}

/** Reflect the filter in the address bar without adding a history entry. */
export function writeFilter(f: FilterKey): void {
  const url = new URL(location.href);
  if (f === 'all') url.searchParams.delete('f');
  else url.searchParams.set('f', f);
  history.replaceState(history.state, '', url);
}

/** Show only the cards that answer to `f`; mark the matching chip pressed. */
export function applyFilter(f: FilterKey, cards: Iterable<HTMLElement>, chips: Iterable<HTMLElement>): void {
  for (const c of cards) c.hidden = !(c.dataset.keys ?? '').split(' ').includes(f);
  for (const b of chips) b.setAttribute('aria-pressed', String(b.dataset.f === f));
}

export function initFilters(): void {
  const cards = [...document.querySelectorAll<HTMLElement>('.idx .pcard')];
  const bar = document.getElementById('filters');
  if (!bar) return;
  const chips = [...bar.querySelectorAll<HTMLElement>('button[data-f]')];
  bar.hidden = false;
  applyFilter(readFilter(location.search), cards, chips);
  delete document.documentElement.dataset.f; // the `hidden` attributes carry the filter from here on
  bar.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('button[data-f]');
    if (!b) return;
    const f = b.dataset.f as FilterKey;
    applyFilter(f, cards, chips);
    writeFilter(f);
  });
}
