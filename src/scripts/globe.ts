import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import type { Polygon, MultiPolygon } from 'geojson';
import atlasUrl from 'world-atlas/countries-110m.json?url';
import { vec, rotate, focusAngles, unwrapRing, arc, type Vec3 } from './globe-math';
import type { Place } from '../data/places';

const D = Math.PI / 180;
const css = (n: string) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

/** ISO 3166-1 numeric ids of the countries lived in: Poland, United States, France, Sweden. */
export const LIVED = new Set(['616', '840', '250', '752']);

type Geo = { geometry: unknown };
function paint(g: CanvasRenderingContext2D, W: number, H: number, feats: Geo[]) {
  g.clearRect(0, 0, W, H);
  g.fillStyle = '#000';
  g.beginPath();
  for (const f of feats) {
    const geom = f.geometry as Polygon | MultiPolygon;
    const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates;
    for (const poly of polys) for (const ring of poly) {
      const un = unwrapRing(ring as [number, number][]);
      for (const shift of [-360, 0, 360]) {
        un.forEach(([lon, lat], i) => {
          const x = ((lon as number) + shift + 180) / 360 * W, y = (90 - (lat as number)) / 180 * H;
          if (i) g.lineTo(x, y); else g.moveTo(x, y);
        });
        g.closePath();
      }
    }
  }
  g.fill('evenodd');
  return g.getImageData(0, 0, W, H).data;
}

type Dot = { v: Vec3; lived: boolean };
async function landPoints(cities: { lat: number; lon: number }[]): Promise<Dot[]> {
  const topo = (await (await fetch(atlasUrl)).json()) as Topology<{ land: GeometryCollection; countries: GeometryCollection }>;
  const land = feature(topo, topo.objects.land).features;
  // keep only the parts of each country near a city lived in (drops Alaska, Hawaii, French Guiana)
  const near = (ring: number[][]) => {
    const [lon, lat] = ring.reduce((a, p) => [a[0]! + p[0]! / ring.length, a[1]! + p[1]! / ring.length], [0, 0]);
    return cities.some((c) => Math.abs(c.lat - lat!) < 22 && Math.abs(c.lon - lon!) < 30);
  };
  const lived = feature(topo, topo.objects.countries).features
    .filter((f) => LIVED.has(String(f.id)))
    .map((f) => {
      const geom = f.geometry as Polygon | MultiPolygon;
      const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates;
      return { geometry: { type: 'MultiPolygon', coordinates: polys.filter((poly) => near(poly[0]!)) } as MultiPolygon };
    });
  const W = 1440, H = 720, c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  const landPx = paint(g, W, H, land);
  const livedPx = paint(g, W, H, lived);
  const pts: Dot[] = [];
  const step = 1.25;
  for (let lat = -58; lat <= 82; lat += step) {
    const ls = step / Math.max(0.2, Math.cos(lat * D));
    for (let lon = -180; lon < 180; lon += ls) {
      const x = Math.floor((lon + 180) / 360 * W), y = Math.floor((90 - lat) / 180 * H);
      const k = (y * W + x) * 4 + 3;
      if (landPx[k]! > 0) pts.push({ v: vec(lat, lon), lived: livedPx[k]! > 0 });
    }
  }
  return pts;
}

export type GlobeHandle = { select(i: number): void; destroy(): void };

export async function mountGlobe(
  canvas: HTMLCanvasElement,
  places: Place[],
  opts: { onSelect?: (i: number) => void; reducedMotion: boolean },
): Promise<GlobeHandle> {
  const { onSelect, reducedMotion } = opts;
  const ctx = canvas.getContext('2d')!;
  const land = await landPoints(places);
  const P = places.map((p) => ({ ...p, v: vec(p.lat, p.lon), s: null as [number, number] | null }));
  const legs = P.slice(1).map((p, i) => arc(P[i]!.v, p.v));
  const grat: Vec3[][] = [];
  for (let lat = -60; lat <= 60; lat += 30) grat.push(Array.from({ length: 121 }, (_, k) => vec(lat, -180 + k * 3)));
  for (let lon = -180; lon < 180; lon += 30) grat.push(Array.from({ length: 61 }, (_, k) => vec(-90 + k * 3, lon)));

  let yaw = 32 * D, pitch = 0.7, vy = 0, vp = 0;
  let target: { yaw: number; pitch: number } | null = null;
  let dragging = false, idle = 0, active = P.length - 1, hover = -1;
  let W = 0, H = 0, R = 0, cx = 0, cy = 0, dpr = 1;
  const resize = () => {
    dpr = Math.min(2, devicePixelRatio || 1);
    const r = canvas.getBoundingClientRect();
    W = canvas.width = Math.max(1, Math.round(r.width * dpr));
    H = canvas.height = Math.max(1, Math.round(r.height * dpr));
    R = Math.min(W, H) * 0.56; cx = W / 2; cy = H / 2;
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas); resize();

  const rot = (v: Vec3) => rotate(v, yaw, pitch);
  const scr = (r: Vec3): [number, number] => [cx + R * r[0], cy - R * r[1]];
  const seen = (r: Vec3) => r[2] > 0 || r[0] * r[0] + r[1] * r[1] > 1;

  const focus = (i: number) => { const p = P[i]!; target = focusAngles(p.lat, p.lon, yaw); };
  const select = (i: number) => { active = i; focus(i); onSelect?.(i); };

  let t0 = performance.now(), raf = 0, visible = true, destroyed = false;
  const frame = (now: number) => {
    raf = 0;
    if (destroyed || !visible) return;
    const dt = Math.min(50, now - t0); t0 = now;
    if (target) {
      yaw += (target.yaw - yaw) * 0.08; pitch += (target.pitch - pitch) * 0.08;
      if (Math.abs(target.yaw - yaw) < 0.001 && Math.abs(target.pitch - pitch) < 0.001) { target = null; idle = 0; }
    } else if (!dragging) {
      yaw += vy; pitch += vp; vy *= 0.94; vp *= 0.94;
      idle += dt;
      if (!reducedMotion && idle > 2500) yaw += 0.0012 * Math.min(1, (idle - 2500) / 1500);
    }
    pitch = Math.max(-1.25, Math.min(1.25, pitch));

    const ink = css('--ink'), accent = css('--accent'), mute = css('--mute'), bg = css('--card');
    ctx.clearRect(0, 0, W, H);

    const grd = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R * 1.05);
    grd.addColorStop(0, bg); grd.addColorStop(1, `color-mix(in oklab, ${ink} 7%, ${bg})`);
    ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
    ctx.strokeStyle = `color-mix(in oklab, ${ink} 18%, transparent)`; ctx.lineWidth = dpr; ctx.stroke();

    ctx.strokeStyle = `color-mix(in oklab, ${ink} 7%, transparent)`; ctx.lineWidth = dpr * 0.8;
    for (const line of grat) {
      ctx.beginPath(); let pen = false;
      for (const v of line) { const r = rot(v); if (r[2] > 0) { const s = scr(r); if (pen) ctx.lineTo(s[0], s[1]); else ctx.moveTo(s[0], s[1]); pen = true; } else pen = false; }
      ctx.stroke();
    }

    const ds = 1.7 * dpr, dl = 2.3 * dpr;
    for (const pass of [false, true]) {
      ctx.fillStyle = pass ? accent : ink;
      for (const d of land) {
        if (d.lived !== pass) continue;
        const r = rot(d.v);
        if (r[2] <= 0.02) continue;
        ctx.globalAlpha = pass ? 0.45 + 0.55 * r[2] : 0.12 + 0.5 * r[2];
        const s = scr(r), z = pass ? dl : ds;
        ctx.fillRect(s[0] - z / 2, s[1] - z / 2, z, z);
      }
    }
    ctx.globalAlpha = 1;

    const cycle = (now / 1000) % (legs.length * 1.6);
    legs.forEach((pts, li) => {
      const R3 = pts.map(rot), S = R3.map(scr);
      ctx.lineWidth = 1.4 * dpr; ctx.setLineDash([3 * dpr, 4 * dpr]);
      ctx.strokeStyle = `color-mix(in oklab, ${accent} 55%, transparent)`;
      ctx.beginPath(); let pen = false;
      S.forEach((s, k) => { if (seen(R3[k]!)) { if (pen) ctx.lineTo(s[0], s[1]); else ctx.moveTo(s[0], s[1]); pen = true; } else pen = false; });
      ctx.stroke(); ctx.setLineDash([]);
      if (reducedMotion) return;
      const local = (cycle - li * 1.6) / 1.2;
      if (local > 0 && local < 1.25) {
        const head = Math.min(96, Math.floor(local * 96)), tail = Math.max(0, head - 26);
        for (let k = tail; k < head; k++) {
          if (!seen(R3[k]!) || !seen(R3[k + 1]!)) continue;
          ctx.strokeStyle = accent; ctx.globalAlpha = (k - tail) / (head - tail);
          ctx.lineWidth = 2.4 * dpr;
          ctx.beginPath(); ctx.moveTo(S[k]![0], S[k]![1]); ctx.lineTo(S[k + 1]![0], S[k + 1]![1]); ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
    });

    ctx.font = `500 ${11 * dpr}px "JetBrains Mono", monospace`;
    P.forEach((p, i) => {
      const r = rot(p.v);
      if (r[2] <= 0) { p.s = null; return; }
      const [x, y] = scr(r), on = i === active || i === hover;
      if (on) {
        const pulse = reducedMotion ? 0.4 : (now / 1400) % 1;
        ctx.strokeStyle = accent; ctx.globalAlpha = 1 - pulse; ctx.lineWidth = 1.5 * dpr;
        ctx.beginPath(); ctx.arc(x, y, (6 + 16 * pulse) * dpr, 0, 7); ctx.stroke(); ctx.globalAlpha = 1;
      }
      ctx.fillStyle = on ? accent : ink;
      ctx.beginPath(); ctx.arc(x, y, (on ? 5 : 3.6) * dpr, 0, 7); ctx.fill();
      ctx.strokeStyle = bg; ctx.lineWidth = 2 * dpr; ctx.stroke();
      const label = `${String(i + 1).padStart(2, '0')} ${p.name.toUpperCase()}`;
      const tw = ctx.measureText(label).width, [ox, oy] = p.labelDir;
      const lx = ox > 0 ? x + 10 * dpr : x - 10 * dpr - tw, ly = oy < 0 ? y - 9 * dpr : y + 17 * dpr;
      ctx.globalAlpha = on ? 1 : 0.75 * Math.min(1, r[2] * 3);
      ctx.fillStyle = bg; ctx.fillRect(lx - 4 * dpr, ly - 11 * dpr, tw + 8 * dpr, 16 * dpr);
      ctx.fillStyle = on ? accent : mute; ctx.fillText(label, lx, ly);
      ctx.globalAlpha = 1;
      p.s = [x, y];
    });

    raf = requestAnimationFrame(frame);
  };
  const start = () => { if (!raf && !destroyed) { t0 = performance.now(); raf = requestAnimationFrame(frame); } };
  const io = new IntersectionObserver(([e]) => {
    visible = !!e?.isIntersecting;
    if (visible) start(); else if (raf) { cancelAnimationFrame(raf); raf = 0; }
  });
  io.observe(canvas);
  start();

  const hit = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect(), x = (e.clientX - r.left) * dpr, y = (e.clientY - r.top) * dpr;
    return P.findIndex((p) => p.s && rot(p.v)[2] > 0 && Math.hypot(p.s[0] - x, p.s[1] - y) < 14 * dpr);
  };
  let last: [number, number] = [0, 0], moved = 0;
  const down = (e: PointerEvent) => { dragging = true; target = null; last = [e.clientX, e.clientY]; moved = 0; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing'; };
  const move = (e: PointerEvent) => {
    if (!dragging) { hover = hit(e); canvas.style.cursor = hover >= 0 ? 'pointer' : 'grab'; return; }
    const dx = e.clientX - last[0], dy = e.clientY - last[1]; last = [e.clientX, e.clientY]; moved += Math.abs(dx) + Math.abs(dy);
    const k = 2.4 / (R / dpr);
    vy = dx * k; vp = dy * k; yaw += vy; pitch += vp; idle = 0;
  };
  const up = (e: PointerEvent) => {
    if (!dragging) return;
    dragging = false; canvas.style.cursor = 'grab';
    if (moved < 4) { const i = hit(e); if (i >= 0) select(i); }
  };
  const leave = () => { hover = -1; };
  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('pointerleave', leave);
  canvas.style.cursor = 'grab';

  return {
    select,
    destroy() {
      destroyed = true;
      if (raf) cancelAnimationFrame(raf);
      io.disconnect(); ro.disconnect();
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerup', up);
      canvas.removeEventListener('pointercancel', up);
      canvas.removeEventListener('pointerleave', leave);
    },
  };
}
