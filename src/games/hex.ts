// Port of hex-ai-cpu (Java/Swing): 7×7 board, the AI scores moves by n-completion
// (fewest empty cells needed to connect its sides, own stones free).
export const N = 7;
export type Board = Uint8Array; // 0 empty, 1 you (top→bottom), 2 AI (left→right)
type Player = 1 | 2;

const NB: ReadonlyArray<readonly [number, number]> = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, 1], [1, -1]];

/** 0-1 BFS: own stones cost 0, empty cells 1, the opponent's stones block. Infinity if blocked. */
export function distance(b: Board, p: Player): number {
  const opp = 3 - p;
  const d = new Array<number>(N * N).fill(Infinity);
  const dq: number[] = [];
  for (let i = 0; i < N; i++) {
    const c = p === 1 ? i : i * N;
    if (b[c] === opp) continue;
    const w = b[c] === p ? 0 : 1;
    if (w < d[c]) {
      d[c] = w;
      if (w) dq.push(c);
      else dq.unshift(c);
    }
  }
  while (dq.length) {
    const c = dq.shift()!;
    const x = c % N;
    const y = (c / N) | 0;
    for (const [dx, dy] of NB) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= N || ny >= N) continue;
      const n = ny * N + nx;
      if (b[n] === opp) continue;
      const w = b[n] === p ? 0 : 1;
      if (d[c] + w < d[n]) {
        d[n] = d[c] + w;
        if (w) dq.push(n);
        else dq.unshift(n);
      }
    }
  }
  let m = Infinity;
  for (let i = 0; i < N; i++) m = Math.min(m, p === 1 ? d[(N - 1) * N + i] : d[i * N + N - 1]);
  return m;
}

export function winner(b: Board): 0 | 1 | 2 {
  if (distance(b, 1) === 0) return 1;
  if (distance(b, 2) === 0) return 2;
  return 0;
}

/** Best empty cell for the AI (player 2), or -1 if the board is full. */
export function aiMove(b: Board, rand: () => number = Math.random): number {
  let best = -1;
  let score = -Infinity;
  for (let c = 0; c < N * N; c++) {
    if (b[c]) continue;
    b[c] = 2;
    const s =
      distance(b, 1) * 1.05 - distance(b, 2) + rand() * 0.01 -
      Math.abs((c % N) - 3) * 0.002 - Math.abs(((c / N) | 0) - 3) * 0.002;
    b[c] = 0;
    if (s > score) {
      score = s;
      best = c;
    }
  }
  return best;
}
