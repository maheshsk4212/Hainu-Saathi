# Changelog

## 0.6.0 – pictures, charts, quick actions (2026-12-04)

- **Today:** quick-action tiles at the top (heat, AI, calving, milk, treatment, vaccine, add animal, TMR, heat → AI
  timer) and a whole-herd milk card (today, daily average, last 7 days chart).
- **Cow page:** milk line chart for the last 60 days; tap a dot to read it.
- **Learn charts** (numbers from content; the table stays one tap away): feed by stage (stacked bars, tap a stage for
  each feed and ₹/day), fodder crops with pictures and yield bars, milk across a lactation, AI success by hour of heat,
  AI → calving timeline, calf feeding by age, where the money goes (cost/L, price, left per litre), drying-off stages.
- **Shed:** new top view (two pole bays, cows on mats facing the manger, N/S paddocks) and cows drawn to scale in the
  cross-section. Space per cow along the manger is open question 26.
- **Pictures:** original drawings of feeds and fodder crops (TMR tables, legends, fodder list) and a cow on the empty
  herd screen. All offline SVG, no downloads.
- Chart colours checked with a colour-blind validator in light and dark mode.
- The app now checks for a new version whenever it comes back to the screen and every hour (an old offline copy
  could stay for days). Calf growth and heifer ages read "3–6 months" in the chosen language.

## 0.5.0 – Phase 5: Polish + field test (2026-12-04)

- Kannada for all 438 content strings that were missing (drafted by Claude; `docs/missing-kn.md` is now empty).
  `docs/kn-review.csv` lists every Kannada string in the app (1,127; safety text first) for a native speaker;
  `npm run kn:apply docs/kn-review.csv` puts their corrections back. A test checks every Kannada string keeps the
  English numbers (doses, days, prices) and placeholders.
- Sunlight theme (Settings → Screen colours): black on white, ≥ 9:1 text contrast, heavier text, thicker outlines.
  Contrast table in `docs/field-checks.md`.
- One-hand use: Save pinned above the bottom tabs on long forms; round Add button on Herd. Reach audit in
  `docs/field-checks.md`.
- "Add to home screen" guide (Help and Settings): Install button on Android Chrome, steps for Android and iPhone.
- Field-test notes (Settings): write problems/ideas with the screen, mark fixed, share the open list; included in
  backups (database version 2; older backups still restore). Two-week plan: `docs/field-test.md`.
- Playwright smoke tests: onboarding, log heat → AI task, TMR; fail on any console error.
- Netlify: Node 22, no-cache for the service worker/manifest/index, year-long cache for hashed assets, strict
  Content-Security-Policy (same-site only) and security headers. Checked with the smoke tests under the same CSP.

## 0.4.0 – Phase 4: Herd + Today (2026-12-04)

- Herd: add, edit and delete animals (tag, name, breed, sex, status, birth date, weight, notes, photo shrunk
  before saving). List with filters (all, milking, dry, heifers, calves, sold/dead), search and stage label.
- Animal page: stage, age, weight, calvings, days since calving, pregnancy (AI date, check, dry-off, calving due),
  open-heat countdown, record buttons, upcoming tasks and a history timeline (records can be deleted with their tasks).
- Record forms for heat, AI (normal/sexed semen, with the sexed-semen and heifer checks), pregnancy check,
  calving (can add the calf), drying off, milk, weight, vaccine, deworming, illness and treatment.
- Rules engine (`src/features/today/rules.ts`, unit tested): calving → navel, colostrum, partial milking, placenta
  (with "call vet by 24 h"), watch heat, AI window, calf deworming/disbudding/starter (on the calf); AI → repeat
  heat, pregnancy check, start drying off, expected calving; heat → AI time and next heat; age → vaccines and
  deworming; herd → CMT and tick spray; seasonal → summer banner and the HS vaccine task. A positive check closes
  the repeat-heat watch; a negative one removes the dry-off and calving tasks.
- Today: seasonal banner, heat countdowns, missed / today / next 7 days with tick-off, quick record buttons,
  setup-path progress (planning mode or no animals), tip of the day, empty state.
- Heat → AI timer tool (works without a cow; can save the heat to one).
- First-run setup: language, farm name and vet phone, "I have cows" or "I am planning" (can skip; change in Settings).
- Phone reminders (opt-in in Settings): checked when the app opens and every hour while it is open; each task once.
  A web app cannot wake itself without a server, so there are no reminders while the app is closed.
- The UI/UX Pro Max skill is installed locally in `.claude/skills/` (not committed) for design reviews.
- UI/UX pass from its checklist (the spec's colours and fonts are kept): no text under 16 px anywhere (17 places
  fixed); field and choice-button outlines at ≥ 3:1 contrast (new `border-input` token); a two-tone focus ring
  that shows on white, green and dark; focused fields scroll clear of the sticky header and bottom tabs;
  reduced-motion setting respected.

## 0.3.0 – Phase 3: Tools (2026-12-04)

- Seven calculators, all formulas in `src/lib/formulas.ts` with unit tests (incl. the spec's three test cases):
  TMR (stage, cows, editable prices, concentrate check, summer banner), calf feeding (plan by age, both milk rules
  marked unconfirmed, health jobs for the last week and next 30 days), weight by tape (± 20 kg, save to an animal),
  silage sizer (tonnes, volume, bunker/pit, example sizes, sugar source), fodder land (acres, slips, cutting dates),
  drying-off plan (15 days with dates, call-vet alert on day 15), cost per litre (green/amber/red vs ₹29.22,
  saved months, last-12-months history).
- New content: `tools.json` (constants from the spec's formulas) and `task_rules.json` (the spec's task rules,
  used by the calf planner now and the rules engine in phase 4).
- Calculator inputs are remembered between visits. Every number input uses the big −/+ stepper.

## 0.2.0 – Phase 2: Help + Learn (2026-12-04)

- Help hub with call buttons on top; contacts with tap-to-call, long-press or button to copy,
  WhatsApp for Indian mobile numbers only, and email links. "My vet" comes from Settings.
- Remedies list (search) and detail. Every remedy screen shows the first-aid disclaimer and the 1962 / my-vet
  buttons; emergency remedies say "call the vet now" first.
- Symptom checker: tap signs → diseases ranked by matching signs (then share of signs, then seriousness).
  Any emergency in the results shows a red call box. Picked signs stay in the URL, so Back keeps them.
- Disease screen: emergency diseases open on a full call-vet screen; signs and first aid are one tap further.
- Vaccine and deworming schedule with "unconfirmed" badges.
- Learn: 12 sections built from content, search across English and Kannada, bookmarks, steps mode with
  checkboxes (remembered), setup path saved on the phone, and an SVG shed cross-section with tappable dimensions.
- Content: a few English text fields wrapped so they can get Kannada (shed roof, oil-cake names, lactation milk,
  calf growth targets). No numbers changed.

## 0.1.0 – Phase 1: Foundation (2026-12-04)

- Vite + React 18 + TypeScript + Tailwind + vite-plugin-pwa (Workbox precache) + i18next + Dexie + Zustand.
- Design tokens in `tailwind.config.ts` (light + dark), bundled Inter and Noto Sans Kannada subsets (no CDNs).
- Layout: header with language toggle (ಕನ್ನಡ / EN), settings, red Emergency button on every screen
  (call sheet: 1962 and "my vet"); bottom tabs Today, Herd, Tools, Learn, Help (placeholders for later phases).
- Content: 17 JSON files from the spec with zod schemas, validated at load and in tests.
  R3's eye-drop instruction is left out (build rule).
- Settings: language, screen colours, farm details, milk price, vet contact, reminders on/off,
  backup export (share sheet or download) and import (validated, replaces all data), about, content version.
- IndexedDB schema v1: farm, animals, events, tasks, setupProgress, monthlyRecords.
- Tests: content schema + TMR cost check + safety rules, UI string parity, backup round-trip, app shell.
