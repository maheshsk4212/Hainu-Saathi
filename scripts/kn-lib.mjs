// Shared helpers for the Kannada scripts: find content strings ({ en, kn? }) and set them by path.
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

export const CONTENT_DIR = 'src/content'
export const isL = (v) =>
  v && typeof v === 'object' && !Array.isArray(v) && typeof v.en === 'string' &&
  Object.keys(v).every((k) => k === 'en' || k === 'kn')

/** Every content string: { file, path, en, kn } (path like "heat_signs[0]" or "sexed_semen.use_in"). */
export function contentStrings() {
  const out = []
  const walk = (file, v, path) => {
    if (isL(v)) return out.push({ file, path: path.slice(1), en: v.en, kn: v.kn ?? '' })
    if (Array.isArray(v)) v.forEach((x, i) => walk(file, x, `${path}[${i}]`))
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(file, x, `${path}.${k}`)
  }
  for (const f of readdirSync(CONTENT_DIR).filter((f) => f.endsWith('.json')).sort())
    walk(f, JSON.parse(readFileSync(join(CONTENT_DIR, f), 'utf8')), '')
  return out
}

/** Resolve "a.b[2].c" inside an object. */
export function getAt(obj, path) {
  return path
    .split(/\.|(?=\[)/)
    .filter(Boolean)
    .reduce((o, k) => (o == null ? o : k.startsWith('[') ? o[Number(k.slice(1, -1))] : o[k]), obj)
}

/** Digits in a string, in order: a translation must keep exactly the same numbers. */
export const numbersIn = (s) => (s.match(/\d+(?:\.\d+)?/g) ?? []).join(' ')
