/**
 * Task rules engine (spec: phase 4). Pure functions: events, ages and the calendar in → tasks out.
 * Every number comes from content/task_rules.json and content/breeding.json.
 * Unit tests: rules.test.ts.
 */
import { addDays, addHours, format, getHours, set, startOfDay } from 'date-fns'
import { content } from '../../content'
import type { L } from '../../content'
import type { Duration } from '../../content/schema'
import type { Animal, FarmEvent, Task } from '../../db/db'
import { addDuration, ageRuleDates, parseRange } from '../../lib/formulas'

/** Task due dates are local date-times, "yyyy-MM-ddTHH:mm": they sort as text, and slice(0, 10) is the day. */
export const taskTime = (d: Date) => format(d, "yyyy-MM-dd'T'HH:mm")
export const taskDay = (t: Pick<Task, 'dueDate'>) => t.dueDate.slice(0, 10)
export const parseTaskTime = (s: string) => new Date(s.length === 10 ? `${s}T00:00` : s)

/** Crossbred breeds (for crossbred-only vaccines). */
export const CROSSBRED: Animal['breed'][] = ['hf_cross', 'jersey_cross']

/** Rule text with no Kannada yet: title_kn is left empty and the UI shows English. */
const titles = (l: L) => ({ title_en: l.en, title_kn: l.kn ?? '' })

export function taskTitle(task: Pick<Task, 'title_en' | 'title_kn'>, lang: 'kn' | 'en') {
  return lang === 'kn' && task.title_kn ? task.title_kn : task.title_en
}

type Rule = {
  id: string
  title: L
  due: Duration
  due_to?: Duration
  for?: 'calf'
  note?: L
  escalate?: L
}

function fromRule(
  event: FarmEvent,
  rule: Rule,
  animalId: string,
  type: Task['type'],
  base: Date,
): Task {
  return {
    id: `${event.id}:${rule.id}`,
    animalId,
    type,
    ruleId: rule.id,
    eventId: event.id,
    dueDate: taskTime(addDuration(base, rule.due)),
    dueTo: rule.due_to ? taskTime(addDuration(base, rule.due_to)) : undefined,
    ...titles(rule.title),
    note_en: rule.note?.en,
    note_kn: rule.note?.kn,
    escalate_en: rule.escalate?.en,
    escalate_kn: rule.escalate?.kn,
    done: false,
    source: 'rule',
  }
}

/* ---------------- Heat → AI ---------------- */

export type HeatPlan = {
  seen: Date
  /** Best AI time (spec: seen morning → AI evening; seen evening → AI next morning). */
  aiAt: Date
  /** Middle third of the heat: the best AI window. */
  windowFrom: Date
  windowTo: Date
  /** Sexed semen: last third of the heat only. */
  sexedFrom: Date
  sexedTo: Date
  heatEnds: Date
  nextHeatFrom: Date
  nextHeatTo: Date
}

/** Morning sightings are those before noon. */
export const NOON = 12
/** Clock times only order the AI task in the list; the screen says "this evening" / "tomorrow morning" (open question 22). */
const MORNING_AI_H = 7
const EVENING_AI_H = 17

export function heatPlan(seen: Date): HeatPlan {
  const b = content.breeding
  const third = b.heat_length_h / 3
  const [cycleLo, cycleHi] = parseRange(b.heat_cycle_days)
  const aiAt =
    getHours(seen) < NOON
      ? set(seen, { hours: EVENING_AI_H, minutes: 0, seconds: 0, milliseconds: 0 })
      : set(addDays(seen, 1), { hours: MORNING_AI_H, minutes: 0, seconds: 0, milliseconds: 0 })
  return {
    seen,
    aiAt,
    windowFrom: addHours(seen, third),
    windowTo: addHours(seen, 2 * third),
    sexedFrom: addHours(seen, 2 * third),
    sexedTo: addHours(seen, b.heat_length_h),
    heatEnds: addHours(seen, b.heat_length_h),
    nextHeatFrom: startOfDay(addDays(seen, cycleLo)),
    nextHeatTo: startOfDay(addDays(seen, cycleHi)),
  }
}

/** Sexed semen is only for cows over the minimum weight with 2–5 calvings (spec: breeding.sexed_semen). */
export function sexedSemenOk(weightKg: number | null, calvings: number) {
  const s = content.breeding.sexed_semen
  const [lo, hi] = parseRange(s.calvings)
  return weightKg !== null && weightKg > s.min_weight_kg && calvings >= lo && calvings <= hi
}

/** Heifer checks before AI: below the breed's minimum weight, or her first heat (skip it). */
export function heiferWarnings(
  animal: Pick<Animal, 'breed' | 'weightKg'>,
  calvings: number,
  heatsSeen: number,
) {
  if (calvings > 0) return []
  const out: ('first_heat' | 'underweight' | 'weight_unknown')[] = []
  if (heatsSeen <= 1) out.push('first_heat')
  const min = (content.breeding.heifer_min_weight_kg as Record<string, number>)[animal.breed]
  if (min !== undefined) {
    if (animal.weightKg === null) out.push('weight_unknown')
    else if (animal.weightKg < min) out.push('underweight')
  }
  return out
}

/** Tasks for a heat: AI at the right time, then watch for the next heat if she does not settle. */
export const HEAT_TITLES = {
  do_ai: { en: 'AI – best time', kn: 'ಕೃತಕ ಗರ್ಭಧಾರಣೆ – ಸರಿಯಾದ ಸಮಯ' },
  next_heat: { en: 'Watch for next heat', kn: 'ಮುಂದಿನ ಬೆದೆ ಗಮನಿಸಿ' },
} satisfies Record<string, L>

function heatTasks(event: FarmEvent): Task[] {
  const p = heatPlan(new Date(event.date))
  const base = {
    animalId: event.animalId,
    type: 'heat',
    eventId: event.id,
    done: false,
    source: 'rule' as const,
  }
  return [
    {
      ...base,
      id: `${event.id}:do_ai`,
      ruleId: 'do_ai',
      dueDate: taskTime(p.aiAt),
      dueTo: taskTime(p.windowTo),
      ...titles(HEAT_TITLES.do_ai),
    },
    {
      ...base,
      id: `${event.id}:next_heat`,
      ruleId: 'next_heat',
      dueDate: taskTime(p.nextHeatFrom),
      dueTo: taskTime(p.nextHeatTo),
      ...titles(HEAT_TITLES.next_heat),
    },
  ]
}

/* ---------------- Event → tasks ---------------- */

/**
 * Tasks an event creates. Calf tasks go to the calf when one was recorded (ctx.calfId), else to the mother.
 * Ids are `${eventId}:${ruleId}`, so logging the same event twice never duplicates a task.
 */
export function eventTasks(event: FarmEvent, ctx: { calfId?: string } = {}): Task[] {
  const r = content.task_rules
  const date = new Date(event.date)
  switch (event.type) {
    case 'calving':
      return r.calving.map((rule) =>
        fromRule(
          event,
          rule,
          rule.for === 'calf' ? (ctx.calfId ?? event.animalId) : event.animalId,
          rule.for === 'calf' ? 'calf' : 'calving',
          date,
        ),
      )
    case 'ai':
      // AI tasks are counted in days from the AI day, not the hour.
      return r.ai.map((rule) => fromRule(event, rule, event.animalId, 'ai', startOfDay(date)))
    case 'heat':
      return heatTasks(event)
    default:
      return []
  }
}

/* ---------------- Age rules ---------------- */

const LIVE: Animal['status'][] = ['calf', 'heifer', 'milking', 'dry']

/** Vaccines and deworming due by age, between `from` and `to` (days). */
export function ageTasks(animal: Animal, from: Date, to: Date): Task[] {
  if (!animal.birthDate || !LIVE.includes(animal.status)) return []
  const birth = startOfDay(new Date(animal.birthDate))
  const crossbred = CROSSBRED.includes(animal.breed)
  const out: Task[] = []
  for (const rule of content.task_rules.animal_age) {
    if (rule.sex && rule.sex !== animal.sex) continue
    if (rule.crossbred_only && !crossbred) continue
    for (const { date, dateTo } of ageRuleDates(rule, birth, to)) {
      if ((dateTo ?? date) < startOfDay(from)) continue
      out.push({
        id: `${animal.id}:${rule.id}:${format(date, 'yyyy-MM-dd')}`,
        animalId: animal.id,
        type: rule.id.startsWith('deworm') ? 'deworm' : 'vaccine',
        ruleId: rule.id,
        dueDate: taskTime(date),
        dueTo: dateTo ? taskTime(dateTo) : undefined,
        ...titles(rule.title),
        note_en: rule.note?.en,
        note_kn: rule.note?.kn,
        unconfirmed: rule.status === 'unconfirmed' || undefined,
        done: false,
        source: 'rule',
      })
    }
  }
  return out
}

/* ---------------- Herd and seasonal rules ---------------- */

/** Whole-herd routines (CMT, tick spray), counted from `anchor` (the day the farm started using the app). */
export function herdTasks(anchor: Date, from: Date, to: Date): Task[] {
  const out: Task[] = []
  const start = startOfDay(anchor)
  for (const rule of content.task_rules.herd) {
    let d = start
    for (let i = 0; d <= to && i < 1000; i++) {
      if (d >= startOfDay(from))
        out.push({
          id: `herd:${rule.id}:${format(d, 'yyyy-MM-dd')}`,
          type: 'herd',
          ruleId: rule.id,
          dueDate: taskTime(d),
          ...titles(rule.title),
          done: false,
          source: 'rule',
        })
      const step =
        rule.for_count !== undefined && rule.then_every && i + 1 >= rule.for_count
          ? rule.then_every
          : rule.every
      d = addDuration(d, step)
    }
  }
  return out
}

/** Seasonal banners showing this month. */
export function seasonalBanners(today: Date): L[] {
  const m = today.getMonth() + 1
  return content.task_rules.seasonal
    .filter((s) => s.banner && s.months.includes(m))
    .map((s) => s.banner!)
}

/** One seasonal task per year, due on the first day of its first month, shown while the season lasts. */
export function seasonalTasks(today: Date): Task[] {
  const y = today.getFullYear()
  const m = today.getMonth() + 1
  return content.task_rules.seasonal
    .filter((s) => s.task && s.months.includes(m))
    .map((s) => {
      const first = Math.min(...s.months)
      const last = Math.max(...s.months)
      return {
        id: `season:${s.id}:${y}`,
        type: 'seasonal',
        ruleId: s.id,
        dueDate: taskTime(new Date(y, first - 1, 1)),
        dueTo: taskTime(new Date(y, last, 0)),
        ...titles(s.task!),
        done: false,
        source: 'rule' as const,
      }
    })
}

/** How far around today the app keeps calendar tasks (age, herd, seasonal) in the database. */
export const WINDOW = { pastDays: 30, futureDays: 60 }

/** All calendar tasks for the window around `today`. Event tasks are made when the event is logged. */
export function calendarTasks(animals: Animal[], farmStart: Date, today: Date): Task[] {
  const from = addDays(startOfDay(today), -WINDOW.pastDays)
  const to = addDays(startOfDay(today), WINDOW.futureDays)
  const herdStart = farmStart > from ? farmStart : from
  const hasHerd = animals.some((a) => LIVE.includes(a.status))
  return [
    ...animals.flatMap((a) => ageTasks(a, from, to)),
    ...(hasHerd ? herdTasks(farmStart, herdStart, to) : []),
    ...seasonalTasks(today),
  ]
}

/* ---------------- Today view ---------------- */

export type TodayBuckets = { overdue: Task[]; today: Task[]; soon: Task[] }

/** Open tasks: overdue (window ended before today), due today (or window open now), next 7 days. */
export function bucketTasks(tasks: Task[], today: Date, soonDays = 7): TodayBuckets {
  const day = format(today, 'yyyy-MM-dd')
  const soonEnd = format(addDays(today, soonDays), 'yyyy-MM-dd')
  const out: TodayBuckets = { overdue: [], today: [], soon: [] }
  for (const t of tasks) {
    if (t.done) continue
    const start = taskDay(t)
    const end = t.dueTo ? t.dueTo.slice(0, 10) : start
    if (end < day) out.overdue.push(t)
    else if (start <= day) out.today.push(t)
    else if (start <= soonEnd) out.soon.push(t)
  }
  const byDue = (a: Task, b: Task) => a.dueDate.localeCompare(b.dueDate)
  out.overdue.sort(byDue)
  out.today.sort(byDue)
  out.soon.sort(byDue)
  return out
}
