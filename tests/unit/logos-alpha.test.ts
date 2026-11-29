import { describe, it, expect } from 'vitest';
import { readdirSync } from 'node:fs';
import sharp from 'sharp';

const files = [
  ...readdirSync('src/assets/logos').filter((f) => f.endsWith('.png')).map((f) => `src/assets/logos/${f}`),
  'src/assets/ventures/daedal-mark.png',
];

describe('logo PNGs have transparent corners', () => {
  for (const f of files)
    it(f, async () => {
      const { data, info } = await sharp(f).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      const at = (x: number, y: number) => data[(y * info.width + x) * 4 + 3];
      for (const [x, y] of [[0, 0], [info.width - 1, 0], [0, info.height - 1], [info.width - 1, info.height - 1]])
        expect(at(x, y), `${f} corner ${x},${y}`).toBe(0);
    });
});
