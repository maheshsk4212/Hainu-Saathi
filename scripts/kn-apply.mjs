// Apply Kannada to content and UI strings.
//   node scripts/kn-apply.mjs drafts.json         { "file.json|path": "ಕನ್ನಡ", ... }  (only fills missing kn)
//   node scripts/kn-apply.mjs docs/kn-review.csv  reviewer's sheet: rows with "kannada_fixed" replace the draft
// Every Kannada string must keep exactly the numbers of the English (checked; the row is skipped otherwise).
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { CONTENT_DIR, getAt, isL, numbersIn } from './kn-lib.mjs'

const src = process.argv[2]
if (!src) throw new Error('usage: node scripts/kn-apply.mjs <drafts.json | review.csv>')

/** Minimal CSV reader (quoted fields, "" escapes, newlines inside quotes). */
export function parseCsv(text) {
  const rows = []
  let row = [], field = '', q = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (q) {
      if (c === '"' && text[i + 1] === '"') (field += '"'), i++
      else if (c === '"') q = false
      else field += c
    } else if (c === '"') q = true
    else if (c === ',') row.push(field), (field = '')
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++
      row.push(field), rows.push(row), (row = []), (field = '')
    } else field += c
  }
  if (field || row.length) row.push(field), rows.push(row)
  const [head, ...rest] = rows.filter((r) => r.some(Boolean))
  return rest.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])))
}

const review = src.endsWith('.csv')
const updates = review
  ? parseCsv(readFileSync(src, 'utf8'))
      .filter((r) => r.kannada_fixed.trim())
      .map((r) => ({ where: r.where, kn: r.kannada_fixed.trim() }))
  : Object.entries(JSON.parse(readFileSync(src, 'utf8'))).map(([where, kn]) => ({ where, kn }))

const sortNums = (s) => numbersIn(s).split(' ').sort().join(' ')
const files = new Map()
const load = (f) => files.get(f) ?? files.set(f, JSON.parse(readFileSync(f, 'utf8'))).get(f)
let applied = 0
const skipped = []

for (const { where, kn } of updates) {
  const [file, path] = where.split('|')
  if (file.startsWith('locales/')) {
    // UI string: "locales|a.b.c" (kn.json only; en.json is the source)
    const knFile = load('src/locales/kn.json'), enFile = load('src/locales/en.json')
    const keys = path.split('.')
    const en = keys.reduce((o, k) => o?.[k], enFile)
    if (typeof en !== 'string') { skipped.push(`${where}: no such UI string`); continue }
    if (sortNums(en) !== sortNums(kn)) { skipped.push(`${where}: numbers differ from English`); continue }
    keys.slice(0, -1).reduce((o, k) => o[k], knFile)[keys.at(-1)] = kn
    applied++
    continue
  }
  const full = join(CONTENT_DIR, file)
  const node = getAt(load(full), path)
  if (!isL(node)) { skipped.push(`${where}: no such content string`); continue }
  if (!review && node.kn) continue // drafts never overwrite existing Kannada
  if (sortNums(node.en) !== sortNums(kn)) { skipped.push(`${where}: numbers differ from English`); continue }
  node.kn = kn
  applied++
}

for (const [f, data] of files) writeFileSync(f, JSON.stringify(data, null, 2) + '\n')
console.log(`applied ${applied}, skipped ${skipped.length}`)
for (const s of skipped) console.log('  skipped', s)
