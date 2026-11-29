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

## Logo credits

Trademarks belong to their owners. The files live in `src/assets/logos/` (see `SOURCES.md` there).

| File | Used for | Source | Author | Licence |
|---|---|---|---|---|
| `hill.png` | The Hill School mark (Origins, Pottstown) | https://commons.wikimedia.org/wiki/File:The_Hill_School_Mark.png | LyndaHamiltonKirk | CC BY-SA 4.0 |
| `hobart.png` | Hobart Statesmen shield (Origins, Geneva) | Cropped from https://en.wikipedia.org/wiki/File:Hobart_smith_athletics_logo.png | © Hobart and William Smith Colleges, used to identify the institution | Non-free logo |
| `polytech.png` | Polytech Nice-Sophia logo (Origins, Nice) | https://commons.wikimedia.org/wiki/File:Polytechnicesophia.png | Réseau Polytech (GFDL / CC BY-SA 3.0, per Commons) | CC BY-SA 3.0 |
| `kth.svg` | KTH Royal Institute of Technology logo (Origins, Stockholm) | https://en.wikipedia.org/wiki/File:KTH_Royal_Institute_of_Technology_logo.svg | © KTH, used to identify the institution | Non-free logo |
| `psk.png` | Phi Sigma Kappa Greek letters (watermark, Beyond the work) | https://phisigmakappa.org/wp-content/uploads/2017/06/Letters-01.png | Phi Sigma Kappa | Trademark of Phi Sigma Kappa; shown only to identify the fraternity, not openly licensed |
| `ncaa-d3.svg` | NCAA Division III logo (Sport, Beyond the work) | https://commons.wikimedia.org/wiki/File:NCAA_DIII_logo_c.svg | NCAA | Trademark of the NCAA; shown only to identify the division, not openly licensed |
| `28digital.png` | 28DIGITAL mark (Origins, Nice and Stockholm) | Cropped from the official EIT 28DIGITAL / EU visibility banner supplied to VIP 2026 programme participants | © EIT 28DIGITAL | Non-free logo |
