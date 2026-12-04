import { subDays } from 'date-fns'
import type { FarmEvent } from '../db/db'
import { isoDay } from './format'

/** Litres per day for the whole herd over the last `days` days (milk records, AM + PM). */
export function herdMilkByDay(events: FarmEvent[], today: Date, days = 7) {
  const totals = new Map<string, number>()
  for (const e of events) {
    if (e.type !== 'milk') continue
    const day = e.date.slice(0, 10)
    const l = (Number(e.data.am) || 0) + (Number(e.data.pm) || 0)
    totals.set(day, (totals.get(day) ?? 0) + l)
  }
  return Array.from({ length: days }, (_, i) => {
    const d = subDays(today, days - 1 - i)
    return { date: d, litres: totals.get(isoDay(d)) ?? 0 }
  })
}
