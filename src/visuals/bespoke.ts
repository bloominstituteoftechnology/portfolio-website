import type { VisualKind } from '../data/projects';
import { A, I, L, M, fl, grid, poly, st, txt, type Gen, type Pt } from './svg';

const TINT = 'color-mix(in oklab, var(--accent) 12%, transparent)';

export const BESPOKE: Record<Extract<VisualKind, 'snn' | 'acc' | 'turtle' | 'fin' | 'box' | 'td3' | 'arm' | 'sysmod' | 'dctrl' | 'pylabs' | 'compass' | 'library' | 'hex' | 'uno' | 'hangman'>, Gen> = {
  snn(r, W, H) {
    let o = grid(W, H);
    for (let row = 0; row < 9; row++) {
      const y = 22 + row * 12;
      o += `<line x1="16" y1="${y}" x2="190" y2="${y}" ${st(L, 0.6)}/>`;
      for (let x = 18; x < 190; x += 4)
        if (r() < 0.13 + (row % 3 === 0 ? 0.08 : 0))
          o += `<line x1="${x}" y1="${y - 4}" x2="${x}" y2="${y + 4}" ${st(row === 4 ? A : I, row === 4 ? 1.6 : 1.1)}/>`;
    }
    o += txt(16, 146, 'spike raster · N-MNIST');
    const ax = 210, aw = 96, ay = 30, ah = 100;
    o += `<rect x="${ax}" y="${ay}" width="${aw}" height="${ah}" ${st(L, 0.8, 'none')}/>`;
    const c1: Pt[] = [], c2: Pt[] = [];
    for (let k = 0; k <= 10; k++) {
      const t = k / 10;
      c1.push([ax + t * aw, ay + ah - ah * (0.25 + 0.7 * (1 - Math.exp(-6 * t)))]);
      c2.push([ax + t * aw, ay + ah - ah * (0.1 + 0.78 * (1 - Math.exp(-2.4 * t)))]);
    }
    o += `<polyline points="${poly(c2)}" ${st(M, 1.3, 'none', 'stroke-dasharray:3 3')}/><polyline points="${poly(c1)}" ${st(A, 1.8)}/>`;
    o += txt(ax, ay - 8, 'acc vs time steps') + txt(ax, ay + ah + 14, '— hybrid', A) + txt(ax + 52, ay + ah + 14, '-- direct');
    return o;
  },
  acc(r, W, H) {
    let o = `<rect x="0" y="0" width="${W}" height="${H}" ${fl('transparent')}/>`;
    o += `<line x1="12" y1="58" x2="${W - 12}" y2="58" ${st(L, 1)}/><line x1="12" y1="100" x2="${W - 12}" y2="100" ${st(L, 1)}/><line x1="12" y1="79" x2="${W - 12}" y2="79" ${st(L, 1, 'none', 'stroke-dasharray:8 8')}/>`;
    const car = (x: number, c: string) =>
      `<rect x="${x}" y="70" width="34" height="18" rx="4" ${fl(c)}/><circle cx="${x + 8}" cy="89" r="3.5" ${fl(I)}/><circle cx="${x + 26}" cy="89" r="3.5" ${fl(I)}/>`;
    o += car(46, A) + car(176, M);
    o += `<line x1="84" y1="64" x2="172" y2="64" ${st(A, 1)}/><path d="M84 61v6M172 61v6" ${st(A, 1)}/>` + txt(108, 59, 'Δd = 18 m', A);
    o += txt(12, 30, 'ego (agent)') + txt(176, 30, 'leader');
    const gx = 228, gy = 112, n = 8, s = 6.5;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < 6; j++) {
        const v = Math.max(0, 1 - Math.abs(i - 4 - (j - 3) * 0.6) / 4.2) * (0.6 + r() * 0.4);
        o += `<rect x="${gx + i * s}" y="${gy + j * s - 70}" width="${s - 1}" height="${s - 1}" style="fill:${A};opacity:${(0.08 + v * 0.9).toFixed(2)}"/>`;
      }
    o += txt(gx, gy - 74, 'Q(s,a)');
    o += txt(12, H - 14, 'Q-Learning · SARSA · SARSA(λ)');
    return o;
  },
  turtle(_r, W, H) {
    let o = grid(W, H);
    const hand = [[0, 0], [-14, -8], [-24, -18], [-30, -28], [-34, -38], [-10, -30], [-12, -48], [-13, -60], [-14, -70], [0, -32], [0, -52], [0, -65], [0, -76], [10, -30], [12, -48], [13, -60], [14, -69], [19, -26], [24, -40], [27, -50], [29, -58]];
    const bx = 80, by = 140;
    const P: Pt[] = hand.map(([x, y]) => [bx + x * 1.15, by + y * 1.15]);
    const bones = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [0, 9], [9, 10], [10, 11], [11, 12], [0, 13], [13, 14], [14, 15], [15, 16], [0, 17], [17, 18], [18, 19], [19, 20], [5, 9], [9, 13], [13, 17]];
    o += `<rect x="38" y="36" width="88" height="112" ${st(A, 1, 'none', 'stroke-dasharray:4 3')}/>` + txt(38, 30, 'GO · 0.97', A);
    bones.forEach(([a, b]) => (o += `<line x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}" ${st(I, 1.3)}/>`));
    P.forEach(([x, y], i) => (o += `<circle cx="${x}" cy="${y}" r="${i % 4 === 0 ? 2.8 : 2.2}" ${fl(i % 4 === 0 ? A : I)}/>`));
    o += `<path d="M146 92h44" ${st(M, 1.2, 'none', 'stroke-dasharray:3 3')}/><path d="M186 88l5 4-5 4" ${st(M, 1.2)}/>`;
    o += `<circle cx="244" cy="92" r="30" ${st(I, 1.4)}/><circle cx="244" cy="92" r="4" ${fl(A)}/><path d="M244 92V58" ${st(A, 2)}/><path d="M239 64l5-7 5 7" ${st(A, 2)}/>`;
    // gesture labels spaced by their actual word width
    let gx = 146;
    ['GO', 'STOP', 'LEFT', 'RIGHT', 'WAIT'].forEach((g, i) => {
      o += txt(gx, 150, g, i === 0 ? A : M, 7.5);
      gx += g.length * 7.5 * 0.6 + 8;
    });
    return o;
  },
  fin(r, W, H) {
    let o = `<rect x="0" y="0" width="${W}" height="44" ${fl(I, 0.04)}/><line x1="0" y1="44" x2="${W}" y2="44" ${st(L)}/>`;
    o += txt(12, 18, '$ agent.run("NVDA")') + txt(12, 33, 'fundamentals ✓  sentiment ✓  risk ✓', A);
    o += txt(W - 92, 18, 'signal: BUY') + txt(W - 92, 33, 'conf. 0.71', A);
    const pts: Pt[] = [];
    let v = 140;
    for (let x = 14; x <= W - 14; x += 9) { v += (r() - 0.42) * 12; v = Math.max(62, Math.min(150, v)); pts.push([x, v]); }
    for (let y = 70; y < H; y += 24) o += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" ${st(L, 0.7)}/>`;
    o += `<polygon points="14,${H} ${poly(pts)} ${W - 14},${H}" style="fill:${A};opacity:.09"/><polyline points="${poly(pts)}" ${st(A, 1.8)}/>`;
    const last = pts[pts.length - 1];
    o += `<circle cx="${last[0]}" cy="${last[1]}" r="3.5" ${fl(A)}/>`;
    return o;
  },
  box(_r, W, H) {
    let o = grid(W, H);
    const k = 0.62;
    const iso = (x: number, y: number, z: number): Pt => [162 + (x - y) * 0.87 * k, 104 + (x + y) * 0.5 * k - z * k];
    const B = (x: number, y: number, z: number, w: number, d: number, h: number, s: string) => {
      const c = [[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z], [x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]].map((p) => iso(p[0], p[1], p[2]));
      return [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]]
        .map(([a, b]) => `<line x1="${c[a][0].toFixed(1)}" y1="${c[a][1].toFixed(1)}" x2="${c[b][0].toFixed(1)}" y2="${c[b][1].toFixed(1)}" ${s}/>`).join('');
    };
    o += B(-40, -30, 0, 80, 60, 56, st(I, 1.3));
    o += B(-34, -24, 4, 68, 48, 70, st(A, 1.1, 'none', 'stroke-dasharray:3 2'));
    const a = iso(-40, 30, 0), b = iso(40, 30, 0);
    o += `<line x1="${a[0].toFixed(1)}" y1="${(a[1] + 8).toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${(b[1] + 8).toFixed(1)}" ${st(A, 1)}/><path d="M${a[0].toFixed(1)} ${(a[1] + 4).toFixed(1)}v8M${b[0].toFixed(1)} ${(b[1] + 4).toFixed(1)}v8" ${st(A, 1)}/>` + txt(a[0] - 52, a[1] + 14, '68.4 mm', A);
    o += txt(14, 20, 'deck box · 100 sleeves') + txt(W - 66, 20, '±0.05 mm', A) + txt(14, H - 12, 'CSG → STL → print');
    return o;
  },
  td3(r, W, H) {
    let o = grid(W, H);
    const q1: Pt[] = [], q2: Pt[] = [], pi: Pt[] = [];
    for (let k = 0; k <= 40; k++) {
      const x = 16 + (k * (W - 32)) / 40, t = k / 40, b = 150 - 110 * (1 - Math.exp(-3.5 * t));
      q1.push([x, b - 10 - r() * 10]); q2.push([x, b - 4 - r() * 10]); pi.push([x, b + 4 + r() * 4]);
    }
    o += `<polyline points="${poly(q1)}" ${st(M, 1, 'none', 'stroke-dasharray:2 3')}/><polyline points="${poly(q2)}" ${st(M, 1, 'none', 'stroke-dasharray:6 3')}/><polyline points="${poly(pi)}" ${st(A, 1.9)}/>`;
    o += txt(16, 20, 'Q₁ ┄  Q₂ ╌  min(Q₁,Q₂) target —') + txt(W - 96, H - 12, 'episode return ↑', A);
    return o;
  },
  arm(_r, W, H) {
    let o = grid(W, H);
    const base: Pt = [110, 136], L1 = [40, 36, 28, 20], T: Pt = [214, 64];
    const fk = (angs: number[]): Pt[] => {
      const pts: Pt[] = [base];
      let a = 0;
      angs.forEach((t, i) => { a += t; const p = pts[i]; pts.push([p[0] + Math.cos(a) * L1[i], p[1] + Math.sin(a) * L1[i]]); });
      return pts;
    };
    // a real cyclic-coordinate-descent run: rotate each joint, tip to base, toward the target
    const angs = [-1.75, 0.25, 0.2, 0.15];
    const snaps = [fk(angs)];
    for (let it = 0; it < 12; it++) {
      for (let j = L1.length - 1; j >= 0; j--) {
        const p = fk(angs), J = p[j], E = p[p.length - 1];
        let d = Math.atan2(T[1] - J[1], T[0] - J[0]) - Math.atan2(E[1] - J[1], E[0] - J[0]);
        d = Math.atan2(Math.sin(d), Math.cos(d));
        angs[j] = Math.max(-2.2, Math.min(2.2, angs[j] + d * 0.6));
      }
      if (it === 0 || it === 2) snaps.push(fk(angs));
    }
    snaps.forEach((p, i) => (o += `<polyline points="${poly(p)}" ${st(M, 1, 'none', `stroke-dasharray:3 3;opacity:${0.3 + i * 0.2}`)}/>`));
    const fin = fk(angs);
    o += `<line x1="70" y1="146" x2="${W - 40}" y2="146" ${st(L, 1)}/><rect x="92" y="136" width="36" height="10" ${fl(I)}/>`;
    o += `<polyline points="${poly(fin)}" ${st(I, 4, 'none', 'stroke-linecap:round;stroke-linejoin:round')}/>`;
    fin.forEach(([x, y], i) => (o += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i ? 4 : 5.5}" ${st(A, 1.6, 'var(--card)')}/>`));
    o += `<circle cx="${T[0]}" cy="${T[1]}" r="10" ${st(A, 1.2, 'none', 'stroke-dasharray:3 2')}/><path d="M${T[0] - 15} ${T[1]}h30M${T[0]} ${T[1] - 15}v30" ${st(A, 0.8)}/>`;
    o += txt(14, 20, 'CCD · 12 iterations') + txt(W - 76, 20, '6-DOF · Gen3', A) + txt(14, H - 10, 'ghosts: iterations 0, 1, 3');
    return o;
  },
  sysmod(_r, W, H) {
    let o = grid(W, H);
    // mass-spring-damper
    o += `<line x1="22" y1="40" x2="22" y2="140" ${st(I, 2)}/>`;
    let zz = 'M22 70 h6';
    for (let k = 0; k < 6; k++) zz += ` l6 ${k % 2 ? 8 : -8}`;
    zz += ' l6 0';
    o += `<path d="${zz}" ${st(I, 1.3)}/><path d="M22 110h14M36 102v16M40 104h14M40 116h14M54 104v12M54 110h8" ${st(I, 1.3)}/>`;
    o += `<rect x="64" y="58" width="34" height="64" rx="3" ${st(A, 1.4, TINT)}/>` + txt(75, 94, 'm', A, 11);
    o += txt(30, 56, 'k') + txt(34, 134, 'c') + `<path d="M104 90h14" ${st(M, 1)}/><path d="M114 86l4 4-4 4" ${st(M, 1)}/>` + txt(100, 80, 'x(t)');
    // step response with overshoot and ±2% band
    const ax = 140, aw = 166, ay = 34, ah = 112, ss = ay + ah * 0.3;
    const pts: Pt[] = [];
    for (let k = 0; k <= 60; k++) {
      const t = (k / 60) * 9, y = 1 - Math.exp(-0.45 * t) * (Math.cos(1.6 * t) + 0.28 * Math.sin(1.6 * t));
      pts.push([ax + (k / 60) * aw, ay + ah - y * (ah * 0.7)]);
    }
    o += `<path d="M${ax} ${ay}v${ah}h${aw}" ${st(M, 1)}/><rect x="${ax}" y="${ss - 4}" width="${aw}" height="8" ${fl(A, 0.1)}/><line x1="${ax}" y1="${ss}" x2="${ax + aw}" y2="${ss}" ${st(M, 0.8, 'none', 'stroke-dasharray:3 3')}/>`;
    o += `<polyline points="${poly(pts)}" ${st(A, 1.8)}/>`;
    const peak = pts.reduce((a, b) => (b[1] < a[1] ? b : a));
    o += `<circle cx="${peak[0]}" cy="${peak[1]}" r="3" ${fl(A)}/>` + txt(peak[0] + 8, peak[1] + 16, 'overshoot 39%', A) + txt(ax, ay - 10, 'step response · ζ = 0.27') + txt(ax + aw - 44, ay + ah + 14, 't →');
    return o;
  },
  dctrl(_r, W, H) {
    let o = grid(W, H);
    const y0 = 52;
    const box = (x: number, w: number, s: string, hot = false) =>
      `<rect x="${x}" y="${y0 - 14}" width="${w}" height="28" rx="4" ${st(hot ? A : I, 1.3, hot ? TINT : 'var(--card)')}/>` + txt(x + 7, y0 + 3, s, hot ? A : I, 9);
    o += txt(12, y0 - 18, 'r') + `<path d="M12 ${y0}h26" ${st(I, 1.2)}/><circle cx="46" cy="${y0}" r="8" ${st(I, 1.2)}/>` + txt(41, y0 + 3, 'Σ', I, 9);
    o += `<path d="M54 ${y0}h12" ${st(I, 1.2)}/>` + box(66, 58, 'PI C(z)', true) + `<path d="M124 ${y0}h12" ${st(I, 1.2)}/>` + box(136, 40, 'ZOH') + `<path d="M176 ${y0}h12" ${st(I, 1.2)}/>` + box(188, 78, 'K / (1+τs)') + `<path d="M266 ${y0}h40" ${st(I, 1.2)}/>` + txt(296, y0 - 18, 'y');
    o += `<path d="M286 ${y0}v34H46v-26" ${st(M, 1.1)}/><path d="M42 ${y0 + 12}l4-4 4 4" ${st(M, 1.1)}/>` + txt(52, y0 + 30, 'T = 50 ms sampler', M, 8);
    const ax = 30, aw = 270, by = 166, h = 56;
    let s = `M${ax} ${by}`;
    for (let k = 0; k < 18; k++) {
      const y = by - h * (1 - Math.exp(-k / 3.6));
      s += ` V${y.toFixed(1)} H${ax + ((k + 1) * aw) / 18}`;
    }
    o += `<line x1="${ax}" y1="${by - h}" x2="${ax + aw}" y2="${by - h}" ${st(M, 0.8, 'none', 'stroke-dasharray:3 3')}/><path d="${s}" ${st(A, 1.6)}/>` + txt(ax + aw - 120, by - h - 6, 'no overshoot · zero ss error', A, 8);
    return o;
  },
  pylabs(_r, W, H) {
    let o = grid(W, H);
    const N: Pt[] = [[110, 30], [60, 74], [160, 74], [34, 120], [86, 120], [140, 120], [190, 120], [60, 160]];
    const E = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6], [3, 7], [4, 5]];
    const order = [0, 1, 3, 7, 4, 5, 2, 6], seen = 5;
    E.forEach(([a, b]) => {
      const hot = order.indexOf(a) < seen && order.indexOf(b) < seen && Math.abs(order.indexOf(a) - order.indexOf(b)) >= 1;
      o += `<line x1="${N[a][0]}" y1="${N[a][1]}" x2="${N[b][0]}" y2="${N[b][1]}" ${st(hot ? A : M, hot ? 1.8 : 1, 'none', hot ? '' : 'stroke-opacity:.5')}/>`;
    });
    N.forEach(([x, y], i) => {
      const k = order.indexOf(i), on = k < seen, cur = k === seen - 1;
      o += `<circle cx="${x}" cy="${y}" r="10" ${st(on ? A : M, cur ? 2.4 : 1.2, on ? 'color-mix(in oklab, var(--accent) 18%, var(--card))' : 'var(--card)')}/>` + (on ? txt(x - 3, y + 3, String(k + 1), A, 9) : '');
    });
    o += txt(232, 26, 'dfs(graph, 0)') + txt(232, 42, 'stack', M);
    [6, 2].forEach((n, i) => (o += `<rect x="232" y="${52 + i * 24}" width="70" height="20" rx="3" ${st(I, 1.1)}/>` + txt(240, 66 + i * 24, `node ${n}`, I, 8.5)));
    o += txt(232, 118, 'visited 5 / 8', A) + txt(232, 134, 'O(V + E)');
    return o;
  },
  library(_r, W, H) {
    let o = `<rect x="12" y="10" width="${W - 24}" height="22" rx="5" ${st(L, 1, 'none')}/>`;
    o += txt(20, 25, '⌕ reinforcement learning', I) + txt(W - 76, 25, '128 results');
    const chips: [string, number][] = [['Papers', 46], ['Courses', 56], ['Tools', 44], ['Datasets', 60]];
    let cx = 12;
    chips.forEach(([c, w], i) => {
      o += `<rect x="${cx}" y="40" width="${w}" height="16" rx="8" ${st(i === 0 ? A : L, 1, i === 0 ? TINT : 'none')}/>` + txt(cx + 8, 52, c, i === 0 ? A : M);
      cx += w + 6;
    });
    const rows: [string, string, boolean][] = [['Attention Is All You Need', 'PAPER', true], ['Spinning Up in Deep RL', 'COURSE', false], ['Hugging Face Course', 'COURSE', false]];
    rows.forEach(([t, tag, saved], i) => {
      const y = 64 + i * 34;
      o += `<rect x="12" y="${y}" width="${W - 24}" height="28" rx="5" ${st(saved ? A : L, 1, 'var(--card)')}/>`;
      o += txt(22, y + 17, t, I) + txt(W - 88, y + 17, tag, saved ? A : M);
      const bx = W - 34, by = y + 8;
      o += `<path d="M${bx} ${by}h10v13l-5-3.5-5 3.5z" ${st(saved ? A : M, 1.2, saved ? A : 'none')}/>`;
    });
    return o;
  },
  hex(_r, W, H) {
    let o = '';
    const N = 7, s = 12, cx0 = 96, cy0 = 38;
    const ctr = (c: number, r: number): Pt => [cx0 + s * 1.732 * (c + r / 2), cy0 + s * 1.5 * r];
    const hexPath = (x: number, y: number, k = s - 1) =>
      'M' + [0, 1, 2, 3, 4, 5].map((i) => { const a = (Math.PI / 3) * i - Math.PI / 6; return `${(x + k * Math.cos(a)).toFixed(1)} ${(y + k * Math.sin(a)).toFixed(1)}`; }).join('L') + 'z';
    const mine = new Set(['3,0', '3,1', '2,2', '3,2', '2,3', '2,4', '2,5']);
    const ai = new Set(['4,2', '4,3', '3,3', '3,4', '1,4']);
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const [x, y] = ctr(c, r), k = `${c},${r}`;
      const f = mine.has(k) ? A : ai.has(k) ? I : 'var(--card)';
      o += `<path d="${hexPath(x, y)}" ${st(L, 0.9, f)}/>`;
    }
    const tl = ctr(0, 0), tr = ctr(N - 1, 0), bl = ctr(0, N - 1), br = ctr(N - 1, N - 1);
    o += `<line x1="${tl[0] - 8}" y1="${tl[1] - 16}" x2="${tr[0] + 8}" y2="${tr[1] - 16}" ${st(A, 3)}/>`;
    o += `<line x1="${bl[0] - 8}" y1="${bl[1] + 16}" x2="${br[0] + 8}" y2="${br[1] + 16}" ${st(A, 3)}/>`;
    o += `<line x1="${tl[0] - 18}" y1="${tl[1] - 10}" x2="${bl[0] - 18}" y2="${bl[1] + 10}" ${st(I, 3)}/>`;
    o += `<line x1="${tr[0] + 18}" y1="${tr[1] - 10}" x2="${br[0] + 18}" y2="${br[1] + 10}" ${st(I, 3)}/>`;
    o += txt(12, 20, 'YOUR MOVE', A) + txt(12, H - 12, '7×7 · Hex');
    return o;
  },
  uno(_r, W, H) {
    const RED = '#b3261e', YEL = '#e9b920', GRN = '#1e7a42', BLU = '#2f6fd1';
    let o = '';
    const card = (x: number, y: number, c: string, t: string, rot = 0, tc = '#fff') =>
      `<g transform="rotate(${rot} ${x + 18} ${y + 26})"><rect x="${x}" y="${y}" width="36" height="52" rx="5" style="fill:${c};stroke:var(--card);stroke-width:1.5"/>` +
      `<text x="${x + 18 - t.length * 3.6}" y="${y + 31}" style="font:700 12px 'JetBrains Mono',monospace;fill:${tc}">${t}</text></g>`;
    o += txt(16, 20, 'ACTIVE COLOUR · GREEN', GRN);
    for (let i = 2; i >= 0; i--) o += `<rect x="${24 + i * 3}" y="${34 + i * 3}" width="36" height="52" rx="5" ${st(I, 1.2, 'var(--card)')}/>`;
    o += `<rect x="30" y="40" width="24" height="40" rx="4" ${st(M, 1, 'none', 'stroke-dasharray:3 2')}/>`;
    o += card(84, 34, GRN, '7');
    o += txt(132, 56, 'draw'.padEnd(4), M) + txt(132, 70, 'discard', M);
    const hand: [string, string, string?][] = [[RED, 'R'], [YEL, 'Y', '#1a1a1a'], [GRN, 'G'], [BLU, 'B'], ['wild', '+4']];
    hand.forEach(([c, t, tc], i) => {
      const x = 90 + i * 34, y = 100 + Math.abs(i - 2) * 3, rot = (i - 2) * 7;
      if (c === 'wild') {
        o += `<g transform="rotate(${rot} ${x + 18} ${y + 26})"><rect x="${x}" y="${y}" width="36" height="52" rx="5" style="fill:#222;stroke:var(--card);stroke-width:1.5"/>` +
          `<path d="M${x + 18} ${y + 26}V${y}h13a5 5 0 0 1 5 5v21z" style="fill:${RED}"/><path d="M${x + 18} ${y + 26}H${x + 36}v21a5 5 0 0 1-5 5H${x + 18}z" style="fill:${YEL}"/><path d="M${x + 18} ${y + 26}V${y + 52}H${x + 5}a5 5 0 0 1-5-5V${y + 26}z" style="fill:${GRN}"/><path d="M${x + 18} ${y + 26}H${x}V${y + 5}a5 5 0 0 1 5-5H${x + 18}z" style="fill:${BLU}"/></g>`;
      } else o += card(x, y, c, t, rot, tc);
    });
    o += txt(16, H - 12, 'your hand · 5');
    return o;
  },
  hangman(_r, W, H) {
    let o = '';
    o += `<path d="M30 148h80M50 148V30h62v16" ${st(I, 2.4)}/>`;
    o += `<circle cx="112" cy="58" r="12" ${st(I, 2)}/><path d="M112 70v34M112 78l-14 14M112 78l14 14" ${st(I, 2)}/>`;
    o += `<path d="M112 104l-12 22" ${st(M, 2, 'none', 'stroke-dasharray:3 3')}/>`;
    const word = ['P', '_', 'T', 'H', '_', 'N'];
    word.forEach((c, i) => {
      const x = 156 + i * 24;
      o += txt(x + 4, 66, c === '_' ? ' ' : c, I, 18) + `<line x1="${x}" y1="72" x2="${x + 17}" y2="72" ${st(I, 1.6)}/>`;
    });
    o += txt(156, 36, 'HINT · A SNAKE', M);
    const keys: [string, string][] = [['A', 'miss'], ['E', 'miss'], ['T', 'hit'], ['O', ''], ['I', ''], ['S', ''], ['R', ''], ['L', '']];
    keys.forEach(([k, state], i) => {
      const x = 156 + (i % 4) * 36, y = 92 + Math.floor(i / 4) * 26;
      const col = state === 'hit' ? A : state === 'miss' ? M : I;
      o += `<rect x="${x}" y="${y}" width="30" height="20" rx="4" ${st(state === 'hit' ? A : L, 1.2, state === 'hit' ? TINT : 'var(--card)')}/>` + txt(x + 12, y + 14, k, col);
      if (state === 'miss') o += `<line x1="${x + 4}" y1="${y + 16}" x2="${x + 26}" y2="${y + 4}" ${st(M, 1)}/>`;
    });
    o += txt(156, H - 12, '4 of 6 lives gone', M);
    return o;
  },
  compass(_r, W, H) {
    let o = grid(W, H);
    const cx = 92, cy = 92, R = 58;
    o += `<circle cx="${cx}" cy="${cy}" r="${R}" ${st(I, 1.3)}/><circle cx="${cx}" cy="${cy}" r="${R - 12}" ${st(M, 0.8, 'none', 'stroke-opacity:.5')}/>`;
    for (let d = 0; d < 360; d += 15) {
      const a = ((d - 90) * Math.PI) / 180, l = d % 90 ? 5 : 10;
      o += `<line x1="${(cx + Math.cos(a) * R).toFixed(1)}" y1="${(cy + Math.sin(a) * R).toFixed(1)}" x2="${(cx + Math.cos(a) * (R - l)).toFixed(1)}" y2="${(cy + Math.sin(a) * (R - l)).toFixed(1)}" ${st(I, 1)}/>`;
    }
    ([['N', 0], ['E', 90], ['S', 180], ['W', 270]] as [string, number][]).forEach(([s, d]) => {
      const a = ((d - 90) * Math.PI) / 180;
      o += txt(cx + Math.cos(a) * (R + 10) - 3, cy + Math.sin(a) * (R + 10) + 3, s, M, 9);
    });
    const hd = ((47 - 90) * Math.PI) / 180;
    o += `<path d="M${cx} ${cy} L${(cx + Math.cos(hd) * (R - 8)).toFixed(1)} ${(cy + Math.sin(hd) * (R - 8)).toFixed(1)}" ${st(A, 2.6, 'none', 'stroke-linecap:round')}/><circle cx="${cx}" cy="${cy}" r="4" ${fl(A)}/>`;
    o += txt(176, 30, 'heading 047°', A, 11);
    const bar = (y: number, s: string, v: number, c: string) =>
      `${txt(176, y, s)}<rect x="176" y="${y + 5}" width="128" height="5" rx="2" ${fl(M, 0.25)}/><rect x="176" y="${y + 5}" width="${(128 * v).toFixed(0)}" height="5" rx="2" ${fl(c)}/>`;
    o += bar(56, 'accel g=(0.02,−0.11,0.99)', 0.78, I) + bar(84, 'mag B=(21.4,4.9,−38.0) µT', 0.55, I) + bar(112, 'tilt-compensated', 0.9, A);
    o += txt(176, 150, 'q = 0.92 + 0.38k');
    return o;
  },
};
