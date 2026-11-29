// One-off generator for public/og.png (1200x630 screenshot of the home hero).
// Usage: npm run build && npm run preview -- --port 4321 & node scripts/og.mjs
import { chromium } from '@playwright/test';

const URL = process.env.OG_URL ?? 'http://localhost:4321/portfolio-website/';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' });
await page.goto(URL, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(800);
await page.screenshot({ path: 'public/og.png', clip: { x: 0, y: 0, width: 1200, height: 630 } });
await browser.close();
console.log('wrote public/og.png');
