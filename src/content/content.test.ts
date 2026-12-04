import { content, parseContent, rawContent } from '.'
import { IngredientKey } from './schema'

const allText = (v: unknown): string[] =>
  typeof v === 'string'
    ? [v]
    : Array.isArray(v)
      ? v.flatMap(allText)
      : v && typeof v === 'object'
        ? Object.values(v).flatMap(allText)
        : []

describe('content', () => {
  it('every content file passes its schema', () => {
    expect(() => parseContent(rawContent)).not.toThrow()
  })

  it('rejects a broken file with a clear message', () => {
    const bad = { ...rawContent, tmr: { ...rawContent.tmr, prices_rs_per_kg: { silage: 'three' } } }
    expect(() => parseContent(bad)).toThrow(/content\/tmr\.json is invalid/)
  })

  it.each(['early', 'mid', 'late', 'dry'] as const)(
    'TMR %s ration cost matches the stated cost per day',
    (stage) => {
      const ration = content.tmr.stages[stage]
      const cost = IngredientKey.options.reduce(
        (sum, k) => sum + ration[k] * content.tmr.prices_rs_per_kg[k],
        0,
      )
      expect(cost).toBeCloseTo(ration.costPerDay, 6)
    },
  )

  it('early stage, 1 cow costs ₹453/day with default prices (spec test)', () => {
    expect(content.tmr.stages.early.costPerDay).toBe(453)
  })

  it('every remedy a disease points to exists', () => {
    const ids = new Set(content.remedies.items.map((r) => r.id))
    for (const d of content.diseases.diseases)
      for (const r of d.remedies ?? []) expect(ids).toContain(r)
  })

  it('every TMR ingredient has a label', () => {
    for (const k of IngredientKey.options) expect(content.tmr.ingredients[k]?.en).toBeTruthy()
  })
})

describe('safety: removed instructions never appear (build rule)', () => {
  const remedyText = allText(rawContent.remedies).join('\n').toLowerCase()
  const everything = allText(rawContent).join('\n').toLowerCase()

  it('no remedy mentions eyes', () => {
    expect(remedyText).not.toMatch(/\beyes?\b|eye-?drop|ಕಣ್ಣು/)
  })

  it('nothing tells the farmer to wait days before calling a vet', () => {
    // e.g. "wait 4 days, then call the vet" or "wait a few days before calling"
    expect(everything).not.toMatch(/wait[^.;\n]*\bdays?\b[^.;\n]*\b(vet|doctor|call)/)
    expect(everything).not.toMatch(/wait[^.;\n]*before call/)
  })

  it('every emergency remedy says to call the vet now', () => {
    for (const r of content.remedies.items.filter((i) => i.severity === 'emergency')) {
      expect(r.give.en.toLowerCase()).toContain('call vet now')
    }
  })
})
