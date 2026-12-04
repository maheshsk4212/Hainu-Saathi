import { addDays, format } from 'date-fns'
import {
  addDuration,
  ageRuleDates,
  calfHealth,
  calfMilkRules,
  calfPlanForAge,
  concentrateCheck,
  costPerLitre,
  defaultPrices,
  dryingOffPlan,
  dryOffStartFromAI,
  estimateWeight,
  fodderPlan,
  isSummer,
  parseRange,
  silageSize,
  tmrPlan,
} from './formulas'
import { content } from '../content'

const d = (s: string) => new Date(`${s}T00:00:00`)
const ymd = (x: Date) => format(x, 'yyyy-MM-dd')

describe('parseRange', () => {
  it('reads ranges and single values', () => {
    expect(parseRange('60–65')).toEqual([60, 65])
    expect(parseRange('~30')).toEqual([30, 30])
    expect(parseRange('4.5–5')).toEqual([4.5, 5])
    expect(parseRange(7)).toEqual([7, 7])
  })
  it('rejects text', () => expect(() => parseRange('abc')).toThrow())
})

describe('TMR calculator', () => {
  it('spec test: early stage, 1 cow → ₹453/day with default prices', () => {
    expect(tmrPlan('early', 1).costPerCowDay).toBe(453)
  })
  it.each([
    ['mid', 376],
    ['late', 261.5],
    ['dry', 215.5],
  ] as const)('%s stage, 1 cow → ₹%s/day', (stage, cost) => {
    expect(tmrPlan(stage, 1).costPerCowDay).toBe(cost)
  })
  it('scales amounts and cost with the number of cows; month = 30 days', () => {
    const p = tmrPlan('early', 10)
    expect(p.rows.find((r) => r.id === 'silage')!.kgGroup).toBe(200)
    expect(p.costGroupDay).toBe(4530)
    expect(p.costGroupMonth).toBe(135900)
  })
  it('uses edited prices', () => {
    const prices = { ...defaultPrices(), oil_cake: 50 }
    expect(tmrPlan('early', 1, prices).costPerCowDay).toBe(453 + 4 * 10)
  })
  it('0 cows costs nothing', () => expect(tmrPlan('mid', 0).costGroupDay).toBe(0))
  it('concentrate check: 0.4 kg per litre', () => {
    // early: oil cake 4 + maize 5 = 9 kg fed; 25 L needs 10 kg
    expect(concentrateCheck('early', 25)).toEqual({ fedKg: 9, neededKg: 10, diffKg: -1 })
  })
  it('summer is March to May', () => {
    expect(isSummer(d('2026-03-01'))).toBe(true)
    expect(isSummer(d('2026-05-31'))).toBe(true)
    expect(isSummer(d('2026-06-01'))).toBe(false)
  })
})

describe('weight estimator', () => {
  it('spec test: L=63, G=75 → 537 kg', () => expect(estimateWeight(63, 75).kg).toBe(537))
  it('gives ± 20 kg', () =>
    expect(estimateWeight(63, 75)).toEqual({ kg: 537, low: 517, high: 557 }))
  it('never goes below 0', () => expect(estimateWeight(1, 1).low).toBe(0))
})

describe('silage sizer', () => {
  it('spec test: 10 cows, 1 month, 20 kg → 6 t, 400 ft³', () => {
    const s = silageSize(10, 1, 20)
    expect(s.tonnes).toBe(6)
    expect(s.cubicFeet).toBe(400)
  })
  it('pit under 20 cows, bunker from 20', () => {
    expect(silageSize(19, 1).store).toBe('pit')
    expect(silageSize(20, 1).store).toBe('bunker')
  })
  it('example lengths for 8–10 ft width × 6 ft height', () => {
    const s = silageSize(10, 1, 20) // 400 ft³
    expect(s.examples).toEqual([
      { width: 8, height: 6, length: 8.3 },
      { width: 9, height: 6, length: 7.4 },
      { width: 10, height: 6, length: 6.7 },
    ])
  })
  it('sugar source and Silo Sure per tonne', () => {
    const s = silageSize(10, 1, 20) // 6 t
    expect(s.sugar).toEqual({ sugarcaneKg: 600, dorbKg: 480, maizePowderKg: 390, jaggeryKg: 30 })
    expect(s.siloSure).toEqual({ g: 12, waterL: 12 })
  })
})

describe('fodder planner', () => {
  it('4.5 cows per acre; slips per acre by method', () => {
    const f = fodderPlan(9, d('2026-01-01'))
    expect(f.acres).toBe(2)
    expect(f.slips1).toBe(8000)
    expect(f.slips2).toBe(11600)
    expect([f.yieldLowT, f.yieldHighT]).toEqual([100, 160])
  })
  it('first cut at 90 days, then every 60–65 days', () => {
    const f = fodderPlan(9, d('2026-01-01'), 3)
    expect(ymd(f.cuts[0].from)).toBe('2026-04-01')
    expect(ymd(f.cuts[1].from)).toBe('2026-05-31')
    expect(ymd(f.cuts[1].to)).toBe('2026-06-05')
    expect(ymd(f.cuts[2].to)).toBe('2026-08-09') // 1 Apr + 2 × 65 days
  })
})

describe('calf feed planner', () => {
  it('before day 10: newborn phase, plan starts on day 10', () => {
    expect(calfPlanForAge(3)).toEqual({ phase: 'newborn', ageDays: 3, nextChangeDay: 10 })
  })
  it('day 10–14 uses the first row; day 15 moves to the next', () => {
    expect(calfPlanForAge(10)).toMatchObject({
      phase: 'plan',
      milkAM: 2,
      starterG: 250,
      nextChangeDay: 15,
    })
    expect(calfPlanForAge(14)).toMatchObject({ starterG: 250 })
    expect(calfPlanForAge(15)).toMatchObject({ starterG: 500, nextChangeDay: 30 })
  })
  it('day 60–74: 1.5 L twice a day, 1750 g starter, 200 g grass', () => {
    expect(calfPlanForAge(70)).toMatchObject({
      milkAM: 1.5,
      milkPM: 1.5,
      starterG: 1750,
      grassG: 200,
    })
  })
  it('day 90 is the last plan day; after that the plan has ended', () => {
    expect(calfPlanForAge(90)).toMatchObject({ phase: 'plan', milkAM: 1, nextChangeDay: null })
    expect(calfPlanForAge(91)).toEqual({ phase: 'after', ageDays: 91 })
  })
  it('milk rules: whiteboard by weight band, signboard 1 L per 10 kg', () => {
    expect(calfMilkRules(22)).toEqual({ whiteboardLPerDay: 4, signboardLPerDay: 2.2 })
    expect(calfMilkRules(30)).toEqual({ whiteboardLPerDay: '4.5–5', signboardLPerDay: 3 })
    expect(calfMilkRules(18).whiteboardLPerDay).toBeNull()
  })
  it('calf health: first deworming day 7, disbudding and starter day 10', () => {
    const birth = d('2026-12-01')
    const items = calfHealth(birth, { sex: 'female', crossbred: true }, birth, addDays(birth, 12))
    expect(items.map((i) => [i.id, ymd(i.date)])).toEqual([
      ['calf_first_deworm', '2026-12-08'],
      ['calf_disbudding', '2026-12-11'],
      ['calf_starter', '2026-12-11'],
    ])
  })
  it('calf deworming every 15 days to 3 months, then monthly', () => {
    const birth = d('2026-01-01')
    const dates = ageRuleDates(content.task_rules.animal_age[0], birth, d('2027-01-01')).map((x) =>
      ymd(x.date),
    )
    expect(dates).toEqual(['2026-01-16', '2026-01-31', '2026-02-15', '2026-03-02', '2026-03-17'])
    const monthly = ageRuleDates(content.task_rules.animal_age[1], birth, d('2027-01-01')).map(
      (x) => ymd(x.date),
    )
    expect(monthly).toEqual(['2026-04-01', '2026-05-01', '2026-06-01'])
  })
  it('vaccines: brucellosis only for females, theileriosis only for crossbreds', () => {
    const birth = d('2026-01-01')
    const ids = (o: Parameters<typeof calfHealth>[1]) =>
      calfHealth(birth, o, birth, d('2026-09-01')).map((i) => i.id)
    expect(ids({ sex: 'female', crossbred: true })).toEqual(
      expect.arrayContaining(['brucellosis', 'theileriosis', 'fmd', 'fmd_booster']),
    )
    expect(ids({ sex: 'male', crossbred: false })).not.toEqual(
      expect.arrayContaining(['brucellosis']),
    )
    expect(ids({ sex: 'male', crossbred: false })).not.toContain('theileriosis')
  })
  it('FMD at 4 months, then every 6 months', () => {
    const fmd = content.task_rules.animal_age.find((r) => r.id === 'fmd')!
    expect(ageRuleDates(fmd, d('2026-01-01'), d('2027-06-01')).map((x) => ymd(x.date))).toEqual([
      '2026-05-01',
      '2026-11-01',
      '2027-05-01',
    ])
  })
  it('addDuration handles months, days and hours', () => {
    expect(addDuration(d('2026-01-31'), { m: 1 }).getDate()).toBe(28)
    expect(addDuration(d('2026-01-01'), { h: 12 }).getHours()).toBe(12)
  })
})

describe('drying-off planner', () => {
  it('15 days: feed cut 1–7, once a day 8–11, every other day 12–15, alert on day 15', () => {
    const { days, lowFeedUntil } = dryingOffPlan(d('2026-12-01'))
    expect(days).toHaveLength(15)
    expect(days.slice(0, 7).every((x) => x.kind === 'feed_cut')).toBe(true)
    expect(days.slice(7, 11).every((x) => x.kind === 'milk_once')).toBe(true)
    expect(days.slice(11).map((x) => x.kind)).toEqual(['milk', 'no_milk', 'milk', 'no_milk'])
    expect(days.filter((x) => x.alert).map((x) => x.day)).toEqual([15])
    expect(ymd(days[14].date)).toBe('2026-12-15')
    expect(ymd(lowFeedUntil)).toBe('2026-12-22')
  })
  it('start from AI date = AI + 228 days', () => {
    expect(ymd(dryOffStartFromAI(d('2026-01-01')))).toBe('2026-08-17')
  })
})

describe('cost per litre', () => {
  const base = { tmrCost: 20000, calfCost: 2000, otherCost: 3000, revenue: 37000 }
  it('cost per litre and profit', () => {
    const r = costPerLitre({ ...base, milkL: 1000 })
    expect(r).toMatchObject({ totalCost: 25000, costPerL: 25, profit: 12000, band: 'green' })
  })
  it('amber within 10% above ₹29.22, red beyond', () => {
    expect(costPerLitre({ ...base, milkL: 800 }).band).toBe('amber') // ₹31.25, within 10% of 29.22 (≤ 32.14)
    expect(costPerLitre({ ...base, milkL: 700 }).band).toBe('red') // ₹35.71
  })
  it('bands at the edges', () => {
    const m = (costPerL: number) =>
      costPerLitre({ tmrCost: costPerL * 100, calfCost: 0, otherCost: 0, revenue: 0, milkL: 100 })
        .band
    expect(m(29.21)).toBe('green')
    expect(m(29.22)).toBe('amber')
    expect(m(32.14)).toBe('amber')
    expect(m(32.15)).toBe('red')
  })
  it('no milk → no cost per litre', () => {
    expect(costPerLitre({ ...base, milkL: 0 }).costPerL).toBeNull()
  })
})
