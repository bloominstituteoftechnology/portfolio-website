const GH = "https://github.com/";
const me = "TFelbor/";
const co = "liviacardaccia02/";

// cat: ai | rl | robotics | algo | data | apps | tools | course
const FEATURED = [
  { repo: co + "SNN-vs-ANN", title: "Spiking vs. artificial networks", desc: "Research paper, in progress at KTH: hybrid ANN→SNN conversion with fine-tuning against direct surrogate-gradient training, on event-based N-MNIST.", tags: ["Python", "SpikingJelly", "PyTorch"], badge: "Co-author · paper", vis: "snn", cat: "ai", coauthor: true },
  { repo: co + "RL-Adaptive-Cruise-Control-Algorithm-Analysis", title: "RL adaptive cruise control", desc: "Q-Learning vs. SARSA vs. SARSA(λ) on a stochastic vehicle-following simulation, with policy heatmaps and KPI logs.", tags: ["Python", "Tabular RL"], badge: "Co-author", vis: "acc", cat: "rl", coauthor: true , course: "Polytech Nice-Sophia · Reinforcement Learning" },
  { repo: me + "turtlebot3-gesture-detection", title: "TurtleBot3 gesture control", desc: "R&D project, two semesters: drive a TurtleBot3 with hand gestures. MediaPipe heuristics, then a MobileNetV2 CNN, streamed over Tailscale.", tags: ["Python", "ROS", "PyTorch", "OpenCV"], vis: "turtle", cat: "robotics" },
  { repo: me + "ai-financial-agent", title: "AI financial agent", desc: "Multi-agent analysis of equities and crypto: fundamentals, sentiment and risk agents that explain their call.", tags: ["Python", "LLM agents"], vis: "fin", cat: "ai" },
  { repo: me + "daedal-studio", title: "Daedal parametric engine", desc: "Archived codebase of Daedal Studio: a CSG engine accurate to ±0.05 mm, a print pipeline and AI issue→PR agents.", tags: ["Python", "CSG", "Apache 2.0"], vis: "box", cat: "tools" },
  { repo: me + "fk-ik-robotic-arm", title: "Robotic arm FK / IK", desc: "Forward and inverse kinematics for a 6-DOF Kinova Gen3 using cyclic coordinate descent, with solutions animated in Blender.", tags: ["C++", "GLM", "CMake"], vis: "arm", cat: "robotics" },
];

const INDEX = [
  { repo: me + "essay-classification-model", title: "Student vs. LLM essays", desc: "Classifier that tells human-written essays from LLM-generated ones.", tags: ["Jupyter", "NLP"], cat: "ai" },
  { repo: me + "ai-asset-eval", title: "AI finance dashboard", desc: "AI-assisted analysis of stocks, crypto, REITs and ETFs.", tags: ["Python", "Streamlit"], cat: "ai" },
  { repo: me + "embedded-ai", title: "Embedded AI", desc: "Gesture classifier deployed to an STM32 microcontroller, plus Growing Neural Gas experiments. Polytech Nice-Sophia.", tags: ["Python", "Keras", "STM32"], img: "img/gng.jpg", cat: "ai" , course: "Polytech Nice-Sophia · Embedded AI" },
  { repo: me + "drl-td3", title: "TD3 from scratch", desc: "Twin Delayed DDPG for continuous control.", tags: ["Python", "PyTorch"], vis: "td3", cat: "rl" },
  { repo: co + "Artificial-Neural-Networks-and-Deep-Architectures", title: "Neural nets & deep architectures", desc: "KTH lab work: perceptrons to RBMs and deep belief nets.", tags: ["Jupyter"], cat: "ai", coauthor: true , course: "KTH · Artificial Neural Networks & Deep Architectures" },
  { repo: me + "covid19-prediction-hmm", title: "COVID-19 with HMMs", desc: "Case-count forecasting with hidden Markov models.", tags: ["Python", "HMM"], cat: "ai" },
  { repo: me + "ai-hedge-fund", title: "AI hedge fund (fork)", desc: "Experiments on a multi-agent trading-team framework.", tags: ["Python", "Fork"], cat: "ai" },
  { repo: me + "astar-robotics", title: "A* robot navigation", desc: "Path planning and control for a simulated robot.", tags: ["Java"], cat: "robotics" , course: "Hobart and William Smith" },
  { repo: null, title: "3D machine vision", desc: "Kinect and ZED stereo calibration, depth estimation and merged RGB-D point clouds of whole rooms.", tags: ["MATLAB", "Point clouds"], img: "img/cv.jpg", cat: "robotics", course: "Polytech Nice-Sophia · 3D Machine Vision" },
  { repo: me + "ros-course-lab-solutions", title: "ROS 2 & Gazebo", desc: "ROS 2 nodes and a PX100 arm doing pick-and-place in Gazebo.", tags: ["ROS 2", "Python"], img: "img/ros.jpg", cat: "robotics" , course: "Polytech Nice-Sophia · ROS 2 & Gazebo" },
  { repo: null, title: "Sensor fusion", desc: "A digital compass from accelerometer and magnetometer data, with quaternion orientation.", tags: ["MATLAB", "IMU"], vis: "compass", cat: "robotics", course: "Polytech Nice-Sophia · Robotics & Sensor Fusion" },
  { repo: me + "map-path-finder", title: "Map path finder", desc: "Route finding on a road-map graph with Dijkstra and A*.", tags: ["C++"], cat: "algo" , course: "Polytech Nice-Sophia · Algorithms & OOP in C++" },
  { repo: me + "timeo", title: "Timeo", desc: "Time-based orienteering solver.", tags: ["Java", "Optimisation"], cat: "algo" , course: "Hobart and William Smith" },
  { repo: me + "skio", title: "Skio", desc: "Ski-orienteering path optimiser.", tags: ["Java", "Graphs"], cat: "algo" , course: "Hobart and William Smith" },
  { repo: me + "dijkstra", title: "Dijkstra", desc: "Shortest paths on weighted graphs.", tags: ["Java"], cat: "algo" , course: "Hobart and William Smith" },
  { repo: me + "parser", title: "Parser generator", desc: "Parsing-table generator and expression parser.", tags: ["Java", "Compilers"], cat: "algo" , course: "Hobart and William Smith" },
  { repo: me + "act-cli", title: "Auto-completion tree", desc: "Trie-based autocomplete as a CLI.", tags: ["Java"], cat: "algo" , course: "Hobart and William Smith" },
  { repo: me + "sorting-algs-runtime-analysis", title: "Sorting runtime analysis", desc: "Empirical runtimes of classic sorting algorithms.", tags: ["Java"], cat: "algo" , course: "Hobart and William Smith" },
  { repo: me + "leetCode-solutions", title: "LeetCode solutions", desc: "Selected solutions that run as CLI apps.", tags: ["Python"], cat: "algo" },
  { repo: me + "market-motion", title: "Market motion", desc: "S&P 500 vs. crypto: volatility and time-series modelling.", tags: ["R"], cat: "data" },
  { repo: me + "tcg-dimensions", title: "TCG dimensions", desc: "Open dataset of card, sleeve and box dimensions with sources.", tags: ["Dataset", "CC BY 4.0"], cat: "data" },
  { repo: me + "claude-issue-to-pr-template", title: "Issue → PR pipeline", desc: "GitHub Actions template where Claude Code turns issues into reviewed PRs.", tags: ["Python", "CI"], cat: "tools" },
  { repo: me + "ai-library", title: "AI resource library", desc: "Curated, searchable library of AI resources.", tags: ["TypeScript"], cat: "tools" },
  { repo: me + "hex-ai-cpu", title: "Hex with AI", desc: "Hex on a 7×7 board against an AI opponent. Playable right here.", tags: ["Java", "Game AI"], cat: "apps", play: "hex" , course: "Hobart and William Smith" },
  { repo: me + "hangman-networked", title: "Networked hangman", desc: "Client-server multiplayer hangman.", tags: ["Java", "Sockets"], cat: "apps" , course: "Hobart and William Smith" },
  { repo: me + "simple-stock-tracking", title: "Stock tracker", desc: "Desktop stock-tracking app.", tags: ["JavaFX"], cat: "apps" , course: "Hobart and William Smith" },
  { repo: me + "simple-uno-game", title: "UNO", desc: "Simplified UNO implementation.", tags: ["Java"], cat: "apps" , course: "Hobart and William Smith" },
  { repo: me + "portfolio-basic-gui", title: "JavaFX GUI", desc: "Basic JavaFX application.", tags: ["JavaFX"], cat: "apps" , course: "Hobart and William Smith" },
  { repo: me + "math-stats-course-contents", title: "Gradient-free optimisation", desc: "Particle swarm vs. consensus-based optimisation on hard cost landscapes.", tags: ["Python", "Jupyter"], img: "img/opt.jpg", cat: "course" , course: "Polytech Nice-Sophia · Math & Stats" },
  { repo: null, title: "System modelling", desc: "Modelling and analysing dynamic system responses.", tags: ["MATLAB"], vis: "sysmod", cat: "course", course: "Polytech Nice-Sophia · System Modelling & Analysis" },
  { repo: null, title: "Digital control", desc: "Controller design labs in Simulink: PI and reference-model control of sampled systems.", tags: ["Simulink"], vis: "dctrl", cat: "course", course: "Polytech Nice-Sophia · Digital Control" },
  { repo: me + "python-course-lab-solutions", title: "Python labs", desc: "Graphs, DFS, stacks and OOP. Polytech Nice-Sophia.", tags: ["Python"], vis: "pylabs", cat: "course" , course: "Polytech Nice-Sophia · Python" },
];

const LANG = { Python: "#3572A5", Java: "#B07219", JavaFX: "#B07219", "C++": "#F34B7D", Jupyter: "#DA5B0B", R: "#198CE7", TypeScript: "#3178C6", MATLAB: "#E16737", Simulink: "#E16737" };

const CATS = [["all", "All"], ["ai", "AI & ML"], ["rl", "Reinforcement learning"], ["robotics", "Robotics"], ["algo", "Algorithms"], ["data", "Data"], ["tools", "Tools"], ["apps", "Apps & games"], ["course", "Coursework"], ["co", "Co-authored"]];

// ── visuals ──────────────────────────────────────────────────────────
const A = "var(--accent)", I = "var(--ink)", M = "var(--mute)", L = "var(--line)";
const st = (s, w = 1.2, f = "none", extra = "") => `style="stroke:${s};stroke-width:${w};fill:${f};${extra}"`;
const fl = (f, o = 1) => `style="fill:${f};opacity:${o}"`;
const rng = (str) => { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296; };
const grid = (w, h, s = 20) => { let o = ""; for (let x = s; x < w; x += s) o += `<line x1="${x}" y1="0" x2="${x}" y2="${h}" ${st(L, .7)}/>`; for (let y = s; y < h; y += s) o += `<line x1="0" y1="${y}" x2="${w}" y2="${y}" ${st(L, .7)}/>`; return o; };
const txt = (x, y, s, c = M, size = 8.5) => `<text x="${x}" y="${y}" style="font:500 ${size}px 'JetBrains Mono',monospace;fill:${c}">${s}</text>`;
const poly = (pts) => pts.map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" ");

const V = {
  snn(r, W, H) {
    let o = grid(W, H);
    for (let row = 0; row < 9; row++) {
      const y = 22 + row * 12; o += `<line x1="16" y1="${y}" x2="190" y2="${y}" ${st(L, .6)}/>`;
      for (let x = 18; x < 190; x += 4) if (r() < 0.13 + (row % 3 === 0 ? .08 : 0)) o += `<line x1="${x}" y1="${y - 4}" x2="${x}" y2="${y + 4}" ${st(row === 4 ? A : I, row === 4 ? 1.6 : 1.1)}/>`;
    }
    o += txt(16, 146, "spike raster · N-MNIST");
    const ax = 210, aw = 96, ay = 30, ah = 100;
    o += `<rect x="${ax}" y="${ay}" width="${aw}" height="${ah}" ${st(L, .8, "none")}/>`;
    const c1 = [], c2 = [];
    for (let k = 0; k <= 10; k++) { const t = k / 10; c1.push([ax + t * aw, ay + ah - ah * (.25 + .7 * (1 - Math.exp(-6 * t)))]); c2.push([ax + t * aw, ay + ah - ah * (.1 + .78 * (1 - Math.exp(-2.4 * t)))]); }
    o += `<polyline points="${poly(c2)}" ${st(M, 1.3, "none", "stroke-dasharray:3 3")}/><polyline points="${poly(c1)}" ${st(A, 1.8)}/>`;
    o += txt(ax, ay - 8, "acc vs time steps") + txt(ax, ay + ah + 14, "— hybrid", A) + txt(ax + 52, ay + ah + 14, "-- direct");
    return o;
  },
  acc(r, W, H) {
    let o = `<rect x="0" y="0" width="${W}" height="${H}" ${fl("transparent")}/>`;
    o += `<line x1="12" y1="58" x2="${W - 12}" y2="58" ${st(L, 1)}/><line x1="12" y1="100" x2="${W - 12}" y2="100" ${st(L, 1)}/><line x1="12" y1="79" x2="${W - 12}" y2="79" ${st(L, 1, "none", "stroke-dasharray:8 8")}/>`;
    const car = (x, c) => `<rect x="${x}" y="70" width="34" height="18" rx="4" ${fl(c)}/><circle cx="${x + 8}" cy="89" r="3.5" ${fl(I)}/><circle cx="${x + 26}" cy="89" r="3.5" ${fl(I)}/>`;
    o += car(46, A) + car(176, M);
    o += `<line x1="84" y1="64" x2="172" y2="64" ${st(A, 1)}/><path d="M84 61v6M172 61v6" ${st(A, 1)}/>` + txt(108, 59, "Δd = 18 m", A);
    o += txt(12, 30, "ego (agent)") + txt(176, 30, "leader");
    const gx = 228, gy = 112, n = 8, s = 6.5;
    for (let i = 0; i < n; i++) for (let j = 0; j < 6; j++) { const v = Math.max(0, 1 - Math.abs(i - 4 - (j - 3) * .6) / 4.2) * (0.6 + r() * .4); o += `<rect x="${gx + i * s}" y="${gy + j * s - 70}" width="${s - 1}" height="${s - 1}" style="fill:${A};opacity:${(.08 + v * .9).toFixed(2)}"/>`; }
    o += txt(gx, gy - 74, "Q(s,a)");
    o += txt(12, H - 14, "Q-Learning · SARSA · SARSA(λ)");
    return o;
  },
  turtle(r, W, H) {
    let o = grid(W, H);
    const hand = [[0, 0], [-14, -8], [-24, -18], [-30, -28], [-34, -38], [-10, -30], [-12, -48], [-13, -60], [-14, -70], [0, -32], [0, -52], [0, -65], [0, -76], [10, -30], [12, -48], [13, -60], [14, -69], [19, -26], [24, -40], [27, -50], [29, -58]];
    const bx = 80, by = 140, P = hand.map(([x, y]) => [bx + x * 1.15, by + y * 1.15]);
    const bones = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [0, 9], [9, 10], [10, 11], [11, 12], [0, 13], [13, 14], [14, 15], [15, 16], [0, 17], [17, 18], [18, 19], [19, 20], [5, 9], [9, 13], [13, 17]];
    o += `<rect x="38" y="36" width="88" height="112" ${st(A, 1, "none", "stroke-dasharray:4 3")}/>` + txt(38, 30, "GO · 0.97", A);
    bones.forEach(([a, b]) => (o += `<line x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}" ${st(I, 1.3)}/>`));
    P.forEach(([x, y], i) => (o += `<circle cx="${x}" cy="${y}" r="${i % 4 === 0 ? 2.8 : 2.2}" ${fl(i % 4 === 0 ? A : I)}/>`));
    o += `<path d="M146 92h44" ${st(M, 1.2, "none", "stroke-dasharray:3 3")}/><path d="M186 88l5 4-5 4" ${st(M, 1.2)}/>`;
    o += `<circle cx="244" cy="92" r="30" ${st(I, 1.4)}/><circle cx="244" cy="92" r="4" ${fl(A)}/><path d="M244 92V58" ${st(A, 2)}/><path d="M239 64l5-7 5 7" ${st(A, 2)}/>`;
    let gx = 186; ["GO", "STOP", "LEFT", "RIGHT", "WAIT"].forEach((g, i) => { o += txt(gx, 150, g, i === 0 ? A : M, 7.5); gx += g.length * 4.6 + 9; });
    return o;
  },
  fin(r, W, H) {
    let o = `<rect x="0" y="0" width="${W}" height="44" ${fl(I, .04)}/><line x1="0" y1="44" x2="${W}" y2="44" ${st(L)}/>`;
    o += txt(12, 18, '$ agent.run("NVDA")') + txt(12, 33, "fundamentals ✓  sentiment ✓  risk ✓", A);
    o += txt(W - 92, 18, "signal: BUY") + txt(W - 92, 33, "conf. 0.71", A);
    const pts = []; let v = 140;
    for (let x = 14; x <= W - 14; x += 9) { v += (r() - .42) * 12; v = Math.max(62, Math.min(150, v)); pts.push([x, v]); }
    for (let y = 70; y < H; y += 24) o += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" ${st(L, .7)}/>`;
    o += `<polygon points="14,${H} ${poly(pts)} ${W - 14},${H}" style="fill:${A};opacity:.09"/><polyline points="${poly(pts)}" ${st(A, 1.8)}/>`;
    const last = pts[pts.length - 1]; o += `<circle cx="${last[0]}" cy="${last[1]}" r="3.5" ${fl(A)}/>`;
    return o;
  },
  box(r, W, H) {
    let o = grid(W, H);
    const k = 0.62, iso = (x, y, z) => [162 + (x - y) * 0.87 * k, 104 + (x + y) * 0.5 * k - z * k];
    const B = (x, y, z, w, d, h, s) => {
      const c = [[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z], [x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]].map((p) => iso(...p));
      return [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]].map(([a, b]) => `<line x1="${c[a][0]}" y1="${c[a][1]}" x2="${c[b][0]}" y2="${c[b][1]}" ${s}/>`).join("");
    };
    o += B(-40, -30, 0, 80, 60, 56, st(I, 1.3));
    o += B(-34, -24, 4, 68, 48, 70, st(A, 1.1, "none", "stroke-dasharray:3 2"));
    const a = iso(-40, 30, 0), b = iso(40, 30, 0);
    o += `<line x1="${a[0]}" y1="${a[1] + 8}" x2="${b[0]}" y2="${b[1] + 8}" ${st(A, 1)}/><path d="M${a[0]} ${a[1] + 4}v8M${b[0]} ${b[1] + 4}v8" ${st(A, 1)}/>` + txt(a[0] - 52, a[1] + 14, "68.4 mm", A);
    o += txt(14, 20, "deck box · 100 sleeves") + txt(W - 66, 20, "±0.05 mm", A) + txt(14, H - 12, "CSG → STL → print");
    return o;
  },
  td3(r, W, H) {
    let o = grid(W, H);
    const q1 = [], q2 = [], pi = [];
    for (let k = 0; k <= 40; k++) { const x = 16 + k * (W - 32) / 40, t = k / 40, b = 150 - 110 * (1 - Math.exp(-3.5 * t)); q1.push([x, b - 10 - r() * 10]); q2.push([x, b - 4 - r() * 10]); pi.push([x, b + 4 + r() * 4]); }
    o += `<polyline points="${poly(q1)}" ${st(M, 1, "none", "stroke-dasharray:2 3")}/><polyline points="${poly(q2)}" ${st(M, 1, "none", "stroke-dasharray:6 3")}/><polyline points="${poly(pi)}" ${st(A, 1.9)}/>`;
    o += txt(16, 20, "Q₁ ┄  Q₂ ╌  min(Q₁,Q₂) target —") + txt(W - 96, H - 12, "episode return ↑", A);
    return o;
  },
  arm(r, W, H) {
    let o = grid(W, H);
    const base = [110, 136], L1 = [40, 36, 28, 20], T = [214, 64];
    const fk = (angs) => { const pts = [base]; let a = 0; angs.forEach((t, i) => { a += t; const p = pts[i]; pts.push([p[0] + Math.cos(a) * L1[i], p[1] + Math.sin(a) * L1[i]]); }); return pts; };
    // a real cyclic-coordinate-descent run: rotate each joint, tip to base, toward the target
    let angs = [-1.75, 0.25, 0.2, 0.15]; const snaps = [fk(angs)];
    for (let it = 0; it < 12; it++) {
      for (let j = L1.length - 1; j >= 0; j--) {
        const p = fk(angs), J = p[j], E = p[p.length - 1];
        let d = Math.atan2(T[1] - J[1], T[0] - J[0]) - Math.atan2(E[1] - J[1], E[0] - J[0]);
        d = Math.atan2(Math.sin(d), Math.cos(d));
        angs[j] = Math.max(-2.2, Math.min(2.2, angs[j] + d * 0.6));
      }
      if (it === 0 || it === 2) snaps.push(fk(angs));
    }
    snaps.forEach((p, i) => (o += `<polyline points="${poly(p)}" ${st(M, 1, "none", `stroke-dasharray:3 3;opacity:${0.3 + i * 0.2}`)}/>`));
    const fin = fk(angs);
    o += `<line x1="70" y1="146" x2="${W - 40}" y2="146" ${st(L, 1)}/><rect x="92" y="136" width="36" height="10" ${fl(I)}/>`;
    o += `<polyline points="${poly(fin)}" ${st(I, 4, "none", "stroke-linecap:round;stroke-linejoin:round")}/>`;
    fin.forEach(([x, y], i) => (o += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i ? 4 : 5.5}" ${st(A, 1.6, "var(--card)")}/>`));
    o += `<circle cx="${T[0]}" cy="${T[1]}" r="10" ${st(A, 1.2, "none", "stroke-dasharray:3 2")}/><path d="M${T[0] - 15} ${T[1]}h30M${T[0]} ${T[1] - 15}v30" ${st(A, .8)}/>`;
    o += txt(14, 20, "CCD · 12 iterations") + txt(W - 76, 20, "6-DOF · Gen3", A) + txt(14, H - 10, "ghosts: iterations 0, 1, 3");
    return o;
  },
  sysmod(r, W, H) {
    let o = grid(W, H);
    // mass-spring-damper
    o += `<line x1="22" y1="40" x2="22" y2="140" ${st(I, 2)}/>`;
    let zz = "M22 70"; for (let k = 0; k < 6; k++) zz += ` l6 ${k % 2 ? 8 : -8}`; zz += " l6 0";
    o += `<path d="${zz.replace("M22 70", "M22 70 h6")}" ${st(I, 1.3)}/><path d="M22 110h14M36 102v16M40 104h14M40 116h14M54 104v12M54 110h8" ${st(I, 1.3)}/>`;
    o += `<rect x="64" y="58" width="34" height="64" rx="3" ${st(A, 1.4, "color-mix(in oklab, var(--accent) 12%, transparent)")}/>` + txt(75, 94, "m", A, 11);
    o += txt(30, 56, "k") + txt(34, 134, "c") + `<path d="M104 90h14" ${st(M, 1)}/><path d="M114 86l4 4-4 4" ${st(M, 1)}/>` + txt(100, 80, "x(t)");
    // step response with overshoot and ±2% band
    const ax = 140, aw = 166, ay = 34, ah = 112, ss = ay + ah * 0.3, pts = [];
    for (let k = 0; k <= 60; k++) { const t = k / 60 * 9, y = 1 - Math.exp(-0.45 * t) * (Math.cos(1.6 * t) + 0.28 * Math.sin(1.6 * t)); pts.push([ax + k / 60 * aw, ay + ah - y * (ah * 0.7)]); }
    o += `<path d="M${ax} ${ay}v${ah}h${aw}" ${st(M, 1)}/><rect x="${ax}" y="${ss - 4}" width="${aw}" height="8" ${fl(A, .1)}/><line x1="${ax}" y1="${ss}" x2="${ax + aw}" y2="${ss}" ${st(M, .8, "none", "stroke-dasharray:3 3")}/>`;
    o += `<polyline points="${poly(pts)}" ${st(A, 1.8)}/>`;
    const peak = pts.reduce((a, b) => (b[1] < a[1] ? b : a));
    o += `<circle cx="${peak[0]}" cy="${peak[1]}" r="3" ${fl(A)}/>` + txt(peak[0] + 8, peak[1] + 16, "overshoot 39%", A) + txt(ax, ay - 10, "step response · ζ = 0.27") + txt(ax + aw - 44, ay + ah + 14, "t →");
    return o;
  },
  dctrl(r, W, H) {
    let o = grid(W, H);
    const y0 = 52;
    const box = (x, w, s, hot) => `<rect x="${x}" y="${y0 - 14}" width="${w}" height="28" rx="4" ${st(hot ? A : I, 1.3, hot ? "color-mix(in oklab, var(--accent) 12%, transparent)" : "var(--card)")}/>` + txt(x + 7, y0 + 3, s, hot ? A : I, 9);
    o += txt(12, y0 - 18, "r") + `<path d="M12 ${y0}h26" ${st(I, 1.2)}/><circle cx="46" cy="${y0}" r="8" ${st(I, 1.2)}/>` + txt(41, y0 + 3, "Σ", I, 9);
    o += `<path d="M54 ${y0}h12" ${st(I, 1.2)}/>` + box(66, 58, "PI C(z)", true) + `<path d="M124 ${y0}h12" ${st(I, 1.2)}/>` + box(136, 40, "ZOH") + `<path d="M176 ${y0}h12" ${st(I, 1.2)}/>` + box(188, 78, "K / (1+τs)") + `<path d="M266 ${y0}h40" ${st(I, 1.2)}/>` + txt(296, y0 - 18, "y");
    o += `<path d="M286 ${y0}v34H46v-26" ${st(M, 1.1)}/><path d="M42 ${y0 + 12}l4-4 4 4" ${st(M, 1.1)}/>` + txt(52, y0 + 30, "T = 50 ms sampler", M, 8);
    const ax = 30, aw = 270, by = 166, h = 56; let s = `M${ax} ${by}`, prev = by;
    for (let k = 0; k < 18; k++) { const y = by - h * (1 - Math.exp(-k / 3.6)); s += ` V${y.toFixed(1)} H${ax + (k + 1) * aw / 18}`; prev = y; }
    o += `<line x1="${ax}" y1="${by - h}" x2="${ax + aw}" y2="${by - h}" ${st(M, .8, "none", "stroke-dasharray:3 3")}/><path d="${s}" ${st(A, 1.6)}/>` + txt(ax + aw - 120, by - h - 6, "no overshoot · zero ss error", A, 8);
    return o;
  },
  pylabs(r, W, H) {
    let o = grid(W, H);
    const N = [[110, 30], [60, 74], [160, 74], [34, 120], [86, 120], [140, 120], [190, 120], [60, 160]];
    const E = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6], [3, 7], [4, 5]];
    const order = [0, 1, 3, 7, 4, 5, 2, 6], seen = 5;
    E.forEach(([a, b]) => { const hot = order.indexOf(a) < seen && order.indexOf(b) < seen && Math.abs(order.indexOf(a) - order.indexOf(b)) >= 1; o += `<line x1="${N[a][0]}" y1="${N[a][1]}" x2="${N[b][0]}" y2="${N[b][1]}" ${st(hot ? A : M, hot ? 1.8 : 1, "none", hot ? "" : "stroke-opacity:.5")}/>`; });
    N.forEach(([x, y], i) => { const k = order.indexOf(i), on = k < seen, cur = k === seen - 1; o += `<circle cx="${x}" cy="${y}" r="10" ${st(on ? A : M, cur ? 2.4 : 1.2, on ? "color-mix(in oklab, var(--accent) 18%, var(--card))" : "var(--card)")}/>` + txt(x - 3, y + 3, on ? String(k + 1) : "", A, 9); });
    o += txt(232, 26, "dfs(graph, 0)") + txt(232, 42, "stack", M);
    [6, 2].forEach((n, i) => (o += `<rect x="232" y="${52 + i * 24}" width="70" height="20" rx="3" ${st(I, 1.1)}/>` + txt(240, 66 + i * 24, `node ${n}`, I, 8.5)));
    o += txt(232, 118, "visited 5 / 8", A) + txt(232, 134, "O(V + E)");
    return o;
  },
  compass(r, W, H) {
    let o = grid(W, H);
    const cx = 92, cy = 92, R = 58;
    o += `<circle cx="${cx}" cy="${cy}" r="${R}" ${st(I, 1.3)}/><circle cx="${cx}" cy="${cy}" r="${R - 12}" ${st(M, .8, "none", "stroke-opacity:.5")}/>`;
    for (let d = 0; d < 360; d += 15) { const a = (d - 90) * Math.PI / 180, l = d % 90 ? 5 : 10; o += `<line x1="${cx + Math.cos(a) * R}" y1="${cy + Math.sin(a) * R}" x2="${cx + Math.cos(a) * (R - l)}" y2="${cy + Math.sin(a) * (R - l)}" ${st(I, 1)}/>`; }
    [["N", 0], ["E", 90], ["S", 180], ["W", 270]].forEach(([s, d]) => { const a = (d - 90) * Math.PI / 180; o += txt(cx + Math.cos(a) * (R + 10) - 3, cy + Math.sin(a) * (R + 10) + 3, s, M, 9); });
    const hd = (47 - 90) * Math.PI / 180;
    o += `<path d="M${cx} ${cy} L${cx + Math.cos(hd) * (R - 8)} ${cy + Math.sin(hd) * (R - 8)}" ${st(A, 2.6, "none", "stroke-linecap:round")}/><circle cx="${cx}" cy="${cy}" r="4" ${fl(A)}/>`;
    o += txt(176, 30, "heading 047°", A, 11);
    const bar = (y, s, v, c) => `${txt(176, y, s)}<rect x="176" y="${y + 5}" width="128" height="5" rx="2" ${fl(M, .25)}/><rect x="176" y="${y + 5}" width="${(128 * v).toFixed(0)}" height="5" rx="2" ${fl(c)}/>`;
    o += bar(56, "accel  g = (0.02, −0.11, 0.99)", .78, I) + bar(84, "mag    B = (21.4, 4.9, −38.0) µT", .55, I) + bar(112, "tilt-compensated", .9, A);
    o += txt(176, 150, "q = 0.92 + 0.38k");
    return o;
  },
  // categories
  ai(r, W, H) {
    let o = ""; const depth = 3 + Math.floor(r() * 3), layers = Array.from({ length: depth }, (_, i) => (i === 0 ? 2 + Math.floor(r() * 3) : i === depth - 1 ? 1 + Math.floor(r() * 3) : 3 + Math.floor(r() * 3))), xs = layers.map((_, i) => 50 + i * ((W - 100) / (layers.length - 1)));
    const ys = layers.map((n) => Array.from({ length: n }, (_, j) => H / 2 + (j - (n - 1) / 2) * 26));
    for (let l = 0; l < layers.length - 1; l++) ys[l].forEach((y1) => ys[l + 1].forEach((y2) => { const hot = r() < .18; o += `<line x1="${xs[l]}" y1="${y1}" x2="${xs[l + 1]}" y2="${y2}" ${st(hot ? A : L, hot ? 1.4 : .9)}/>`; }));
    ys.forEach((col, l) => col.forEach((y) => (o += `<circle cx="${xs[l]}" cy="${y}" r="6" ${st(I, 1.2, "var(--card)")}/>`)));
    o = o.replaceAll(`style="stroke:var(--line);stroke-width:0.9`, `style="stroke:var(--mute);stroke-opacity:.45;stroke-width:0.9`);
    return o;
  },
  robotics(r, W, H) {
    let o = grid(W, H); let x = 90, y = 150, a = -1.2 - r() * .3; const segs = [52, 44, 30];
    o += `<rect x="70" y="150" width="40" height="10" ${fl(I)}/>`;
    segs.forEach((len, i) => { const nx = x + Math.cos(a) * len, ny = y + Math.sin(a) * len; o += `<line x1="${x}" y1="${y}" x2="${nx}" y2="${ny}" ${st(I, 5 - i, "none", "stroke-linecap:round")}/><circle cx="${x}" cy="${y}" r="5" ${st(A, 1.5, "var(--card)")}/>`; x = nx; y = ny; a += .9 + r() * .4; });
    o += `<circle cx="${x}" cy="${y}" r="9" ${st(A, 1.2, "none", "stroke-dasharray:3 2")}/><path d="M${x + 40} ${y - 30}l20 10-14 16z" ${fl(A, .5)}/>`;
    let px = 180, py = 140; o += `<path d="M180 140`; for (let k = 0; k < 6; k++) { px += 18; py -= 8 + r() * 14; o += ` L${px} ${py}`; } o += `" ${st(A, 1.4, "none", "stroke-dasharray:4 3")}/>`;
    return o;
  },
  algo(r, W, H) {
    if (r() < .5) {
      let o = ""; const n = 18, bw = (W - 40) / n;
      const v = Array.from({ length: n }, () => 20 + r() * 110).sort((a, b) => a - b);
      const k = Math.floor(r() * n);
      v.forEach((h, i) => (o += `<rect x="${20 + i * bw}" y="${H - 20 - h}" width="${bw - 3}" height="${h}" ${fl(i === k || i === k + 1 ? A : I, i === k || i === k + 1 ? 1 : .22)}/>`));
      return o;
    }
    let o = ""; const N = Array.from({ length: 8 }, () => [30 + r() * (W - 60), 24 + r() * (H - 48)]);
    const E = []; N.forEach((p, i) => { const d = N.map((q, j) => [Math.hypot(p[0] - q[0], p[1] - q[1]), j]).sort((a, b) => a[0] - b[0]); E.push([i, d[1][1]], [i, d[2][1]]); });
    const path = new Set(); let cur = 0; for (let s = 0; s < 4; s++) { const nx = E.find(([a, b]) => a === cur && !path.has(`${b}`))?.[1]; if (nx == null) break; path.add(`${cur}-${nx}`); path.add(`${nx}`); cur = nx; }
    E.forEach(([a, b]) => { const hot = path.has(`${a}-${b}`); o += `<line x1="${N[a][0]}" y1="${N[a][1]}" x2="${N[b][0]}" y2="${N[b][1]}" ${st(hot ? A : L, hot ? 2.2 : 1.1)}/>`; });
    N.forEach(([x, y], i) => (o += `<circle cx="${x}" cy="${y}" r="${i === 0 ? 6 : 4.5}" ${fl(i === 0 || path.has(`${i}`) ? A : I)}/>`));
    return o;
  },
  data(r, W, H) {
    let o = ""; let v = 90;
    for (let y = 30; y < H; y += 30) o += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" ${st(L, .7)}/>`;
    for (let x = 18; x < W - 10; x += 13) {
      const op = v, cl = v + (r() - .48) * 22, hi = Math.min(op, cl) - r() * 10, lo = Math.max(op, cl) + r() * 10; v = Math.max(40, Math.min(150, cl));
      const up = cl < op; o += `<line x1="${x + 3.5}" y1="${hi}" x2="${x + 3.5}" y2="${lo}" ${st(up ? A : M, 1)}/><rect x="${x}" y="${Math.min(op, cl)}" width="7" height="${Math.max(1.5, Math.abs(cl - op))}" ${fl(up ? A : M)}/>`;
    }
    return o;
  },
  tools(r, W, H) {
    let o = ""; const lab = ["issue", "plan", "code", "review", "merge"]; const n = 5, gap = (W - 40) / n;
    lab.forEach((s, i) => { const x = 20 + i * gap, on = i === 2 + Math.floor(r() * 2); o += `<rect x="${x}" y="${H / 2 - 16}" width="${gap - 14}" height="32" rx="5" ${st(on ? A : I, 1.2, on ? "color-mix(in oklab, var(--accent) 14%, transparent)" : "none")}/>` + txt(x + 7, H / 2 + 3, s, on ? A : M, 8); if (i < n - 1) o += `<path d="M${x + gap - 12} ${H / 2}h10" ${st(M, 1)}/>`; });
    o += txt(20, 34, "$ gh workflow run") + txt(20, H - 24, "✓ checks passed", A);
    return o;
  },
  apps(r, W, H) {
    let o = `<rect x="34" y="26" width="${W - 68}" height="${H - 46}" rx="7" ${st(I, 1.2, "var(--card)")}/><line x1="34" y1="42" x2="${W - 34}" y2="42" ${st(L)}/>`;
    [0, 1, 2].forEach((i) => (o += `<circle cx="${46 + i * 9}" cy="34" r="2.4" ${fl(M)}/>`));
    const cols = 5, cw = (W - 92) / cols;
    for (let i = 0; i < cols * 2; i++) { const x = 46 + (i % cols) * cw, y = 54 + Math.floor(i / cols) * 48; const hot = r() < .2; o += `<rect x="${x}" y="${y}" width="${cw - 8}" height="40" rx="4" ${hot ? fl(A, .85) : st(L, 1)}/>`; }
    return o;
  },
  course(r, W, H) {
    let o = "";
    for (let c = 0; c < 4; c++) { const y = 20 + c * 38; o += txt(20, y + 12, `[${c + 1}]`, c === 1 ? A : M); o += `<rect x="50" y="${y}" width="${W - 70}" height="30" rx="4" ${st(L, 1)}/>`; const n = 2 + Math.floor(r() * 3); for (let k = 0; k < n; k++) o += `<rect x="58" y="${y + 7 + k * 6}" width="${40 + r() * 160}" height="3" ${fl(c === 1 ? A : I, c === 1 ? .8 : .3)}/>`; }
    return o;
  },
};

const svg = (kind, seed, W, H) => `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${V[kind](rng(seed), W, H)}</svg>`;

const tag = (t) => {
  if (LANG[t]) return `<span class="lang"><i style="background:${LANG[t]}"></i>${t}</span>`;
  if (t === "Fork") return `<span class="fork">⑂ Fork</span>`;
  return `<span>${t}</span>`;
};

const ALL = [...FEATURED, ...INDEX];

const card = (p, i, featured) => {
  const owner = p.repo ? p.repo.split("/")[0] : null;
  const tags = [...(p.badge ? [`<span class="hl">${p.badge}</span>`] : p.coauthor ? [`<span class="hl">Co-author</span>`] : []), ...(p.course ? [`<span class="hl">Coursework</span>`] : []), ...p.tags.map(tag)].join("");
  const vis = p.img ? `<img src="${p.img}" alt="" loading="lazy" style="object-position:${p.pos || "50% 50%"}">` : svg(p.vis || p.cat, p.title, 320, featured ? 168 : 180);
  const ext = p.play ? `<span class="pcard__play">▶ Play</span>` : p.repo ? `${owner === "TFelbor" ? "" : "@" + owner + " "}↗` : "Details →";
  const attrs = p.play ? `href="#" data-play="${p.play}"` : p.repo ? `href="${GH}${p.repo}"` : `href="#" data-detail="${i}"`;
  return `<a class="pcard" ${attrs} data-cat="${p.cat || ""}" data-co="${!!p.coauthor}" data-course="${!!p.course}">
    <div class="pcard__vis">${vis}</div>
    <div class="pcard__body"><div class="pcard__top"><h3>${p.title}</h3><span class="pcard__ext">${ext}</span></div><p>${p.desc}</p><div class="tags">${tags}</div></div>
  </a>`;
};

export function mountProjects(featEl, idxEl, filtersEl, { onPlay, onDetail, initial = "all", onFilter } = {}) {
  featEl.innerHTML = FEATURED.map((p, i) => card(p, i, true)).join("");
  idxEl.innerHTML = ALL.map((p, i) => card(p, i, false)).join("");
  const count = (k) => (k === "all" ? ALL.length : k === "co" ? ALL.filter((p) => p.coauthor).length : k === "course" ? ALL.filter((p) => p.course).length : ALL.filter((p) => p.cat === k).length);
  filtersEl.innerHTML = CATS.filter(([k]) => count(k)).map(([k, l]) => `<button type="button" data-f="${k}">${l}<sup>${count(k)}</sup></button>`).join("");
  const apply = (f) => {
    filtersEl.querySelectorAll("button").forEach((x) => x.classList.toggle("is-on", x.dataset.f === f));
    idxEl.querySelectorAll(".pcard").forEach((c) => { c.style.display = f === "all" || (f !== "course" && c.dataset.cat === f) || (f === "co" && c.dataset.co === "true") || (f === "course" && c.dataset.course === "true") ? "" : "none"; });
  };
  apply(initial);
  filtersEl.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { apply(b.dataset.f); onFilter?.(b.dataset.f); } });
  document.querySelector(".page--tech").addEventListener("click", (e) => {
    const a = e.target.closest("[data-play],[data-detail]"); if (!a) return;
    e.preventDefault();
    if (a.dataset.play) onPlay?.(a.dataset.play); else onDetail?.(ALL[+a.dataset.detail]);
  });
  return { apply, total: ALL.length };
}
