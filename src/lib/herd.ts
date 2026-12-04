/**
 * Herd facts worked out from an animal's events (spec: phase 4). Pure functions.
 * Unit tests: src/features/today/rules.test.ts.
 */
import { addDays, differenceInCalendarDays, startOfDay } from 'date-fns'
import { content } from '../content'
import type { Animal, FarmEvent } from '../db/db'
import { parseRange } from './formulas'

export type LactationPhase = (typeof content.breeding.lactation)[number]['phase']

const byDate = (a: FarmEvent, b: FarmEvent) => a.date.localeCompare(b.date)
const last = (events: FarmEvent[], type: FarmEvent['type']) =>
  events
    .filter((e) => e.type === type)
    .sort(byDate)
    .at(-1)

export const calvingsCount = (events: FarmEvent[]) =>
  events.filter((e) => e.type === 'calving').length

/** Days since the last calving (days in milk), or null if she has not calved. */
export function daysInMilk(events: FarmEvent[], today: Date): number | null {
  const c = last(events, 'calving')
  if (!c) return null
  return differenceInCalendarDays(startOfDay(today), startOfDay(new Date(c.date)))
}

/**
 * Lactation phase from days since calving, using breeding.lactation. Ranges share edges
 * ("116–215", "215–345"): a day belongs to the range it starts (see open question 11).
 */
export function lactationPhase(dim: number): LactationPhase | null {
  const rows = content.breeding.lactation
    .map((r) => ({ phase: r.phase, range: parseRange(r.days) }))
    .sort((a, b) => a.range[0] - b.range[0])
  for (let i = 0; i < rows.length; i++) {
    const [lo, hi] = rows[i].range
    const nextLo = rows[i + 1]?.range[0]
    if (dim >= lo && (nextLo !== undefined ? dim < nextLo : dim <= hi)) return rows[i].phase
  }
  return null
}

export type Pregnancy =
  | { state: 'open' }
  | { state: 'inseminated'; aiDate: Date; checkDue: Date; dryOff: Date; calving: Date }
  | { state: 'pregnant'; aiDate: Date; dryOff: Date; calving: Date }

/**
 * Pregnancy from the last AI after the last calving: a positive pregnancy check makes it "pregnant",
 * a negative one (or a later heat) makes her open again.
 */
export function pregnancy(events: FarmEvent[]): Pregnancy {
  const b = content.breeding
  const calving = last(events, 'calving')
  const after = (e: FarmEvent) => !calving || e.date > calving.date
  const ai = last(events.filter(after), 'ai')
  if (!ai) return { state: 'open' }
  const later = events.filter((e) => e.date > ai.date)
  if (later.some((e) => e.type === 'heat')) return { state: 'open' }
  const check = last(later, 'pregnancy_check')
  const aiDate = startOfDay(new Date(ai.date))
  const dates = {
    aiDate,
    dryOff: addDays(aiDate, b.dry_off_after_ai_days),
    calving: addDays(aiDate, b.gestation_days),
  }
  if (check?.data.result === 'negative') return { state: 'open' }
  if (check?.data.result === 'positive') return { state: 'pregnant', ...dates }
  const pc = content.task_rules.ai.find((r) => r.id === 'pregnancy_check')
  return { state: 'inseminated', checkDue: addDays(aiDate, pc?.due.d ?? 0), ...dates }
}

/** Heats seen since the last calving (or ever, for a heifer). */
export function heatsSince(events: FarmEvent[]) {
  const calving = last(events, 'calving')
  return events.filter((e) => e.type === 'heat' && (!calving || e.date > calving.date)).length
}

/** The heat that is still open (seen within one heat length, not yet followed by an AI). */
export function openHeat(events: FarmEvent[], now: Date): FarmEvent | null {
  const h = last(events, 'heat')
  if (!h) return null
  const seen = new Date(h.date)
  const ends = seen.getTime() + content.breeding.heat_length_h * 3600_000
  if (now.getTime() > ends) return null
  if (events.some((e) => e.type === 'ai' && e.date >= h.date)) return null
  return h
}

/** Age in whole months, or null without a birth date. */
export function ageMonths(animal: Pick<Animal, 'birthDate'>, today: Date): number | null {
  if (!animal.birthDate) return null
  const b = new Date(animal.birthDate)
  let m = (today.getFullYear() - b.getFullYear()) * 12 + today.getMonth() - b.getMonth()
  if (today.getDate() < b.getDate()) m--
  return Math.max(0, m)
}

export type Stage = 'calf' | 'heifer' | LactationPhase | 'milking' | 'dry_cow' | 'sold' | 'dead'

/** A short stage for the herd list: calf / heifer / lactation phase / dry. */
export function stageOf(animal: Animal, events: FarmEvent[], today: Date): Stage {
  if (animal.status === 'sold' || animal.status === 'dead') return animal.status
  if (animal.status === 'calf') return 'calf'
  if (animal.status === 'heifer') return 'heifer'
  if (animal.status === 'dry') return 'dry_cow'
  const dim = daysInMilk(events, today)
  // No calving recorded: we don't know the phase, so just "milking".
  return (dim !== null && lactationPhase(dim)) || 'milking'
}
