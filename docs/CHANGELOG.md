# Changelog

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
