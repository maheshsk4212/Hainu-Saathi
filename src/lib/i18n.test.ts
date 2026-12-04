import en from '../locales/en.json'
import kn from '../locales/kn.json'
import { pick } from './i18n'

const keys = (o: object, prefix = ''): string[] =>
  Object.entries(o).flatMap(([k, v]) =>
    typeof v === 'object' ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`],
  )

const values = (o: object): string[] =>
  Object.values(o).flatMap((v) => (typeof v === 'object' ? values(v) : [v]))

describe('UI strings', () => {
  it('Kannada and English have the same keys', () => {
    expect(keys(kn).sort()).toEqual(keys(en).sort())
  })
  it('no empty strings', () => {
    for (const v of [...values(en), ...values(kn)]) expect(v.trim()).not.toBe('')
  })
  it('Kannada strings are actually Kannada (except the language toggle label)', () => {
    const flat = Object.fromEntries(
      keys(kn).map((k) => [
        k,
        k.split('.').reduce<unknown>((o, p) => (o as Record<string, unknown>)[p], kn),
      ]),
    )
    for (const [k, v] of Object.entries(flat)) {
      if (k === 'header.otherLanguage') continue
      expect(v, k).toMatch(/[ಀ-೿]/)
    }
  })
})

describe('pick()', () => {
  it('uses Kannada when present', () => expect(pick({ en: 'Salt', kn: 'ಉಪ್ಪು' }, 'kn')).toBe('ಉಪ್ಪು'))
  it('falls back to English when Kannada is missing', () =>
    expect(pick({ en: 'Salt' }, 'kn')).toBe('Salt'))
  it('uses English in English mode', () =>
    expect(pick({ en: 'Salt', kn: 'ಉಪ್ಪು' }, 'en')).toBe('Salt'))
})
