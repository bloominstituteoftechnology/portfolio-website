// Port of hex-ai-cpu (Java/Swing) to the browser: 7×7 board, AI scores moves by n-completion
// (fewest empty cells needed to connect its sides, own stones free), the same heuristic as MCAI.calcN.
const N = 7, YOU = 1, AI = 2;
const NB = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, 1], [1, -1]];

function dist(b, p) {
  const d = new Array(N * N).fill(Infinity), dq = [];
  for (let i = 0; i < N; i++) {
    const c = p === YOU ? i : i * N;
    if (b[c] === 3 - p) continue;
    const w = b[c] === p ? 0 : 1;
    if (w < d[c]) { d[c] = w; w ? dq.push(c) : dq.unshift(c); }
  }
  while (dq.length) {
    const c = dq.shift(), x = c % N, y = (c / N) | 0;
    for (const [dx, dy] of NB) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= N || ny >= N) continue;
      const n = ny * N + nx;
      if (b[n] === 3 - p) continue;
      const w = b[n] === p ? 0 : 1;
      if (d[c] + w < d[n]) { d[n] = d[c] + w; w ? dq.push(n) : dq.unshift(n); }
    }
  }
  let m = Infinity;
  for (let i = 0; i < N; i++) m = Math.min(m, p === YOU ? d[(N - 1) * N + i] : d[i * N + N - 1]);
  return m;
}

function aiMove(b) {
  let best = -1, score = -Infinity;
  for (let c = 0; c < N * N; c++) {
    if (b[c]) continue;
    b[c] = AI;
    const s = dist(b, YOU) * 1.05 - dist(b, AI) + Math.random() * 0.01 - Math.abs(c % N - 3) * 0.002 - Math.abs(((c / N) | 0) - 3) * 0.002;
    b[c] = 0;
    if (s > score) { score = s; best = c; }
  }
  return best;
}

export function mountHex(root) {
  const b = new Array(N * N).fill(0);
  let over = false;
  const S = 22, h = S * Math.sqrt(3);
  const cx = (x, y) => 40 + x * h + y * h / 2, cy = (y) => 40 + y * S * 1.5;
  const hex = (x, y) => Array.from({ length: 6 }, (_, k) => { const a = Math.PI / 6 + k * Math.PI / 3; return `${(cx(x, y) + S * Math.cos(a)).toFixed(1)},${(cy(y) + S * Math.sin(a)).toFixed(1)}`; }).join(" ");
  const W = cx(N - 1, N - 1) + 40, H = cy(N - 1) + 40;
  root.innerHTML = `<div class="hex">
    <div class="hex__bar"><span class="label" data-msg>Your move · connect top ↔ bottom</span><button type="button" class="btn btn--ghost" data-reset>New game</button></div>
    <svg viewBox="0 0 ${W} ${H}" class="hex__board">
      <line x1="${cx(0, 0) - h / 2}" y1="${cy(0) - S - 6}" x2="${cx(N - 1, 0) + h / 2}" y2="${cy(0) - S - 6}" style="stroke:var(--accent);stroke-width:4"/>
      <line x1="${cx(0, N - 1) - h / 2}" y1="${cy(N - 1) + S + 6}" x2="${cx(N - 1, N - 1) + h / 2}" y2="${cy(N - 1) + S + 6}" style="stroke:var(--accent);stroke-width:4"/>
      <line x1="${cx(0, 0) - h / 2 - 8}" y1="${cy(0) - 6}" x2="${cx(0, N - 1) - h / 2 - 8}" y2="${cy(N - 1) + 6}" style="stroke:var(--ink);stroke-width:4"/>
      <line x1="${cx(N - 1, 0) + h / 2 + 8}" y1="${cy(0) - 6}" x2="${cx(N - 1, N - 1) + h / 2 + 8}" y2="${cy(N - 1) + 6}" style="stroke:var(--ink);stroke-width:4"/>
      ${b.map((_, c) => `<polygon data-c="${c}" points="${hex(c % N, (c / N) | 0)}"/>`).join("")}
    </svg>
    <p class="hex__note label">You: lime, top to bottom · AI: white, left to right · ported from the Java original</p>
  </div>`;
  const cells = [...root.querySelectorAll("polygon")], msg = root.querySelector("[data-msg]");
  const paint = () => cells.forEach((p, c) => p.setAttribute("class", b[c] === YOU ? "you" : b[c] === AI ? "ai" : ""));
  const won = (p) => dist(b, p) === 0;
  const reset = () => { b.fill(0); over = false; msg.textContent = "Your move · connect top ↔ bottom"; paint(); };
  root.querySelector("[data-reset]").onclick = reset;
  root.querySelector("svg").addEventListener("click", (e) => {
    const c = +e.target.dataset?.c;
    if (over || Number.isNaN(c) || e.target.tagName !== "polygon" || b[c]) return;
    b[c] = YOU; paint();
    if (won(YOU)) { over = true; msg.textContent = "You win. The AI is a bit embarrassed."; return; }
    msg.textContent = "AI thinking…";
    setTimeout(() => {
      b[aiMove(b)] = AI; paint();
      if (won(AI)) { over = true; msg.textContent = "AI wins. New game?"; } else msg.textContent = "Your move";
    }, 260);
  });
  paint();
}
