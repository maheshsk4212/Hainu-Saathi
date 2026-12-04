# Hainu Saathi – ಹೈನು ಸಾಥಿ

Offline phone app (PWA) for organic dairy farmers. Kannada first, English toggle. Built from `dairy-app-spec.yaml`.

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests (vitest)
npm run test:e2e   # Playwright smoke tests on the production build (uses installed Chrome)
npm run build      # type-check + production build to dist/
npm run preview    # serve the build (service worker active – use this to test offline)
npm run kn:missing # regenerate docs/missing-kn.md
npm run kn:review  # regenerate docs/kn-review.csv (every Kannada string, for a native speaker)
npm run kn:apply docs/kn-review.csv   # apply the reviewer's "kannada_fixed" column
```

- All farm numbers live in `src/content/*.json` (checked by zod schemas in `src/content/schema.ts`).
- UI strings: `src/locales/{kn,en}.json`. A test checks every Kannada string keeps the English numbers.
- Open questions: `docs/open-questions.md`. Field test: `docs/field-test.md`, `docs/field-checks.md`.

## Smoke tests

`npm run test:e2e` builds, serves on port 4174 and runs `e2e/smoke.spec.ts` (onboarding, heat → AI task, TMR)
at 360 × 800. Any console error fails a test. Without Chrome installed: `npx playwright install chromium`, then
`PW_CHANNEL= npm run test:e2e`. Against a deployed site: `PW_BASE_URL=https://your-site.netlify.app npm run test:e2e`.

## Deploy (Netlify)

`netlify.toml` has the build, SPA routing, cache rules and security headers (no CDNs allowed). Either:

- **Drag and drop:** `npm run build`, then drop the `dist/` folder on https://app.netlify.com/drop, or
- **CLI:** `npx netlify-cli login`, then `npx netlify-cli deploy --build --prod`.

After deploying, open the link on a phone once with internet, then Help → "Put the app on your phone".
