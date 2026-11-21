# Tytus Felbor: portfolio

Static site built with [Astro](https://astro.build), served from GitHub Pages at
https://tfelbor.github.io/portfolio-website/

Three themed pages: Home (`/`), Technical (`/technical/`) and Business (`/business/`).
Fonts (Instrument Serif, Inter, JetBrains Mono, Newsreader) are self-hosted via `@fontsource`.

## Stack

- Astro 7, static output, `base: /portfolio-website`
- Plain CSS with per-page theme tokens (`data-world` on `<html>`)
- Vitest for unit tests, Playwright (Chromium and Firefox) for end-to-end tests
- Node 22 or newer

## Develop

```sh
npm install
npm run dev        # http://localhost:4321/portfolio-website/
npm run check      # astro check (types)
```

## Test

```sh
npm test                                  # unit tests (vitest)
npx playwright install chromium firefox   # once
npm run e2e                               # builds, previews and runs the browser tests
```

## Deploy

`npm run build` writes the site to `dist/`. A GitHub Actions workflow publishes `dist/` to GitHub Pages
from the `master` branch.

Before the first merge to `master`, set Settings > Pages > Source to "GitHub Actions" (build type
`workflow`). If the "Deploy to GitHub Pages" workflow did not trigger on the merge, run it manually
from the Actions tab (`workflow_dispatch`).
