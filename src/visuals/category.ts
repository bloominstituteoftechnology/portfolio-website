import type { Category } from '../data/projects';
import { A, I, L, M, fl, grid, st, txt, type Gen } from './svg';

export const CATEGORY: Record<Exclude<Category, 'rl'>, Gen> = {
  ai(r, W, H) {
    let o = '';
    const depth = 3 + Math.floor(r() * 3);
    const layers = Array.from({ length: depth }, (_, i) =>
      i === 0 ? 2 + Math.floor(r() * 3) : i === depth - 1 ? 1 + Math.floor(r() * 3) : 3 + Math.floor(r() * 3));
    const xs = layers.map((_, i) => 50 + i * ((W - 100) / (layers.length - 1)));
    const ys = layers.map((n) => Array.from({ length: n }, (_, j) => H / 2 + (j - (n - 1) / 2) * 26));
    for (let l = 0; l < layers.length - 1; l++)
      ys[l].forEach((y1) => ys[l + 1].forEach((y2) => {
        const hot = r() < 0.18;
        o += `<line x1="${xs[l]}" y1="${y1}" x2="${xs[l + 1]}" y2="${y2}" ${hot ? st(A, 1.4) : st(M, 0.9, 'none', 'stroke-opacity:.45')}/>`;
      }));
    ys.forEach((col, l) => col.forEach((y) => (o += `<circle cx="${xs[l]}" cy="${y}" r="6" ${st(I, 1.2, 'var(--card)')}/>`)));
    return o;
  },
  robotics(r, W, H) {
    let o = grid(W, H);
    let x = 90, y = 150, a = -1.2 - r() * 0.3;
    const segs = [52, 44, 30];
    o += `<rect x="70" y="150" width="40" height="10" ${fl(I)}/>`;
    segs.forEach((len, i) => {
      const nx = x + Math.cos(a) * len, ny = y + Math.sin(a) * len;
      o += `<line x1="${x}" y1="${y}" x2="${nx}" y2="${ny}" ${st(I, 5 - i, 'none', 'stroke-linecap:round')}/><circle cx="${x}" cy="${y}" r="5" ${st(A, 1.5, 'var(--card)')}/>`;
      x = nx; y = ny; a += 0.9 + r() * 0.4;
    });
    o += `<circle cx="${x}" cy="${y}" r="9" ${st(A, 1.2, 'none', 'stroke-dasharray:3 2')}/><path d="M${x + 40} ${y - 30}l20 10-14 16z" ${fl(A, 0.5)}/>`;
    let px = 180, py = 140;
    o += `<path d="M180 140`;
    for (let k = 0; k < 6; k++) { px += 18; py -= 8 + r() * 14; o += ` L${px} ${py}`; }
    o += `" ${st(A, 1.4, 'none', 'stroke-dasharray:4 3')}/>`;
    return o;
  },
  algo(r, W, H) {
    if (r() < 0.5) {
      let o = '';
      const n = 18, bw = (W - 40) / n;
      const v = Array.from({ length: n }, () => 20 + r() * 110).sort((a, b) => a - b);
      const k = Math.floor(r() * n);
      v.forEach((h, i) => (o += `<rect x="${20 + i * bw}" y="${H - 20 - h}" width="${bw - 3}" height="${h}" ${fl(i === k || i === k + 1 ? A : I, i === k || i === k + 1 ? 1 : 0.22)}/>`));
      return o;
    }
    let o = '';
    const N = Array.from({ length: 8 }, () => [30 + r() * (W - 60), 24 + r() * (H - 48)]);
    const E: [number, number][] = [];
    N.forEach((p, i) => {
      const d = N.map((q, j) => [Math.hypot(p[0] - q[0], p[1] - q[1]), j]).sort((a, b) => a[0] - b[0]);
      E.push([i, d[1][1]], [i, d[2][1]]);
    });
    const path = new Set<string>();
    let cur = 0;
    for (let s = 0; s < 4; s++) {
      const nx = E.find(([a, b]) => a === cur && !path.has(`${b}`))?.[1];
      if (nx == null) break;
      path.add(`${cur}-${nx}`); path.add(`${nx}`); cur = nx;
    }
    E.forEach(([a, b]) => {
      const hot = path.has(`${a}-${b}`);
      o += `<line x1="${N[a][0]}" y1="${N[a][1]}" x2="${N[b][0]}" y2="${N[b][1]}" ${st(hot ? A : L, hot ? 2.2 : 1.1)}/>`;
    });
    N.forEach(([x, y], i) => (o += `<circle cx="${x}" cy="${y}" r="${i === 0 ? 6 : 4.5}" ${fl(i === 0 || path.has(`${i}`) ? A : I)}/>`));
    return o;
  },
  data(r, W, H) {
    let o = '';
    let v = 90;
    for (let y = 30; y < H; y += 30) o += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" ${st(L, 0.7)}/>`;
    for (let x = 18; x < W - 10; x += 13) {
      const op = v, cl = v + (r() - 0.48) * 22;
      const hi = Math.min(op, cl) - r() * 10, lo = Math.max(op, cl) + r() * 10;
      v = Math.max(40, Math.min(150, cl));
      const up = cl < op;
      o += `<line x1="${x + 3.5}" y1="${hi}" x2="${x + 3.5}" y2="${lo}" ${st(up ? A : M, 1)}/><rect x="${x}" y="${Math.min(op, cl)}" width="7" height="${Math.max(1.5, Math.abs(cl - op))}" ${fl(up ? A : M)}/>`;
    }
    return o;
  },
  tools(r, W, H) {
    let o = '';
    const lab = ['issue', 'plan', 'code', 'review', 'merge'];
    const n = 5, gap = (W - 40) / n;
    lab.forEach((s, i) => {
      const x = 20 + i * gap, on = i === 2 + Math.floor(r() * 2);
      o += `<rect x="${x}" y="${H / 2 - 16}" width="${gap - 14}" height="32" rx="5" ${st(on ? A : I, 1.2, on ? 'color-mix(in oklab, var(--accent) 14%, transparent)' : 'none')}/>` + txt(x + 7, H / 2 + 3, s, on ? A : M, 8);
      if (i < n - 1) o += `<path d="M${x + gap - 12} ${H / 2}h10" ${st(M, 1)}/>`;
    });
    o += txt(20, 34, '$ gh workflow run') + txt(20, H - 24, '✓ checks passed', A);
    return o;
  },
  apps(r, W, H) {
    let o = `<rect x="34" y="26" width="${W - 68}" height="${H - 46}" rx="7" ${st(I, 1.2, 'var(--card)')}/><line x1="34" y1="42" x2="${W - 34}" y2="42" ${st(L)}/>`;
    [0, 1, 2].forEach((i) => (o += `<circle cx="${46 + i * 9}" cy="34" r="2.4" ${fl(M)}/>`));
    const cols = 5, cw = (W - 92) / cols;
    for (let i = 0; i < cols * 2; i++) {
      const x = 46 + (i % cols) * cw, y = 54 + Math.floor(i / cols) * 48;
      const hot = r() < 0.2;
      o += `<rect x="${x}" y="${y}" width="${cw - 8}" height="40" rx="4" ${hot ? fl(A, 0.85) : st(L, 1)}/>`;
    }
    return o;
  },
  course(r, W, H) {
    let o = '';
    for (let c = 0; c < 4; c++) {
      const y = 20 + c * 38;
      o += txt(20, y + 12, `[${c + 1}]`, c === 1 ? A : M);
      o += `<rect x="50" y="${y}" width="${W - 70}" height="30" rx="4" ${st(L, 1)}/>`;
      const n = 2 + Math.floor(r() * 3);
      for (let k = 0; k < n; k++) o += `<rect x="58" y="${y + 7 + k * 6}" width="${40 + r() * 160}" height="3" ${fl(c === 1 ? A : I, c === 1 ? 0.8 : 0.3)}/>`;
    }
    return o;
  },
};
