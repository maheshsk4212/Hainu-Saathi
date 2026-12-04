// Writes docs/kn-review.csv: every Kannada string in the app (UI + content) for a native speaker to check.
// Open it in Google Sheets or Excel, fill "kannada_fixed" only where the draft is wrong, then run
//   node scripts/kn-apply.mjs docs/kn-review.csv
// Safety text (remedies, diseases, emergency, vet warnings) is listed first.
import { readFileSync, writeFileSync } from 'node:fs'
import { contentStrings } from './kn-lib.mjs'

const HIGH = /^(remedies|diseases)\.json$|escalate|vet_if|alert|emergency/
const rows = []
for (const s of contentStrings())
  rows.push({
    where: `${s.file}|${s.path}`,
    priority: HIGH.test(s.file) || HIGH.test(s.path) ? 'high' : 'normal',
    english: s.en,
    kannada_draft: s.kn,
  })

const en = JSON.parse(readFileSync('src/locales/en.json', 'utf8'))
const kn = JSON.parse(readFileSync('src/locales/kn.json', 'utf8'))
const walk = (e, k, path) => {
  if (typeof e === 'string')
    return rows.push({
      where: `locales|${path}`,
      priority: /^(emergency|disease|symptoms|remedies)\./.test(path) ? 'high' : 'normal',
      english: e,
      kannada_draft: k ?? '',
    })
  for (const key of Object.keys(e)) walk(e[key], k?.[key], path ? `${path}.${key}` : key)
}
walk(en, kn, '')

rows.sort((a, b) => (a.priority === b.priority ? 0 : a.priority === 'high' ? -1 : 1))
const cell = (v) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)
const head = ['where', 'priority', 'english', 'kannada_draft', 'kannada_fixed', 'reviewer_note']
const csv =
  '\ufeff' + // BOM so Excel opens Kannada correctly
  [head.join(','), ...rows.map((r) => head.map((h) => cell(r[h] ?? '')).join(','))].join('\n') +
  '\n'
writeFileSync('docs/kn-review.csv', csv)
console.log(`docs/kn-review.csv: ${rows.length} strings (${rows.filter((r) => r.priority === 'high').length} high priority)`)
