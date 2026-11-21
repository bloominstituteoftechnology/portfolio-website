import type { VisualKind } from '../data/projects';
import { rng } from './svg';
import { BESPOKE } from './bespoke';
import { CATEGORY } from './category';

const GENERATORS = { ...BESPOKE, ...CATEGORY };

/** Render a generated project visual as a full inline `<svg>` string. */
export function renderVisual(kind: VisualKind, seed: string, w: number, h: number): string {
  const body = GENERATORS[kind](rng(seed), w, h);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${body}</svg>`;
}
