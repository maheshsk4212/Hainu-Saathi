import { endOf, niceMax, rangeOf, roundTop } from './chartMath'
import { herdMilkByDay } from './milk'
import type { FarmEvent } from '../db/db'

describe('chart maths', () => {
  it('reads ranges from content strings', () => {
    expect(rangeOf('25–28')).toEqual([25, 28])
    expect(rangeOf('~30')).toEqual([30, 30])
    expect(rangeOf(24)).toEqual([24, 24])
    expect(rangeOf('10–13 → 5')).toEqual([10, 13])
    expect(rangeOf('0.5–0.75')).toEqual([0.5, 0.75])
    expect(rangeOf(undefined)).toBeNull()
    expect(rangeOf('none')).toBeNull()
  })
  it('reads the end of a "start → end" value', () => {
    expect(endOf('10–13 → 5')).toBe(5)
    expect(endOf('18–20')).toBeNull()
  })
  it('rounds the axis top up to 1, 2, 2.5, 5 × 10ⁿ', () => {
    expect(niceMax(28)).toBe(50)
    expect(niceMax(150)).toBe(200)
    expect(niceMax(2000)).toBe(2000)
    expect(niceMax(4)).toBe(5)
    expect(niceMax(0)).toBe(1)
  })
  it('draws nothing for a zero-height bar', () => {
    expect(roundTop(0, 10, 20, 0, 4)).toBe('')
    expect(roundTop(0, 10, 20, 30, 4)).toMatch(/^M0 40/)
  })
})

describe('herd milk by day', () => {
  const ev = (
    date: string,
    am: number,
    pm: number,
    type: FarmEvent['type'] = 'milk',
  ): FarmEvent => ({
    id: date + am,
    animalId: 'a',
    type,
    date,
    data: { am, pm },
    createdAt: date,
  })
  it('adds AM + PM of every cow per day, last 7 days, zero when nothing recorded', () => {
    const days = herdMilkByDay(
      [
        ev('2026-12-04T07:00', 10, 9),
        ev('2026-12-04T07:10', 8, 7.5),
        ev('2026-12-02T07:00', 11, 0),
        ev('2026-11-20T07:00', 50, 50), // too old
        ev('2026-12-04T09:00', 99, 99, 'heat'), // not milk
      ],
      new Date('2026-12-04T12:00:00'),
    )
    expect(days).toHaveLength(7)
    expect(days.map((d) => d.litres)).toEqual([0, 0, 0, 0, 11, 0, 34.5])
  })
})
