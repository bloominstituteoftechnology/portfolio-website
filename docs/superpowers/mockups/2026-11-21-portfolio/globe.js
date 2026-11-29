import * as topojson from "https://cdn.jsdelivr.net/npm/topojson-client@3.1.0/+esm";

const D = Math.PI / 180;
const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

const vec = (lat, lon) => [Math.cos(lat * D) * Math.sin(lon * D), Math.sin(lat * D), Math.cos(lat * D) * Math.cos(lon * D)];
const slerp = (a, b, t) => {
  const w = Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const s = Math.sin(w), k1 = Math.sin((1 - t) * w) / s, k2 = Math.sin(t * w) / s;
  return [a[0] * k1 + b[0] * k2, a[1] * k1 + b[1] * k2, a[2] * k1 + b[2] * k2];
};

async function landPoints() {
  const topo = await (await fetch("https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/land-110m.json")).json();
  const land = topojson.feature(topo, topo.objects.land);
  const W = 1440, H = 720, c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d", { willReadFrequently: true });
  g.fillStyle = "#000";
  g.beginPath();
  for (const f of land.features) {
    const polys = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
    for (const poly of polys) for (const ring of poly) {
      // unwrap rings that cross ±180° (Fiji, Chukotka) so they don't streak across the map, then draw wrapped copies
      let prev = ring[0][0], off = 0;
      const un = ring.map(([lon, lat]) => { if (lon - prev > 180) off -= 360; else if (prev - lon > 180) off += 360; prev = lon; return [lon + off, lat]; });
      for (const shift of [-360, 0, 360]) {
        un.forEach(([lon, lat], i) => {
          const x = (lon + shift + 180) / 360 * W, y = (90 - lat) / 180 * H;
          i ? g.lineTo(x, y) : g.moveTo(x, y);
        });
        g.closePath();
      }
    }
  }
  g.fill("evenodd");
  const px = g.getImageData(0, 0, W, H).data;
  const pts = [];
  const step = 1.25;
  for (let lat = -58; lat <= 82; lat += step) {
    const ls = step / Math.max(0.2, Math.cos(lat * D));
    for (let lon = -180; lon < 180; lon += ls) {
      const x = Math.floor((lon + 180) / 360 * W), y = Math.floor((90 - lat) / 180 * H);
      if (px[(y * W + x) * 4 + 3] > 0) pts.push(vec(lat, lon));
    }
  }
  return pts;
}

export async function mountGlobe(canvas, places, { onSelect } = {}) {
  const ctx = canvas.getContext("2d");
  const land = await landPoints();
  const P = places.map((p) => ({ ...p, v: vec(p.lat, p.lon) }));
  const legs = P.slice(1).map((p, i) => {
    const a = P[i].v, b = p.v;
    const ang = Math.acos(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]);
    const lift = 0.06 + 0.32 * (ang / Math.PI);
    return Array.from({ length: 97 }, (_, k) => {
      const t = k / 96, v = slerp(a, b, t), h = 1 + lift * Math.sin(Math.PI * t);
      return [v[0] * h, v[1] * h, v[2] * h];
    });
  });
  const grat = [];
  for (let lat = -60; lat <= 60; lat += 30) grat.push(Array.from({ length: 121 }, (_, k) => vec(lat, -180 + k * 3)));
  for (let lon = -180; lon < 180; lon += 30) grat.push(Array.from({ length: 61 }, (_, k) => vec(-90 + k * 3, lon)));

  let yaw = 32 * D, pitch = 0.7, vy = 0, vp = 0;
  let target = null, dragging = false, idle = 0, active = P.length - 1, hover = -1;
  let W, H, R, cx, cy, dpr;
  const resize = () => {
    dpr = Math.min(2, devicePixelRatio || 1);
    const r = canvas.getBoundingClientRect();
    W = canvas.width = r.width * dpr; H = canvas.height = r.height * dpr;
    R = Math.min(W, H) * 0.4; cx = W / 2; cy = H / 2;
  };
  new ResizeObserver(resize).observe(canvas); resize();

  const rot = (v) => {
    const cy_ = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const x1 = v[0] * cy_ + v[2] * sy, z1 = -v[0] * sy + v[2] * cy_;
    return [x1, v[1] * cp - z1 * sp, v[1] * sp + z1 * cp];
  };
  const scr = (r) => [cx + R * r[0], cy - R * r[1]];
  const seen = (r) => r[2] > 0 || r[0] * r[0] + r[1] * r[1] > 1;

  const select = (i) => {
    active = i;
    const p = P[i];
    let ty = -p.lon * D;
    while (ty - yaw > Math.PI) ty -= 2 * Math.PI;
    while (yaw - ty > Math.PI) ty += 2 * Math.PI;
    target = [ty, Math.max(-1.1, Math.min(1.1, p.lat * D * 0.85))];
    onSelect?.(i);
  };

  let t0 = performance.now();
  const frame = (now) => {
    const dt = Math.min(50, now - t0); t0 = now;
    if (target) {
      yaw += (target[0] - yaw) * 0.08; pitch += (target[1] - pitch) * 0.08;
      if (Math.abs(target[0] - yaw) < 0.001 && Math.abs(target[1] - pitch) < 0.001) target = null, idle = 0;
    } else if (!dragging) {
      yaw += vy; pitch += vp; vy *= 0.94; vp *= 0.94;
      idle += dt;
      if (idle > 2500) yaw += 0.0012 * Math.min(1, (idle - 2500) / 1500);
    }
    pitch = Math.max(-1.25, Math.min(1.25, pitch));

    const ink = css("--ink"), accent = css("--accent"), mute = css("--mute"), bg = css("--card");
    ctx.clearRect(0, 0, W, H);

    const grd = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R * 1.05);
    grd.addColorStop(0, bg); grd.addColorStop(1, `color-mix(in oklab, ${ink} 7%, ${bg})`);
    ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
    ctx.strokeStyle = `color-mix(in oklab, ${ink} 18%, transparent)`; ctx.lineWidth = dpr; ctx.stroke();

    ctx.strokeStyle = `color-mix(in oklab, ${ink} 7%, transparent)`; ctx.lineWidth = dpr * 0.8;
    for (const line of grat) {
      ctx.beginPath(); let pen = false;
      for (const v of line) { const r = rot(v); if (r[2] > 0) { const s = scr(r); pen ? ctx.lineTo(s[0], s[1]) : ctx.moveTo(s[0], s[1]); pen = true; } else pen = false; }
      ctx.stroke();
    }

    ctx.fillStyle = ink;
    const ds = 1.55 * dpr;
    for (const v of land) {
      const r = rot(v);
      if (r[2] <= 0.02) continue;
      ctx.globalAlpha = 0.12 + 0.5 * r[2];
      const s = scr(r);
      ctx.fillRect(s[0] - ds / 2, s[1] - ds / 2, ds, ds);
    }
    ctx.globalAlpha = 1;

    const cycle = (now / 1000) % (legs.length * 1.6);
    legs.forEach((pts, li) => {
      const R3 = pts.map(rot), S = R3.map(scr);
      ctx.lineWidth = 1.4 * dpr; ctx.setLineDash([3 * dpr, 4 * dpr]);
      ctx.strokeStyle = `color-mix(in oklab, ${accent} 55%, transparent)`;
      ctx.beginPath(); let pen = false;
      S.forEach((s, k) => { if (seen(R3[k])) { pen ? ctx.lineTo(s[0], s[1]) : ctx.moveTo(s[0], s[1]); pen = true; } else pen = false; });
      ctx.stroke(); ctx.setLineDash([]);
      const local = (cycle - li * 1.6) / 1.2;
      if (local > 0 && local < 1.25) {
        const head = Math.min(96, Math.floor(local * 96)), tail = Math.max(0, head - 26);
        for (let k = tail; k < head; k++) {
          if (!seen(R3[k]) || !seen(R3[k + 1])) continue;
          ctx.strokeStyle = accent; ctx.globalAlpha = (k - tail) / (head - tail);
          ctx.lineWidth = 2.4 * dpr;
          ctx.beginPath(); ctx.moveTo(S[k][0], S[k][1]); ctx.lineTo(S[k + 1][0], S[k + 1][1]); ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
    });

    ctx.font = `500 ${11 * dpr}px "JetBrains Mono", monospace`;
    P.forEach((p, i) => {
      const r = rot(p.v);
      if (r[2] <= 0) return;
      const [x, y] = scr(r), on = i === active || i === hover;
      if (on) {
        const pulse = (now / 1400) % 1;
        ctx.strokeStyle = accent; ctx.globalAlpha = 1 - pulse; ctx.lineWidth = 1.5 * dpr;
        ctx.beginPath(); ctx.arc(x, y, (6 + 16 * pulse) * dpr, 0, 7); ctx.stroke(); ctx.globalAlpha = 1;
      }
      ctx.fillStyle = on ? accent : ink;
      ctx.beginPath(); ctx.arc(x, y, (on ? 5 : 3.6) * dpr, 0, 7); ctx.fill();
      ctx.strokeStyle = bg; ctx.lineWidth = 2 * dpr; ctx.stroke();
      const label = `${String(i + 1).padStart(2, "0")} ${p.name.toUpperCase()}`;
      const tw = ctx.measureText(label).width, [ox, oy] = p.dir || [1, -1];
      const lx = ox > 0 ? x + 10 * dpr : x - 10 * dpr - tw, ly = oy < 0 ? y - 9 * dpr : y + 17 * dpr;
      ctx.globalAlpha = on ? 1 : 0.75 * Math.min(1, r[2] * 3);
      ctx.fillStyle = bg; ctx.fillRect(lx - 4 * dpr, ly - 11 * dpr, tw + 8 * dpr, 16 * dpr);
      ctx.fillStyle = on ? accent : mute; ctx.fillText(label, lx, ly);
      ctx.globalAlpha = 1;
      p._s = [x, y];
    });

    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  const hit = (e) => {
    const r = canvas.getBoundingClientRect(), x = (e.clientX - r.left) * dpr, y = (e.clientY - r.top) * dpr;
    return P.findIndex((p) => p._s && rot(p.v)[2] > 0 && Math.hypot(p._s[0] - x, p._s[1] - y) < 14 * dpr);
  };
  let last = null, moved = 0;
  canvas.addEventListener("pointerdown", (e) => { dragging = true; target = null; last = [e.clientX, e.clientY]; moved = 0; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = "grabbing"; });
  canvas.addEventListener("pointermove", (e) => {
    if (!dragging) { hover = hit(e); canvas.style.cursor = hover >= 0 ? "pointer" : "grab"; return; }
    const dx = e.clientX - last[0], dy = e.clientY - last[1]; last = [e.clientX, e.clientY]; moved += Math.abs(dx) + Math.abs(dy);
    const k = 2.4 / (R / dpr);
    vy = dx * k; vp = dy * k; yaw += vy; pitch += vp; idle = 0;
  });
  const up = (e) => {
    if (!dragging) return;
    dragging = false; canvas.style.cursor = "grab";
    if (moved < 4) { const i = hit(e); if (i >= 0) select(i); }
  };
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  canvas.addEventListener("pointerleave", () => { hover = -1; });

  const km = P.slice(1).reduce((s, p, i) => {
    const a = P[i].v, b = p.v;
    return s + 6371 * Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  }, 0);
  return { select, km };
}
