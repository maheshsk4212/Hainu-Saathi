import { describe, expect, it } from 'vitest'
import { rawContent } from '../content'
import en from './en.json'
import kn from './kn.json'

/** Numbers in a string, sorted (word order differs between Kannada and English). */
const nums = (s: string) => (s.match(/\d+(?:\.\d+)?/g) ?? []).sort()
const vars = (s: string) => (s.match(/{{\w+}}/g) ?? []).sort()

type Pair = { where: string; en: string; kn: string }

function contentPairs(): Pair[] {
  const out: Pair[] = []
  const walk = (v: unknown, where: string) => {
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      const o = v as Record<string, unknown>
      if (typeof o.en === 'string' && Object.keys(o).every((k) => k === 'en' || k === 'kn')) {
        if (typeof o.kn === 'string') out.push({ where, en: o.en, kn: o.kn })
        return
      }
      for (const [k, x] of Object.entries(o)) walk(x, `${where}.${k}`)
    } else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${where}[${i}]`))
  }
  walk(rawContent, 'content')
  return out
}

function uiPairs(): Pair[] {
  const out: Pair[] = []
  const walk = (e: unknown, k: unknown, where: string) => {
    if (typeof e === 'string') return out.push({ where, en: e, kn: String(k ?? '') })
    for (const key of Object.keys(e as object))
      walk(
        (e as Record<string, unknown>)[key],
        (k as Record<string, unknown>)?.[key],
        `${where}.${key}`,
      )
  }
  walk(en, kn, 'ui')
  return out
}

describe('Kannada keeps every number (doses, days, prices) and placeholder', () => {
  it('content strings', () => {
    const pairs = contentPairs()
    expect(pairs.length).toBeGreaterThan(400)
    const bad = pairs.filter((p) => nums(p.en).join() !== nums(p.kn).join())
    expect(bad).toEqual([])
  })

  it('UI strings', () => {
    const bad = uiPairs().filter(
      (p) => nums(p.en).join() !== nums(p.kn).join() || vars(p.en).join() !== vars(p.kn).join(),
    )
    expect(bad).toEqual([])
  })
})
