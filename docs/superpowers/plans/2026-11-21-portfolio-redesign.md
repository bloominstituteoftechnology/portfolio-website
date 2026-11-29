# Portfolio Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the old jQuery/Massively portfolio with a three-page Astro site: Home (globe, work doors, leadership), Technical (38 projects with generated visuals and in-page games) and Business (ventures). Each page has its own theme, and moving between pages morphs from one theme into the next.

**Architecture:** Astro static output with the base path `/portfolio-website`. Each page sets `data-world` on `<html>`, which picks one of three CSS token sets, and cross-document View Transitions morph between pages. Project visuals are inline SVG strings generated at build time. Only the globe, tickers, filters, dialogs and games ship client JS, and the globe and games load lazily.

**Tech Stack:** Astro 7.4.13, TypeScript, plain CSS, `@fontsource` (Instrument Serif, Inter, JetBrains Mono, Newsreader), `topojson-client` 3.1.0, `world-atlas` 2.0.2, Vitest (unit), `@playwright/test` (e2e), GitHub Actions → Pages.

**Spec:** `docs/superpowers/specs/2026-11-21-portfolio-redesign-design.md`
**Visual reference (port from it):** `docs/superpowers/mockups/2026-11-21-portfolio/` (`index.html`, `globe.js`, `projects.js`, `hex.js`, `img/`)

## Global Constraints

- All work happens on branch `redesign`. Never commit to `master`: Pages currently serves `master` from the repo root, so any commit there changes the live site. The Launch task (Task 12) merges, and only after Tytus approves.
- `astro.config.mjs`: `site: 'https://tfelbor.github.io'`, `base: '/portfolio-website'`, `trailingSlash: 'always'`, `output: 'static'`. Every internal URL goes through `import.meta.env.BASE_URL`.
- Routes: `/` (world `home`), `/technical/` (world `tech`), `/business/` (world `biz`).
- Theme tokens are exactly the spec §6 table. Fonts are self-hosted with `@fontsource`, Latin subset, `font-display: swap`. No runtime CDN requests of any kind.
- Repo links open in the **same tab**. No `target="_blank"` anywhere.
- Copy rules:
  - Never write "Theoros", "print partner(s)", "©", the home address ("Grajewska"), the km-travelled stat, or a programming-languages count.
  - No Substack post titles, and no Daedal quote.
  - Daedal is "a startup", never "a studio", though its name stays "Daedal Studio".
- Contact: `tytus.felbor@icloud.com`, `+48 515 426 660` (`tel:+48515426660`), `https://www.linkedin.com/in/tytusfelbor/`, `https://github.com/TFelbor`, `https://substack.com/@tytusfelbor`. Footer text exactly `Based in Stockholm`.
- `prefers-reduced-motion: reduce` turns off the ticker rotation, globe auto-rotate and trail, the theme morph and card hover lifts.
- Layout works from 360px to 1440px+ wide. No horizontal page scroll.
- Lighthouse mobile ≥ 90 for Performance, Accessibility and Best Practices on all three routes.
- Node ≥ 22 (local is 26.11.1). Set `"engines": { "node": ">=22" }`.

## Review Focus

1. **A 360px-wide phone:** ticker phrases wrap rather than clip, the doors and Beyond columns stack, and dragging the globe rotates it without trapping page scroll anywhere outside the canvas. Tests in Tasks 3, 4 and 6.
2. **A browser without cross-document View Transitions** (Firefox): links still navigate normally, the console shows no errors, and the new page has the right theme. Test in Task 2.
3. **A hand-edited deep link** such as `/technical/?f=nonsense`: falls back to the All filter and doesn't throw. Test in Task 7.
4. **JavaScript disabled:** every page still renders its content, project cards are still working links, and contact rows still work. Globe, games and filters simply don't appear. Test in Task 7.
5. **Clicking during the AI's turn, or closing the dialog mid-move** in any game: the click is ignored and nothing errors after close. Tests in Tasks 8, 9 and 10.

---

### Task 1: Scaffold Astro, remove the old site, shared layout

**Files:**
- Delete: `index.html`, `about.html`, `contact.html`, `projects.html`, `_config.yml`, `.nojekyll`, `assets/`, `images/`, `portfolio_components/`, `.vscode/launch.json`
- Create: `package.json`, `astro.config.mjs`, `tsconfig.json`, `vitest.config.ts`, `playwright.config.ts`, `.gitignore` (node_modules, dist, .astro, test-results, playwright-report)
- Create: `src/styles/tokens.css`, `src/styles/base.css`, `src/layouts/Base.astro`, `src/components/Nav.astro`, `src/components/Contact.astro`, `src/data/site.ts`
- Create: `src/pages/index.astro`, `src/pages/technical.astro`, `src/pages/business.astro` (placeholder `<main>` with the `h1` only)
- Test: `tests/e2e/shell.spec.ts`

**Interfaces:**
- Produces: `Base.astro` props `{ world: 'home' | 'tech' | 'biz'; title: string; description: string }`. It renders `<html data-world>`, a skip link, `<Nav current={world}/>`, a `<slot/>`, `<Contact/>` and the footer.
- Produces: `src/data/site.ts` exports `CONTACT = { email, phone, phoneHref, linkedin, github, substack }` and `url(path: string): string`, which prefixes `import.meta.env.BASE_URL`.
- Produces: CSS classes later tasks reuse: `.wrap`, `.label`, `.btn`, `.btn--ghost`, `.iconbtn`, `.sec-h`, `.phead`, `.back`. Port them from the mockup `index.html` `<style>`.

- [ ] **Step 1:** `git switch -c redesign`. Run `npm init -y`. Install `astro@7.4.13`, `@fontsource/instrument-serif`, `@fontsource/inter`, `@fontsource/jetbrains-mono`, `@fontsource/newsreader`, and as dev dependencies `vitest`, `@playwright/test`, `typescript`. Add scripts: `dev`, `build`, `preview`, `check` (`astro check`), `test` (`vitest run`), `e2e` (`playwright test`).
- [ ] **Step 2: Write the failing test** `tests/e2e/shell.spec.ts`:
  ```ts
  for (const [path, world, h1] of [['', 'home', /./], ['technical/', 'tech', /Engineering/], ['business/', 'biz', /Ventures/]] as const)
    test(`route ${path || '/'} renders ${world}`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('html')).toHaveAttribute('data-world', world);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('h1')).toHaveText(h1);
      await expect(page.locator('#contact a[href^="mailto:tytus.felbor@icloud.com"]').first()).toBeVisible();
      await expect(page.locator('footer')).toContainText('Based in Stockholm');
      await expect(page.locator('a[target="_blank"]')).toHaveCount(0);
    });
  test('Get in touch scrolls to contact without changing route', async ({ page }) => {
    await page.goto('technical/');
    await page.getByRole('link', { name: 'Get in touch' }).first().click();
    await expect(page).toHaveURL(/\/technical\/$/);
    await expect(page.locator('#contact')).toBeInViewport();
  });
  ```
  `playwright.config.ts`: `webServer: { command: 'npm run build && npm run preview -- --port 4321', url: 'http://localhost:4321/portfolio-website/' }`, `use.baseURL: 'http://localhost:4321/portfolio-website/'`, projects chromium plus `firefox` (needed by Task 2).
- [ ] **Step 3:** `npx playwright install chromium firefox && npm run e2e`. Expected: FAIL (no pages yet).
- [ ] **Step 4: Implement** the config, tokens (the spec §6 table under `[data-world="home|tech|biz"]`, plus the tech dot-grid background), base CSS, Base layout, Nav (marks the current link with `aria-current="page"`; "Get in touch" is `href="#contact"` and scrolls with `scrollIntoView` without pushing history), Contact (headline "Building something? / Let's talk.", Email me, Copy email with a 1.6s "Copied" message, the five rows), the footer, and the three placeholder pages. Load the fonts once in Base via `@fontsource` CSS imports: weights Instrument Serif 400/400-italic, Inter 400/500/600, JetBrains Mono 400/500, Newsreader 400/500/400-italic.
- [ ] **Step 5:** Run `npm run check && npm run e2e`. Expected: PASS.
- [ ] **Step 6:** Update `README.md` with the stack, `npm run dev`, tests and deploy. Commit `feat: scaffold Astro site shell and remove old template`.

### Task 2: Theme morph between pages

**Files:**
- Create: `src/scripts/morph.ts`. Modify: `src/layouts/Base.astro`, `src/styles/base.css`
- Test: `tests/e2e/morph.spec.ts`

**Interfaces:**
- Consumes: Base layout (Task 1).
- Produces: links tagged `data-morph` (the nav links and any `.door` link) store the click point.

- [ ] **Step 1: Write the failing test:**
  ```ts
  test('nav click swaps theme, back restores it', async ({ page }) => {
    await page.goto('');
    await page.getByRole('link', { name: 'Technical', exact: true }).click();
    await expect(page.locator('html')).toHaveAttribute('data-world', 'tech');
    await page.goBack();
    await expect(page.locator('html')).toHaveAttribute('data-world', 'home');
  });
  test('no console errors during navigation', async ({ page }) => { /* collect page 'console' type error + 'pageerror'; navigate home→business→technical; expect [] */ });
  ```
  Both run in chromium and firefox (Review Focus 2).
- [ ] **Step 2:** `npm run e2e -- morph`. Expected: the first test FAILS until the nav exists with real links (it may already pass after Task 1, which is fine). Write the CSS assertion below as the true red: `test('view-transition rule present', …)` fetches the built CSS and checks it contains `@view-transition` and `circle(`.
- [ ] **Step 3: Implement.** CSS: `@view-transition { navigation: auto; }`, `::view-transition-old(root){animation:none}`, and `::view-transition-new(root){animation: tf-grow .9s cubic-bezier(.2,.7,.2,1) both}` with `@keyframes tf-grow { from { clip-path: circle(0 at var(--x,50%) var(--y,50%)) } to { clip-path: circle(150vmax at var(--x,50%) var(--y,50%)) } }`. All of it sits inside `@media (prefers-reduced-motion: no-preference)`.
  `morph.ts`: on a `click` of `[data-morph]`, save `{x,y}` to `sessionStorage['tf:morph']`. On `pagereveal`, if `e.viewTransition` exists, read and clear that key, set `--x/--y` on `<html>` (or remove them, which centres the reveal), and wrap in try/catch.
- [ ] **Step 4:** `npm run e2e -- morph`. Expected: PASS in both browsers.
- [ ] **Step 5:** Commit `feat: cross-document theme morph`.

### Task 3: Home hero with rotating lines

**Files:**
- Create: `src/data/ticker.ts`, `src/components/Ticker.astro`, `src/scripts/ticker.ts`, `src/styles/home.css`. Modify: `src/pages/index.astro`
- Test: `tests/unit/ticker.test.ts`, `tests/e2e/home-hero.spec.ts`

**Interfaces:**
- Produces: `TICKER: { tech: [chip: string, phrase: string][]; business: [string, string][] }`, with the exact order and chips from spec §7 (including "An EIT Digital–backed startup.").
- Produces: `fitScale(textWidth: number, available: number): number`, which returns `1` when it fits and otherwise `available / textWidth * 0.98`. Also `mountTicker(row: HTMLElement, opts: { intervalMs: number; delayMs: number; reducedMotion: boolean }): void`.

- [ ] **Step 1: Write the failing tests.**
  - Unit: `fitScale(800, 1000) === 1`, `fitScale(1200, 1000) ≈ 0.8167` (`toBeCloseTo(0.8167, 3)`). `TICKER.tech` has 7 entries and its 4th phrase is `"AI agents that open pull requests."`. `TICKER.business` has 6 entries, and none contains "Five print" or "Apache".
  - E2E at viewports 1280×800 and 360×740: for every `.tick__word`, `scrollWidth <= parent.clientWidth + 1`. With `page.emulateMedia({ reducedMotion: 'reduce' })`, the visible phrase is still the first after 4s.
- [ ] **Step 2:** `npm test && npm run e2e -- home-hero`. Expected: FAIL.
- [ ] **Step 3: Implement** the hero, ported from the mockup's `.hero`, `.tick*` CSS and ticker script:
  - Top labels: "Tytus Felbor · Stockholm · KTH" with a green dot, and "Engineer & founder".
  - Two rows: interval 2800ms, delays 0 and 1400ms, `fitScale` applied per phrase on load, on `ResizeObserver` and on `document.fonts.ready`. At ≤640px phrases wrap instead.
  - The "Get in touch" button and the LinkedIn, GitHub and Substack icon buttons, as inline SVG icons.
  - The server render shows the first phrase of each row, so it reads fine without JS.
- [ ] **Step 4:** `npm test && npm run e2e -- home-hero`. Expected: PASS.
- [ ] **Step 5:** Commit `feat: home hero with fitted rotating lines`.

### Task 4: Origins globe and timeline

**Files:**
- Create: `src/data/places.ts`, `src/scripts/globe-math.ts`, `src/scripts/globe.ts`, `src/components/Origins.astro`. Modify: `src/pages/index.astro`, `src/styles/home.css`
- Test: `tests/unit/globe-math.test.ts`, `tests/e2e/origins.spec.ts`

**Interfaces:**
- Produces:
  ```ts
  type Place = { name: string; lat: number; lon: number; labelDir: [1|-1, 1|-1]; years: string; detail: string; now?: boolean };
  type Vec3 = [number, number, number];
  vec(lat: number, lon: number): Vec3
  slerp(a: Vec3, b: Vec3, t: number): Vec3
  rotate(v: Vec3, yaw: number, pitch: number): Vec3          // radians, same convention as mockup globe.js `rot`
  focusAngles(lat: number, lon: number, currentYaw: number): { yaw: number; pitch: number } // shortest-path yaw; pitch = clamp(lat·0.85°, ±1.1 rad)
  unwrapRing(ring: [number, number][]): [number, number][]    // removes ±360° jumps between consecutive points
  arc(a: Vec3, b: Vec3, n?: number): Vec3[]                  // lifted great circle, n=97, lift = 0.06 + 0.32·(angle/π)
  mountGlobe(canvas: HTMLCanvasElement, places: Place[], opts: { onSelect?: (i: number) => void; reducedMotion: boolean }): Promise<{ select(i: number): void; destroy(): void }>
  ```
- `places.ts` values: the five cities from spec §7, with mockup coordinates and labelDirs: Poznań [1,1], Pottstown [-1,1], Geneva [-1,-1], Nice [-1,1], Stockholm [1,-1].

- [ ] **Step 1: Write the failing unit tests:**
  - `rotate(vec(52.4,16.9), focusAngles(52.4,16.9,0).yaw, 52.4·π/180)` gives z ≈ 1 (centred).
  - `focusAngles(…, currentYaw = 6)` returns a yaw within π of 6.
  - `unwrapRing([[178,-17],[-179,-17],[-178,-18]])` returns longitudes `[178,181,182]`.
  - `arc(...)[48]` has length > 1 (lifted), and its first and last points have length 1.
  - `slerp(a,b,0)` equals a.
- [ ] **Step 2:** `npm test -- globe-math`. Expected: FAIL.
- [ ] **Step 3: Implement `globe-math.ts`,** then `globe.ts` ported from the mockup `globe.js` with these changes:
  - Load land with `import landUrl from 'world-atlas/land-110m.json?url'` and `topojson-client`.
  - Unwrap each ring with `unwrapRing` and fill it at offsets −360, 0 and +360, so Fiji no longer streaks across the Pacific.
  - Start at `yaw = 32°` (in radians) and `pitch = 0.7`.
  - Start only when an IntersectionObserver sees the canvas, and pause the animation loop when it's off-screen.
  - Under reduced motion: no auto-rotate and no trail.
  - The canvas has `touch-action: none` and an `aria-label`.
  - No km stat.
- [ ] **Step 4: Origins.astro.** Heading, side copy and labels exactly as spec §7. Stats "5 cities · 4 countries · 4 languages". The timeline is an `<ol>` of buttons, each with `aria-pressed`. Wire a row click to `select(i)` and `onSelect` to the active row. The globe script loads via dynamic `import()` once it's in view.
- [ ] **Step 5: Write the e2e test:**
  - Clicking the Geneva row gives it `aria-pressed="true"` and the other rows `false`.
  - The canvas has a non-zero size at 360px width.
  - After `page.mouse` drags across the canvas at 360px, `window.scrollY` is unchanged.
  - The list contains "President, Phi Sigma Kappa".
- [ ] **Step 6:** `npm test && npm run e2e -- origins`. Expected: PASS. Commit `feat: interactive origins globe`.

### Task 5: Project data and generated visuals

**Files:**
- Create: `src/data/projects.ts`, `src/visuals/svg.ts` (helpers), `src/visuals/bespoke.ts`, `src/visuals/category.ts`, `src/visuals/index.ts`, `src/assets/projects/{cv,gng,opt,ros}.jpg` (copied from the mockup `img/`)
- Test: `tests/unit/projects.test.ts`, `tests/unit/visuals.test.ts`

**Interfaces:**
- Produces:
  ```ts
  type Category = 'ai'|'rl'|'robotics'|'algo'|'data'|'tools'|'apps'|'course';
  type VisualKind = 'snn'|'acc'|'turtle'|'fin'|'box'|'arm'|'sysmod'|'dctrl'|'pylabs'|'compass'|'td3'|Exclude<Category,'rl'>;
  type FilterKey = 'all'|'ai'|'rl'|'robotics'|'algo'|'data'|'tools'|'apps'|'course'|'co';
  interface Project { id: string; repo: string | null; title: string; desc: string; tags: string[]; cat: Category;
    visual?: VisualKind; image?: 'cv'|'gng'|'opt'|'ros'; featured?: true; coauthor?: true; badge?: string;
    course?: string; play?: 'hex'|'uno'|'hangman' }
  PROJECTS: Project[]  // featured six first, in spec §8 order, then the rest in mockup order
  FILTERS: { key: FilterKey; label: string }[]  // spec §8 order and labels
  LANG_COLORS: Record<string, string>           // from mockup LANG
  matchesFilter(p: Project, f: FilterKey): boolean  // 'course' → !!p.course; 'co' → !!p.coauthor; 'all' → true; else p.cat === f
  renderVisual(kind: VisualKind, seed: string, w: number, h: number): string  // full <svg viewBox="0 0 w h">…</svg>
  ```
- **Data source:** every entry, field and string comes from the mockup `projects.js` (`FEATURED` + `INDEX`). Fixes on top of it:
  - The Hex card gets `play: 'hex'`. UNO gets `play: 'uno'` and desc "UNO against a bot, rebuilt for the web with real rules.". Hangman gets `play: 'hangman'` and desc "Hangman against a built-in word list, rebuilt for the web.".
  - The TurtleBot entry uses `visual: 'turtle'` and never an image.
  - `id` = the repo name, or a slug of the title when there's no repo.
- **Visuals:** port each `V.*` function from the mockup `projects.js` to typed TS, keeping its geometry and its latest fixes:
  - `box`: k=0.62, labels repositioned.
  - `arm`: a real CCD loop.
  - `turtle`: gesture labels spaced by word width.
  - `sysmod`: overshoot label below the peak.
  - `ai`: inactive edges `stroke: var(--mute)` at opacity .45.
  - The seeded RNG and the category generators keep their algorithms.

- [ ] **Step 1: Write the failing tests** (`projects.test.ts`):
  - 38 projects, of which 6 featured, 3 `coauthor` and 23 `course`.
  - `PROJECTS.filter(p=>!p.repo)` has 4 entries, all with `course`.
  - The ids are unique.
  - The robotics filter matches exactly: TurtleBot3 gesture control, Robotic arm FK / IK, A* robot navigation, 3D machine vision, ROS 2 & Gazebo, Sensor fusion.
  - No `tags` entry is "Pinned".
  - `JSON.stringify(PROJECTS)` doesn't contain "Theoros", "studio." or "Every card".
- [ ] **Step 2: Write the failing tests** (`visuals.test.ts`):
  - For every `VisualKind` × sizes (320×168, 320×180) × seeds (`'a'`, `'hex-ai-cpu'`), the output starts with `<svg`, is well-formed (parse with `DOMParser` in Vitest's `jsdom` environment, with no `parsererror`), and contains no `NaN`.
  - **No text spills out (spec §8):** for each `<text>`, estimate its width as `chars × fontSize × 0.6`, then assert `x ≥ 0`, `x + width ≤ W + 2` and `fontSize ≤ y ≤ H`.
  - No two `<text>` boxes in one visual intersect.
- [ ] **Step 3:** `npm test`. Expected: FAIL.
- [ ] **Step 4: Implement** the data and visuals. Fix any visual the bounds test flags by moving or shortening labels; don't loosen the test.
- [ ] **Step 5:** `npm test`. Expected: PASS. Commit `feat: project data and build-time SVG visuals`.

### Task 6: Work doors and Beyond the work

**Files:**
- Create: `src/components/Doors.astro`, `src/components/Beyond.astro`. Modify: `src/pages/index.astro`, `src/styles/home.css`
- Test: `tests/e2e/home-sections.spec.ts`

**Interfaces:**
- Consumes: `PROJECTS` from Task 5 (the door counts are computed from it).

- [ ] **Step 1: Write the failing test:**
  - Section order is `.hero`, `#origins`, `#work`, `#beyond`.
  - The Engineering door contains `` `${PROJECTS.length} projects · 3 co-authored` `` (expect the text "38 projects · 3 co-authored").
  - The soon card has `aria-disabled="true"`, isn't a link, contains "More coming soon" and "Not open yet", and contains no "—".
  - All three door boxes have equal width and height (±1px) at 1280px wide and stack at 360px.
  - The Beyond section has four articles with the texts "Treasurer, then president", "$2,500+", "Real grants" and "NCAA D-III squash", and doesn't contain "Trident" or "Triton".
  - The door links carry `data-morph`.
- [ ] **Step 2:** `npm run e2e -- home-sections`. Expected: FAIL.
- [ ] **Step 3: Implement** from the mockup's `.doors*`, `.door--*` and `.beyond*` CSS and markup, with these fixes:
  - `.doors { margin-top: 112px }` (never the `margin` shorthand).
  - Three equal columns, 420px min height, 30px padding.
  - Labels "02 · Work" and "03 · Beyond the work".
  - The Ventures ledger rows: "Daedal Studio, co-founder & CEO · 2026", "Codebase and dataset, open-sourced · Apache 2.0", "Sports-broadcast startup · Now".
  - The Beyond copy from spec §7.
- [ ] **Step 4:** `npm run e2e -- home-sections`. Expected: PASS. Commit `feat: work doors and beyond-the-work section`.

### Task 7: Technical page with filters and details

**Files:**
- Create: `src/components/ProjectCard.astro`, `src/components/GameDialog.astro`, `src/scripts/filters.ts`, `src/scripts/dialog.ts`, `src/styles/technical.css`. Modify: `src/pages/technical.astro`
- Test: `tests/unit/filters.test.ts`, `tests/e2e/technical.spec.ts`

**Interfaces:**
- Consumes: `PROJECTS`, `FILTERS`, `matchesFilter`, `renderVisual`, `LANG_COLORS` (Task 5).
- Produces:
  - `readFilter(search: string): FilterKey`: unknown or missing values give `'all'`.
  - `writeFilter(f: FilterKey): void`: `history.replaceState` to `?f=<key>`, or no query for `all`.
  - `openDialog(title: string, body: Node | ((root: HTMLElement) => void | (() => void))): void`: a single `<dialog id="tf-dialog">` that returns focus on close, closes on Escape or a backdrop click, and runs the returned cleanup on close.
  - Cards render `data-play` / `data-detail` for Tasks 8–10.

- [ ] **Step 1: Write the failing tests.**
  - Unit: `readFilter('?f=robotics') === 'robotics'`, `readFilter('?f=nonsense') === 'all'`, `readFilter('') === 'all'`.
  - E2E:
    1. `technical/?f=robotics` shows exactly 6 index cards, and the Robotics chip has `aria-pressed="true"`.
    2. Clicking Coursework gives the URL `?f=course` and 23 cards.
    3. `technical/?f=nonsense` shows all 38 cards with no page error (Review Focus 3).
    4. **Back-button restore:** `page.route('https://github.com/**', r => r.fulfill({ body: '<h1>repo</h1>', contentType: 'text/html' }))`. On `?f=robotics`, scroll to y=1200, click the "ROS 2 & Gazebo" card, expect the github URL, `page.goBack()`, then expect `?f=robotics`, 6 cards and `scrollY` within 50px of 1200.
    5. Clicking "3D machine vision" opens a dialog with its image and course "Polytech Nice-Sophia · 3D Machine Vision". Escape closes it and focus returns to the card.
    6. The stats row reads "38 projects · 3 co-authored · 1 paper in progress" and contains no "languages".
    7. **JS disabled** (`test.use({ javaScriptEnabled: false })`): all 38 cards are visible and the first card's `href` starts with `https://github.com/` (Review Focus 4).
- [ ] **Step 2:** `npm test && npm run e2e -- technical`. Expected: FAIL.
- [ ] **Step 3: Implement** from the mockup's tech markup and CSS:
  - Header copy from spec §8 (the updated intro line).
  - Featured grid (16:8.4) and Index grid (16:9).
  - The chips are `<button aria-pressed>`, hidden when JS is off (render them with a `hidden` attribute that the script removes).
  - Cards:
    - Language dots come from `LANG_COLORS`, and the "Fork" tag is dashed.
    - Badges: badge, Co-author, Coursework.
    - Images render through `<Image>` from `astro:assets` (widths 480/960, AVIF/WebP).
  - Filtering hides cards via `hidden`.
  - Scroll restore: rely on browser restoration (`history.scrollRestoration` stays `auto`). Apply the filter synchronously in an inline module before first paint, so the page height matches on Back. Only if the test still fails, add a `sessionStorage` fallback keyed by `location.pathname + location.search`, saved on `pagehide` and applied on `pageshow`.
- [ ] **Step 4:** `npm test && npm run e2e -- technical`. Expected: PASS. Commit `feat: technical page with filters and details dialog`.

### Task 8: Hex game

**Files:**
- Create: `src/games/hex.ts`, `src/games/hex-ui.ts`. Modify: `src/scripts/dialog.ts` (route `data-play="hex"`)
- Test: `tests/unit/hex.test.ts`, `tests/e2e/games.spec.ts` (Hex part)

**Interfaces:**
- Produces: `N = 7`, `type Board = Uint8Array` (0 empty, 1 you, 2 AI).
  - `distance(b: Board, p: 1|2): number` is a 0-1 BFS: own stones cost 0, empty cells 1, the opponent's stones block. Player 1 connects top to bottom, player 2 left to right.
  - `winner(b): 0|1|2`.
  - `aiMove(b: Board, rand?: () => number): number` maximises `1.05·distance(after,1) − distance(after,2)`, plus 0.01·rand, minus 0.002·(|x−3|+|y−3|).
  - `mountHex(root: HTMLElement): () => void` returns a cleanup.
- **Port** from the mockup `hex.js`. Neighbour offsets are `[-1,0],[1,0],[0,-1],[0,1],[-1,1],[1,-1]`.

- [ ] **Step 1: Write the failing unit tests:**
  - On an empty board, `distance` gives 7 for both players.
  - A full column of 1s at x=3 gives `winner === 1`.
  - When player 1 has `(3,0)…(3,5)` and `(3,6)` is empty, `aiMove` returns `6*7+3` (it blocks the immediate win).
  - `aiMove` never returns an occupied cell.
- [ ] **Step 2: Write the failing e2e test:**
  - Open Hex from its card and click one empty cell. Expect 1 `.you` and, within 1s, 1 `.ai`.
  - Click a cell while the message reads "AI thinking…": the stone count doesn't change.
  - Press Escape mid-AI-turn: no page error after 1s (Review Focus 5).
  - Keyboard: arrow keys move a focus ring and Enter places a stone.
- [ ] **Step 3:** `npm test -- hex && npm run e2e -- games`. Expected: FAIL.
- [ ] **Step 4: Implement** the engine, then the UI: SVG board, a `busy` flag that blocks input during the AI's 260ms delay, cleanup that clears the timer, messages as in the mockup, a "New game" button, and the note "You: lime, top to bottom · AI: white, left to right".
- [ ] **Step 5:** Run the tests. Expected: PASS. Commit `feat: playable Hex`.

### Task 9: UNO game

**Files:**
- Create: `src/games/uno.ts`, `src/games/uno-ui.ts`. Modify: `src/scripts/dialog.ts`
- Test: `tests/unit/uno.test.ts`, `tests/e2e/games.spec.ts` (UNO part)

**Interfaces:**
- Produces:
  ```ts
  type Color = 'red'|'yellow'|'green'|'blue';
  type Card = { color: Color | null; kind: number | 'skip'|'reverse'|'draw2'|'wild'|'wild4' };
  type Uno = { hands: [Card[], Card[]]; draw: Card[]; discard: Card[]; color: Color; turn: 0|1; winner: null|0|1; drawnPlayable: number | null };
  newDeck(): Card[]                                   // 108 cards per spec §9
  createGame(rand: () => number): Uno                 // 7 each; start card never action/wild
  isLegal(c: Card, top: Card, color: Color): boolean
  play(s: Uno, idx: number, chosen?: Color): Uno      // current player; throws on illegal
  drawCard(s: Uno): Uno                               // current player draws 1; sets drawnPlayable or passes turn
  pass(s: Uno): Uno                                   // only valid when drawnPlayable !== null
  botMove(s: Uno): Uno                                // strategy per spec §9
  ```
  All functions are pure and return new state.

- [ ] **Step 1: Write the failing unit tests** with a seeded `rand`:
  - The deck has 108 cards: 4 wild, 4 wild4, 8 of each action kind, and 19 number cards per colour.
  - `createGame` deals 7+7, and the top discard is a number card.
  - Legality: same colour ✓, same number ✓, wild ✓, a mismatch ✗, and after a wild the chosen colour counts.
  - Skip/Reverse leave `turn` unchanged with 2 players. Draw2 gives the opponent +2 and keeps the turn. Wild4 gives +4, sets the colour and keeps the turn.
  - `drawCard` with an empty draw pile reshuffles all discards except the top one.
  - Playing your last card sets `winner`.
  - `botMove` prefers an action card over a number card when both are legal, plays a wild only when nothing else is legal, and picks its most-held colour.
- [ ] **Step 2: Write the failing e2e test:**
  - Open UNO: 7 cards appear in your hand.
  - Illegal cards are `aria-disabled`.
  - Playing a legal card (or drawing) is followed by a bot move within 1.5s.
  - Clicks during the bot's turn are ignored.
- [ ] **Step 3:** Run them. Expected: FAIL.
- [ ] **Step 4: Implement** the engine, then the UI:
  - Your hand as buttons, the bot's hand face-down with a count, the discard pile and active colour, and a Draw button.
  - A colour picker dialog for Wilds.
  - Bot delay 700ms.
  - Win and loss messages and "New game".
  - Cleanup clears timers.
- [ ] **Step 5:** Run them. Expected: PASS. Commit `feat: playable UNO with classic rules`.

### Task 10: Hangman game

**Files:**
- Create: `src/games/hangman.ts`, `src/games/words.ts`, `src/games/hangman-ui.ts`. Modify: `src/scripts/dialog.ts`
- Test: `tests/unit/hangman.test.ts`, `tests/e2e/games.spec.ts` (Hangman part)

**Interfaces:**
- Produces:
  - `WORDS: { word: string; hint: string }[]` (≥ 40, uppercase A–Z only, tech, robotics or AI terms, one hint each).
  - `type Round = { word: string; hint: string; guessed: string[]; wrong: number; max: 6; status: 'playing'|'won'|'lost' }`.
  - `newRound(rand: () => number): Round` and `guess(r: Round, letter: string): Round`. A repeat or non-letter guess makes no change; a correct letter costs nothing; a wrong letter costs +1; six wrong gives `lost`.
  - `mountHangman(root): () => void`.

- [ ] **Step 1: Write the failing tests:**
  - Unit:
    - `WORDS.length >= 40`, and every word matches `/^[A-Z]+$/`.
    - Guessing every letter of the word gives `won`.
    - 6 distinct wrong letters give `lost`.
    - A repeat guess doesn't change `wrong`.
    - Guesses after the round ends are ignored.
  - E2E: open Hangman, type a letter on the physical keyboard, and the matching on-screen key becomes disabled.
- [ ] **Step 2:** Run them. Expected: FAIL.
- [ ] **Step 3: Implement** the engine, the word list and the UI: the masked word, the hint, a 6-step SVG drawing, an A–Z on-screen keyboard plus physical keys, win and loss messages, and "New game".
- [ ] **Step 4:** Run them. Expected: PASS. Commit `feat: playable Hangman`.

### Task 11: Business page, SEO, quality pass

**Files:**
- Create: `src/styles/business.css`, `public/og.png` (1200×630), `tests/e2e/business.spec.ts`, `tests/e2e/copy.spec.ts`. Modify: `src/pages/business.astro`, `src/layouts/Base.astro` (meta)

**Interfaces:**
- Consumes: Base layout and CONTACT (Task 1).

- [ ] **Step 1: Write the failing tests.**
  - `business.spec`:
    - The stats read "9 mo · idea to the end of the EIT Digital VIP", "3 · founders, 3 countries", "129 · merged PRs, 30 written by AI agents" and "4 · open-source releases".
    - The Daedal entry contains "Co-founder & CEO" and "Venture Incubation Programme (VIP) 2026", and has no `<blockquote>`.
    - Four open-source tiles.
    - The venture card heading is "In the works", with a disabled "Link coming soon" that isn't a link.
    - The h1 is "Ventures" with no subtitle.
  - `copy.spec` runs over the built HTML of all three routes (read `dist/index.html`, `dist/technical/index.html` and `dist/business/index.html` with `fs.readFileSync`):
    - No `Theoros`, `print partner`, `©`, `Grajewska`, `km travelled`, a programming-languages count in the Technical stats row, `Substack post` titles from spec history ("We built a deck box", "Decisions we made"), `target="_blank"`, or `studio.` used as a noun ("a studio", "-backed studio").
    - Each page has a `<title>`, a meta description, `og:image`, and a canonical URL beginning `https://tfelbor.github.io/portfolio-website/`.
- [ ] **Step 2:** `npm run e2e -- business copy`. Expected: FAIL.
- [ ] **Step 3: Implement** the Business page from the mockup and spec §10. The venture card is sticky from 900px up. Add per-page meta, the OG tags and the canonical URL. For `og.png`, screenshot the home hero at 1200×630 with Playwright once and commit the PNG.
- [ ] **Step 4: Quality pass.**
  - Run Lighthouse on each built route: `npx lighthouse http://localhost:4321/portfolio-website/<route> --preset=perf --form-factor=mobile` (plus accessibility and best-practices).
  - Fix anything under 90.
  - Confirm keyboard focus is visible on every interactive element, and that `prefers-reduced-motion` stops the ticker, globe rotation and morph.
  - Record the scores in the commit message.
- [ ] **Step 5:** Run `npm run check && npm test && npm run e2e`. Expected: all PASS. Commit `feat: business page, SEO and quality pass`.

### Task 12: Deploy workflow and launch (gated on Tytus)

**Files:**
- Replace: `.github/workflows/pages.yml` (the Jekyll build becomes an Astro build: checkout → setup-node 22 with npm cache → `npm ci` → `npm run build` → `actions/upload-pages-artifact@v3` with `path: dist` → `actions/deploy-pages@v4`; triggers `push: [master]` and `workflow_dispatch`)
- Create: `.github/workflows/ci.yml` (on `pull_request`: `npm ci`, `npm run check`, `npm test`, `npx playwright install --with-deps chromium firefox`, `npm run e2e`)

- [ ] **Step 1:** Write both workflows. Push the `redesign` branch and open a PR to `master`. CI must go green.
- [ ] **Step 2: STOP. Ask Tytus** to approve two things: (a) merging the PR into `master`; (b) switching Pages to GitHub Actions with `gh api -X PUT repos/TFelbor/portfolio-website/pages -f build_type=workflow`. Do nothing further without an explicit yes.
- [ ] **Step 3: After approval,** merge, run the settings command, and watch the deploy run. Then check:
  - `https://tfelbor.github.io/portfolio-website/`, `/technical/` and `/business/` all return 200 with the right `data-world`.
  - The globe renders, and a Hex move works.
  - Back from a repo link restores the filter.
