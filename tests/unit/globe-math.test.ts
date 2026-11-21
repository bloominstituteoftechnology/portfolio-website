import { describe, it, expect } from 'vitest';
import { vec, slerp, rotate, focusAngles, unwrapRing, arc } from '../../src/scripts/globe-math';

const len = (v: number[]) => Math.hypot(v[0]!, v[1]!, v[2]!);

describe('globe-math', () => {
  it('centres a focused city (z ≈ 1)', () => {
    const { yaw } = focusAngles(52.4, 16.9, 0);
    const r = rotate(vec(52.4, 16.9), yaw, (52.4 * Math.PI) / 180);
    expect(r[2]).toBeCloseTo(1, 5);
  });
  it('focusAngles picks the shortest yaw path', () => {
    const { yaw } = focusAngles(52.4, 16.9, 6);
    expect(Math.abs(yaw - 6)).toBeLessThanOrEqual(Math.PI);
  });
  it('clamps focus pitch', () => {
    expect(Math.abs(focusAngles(89, 0, 0).pitch)).toBeLessThanOrEqual(1.1);
  });
  it('unwrapRing removes ±360 jumps', () => {
    const out = unwrapRing([[178, -17], [-179, -17], [-178, -18]]);
    expect(out.map((p) => p[0])).toEqual([178, 181, 182]);
  });
  it('arc is lifted in the middle and on the sphere at the ends', () => {
    const a = vec(52, 17), b = vec(40, -75);
    const pts = arc(a, b);
    expect(pts).toHaveLength(97);
    expect(len(pts[48]!)).toBeGreaterThan(1);
    expect(len(pts[0]!)).toBeCloseTo(1, 9);
    expect(len(pts[96]!)).toBeCloseTo(1, 9);
  });
  it('slerp(a,b,0) equals a', () => {
    const a = vec(10, 20), b = vec(-30, 100);
    const s = slerp(a, b, 0);
    s.forEach((x, i) => expect(x).toBeCloseTo(a[i]!, 9));
  });
});
