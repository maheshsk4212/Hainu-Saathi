# Changelog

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
