# Hainu Saathi – ಹೈನು ಸಾಥಿ

Offline phone app (PWA) for organic dairy farmers. Kannada first, English toggle. Built from `dairy-app-spec.yaml`.

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests
npm run build      # type-check + production build to dist/
npm run preview    # serve the build (service worker active – use this to test offline)
npm run kn:missing # regenerate docs/missing-kn.md
```

- All farm numbers live in `src/content/*.json` (checked by zod schemas in `src/content/schema.ts`).
- UI strings: `src/locales/{kn,en}.json`.
- Open questions: `docs/open-questions.md`. Missing Kannada: `docs/missing-kn.md`.
- Deploy: Netlify (`netlify.toml`).
