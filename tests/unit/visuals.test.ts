// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { renderVisual } from '../../src/visuals';
import { PROJECTS, visualKindOf, type VisualKind } from '../../src/data/projects';

const KINDS: VisualKind[] = [
  'snn', 'acc', 'turtle', 'fin', 'box', 'arm', 'sysmod', 'dctrl', 'pylabs', 'compass', 'td3', 'library', 'hex', 'uno', 'hangman',
  'ai', 'robotics', 'algo', 'data', 'tools', 'apps', 'course',
];
const SIZES: [number, number][] = [[320, 168], [320, 180]];
const SEEDS = ['a', 'hex-ai-cpu'];

function check(kind: VisualKind, seed: string, W: number, H: number) {
  const out = renderVisual(kind, seed, W, H);
  expect(out.startsWith('<svg')).toBe(true);
  expect(out).toContain(`viewBox="0 0 ${W} ${H}"`);
  expect(out).not.toContain('NaN');
  const doc = new DOMParser().parseFromString(out, 'image/svg+xml');
  expect(doc.getElementsByTagName('parsererror')).toHaveLength(0);

  const boxes = [...doc.getElementsByTagName('text')].map((t) => {
    const x = Number(t.getAttribute('x'));
    const y = Number(t.getAttribute('y'));
    const fs = Number(/font:\s*\d+\s+([\d.]+)px/.exec(t.getAttribute('style') ?? '')?.[1]);
    const w = (t.textContent ?? '').length * fs * 0.6;
    return { s: t.textContent ?? '', x, y, fs, w };
  });
  for (const b of boxes) {
    expect(b.fs, b.s).toBeGreaterThan(0);
    expect(b.x, `${b.s} x`).toBeGreaterThanOrEqual(0);
    expect(b.x + b.w, `${b.s} right edge`).toBeLessThanOrEqual(W + 2);
    expect(b.y, `${b.s} top`).toBeGreaterThanOrEqual(b.fs);
    expect(b.y, `${b.s} bottom`).toBeLessThanOrEqual(H);
  }
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const a = boxes[i], b = boxes[j];
    const hit = a.x < b.x + b.w && b.x < a.x + a.w && a.y - a.fs < b.y && b.y - b.fs < a.y;
    expect(hit, `"${a.s}" overlaps "${b.s}"`).toBe(false);
  }
}

describe('renderVisual', () => {
  for (const kind of KINDS) for (const [W, H] of SIZES) for (const seed of SEEDS)
    it(`${kind} ${W}x${H} seed=${seed}`, () => check(kind, seed, W, H));
});

describe('renderVisual over the real projects', () => {
  for (const p of PROJECTS.filter((q) => !q.image)) {
    const [W, H] = p.featured ? [320, 168] : [320, 180];
    it(`${p.id} (${visualKindOf(p)}) ${W}x${H}`, () => check(visualKindOf(p), p.id, W, H));
  }
});
