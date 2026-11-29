// Shared helpers for the build-time SVG visuals. Colours are CSS custom
// properties, applied through `style=` so the SVGs follow the active theme.
export const A = 'var(--accent)';
export const I = 'var(--ink)';
export const M = 'var(--mute)';
export const L = 'var(--line)';

export type Rng = () => number;
export type Gen = (r: Rng, W: number, H: number) => string;
export type Pt = [number, number];

export const st = (s: string, w = 1.2, f = 'none', extra = ''): string =>
  `style="stroke:${s};stroke-width:${w};fill:${f};${extra}"`;
export const fl = (f: string, o = 1): string => `style="fill:${f};opacity:${o}"`;

/** Seeded hash-based RNG (FNV-1a seed, xorshift-style mix). */
export const rng = (str: string): Rng => {
  let h = 2166136261;
  for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () =>
    ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296;
};

export const grid = (w: number, h: number, s = 20): string => {
  let o = '';
  for (let x = s; x < w; x += s) o += `<line x1="${x}" y1="0" x2="${x}" y2="${h}" ${st(L, 0.7)}/>`;
  for (let y = s; y < h; y += s) o += `<line x1="0" y1="${y}" x2="${w}" y2="${y}" ${st(L, 0.7)}/>`;
  return o;
};

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const txt = (x: number, y: number, s: string, c = M, size = 8.5): string =>
  `<text x="${+x.toFixed(1)}" y="${+y.toFixed(1)}" style="font:500 ${size}px 'JetBrains Mono',monospace;fill:${c}">${esc(s)}</text>`;

export const poly = (pts: Pt[]): string => pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ');
