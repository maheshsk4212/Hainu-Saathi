import { allSigns, rankDiseases, isEmergency, getDisease } from './symptoms'
import { matchesQuery } from './search'
import { indianMobile, whatsappHref, telHref } from './phone'

describe('symptom checker ranking', () => {
  it('lists each sign once', () => {
    const keys = allSigns().map((s) => s.key)
    expect(new Set(keys).size).toBe(keys.length)
  })

  it('returns nothing when no sign is picked', () => {
    expect(rankDiseases([])).toEqual([])
  })

  it('puts the disease with the most matching signs first', () => {
    const r = rankDiseases(['clots or watery milk', 'less milk', 'high fever'])
    expect(r[0].disease.id).toBe('mastitis')
    expect(r[0].matched).toBe(2)
  })

  it('breaks ties by share of signs, then by seriousness', () => {
    // "high fever" is 1 of 5 HS signs and 1 of 5 theileriosis signs: same share, HS is an emergency.
    const r = rankDiseases(['high fever'])
    expect(r.map((x) => x.disease.id).slice(0, 2)).toEqual(['hs', 'theileriosis'])
  })

  it('milk fever signs rank milk fever first and it is an emergency', () => {
    const r = rankDiseases(['lies down, cannot rise', 'cold ears'])
    expect(r[0].disease.id).toBe('milk_fever')
    expect(isEmergency(r[0].disease)).toBe(true)
  })

  it('finds diseases by id', () => {
    expect(getDisease('fmd')?.name.kn).toBe('ಕಾಲು-ಬಾಯಿ ಜ್ವರ')
    expect(getDisease('nope')).toBeUndefined()
  })
})

describe('search', () => {
  it('matches all words in any order, ignoring case', () => {
    expect(matchesQuery('Feed oil cake dry, never soaked', 'SOAKED oil')).toBe(true)
    expect(matchesQuery('Feed oil cake dry', 'oil wet')).toBe(false)
  })
  it('matches Kannada', () => {
    expect(matchesQuery('ಹಸಿರು ಮೇವು', 'ಮೇವು')).toBe(true)
  })
  it('an empty query matches nothing', () => {
    expect(matchesQuery('anything', '  ')).toBe(false)
  })
})

describe('phone links', () => {
  it('recognises Indian mobiles for WhatsApp', () => {
    expect(indianMobile('+917795693581')).toBe('917795693581')
    expect(indianMobile('98450 12345')).toBe('919845012345')
    expect(whatsappHref('+917795693581')).toBe('https://wa.me/917795693581')
  })
  it('gives no WhatsApp link for landlines and short codes', () => {
    expect(whatsappHref('+912692260148')).toBeNull() // NDDB landline
    expect(whatsappHref('1962')).toBeNull()
  })
  it('tel links keep only digits and +', () => {
    expect(telHref('+91 98450-12345')).toBe('tel:+919845012345')
  })
})
