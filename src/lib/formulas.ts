/**
 * Calculator formulas (spec: tools). Pure functions; every number comes from content/.
 * Unit tests: formulas.test.ts.
 */
import { addDays, addHours, addMonths, differenceInCalendarDays, startOfDay } from 'date-fns'
import { content } from '../content'
import type { AgeRule, Duration } from '../content/schema'
import { IngredientKey } from '../content/schema'

export const round = (n: number, dp = 2) => Math.round(n * 10 ** dp) / 10 ** dp

/** "60–65" → [60, 65]; "~30" → [30, 30]; "4.5–5" → [4.5, 5]. */
export function parseRange(s: string | number): [number, number] {
  if (typeof s === 'number') return [s, s]
  const nums = s
    .replace(/[~<>]/g, '')
    .split(/[–-]/)
    .map((x) => parseFloat(x))
  if (nums.some(Number.isNaN) || !nums.length) throw new Error(`not a range: ${s}`)
  return [nums[0], nums[nums.length - 1]]
}

export function addDuration(date: Date, d: Duration): Date {
  let out = date
  if (d.m) out = addMonths(out, d.m)
  if (d.d) out = addDays(out, d.d)
  if (d.h) out = addHours(out, d.h)
  return out
}

/* ---------------- TMR calculator ---------------- */

export const STAGES = ['early', 'mid', 'late', 'dry'] as const
export type Stage = (typeof STAGES)[number]
export type Prices = Record<IngredientKey, number>

export function defaultPrices(): Prices {
  return { ...content.tmr.prices_rs_per_kg }
}

export type TmrRow = { id: IngredientKey; kgPerCow: number; kgGroup: number; costGroup: number }
export type TmrPlan = {
  rows: TmrRow[]
  costPerCowDay: number
  costGroupDay: number
  costGroupMonth: number
  kgGroup: number
}

/** amount = ration[stage][ingredient] × cows; cost = amount × price. */
export function tmrPlan(stage: Stage, cows: number, prices: Prices = defaultPrices()): TmrPlan {
  const ration = content.tmr.stages[stage]
  const rows = IngredientKey.options.map((id) => {
    const kgGroup = ration[id] * cows
    return { id, kgPerCow: ration[id], kgGroup, costGroup: kgGroup * prices[id] }
  })
  const costPerCowDay = IngredientKey.options.reduce((s, id) => s + ration[id] * prices[id], 0)
  const costGroupDay = costPerCowDay * cows
  return {
    rows,
    costPerCowDay: round(costPerCowDay),
    costGroupDay: round(costGroupDay),
    costGroupMonth: round(costGroupDay * content.tools.days_per_month),
    kgGroup: round(rows.reduce((s, r) => s + r.kgGroup, 0)),
  }
}

/** Oil cake + maize ≈ 0.4 kg per litre of milk (per cow). */
export function concentrateCheck(stage: Stage, milkLPerCow: number) {
  const r = content.tmr.stages[stage]
  const fedKg = r.oil_cake + r.maize_grits
  const neededKg = round(milkLPerCow * content.tmr.concentrate_kg_per_L_milk)
  return { fedKg, neededKg, diffKg: round(fedKg - neededKg) }
}

export const isSummer = (date: Date) => content.tmr.summer_months.includes(date.getMonth() + 1)

/* ---------------- Weight estimator ---------------- */

/** weightKg = round(L × G² / 660), ± 20 kg. L and G in inches. */
export function estimateWeight(lengthIn: number, girthIn: number) {
  const { divisor, plus_minus_kg } = content.tools.weight
  const kg = Math.round((lengthIn * girthIn * girthIn) / divisor)
  return { kg, low: Math.max(0, kg - plus_minus_kg), high: kg + plus_minus_kg }
}

/* ---------------- Silage sizer ---------------- */

export function silageSize(
  cows: number,
  months: number,
  kgPerCowPerDay: number = content.silage.default_kg_per_cow_per_day,
) {
  const s = content.silage
  const tonnes = round((cows * kgPerCowPerDay * content.tools.days_per_month * months) / 1000)
  const cubicFeet = round((tonnes * 1000) / s.density_kg_per_cuft, 0)
  const store: 'bunker' | 'pit' = cows >= s.bunker_min_cows ? 'bunker' : 'pit'
  const h = content.tools.silage_sizer.example_height_ft
  const examples = content.tools.silage_sizer.example_widths_ft.map((width) => ({
    width,
    height: h,
    length: round(cubicFeet / (width * h), 1),
  }))
  const t = s.sugar_per_tonne
  return {
    tonnes,
    cubicFeet,
    store,
    examples,
    sugar: {
      sugarcaneKg: round(tonnes * t.sugarcane_kg),
      dorbKg: round(tonnes * t.dorb_kg),
      maizePowderKg: round(tonnes * t.maize_powder_kg),
      jaggeryKg: round(tonnes * t.plus_jaggery_kg),
    },
    siloSure: {
      g: round(tonnes * s.silo_sure.g_per_tonne),
      waterL: round(tonnes * s.silo_sure.water_L_per_tonne),
    },
  }
}

/* ---------------- Fodder planner ---------------- */

export function fodderPlan(cows: number, plantingDate: Date, cuts = 5) {
  const f = content.fodder
  const acres = round(cows / f.cows_per_fodder_acre)
  const [gapLo, gapHi] = parseRange(f.cut_interval_days)
  const [yLo, yHi] = parseRange(f.planning_yield_t_acre)
  const first = addDays(plantingDate, f.first_cut_days)
  return {
    acres,
    slips1: Math.ceil(acres * f.slips_per_acre.method1),
    slips2: Math.ceil(acres * f.slips_per_acre.method2),
    yieldLowT: round(acres * yLo, 1),
    yieldHighT: round(acres * yHi, 1),
    cuts: Array.from({ length: cuts }, (_, i) => ({
      n: i + 1,
      from: addDays(first, gapLo * i),
      to: addDays(first, gapHi * i),
    })),
  }
}

/* ---------------- Calf feed planner ---------------- */

export const ageInDays = (birth: Date, today: Date) =>
  differenceInCalendarDays(startOfDay(today), startOfDay(birth))

type PlanRow = {
  fromDay: number
  toDay: number
  milkAM: number
  milkPM: number
  starterG: number
  grassG: number
}

export function calfPlanRows(): PlanRow[] {
  return Object.entries(content.calf.plan)
    .map(([range, [milkAM, milkPM, starterG, grassG]]) => {
      const [fromDay, toDay] = parseRange(range)
      return { fromDay, toDay, milkAM, milkPM, starterG, grassG }
    })
    .sort((a, b) => a.fromDay - b.fromDay)
}

export type CalfToday =
  | { phase: 'newborn'; ageDays: number; nextChangeDay: number }
  | ({ phase: 'plan'; ageDays: number; nextChangeDay: number | null } & PlanRow)
  | { phase: 'after'; ageDays: number }

/** Ranges share their edges ("10–15", "15–30"): a day belongs to the range it starts; the last range includes its end. */
export function calfPlanForAge(ageDays: number): CalfToday {
  const rows = calfPlanRows()
  const first = rows[0]
  const last = rows[rows.length - 1]
  if (ageDays < first.fromDay) return { phase: 'newborn', ageDays, nextChangeDay: first.fromDay }
  if (ageDays > last.toDay) return { phase: 'after', ageDays }
  const idx = rows.findIndex(
    (r, i) => ageDays >= r.fromDay && (ageDays < r.toDay || i === rows.length - 1),
  )
  const row = rows[idx]
  return {
    phase: 'plan',
    ageDays,
    ...row,
    nextChangeDay: idx < rows.length - 1 ? rows[idx + 1].fromDay : null,
  }
}

/** Both calf milk rules (both unconfirmed). Whiteboard has no value under 20 kg. */
export function calfMilkRules(weightKg: number) {
  const wb = content.calf.milk_rules.whiteboard
  const [lo] = parseRange('20–25')
  const whiteboard = weightKg > 25 ? wb['>25kg'] : weightKg >= lo ? wb['20–25kg'] : null
  return { whiteboardLPerDay: whiteboard, signboardLPerDay: round(weightKg / 10, 1) }
}

export type HealthItem = {
  id: string
  title: AgeRule['title']
  date: Date
  dateTo?: Date
  status?: string
  note?: AgeRule['note']
}

/** All dates a rule falls on, from birth up to `until`. */
export function ageRuleDates(
  rule: AgeRule,
  birth: Date,
  until: Date,
): { date: Date; dateTo?: Date }[] {
  const out: { date: Date; dateTo?: Date }[] = []
  const push = (date: Date, dateTo?: Date) => date <= until && out.push({ date, dateTo })
  if (rule.at) {
    const first = addDuration(birth, rule.at)
    push(first, rule.at_to ? addDuration(birth, rule.at_to) : undefined)
    if (rule.then_every && !rule.once) {
      for (
        let d = addDuration(first, rule.then_every), i = 0;
        d <= until && i < 200;
        d = addDuration(d, rule.then_every), i++
      )
        push(d)
    }
    return out
  }
  if (rule.every) {
    const start = addDuration(birth, rule.from ?? { d: 0 })
    const end = rule.to ? addDuration(birth, rule.to) : until
    // From birth, the first dose is one interval later (a newborn is not dosed on day 0).
    let d = start.getTime() === birth.getTime() ? addDuration(start, rule.every) : start
    for (let i = 0; d < end && d <= until && i < 400; d = addDuration(d, rule.every), i++) push(d)
  }
  return out
}

/** Calf health items (calving rules for the calf + age rules) between `from` and `to`. */
export function calfHealth(
  birth: Date,
  opts: { sex?: 'female' | 'male'; crossbred?: boolean },
  from: Date,
  to: Date,
): HealthItem[] {
  const r = content.task_rules
  const items: HealthItem[] = []
  for (const rule of r.calving.filter((x) => x.for === 'calf')) {
    items.push({
      id: rule.id,
      title: rule.title,
      date: addDuration(birth, rule.due),
      note: rule.note,
    })
  }
  for (const rule of r.animal_age) {
    if (rule.sex && opts.sex && rule.sex !== opts.sex) continue
    if (rule.sex && !opts.sex) continue
    if (rule.crossbred_only && !opts.crossbred) continue
    for (const { date, dateTo } of ageRuleDates(rule, birth, to)) {
      items.push({
        id: rule.id,
        title: rule.title,
        date,
        dateTo,
        status: rule.status,
        note: rule.note,
      })
    }
  }
  return items
    .filter((i) => (i.dateTo ?? i.date) >= startOfDay(from) && i.date <= to)
    .sort((a, b) => a.date.getTime() - b.date.getTime())
}

/* ---------------- Drying-off planner ---------------- */

export type DryDay = {
  day: number
  date: Date
  kind: 'feed_cut' | 'milk_once' | 'milk' | 'no_milk' | 'low_feed'
  alert?: boolean
}

/** 15-day plan: days 1–7 cut feed, 8–11 milk once a day, 12–15 every other day; then one week of low feed. */
export function dryingOffPlan(start: Date): { days: DryDay[]; lowFeedUntil: Date } {
  const days: DryDay[] = []
  for (let day = 1; day <= 15; day++) {
    const date = addDays(start, day - 1)
    const kind: DryDay['kind'] =
      day <= 7 ? 'feed_cut' : day <= 11 ? 'milk_once' : (day - 12) % 2 === 0 ? 'milk' : 'no_milk'
    days.push({ day, date, kind, alert: day === 15 })
  }
  return { days, lowFeedUntil: addDays(start, 15 + 7 - 1) }
}

export const dryOffStartFromAI = (aiDate: Date) =>
  addDays(aiDate, content.breeding.dry_off_after_ai_days)

/* ---------------- Cost per litre ---------------- */

export type MonthInput = {
  tmrCost: number
  calfCost: number
  otherCost: number
  milkL: number
  revenue: number
}
export type Band = 'green' | 'amber' | 'red'

export function costPerLitre(m: MonthInput, benchmark: number = content.economics.cop_rs_per_L) {
  const totalCost = round(m.tmrCost + m.calfCost + m.otherCost)
  const costPerL = m.milkL > 0 ? round(totalCost / m.milkL) : null
  const profit = round(m.revenue - totalCost)
  const amberMax = benchmark * (1 + content.tools.cost_per_litre.amber_within_pct / 100)
  const band: Band | null =
    costPerL === null
      ? null
      : costPerL < benchmark
        ? 'green'
        : costPerL <= amberMax
          ? 'amber'
          : 'red'
  return { totalCost, costPerL, profit, band, benchmark }
}
