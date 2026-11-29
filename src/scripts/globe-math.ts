export type Vec3 = [number, number, number];

const D = Math.PI / 180;

export const vec = (lat: number, lon: number): Vec3 =>
  [Math.cos(lat * D) * Math.sin(lon * D), Math.sin(lat * D), Math.cos(lat * D) * Math.cos(lon * D)];

const angle = (a: Vec3, b: Vec3) => Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));

export function slerp(a: Vec3, b: Vec3, t: number): Vec3 {
  const w = angle(a, b);
  const s = Math.sin(w);
  if (s < 1e-9) return [...a];
  const k1 = Math.sin((1 - t) * w) / s, k2 = Math.sin(t * w) / s;
  return [a[0] * k1 + b[0] * k2, a[1] * k1 + b[1] * k2, a[2] * k1 + b[2] * k2];
}

/** Yaw about the vertical axis, then pitch about the horizontal one (radians). */
export function rotate(v: Vec3, yaw: number, pitch: number): Vec3 {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  const x1 = v[0] * cy + v[2] * sy, z1 = -v[0] * sy + v[2] * cy;
  return [x1, v[1] * cp - z1 * sp, v[1] * sp + z1 * cp];
}

export function focusAngles(lat: number, lon: number, currentYaw: number): { yaw: number; pitch: number } {
  let yaw = -lon * D;
  while (yaw - currentYaw > Math.PI) yaw -= 2 * Math.PI;
  while (currentYaw - yaw > Math.PI) yaw += 2 * Math.PI;
  return { yaw, pitch: Math.max(-1.1, Math.min(1.1, lat * D * 0.85)) };
}

/** Make longitudes continuous across the antimeridian (e.g. 178 → -179 becomes 178 → 181). */
export function unwrapRing(ring: [number, number][]): [number, number][] {
  if (!ring.length) return [];
  let prev = ring[0]![0], off = 0;
  return ring.map(([lon, lat]) => {
    if (lon - prev > 180) off -= 360;
    else if (prev - lon > 180) off += 360;
    prev = lon;
    return [lon + off, lat];
  });
}

/** Great-circle arc lifted off the surface, higher for longer legs. */
export function arc(a: Vec3, b: Vec3, n = 97): Vec3[] {
  const lift = 0.06 + 0.32 * (angle(a, b) / Math.PI);
  return Array.from({ length: n }, (_, k) => {
    const t = k / (n - 1), v = slerp(a, b, t), h = 1 + lift * Math.sin(Math.PI * t);
    return [v[0] * h, v[1] * h, v[2] * h] as Vec3;
  });
}
