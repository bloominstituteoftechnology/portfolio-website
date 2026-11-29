import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

const ROUTES = { home: 'dist/index.html', technical: 'dist/technical/index.html', business: 'dist/business/index.html' };
const BASE = 'https://tfelbor.github.io/portfolio-website/';

for (const [name, file] of Object.entries(ROUTES)) {
  test.describe(`built ${name}`, () => {
    const html = readFileSync(file, 'utf8');
    const text = html.replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ');

    test('banned copy is absent', () => {
      for (const bad of ['Theoros', 'print partner', '©', 'Grajewska', 'km travelled', 'We built a deck box', 'Decisions we made', 'target="_blank"']) {
        expect(html, bad).not.toContain(bad);
      }
      expect(text).not.toMatch(/Substack post/i);
      expect(text).not.toMatch(/\ba studio\b|-backed studio/i);
      if (name === 'home') {
        expect(html).not.toContain('Four seasons');
        expect(html).not.toContain('bring back');
      }
      if (name === 'technical') {
        const stats = text.match(/\d+\s+projects[\s\S]{0,120}?paper in progress/)?.[0] ?? '';
        expect(stats).not.toMatch(/languages/i);
      }
    });

    test('head metadata', () => {
      expect(html).toMatch(/<title>[^<]+<\/title>/);
      expect(html).toMatch(/<meta name="description" content="[^"]+"/);
      expect(html).toMatch(/<meta property="og:image" content="https:\/\/tfelbor\.github\.io\/portfolio-website\/og\.png"/);
      expect(html).toMatch(/<meta property="og:title" content="[^"]+"/);
      expect(html).toMatch(/<meta name="twitter:card" content="summary_large_image"/);
      const canon = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
      expect(canon?.startsWith(BASE)).toBe(true);
    });
  });
}
