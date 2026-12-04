# Roadmap – what is left, and ideas from other dairy apps (Dec 2026)

## Still to do (spec phases 1–5)

| # | Item | Who |
| - | ---- | --- |
| 1 | Deploy to Netlify (drag `dist/` to app.netlify.com/drop, or the CLI in README) | You, then Claude runs smoke tests on the link |
| 2 | Native-speaker review of all Kannada (`docs/kn-review.csv`, 188 high-priority rows first), then `npm run kn:apply` | Kannada reviewer |
| 3 | Glossary is empty: fill the ~75 Kannada–English terms from the training notes (`content/glossary.json`) | Trainer notes needed |
| 4 | Answer `docs/open-questions.md` (25 items, e.g. AI clock times, transition stage, herd routine start) | Trainer / vet |
| 5 | Values marked "unconfirmed" – confirm with trainer and remove the badge | Trainer |
| 6 | 2-week field test on one farm, fix list in `docs/field-test.md` | Farmer + you |
| 7 | Fix the "must fix" items from the field test, short second test | Claude |
| 8 | Real phone checks: sunlight readability, one-hand use, offline after install | You, on the farm |

## Ideas from other dairy apps

Apps looked at: 1962 Livestock Owner app (replaced e-Gopala, NDLM / Pashu Aadhaar), Eanifarm, Dairy Farm Pro,
Herd Intel, Dairy Khata, CowMaster, Cowgenic, My Cattle Manager. Their features are from store listings, not tested.

| Feature others have | Hainu Saathi today | Suggestion | Size |
| ------------------- | ------------------ | ---------- | ---- |
| Milk per cow AM/PM with daily/weekly/monthly totals and charts | Milk can be recorded per cow, no totals or chart | Quick "today's milk" screen for all cows at once; herd total; 30-day chart per cow; flag a cow whose milk drops | Medium – **top pick** |
| Income and expenses, milk sales, profit per month | Economics calculator only (planning) | Simple money book: milk sold (L × ₹), feed, vet, AI, other; monthly profit | Medium – **top pick** |
| Pashu Aadhaar (12-digit govt ear tag) | Free-text ear tag | Optional Pashu Aadhaar field; link to the 1962 app for govt records | Small |
| Breeding calendar view | Task list only | Month calendar of heats, AI, checks, calvings | Small–medium |
| Reports to share (vet, bank, dairy) | Backup file only | One-page cow history to share/print | Small–medium |
| Sync across phones / cloud backup | Offline, one phone, manual backup | Optional encrypted backup to Google Drive, or a second phone via file | Large (breaks "data stays on phone") |
| Feed stock | TMR calculator | Silage / cake stock with "days left" warning | Small–medium |
| Milk withdrawal after treatment | Not tracked | "Don't sell milk until" date on a treatment – needs numbers from vet/trainer | Small (data needed) |
| Cattle buy/sell marketplace | – | Out of scope; point to 1962 app / e-Pashu Haat | – |
| Voice input | – | Kannada voice for notes and records (later) | Large |

Spec rule: any new farm number (withdrawal days, prices, yields) goes to `docs/open-questions.md` first – never invented.
