# Portfolio redesign — design

Date: 2026-11-21 · Owner: Tytus Felbor · Status: draft for approval

The approved look lives in a working mockup:
`docs/superpowers/mockups/2026-11-21-portfolio/` (open `index.html` through any static server, e.g.
`python3 -m http.server` in that folder). Where this document and the mockup agree, build exactly that.
Where they differ, this document wins.

## 1. Intent

The current site (`tfelbor.github.io/portfolio-website`) is an HTML5 UP "Massively" template from years ago
that live-fetches GitHub repos on every load. It looks dated and only covers GitHub.

The new site should feel as current and well-crafted as the best YC F26 company sites. It has to work
for three kinds of readers at once: possible investors, possible co-founders, and people hiring engineers.
So the home page stays neutral and lets each of them pick a side:

- **Technical**: every project, each with something to look at.
- **Business**: ventures.

The site also tells the personal story behind the work: five cities on two continents, and leadership and
service at college.

**Success:** someone landing cold understands in about ten seconds who Tytus is and what he's built.
They can go deeper on whichever side they care about. Contacting him takes one click from any page.

## 2. Goals, non-goals, anti-goals

**Goals**
- Three pages, each with its own full theme. Moving between them morphs the whole page: the new theme spreads
  out in a circle from where you clicked.
- An interactive 3D globe of the five places he's lived, connected by journey arcs.
- All 38 projects. Each has a visual: a real image where one exists, otherwise a drawing made for that project
  or its category. Each opens its repo, a playable game, or a details panel.
- Hex, UNO and Hangman playable in the page.
- The browser Back button always returns to the exact page, filter and scroll position.
- A contact block on every page, plus a "Get in touch" button in the nav.

**Non-goals (v1)**
- A writing or blog section. He doesn't want to come across as a writer, and some posts aren't out yet.
- A dark/light toggle. The three themes are the theme system.
- Analytics, a CMS, i18n, or a personal intro paragraph (he may add one later).
- Hex difficulty levels. They were offered but not requested.

**Anti-goals (a failure even if it works)**
- Looking like Theoros or Daedal Studio. Their sites are a quality bar, not a look.
- Copy that sounds robotic, inflated, or untrue. Specifically: no "print partners", no km-travelled stat,
  no programming-languages count, no Daedal quote.
- Leaking unreleased Substack posts, or the current startup's name.
- Showing a home address.

## 3. Constraints

- **Hosting:** GitHub Pages at `https://tfelbor.github.io/portfolio-website/`, so every URL needs the
  `/portfolio-website` base path. Pages currently serves `master` from the repo root in legacy mode.
  - **Launch step:** switch Pages to "GitHub Actions" and add a deploy workflow. This changes repo settings,
    so ask Tytus before doing it.
- **Repo:** `TFelbor/portfolio-website`. It's a fork, and its `upstream` remote points at bloominstituteoftechnology. Ignore that remote.
- **Fully static.** No server, and no runtime GitHub API calls.
- Must work on phones (from 360px wide) and respect `prefers-reduced-motion`.

## 4. Approaches considered

How the theme switching works (Tytus picked the first):
1. **Separate pages + cross-document View Transitions (chosen).** Real routes `/`, `/technical/` and
   `/business/`, each with its own theme, and the browser's View Transitions API morphing between them.
   - Pros: Back/forward, deep links and scroll restoration come free from the browser, and every page is
     plain static HTML.
   - Cons: browsers without cross-document View Transitions (Firefox at the time of writing) get a plain page swap.
2. **Scroll-driven theme shift on one long page.** Cheaper, but it isn't "clicking into" a section, and
   history doesn't carry a theme.
3. **Single-page app with a theme state.** Smooth transitions everywhere, but heavier, and the back button
   and deep links have to be rebuilt by hand. The mockup took this route, and the back-button problem Tytus
   hit there is why the real build uses separate pages.

**Stack (my call):** Astro, static output, deployed to GitHub Pages via Actions.
- Astro sends no JavaScript by default, so the generated project visuals render as inline SVG at build time.
- Only the globe, the tickers, the filters, the dialogs and the games ship client JS.

## 5. Information architecture

| Route | Theme | Sections |
|---|---|---|
| `/` | Home | Hero (rotating lines) → 01 Origins (globe + timeline) → 02 Work (three doors) → 03 Beyond the work → Contact |
| `/technical/` | Tech | Header + stats → Featured (6) → Index (all 38, filterable) → Contact |
| `/business/` | Business | Header + stats → Daedal Studio → What we gave away → current venture card → Contact |

Nav on every page: name (links home) · Home · Tech · Business (the label is "Tech"; the URL stays `/technical/`) · "Get in touch" button (scrolls to the
contact block on the current page, without changing the route).

## 6. Design system

The three themes are CSS custom-property sets, chosen by `data-world` on `<html>`. Values come from the mockup:

| Token | Home | Technical | Business |
|---|---|---|---|
| bg | `#F4F3EF` | `#0A0B0D` + 22px dot grid | `#F2ECE1` |
| ink | `#121212` | `#E7E9EC` | `#1B1714` |
| mute | `#6B6A66` | `#858B94` | `#73685C` |
| line | `#DEDCD5` | `#1F2329` | `#DCD2C2` |
| card | `#FBFAF7` | `#0F1115` | `#F8F4EC` |
| accent | `#2B4BEE` | `#B8F34A` | `#7A2430` |
| display font | Instrument Serif 400 | JetBrains Mono 500, tight tracking | Newsreader 400 |

**Fonts:**
- Body is Inter everywhere. Mono labels are JetBrains Mono, uppercase, 11.5px, tracking .08em.
- Self-host all four fonts with `@fontsource` packages, Latin subset, `font-display: swap`. My call, for
  speed and privacy.

**Shared patterns:**
- A floating, blurred, sticky nav with 10px radius.
- Hairline borders, 12–14px card radius.
- Numbered mono section labels ("01 · Origins").
- The easing curve `cubic-bezier(.2,.7,.2,1)`.

**Theme morph:**
- Turn on cross-document transitions with `@view-transition { navigation: auto; }`.
- On click, store the pointer position in `sessionStorage`. On `pagereveal`, set it as `--x/--y` and run the
  circle clip-path reveal on `::view-transition-new(root)` (0.9s).
- Back/forward and keyboard navigation reveal from the centre.
- Skip the animation under reduced motion.

## 7. Home page

**Hero:**
- Top row: a status label "Tytus Felbor · Stockholm · KTH" with a green dot, and "Engineer & founder" on the right.
- Two rotating lines, each with a chip on the left. Each phrase slides up every 2.8s, and the second line
  runs 1.4s behind the first.
  - Tech line, in order: (AI) Spiking neural networks. · (ROBOTICS) Gesture-driven robots. · (AI) Deep
    reinforcement learning. · (AI) AI agents that open pull requests. · (TECH) Autonomous systems. ·
    (AI) Multi-agent finance systems. · (AI) Embedded AI.
  - Business line, in order: (BUSINESS) An EIT Digital–backed startup. · (BUSINESS) A team across three
    countries. · (IMPACT) $2,500 for the Boys & Girls Club. · (BUSINESS) 28DIGITAL / EIT Digital VIP. ·
    (IMPACT) Grant-making with real money. · (BUSINESS) A sports-broadcast startup.
  - Business phrases are italic and muted. Tech chips (AI, TECH, ROBOTICS) use the accent colour.
  - **A phrase must never be clipped.** Any phrase wider than its row shrinks to fit, recalculated on resize
    and once the fonts have loaded. On phones the phrases wrap instead. Daedal is described as a startup,
    never a studio, though its name stays "Daedal Studio".
  - Under reduced motion, show the first phrase of each line, static.
- Under the lines: a "Get in touch" button plus LinkedIn, GitHub and Substack icon buttons. No intro paragraph.

**01 · Origins.** Heading "Where the perspective comes from". Side text: "Five cities on two continents. Each
move changed what I build, who I build it with and how I think about it."
- Left: the globe canvas, with stats on top ("5 cities · 4 countries · 4 languages"; spoken languages: English, Polish, Spanish, French) and a hint at the bottom ("Drag to
  rotate · click a city").
- Right: the timeline list. Clicking a row turns the globe to that city. Clicking a city on the globe
  highlights its row.
  1. Poznań, 2002–18: Poland · where it started
  2. Pottstown, 2018–21: Pennsylvania · The Hill School
  3. Geneva, 2021–25: New York · Hobart and William Smith · BA Computer Science, minor in Art History ·
     President, Phi Sigma Kappa · D-III squash
  4. Nice, 2025–26: France · Polytech Nice-Sophia · M.Sc. Robotics, EIT Digital year 1
  5. Stockholm, 2026– (NOW badge): Sweden · KTH · M.Sc. Autonomous Systems · co-founding
- Logos sit at the right end of each row, hidden until the row is hovered or focused, and always shown for the
  selected row (on phones: selected row only, in a reserved line, so nothing shifts). Muted: greyscale, reduced
  opacity, multiply blend. Pottstown: The Hill School. Geneva: Hobart and William Smith Colleges. Nice:
  Polytech Nice-Sophia + 28DIGITAL. Stockholm: KTH + 28DIGITAL. Poznań: none. Credits in the README.

**Globe.** Port `globe.js` from the mockup:
- Canvas 2D in custom orthographic 3D. Land is drawn as dots, sampled from world-atlas `land-110m`
  rasterised to a 1440×720 offscreen canvas. Shapes that cross the 180° meridian are unwrapped and drawn
  three times, which is the fix for the stripe that used to run across the Pacific.
- Faint graticule lines.
- Lifted great-circle arcs between consecutive cities, dashed in the accent colour, with a light trail
  running along each in turn.
- Numbered labels with a fixed offset direction per city, so they never overlap.
- A pulse ring on the active or hovered city.
- Interaction: drag with momentum, auto-rotate after 2.5s idle, and click a city to turn to it.
  The starting view is about 32°W, so both continents show.
- Bundle `world-atlas/land-110m.json` and `topojson-client` locally; don't use a CDN at runtime.
- Under reduced motion: no auto-rotate and no moving trail. Dragging still works.
- Only start it when it scrolls into view (IntersectionObserver), and pause it when off-screen.

**02 · Work.** Heading "Two sides of the work". Three equal cards, 420px min height, 30px padding:
- **Engineering** (always dark): a mini terminal listing a few repos, a short description, "38 projects · 3
  co-authored" (computed from the data), and an arrow to `/technical/`.
- **Ventures** (always paper): a three-line ledger, a short description, "3 chapters", and an arrow to `/business/`.
- **More coming soon:** greyscale, hatched, dashed border, `aria-disabled`, not-allowed cursor, no hover lift,
  lock icon, "Not open yet", content at the bottom. Not focusable and not a link.

**03 · Beyond the work.** Heading "Leadership, service, sport". Side text: "What four years at Hobart and
William Smith looked like outside the classroom." Four columns: label, big figure, one line each:
- Leadership 2022–25: Treasurer, then president. A large faint Phi Sigma Kappa badge sits behind the text.
- Service Oct 2024: $2,500+. "Raised by the whole chapter for the Boys & Girls Club through our Turkey Trot,
  during my year as president."
- Philanthropy Spring 2025: Real grants (RCOL 159, *Nonprofit, Philanthropy & Impact*)
- Sport · Hobart: NCAA D-III squash. "Played for the Hobart squash team in my freshman and senior years."
  A faint line-drawn squash racket and ball sits behind the text.

The watermarks are decorative (`aria-hidden`, about 7% opacity, cropped by the column edge).

Leave out the chapter's name: Tytus said "Trident", but his records say "Psi Triton".

## 8. Technical page

- **Header:** "← home", the heading `Engineering_`, and one line of intro: "Robotics, reinforcement learning,
  spiking networks, AI agents and the algorithms underneath them. Cards open the repo, a playable game, or the
  coursework details." (The mockup's "Every card opens the repository" is out of date.)
- **Stats row:** projects (computed), 3 co-authored, 1 paper in progress. No programming-languages count.
- **Featured** (2 columns, visual ratio 16:8.4):
  - SNN vs ANN (co-author, paper)
  - RL adaptive cruise control (co-author, coursework)
  - TurtleBot3 gesture control
  - AI financial agent
  - Daedal parametric engine
  - Robotic arm FK/IK
- **Index:** all 38 projects, featured ones included, in 3 columns with 16:9 visuals. Filter chips with counts:
  All · AI & ML · Reinforcement learning · Robotics · Algorithms · Data · Tools · Apps & games · Coursework ·
  Co-authored.
  - Coursework matches the `course` field, not the category.
  - The filter lives in the query string (`/technical/?f=robotics`) via `history.replaceState`, so reloads,
    deep links and Back keep it.
- **Cards:** visual, title, the owner `@handle` for co-authored repos, a one-line description and tags.
  - Language tags show a GitHub-style colour dot. A fork tag is dashed.
  - Badges in the accent colour: Co-author, Coursework.
  - No "Pinned" tag.
  - A card opens in one of three ways:
    - Repo link, in the same tab, so Back returns here.
    - **Play** (games): opens a `<dialog>` with the game.
    - **Details** (coursework without a repo): opens a `<dialog>` with an image or drawing, title, course and description.
- **Project data:** a typed `src/data/projects.ts`. The mockup's `projects.js` is the source for every entry,
  its copy, category, tags, `course` and visual.
- **Visuals:**
  - Bespoke drawings: snn, acc, turtle (hand landmarks → robot; no photo of Tytus), fin, box (zoomed out,
    labels clear), arm (a real CCD run that ends on the target), sysmod, dctrl, pylabs, compass, td3.
  - Per category, seeded from the title: ai (lighter inactive connections), robotics, algo, data, tools, apps, course.
  - Port these as build-time Astro/TS functions that output inline SVG.
  - Real images through `astro:assets`: 3D machine vision (`cv`), Embedded AI GNG (`gng`), gradient-free
    optimisation (`opt`), ROS PX100 (`ros`). The source files are in the mockup's `img/` folder.
  - Never use `turtle.jpg`, `sysmod.jpg` or `dc.jpg`.
- **No text may overlap or spill out of any visual**, at every card size from 320px to 600px wide.

## 9. Games

All three run in the page, styled with the current theme, inside the dialog.
- **Hex.** Port `hex.js` from the mockup:
  - 7×7 board. You play lime, top to bottom, and move first. The AI plays white, left to right.
  - The AI tries every empty cell. For each, it measures both players' n-completion distance with a 0-1 BFS
    (own stones cost 0, empty cells 1, the opponent's stones block), and keeps the cell that maximises
    1.05 × your distance − its distance.
  - Ties go towards the centre, with a little jitter.
  - Messages for the turn, a win and a loss, plus "New game".
- **UNO** (based on `simple-uno-javafx`, whose code enforces no rules): you against one bot, with classic
  rules chosen by Tytus.
  - **Deck:** the standard 108 cards. Per colour: one 0, two each of 1–9, two Skip, two Reverse, two Draw Two.
    Plus 4 Wild and 4 Wild Draw Four.
  - **Start:** deal 7 each, then flip the first card to start the discard pile. If it's an action card or a
    Wild, reshuffle it back in and flip again.
  - **A legal play** matches the top card's colour (or the colour a Wild chose) or its number or symbol.
    A Wild is always legal.
  - **Effects:**
    - Skip: the other player loses a turn.
    - Reverse: acts as Skip, since there are only two players.
    - Draw Two: the other player draws 2 and loses a turn.
    - Wild: choose a colour.
    - Wild Draw Four: choose a colour; the other player draws 4 and loses a turn.
    - No stacking, and no challenge on Draw Four.
  - **No legal card:** draw one. If it's legal you may play it straight away; otherwise your turn ends.
    When the draw pile runs out, reshuffle the discards under the top card.
  - **Winning:** an empty hand wins. There's no UNO call.
  - **Bot:** plays its first legal non-Wild card, preferring action cards, and keeps Wilds for when nothing else
    fits. On a Wild it picks the colour it holds most of. It moves after a short delay so you can follow along.
  - **Card copy:** "UNO against a bot, rebuilt for the web with real rules."
  - **Tests:** unit tests for the rules engine (legal plays, each effect, reshuffle, win).
- **Hangman** (port of `hangman-networked-java`): the original has a second player type the word and three hints
  over a server, so the web version is single-player against a built-in word list. That list is new content.
  - About 40 tech, robotics and AI words, each with one hint (my call).
  - 6 wrong guesses allowed (the README's number).
  - A correct letter fills every occurrence and costs nothing; a wrong letter costs one guess.
  - On-screen keyboard plus physical keys.
- **Keyboard:** each game playable by keyboard (arrow keys to move, Enter to place or pick). Escape closes the dialog.

## 10. Business page

- **Header:** "← Home", heading "Ventures". No subtitle.
- **Stats row:**
  - 9 mo: idea to the end of the EIT Digital VIP
  - 3: founders, 3 countries
  - 129: merged PRs, 30 written by AI agents
  - 4: open-source releases
- **Daedal Studio** (Feb–Nov 2026, Co-founder & CEO): the paragraph from the mockup. It covers the custom-fit
  3D-printed organizers accurate to 0.05 mm, the Prompt2Print → parametric pivot, Tytus running operations,
  pitching, outreach and legal across three people in three countries, and selection for the 28DIGITAL /
  EIT Digital Venture Incubation Programme (VIP) 2026. Links: daedal.studio and the archived codebase. No quote.
- **What we gave away:** four tiles:
  - daedal-studio (Apache 2.0)
  - tcg-dimensions (CC BY 4.0)
  - claude-issue-to-pr-template
  - deck-box-calculator (live at daedal.studio/deck-box-calculator)
- **Current venture card** (sticky on desktop):
  - "Live" dot and "Current venture · Stockholm".
  - Heading "In the works".
  - "Co-founding a sports-broadcasting startup. Name and details when it's ready."
  - A dashed, disabled "Link coming soon" pill.
  - **Never show the name "Theoros".**

## 11. Contact (every page)

- **Headline:** "Building something? / Let's talk." with Email me (mailto) and Copy email, which shows "Copied" for 1.6s.
- **Rows:**
  - Email: tytus.felbor@icloud.com
  - Phone: +48 515 426 660 (`tel:` link)
  - LinkedIn: in/tytusfelbor
  - GitHub: TFelbor
  - Substack: @tytusfelbor
- **Footer:** just "Based in Stockholm". No ©, no coordinates, no address.

## 12. Quality bar

- **Accessibility:**
  - Semantic landmarks; one `h1` per page.
  - Visible focus rings.
  - Globe canvas labelled; the timeline list is the accessible way to the same information.
  - Dialogs use `<dialog>` with focus return.
  - Contrast AA in all three themes.
  - Every animation (tickers, globe, theme morph, card hover) respects reduced motion.
- **Performance:**
  - Lighthouse (mobile) ≥ 90 for performance, accessibility and best practices on all three pages.
  - Images as AVIF/WebP with set sizes.
  - Globe and games load lazily.
- **SEO and sharing:**
  - Title and description per page.
  - Open Graph tags with one share image, 1200×630, generated from the home hero.
  - Canonical URLs.
- **Old site:**
  - Delete the Massively template, `portfolio_components/`, the jQuery assets and `github-integration.js`.
    They stay in git history.
  - Keep `README.md`, updated with the new stack and how to run it.

## 13. Left to the builder

- Astro project layout, component split, and how the theme tokens are wired (CSS file per world vs. one file).
- Whether visuals are Astro components or TS string generators. The output must be inline SVG.
- Test setup. Expected: `astro check` and `astro build` must pass, plus a small Playwright smoke test that
  loads each route, moves between pages, applies a filter, follows an external link and comes Back to the
  same filter and scroll position, and opens and plays one Hex move.
- Exact responsive breakpoints, as long as nothing breaks from 360px to 1440px+.
- UNO and Hangman look and feel, within the Technical theme.

## 14. Calls I made (check these)

- Astro + GitHub Actions deploy, with self-hosted fonts.
- Real routes instead of the mockup's hash routing.
- Hex stays at one difficulty for v1.
- Single-player Hangman with a new built-in word list of about 40 words, one hint each, and 6 wrong guesses.
- How the UNO bot plays (Tytus picked classic rules; the bot's strategy is mine).
- One share image generated from the hero.
