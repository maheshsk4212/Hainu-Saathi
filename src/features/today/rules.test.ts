import { describe, expect, it } from 'vitest'
import type { Animal, FarmEvent } from '../../db/db'
import {
  ageMonths,
  calvingsCount,
  daysInMilk,
  heatsSince,
  lactationPhase,
  openHeat,
  pregnancy,
  stageOf,
} from '../../lib/herd'
import {
  ageTasks,
  bucketTasks,
  calendarTasks,
  eventTasks,
  heatPlan,
  heiferWarnings,
  herdTasks,
  seasonalBanners,
  seasonalTasks,
  sexedSemenOk,
  taskTitle,
} from './rules'

const ev = (
  type: FarmEvent['type'],
  date: string,
  data = {},
  id = `${type}-${date}`,
): FarmEvent => ({
  id,
  animalId: 'cow1',
  type,
  date: new Date(date).toISOString(),
  data,
  createdAt: date,
})

const cow = (patch: Partial<Animal> = {}): Animal => ({
  id: 'a1',
  tag: '1',
  name: '',
  breed: 'hf_cross',
  sex: 'female',
  birthDate: null,
  weightKg: null,
  status: 'milking',
  notes: '',
  ...patch,
})

const due = (tasks: { ruleId?: string; dueDate: string }[]) =>
  Object.fromEntries(tasks.map((t) => [t.ruleId, t.dueDate]))

describe('done-when: logging a calving', () => {
  const calving = ev('calving', '2026-03-10T06:30', {}, 'e1')

  it('creates navel, colostrum, placenta, heat and calf tasks with the right dates', () => {
    const tasks = eventTasks(calving, { calfId: 'calf1' })
    const d = due(tasks)
    expect(d.navel).toBe('2026-03-10T06:30')
    expect(d.colostrum).toBe('2026-03-10T06:30')
    expect(d.placenta).toBe('2026-03-10T18:30') // +12 h
    expect(d.watch_heat).toBe('2026-04-24T06:30') // +45 d
    expect(d.ai_window_closes).toBe('2026-06-08T06:30') // +90 d
    expect(d.calf_first_deworm).toBe('2026-03-17T06:30') // +7 d
    expect(d.calf_disbudding).toBe('2026-03-20T06:30') // +10 d
    expect(d.calf_starter).toBe('2026-03-20T06:30')
    expect(tasks.find((t) => t.ruleId === 'partial_milking')?.dueTo).toBe('2026-03-13T06:30')
  })

  it('puts calf tasks on the calf, cow tasks on the mother, with escalation text', () => {
    const tasks = eventTasks(calving, { calfId: 'calf1' })
    expect(tasks.filter((t) => t.animalId === 'calf1').map((t) => t.ruleId)).toEqual([
      'calf_first_deworm',
      'calf_disbudding',
      'calf_starter',
    ])
    expect(tasks.find((t) => t.ruleId === 'navel')?.animalId).toBe('cow1')
    expect(tasks.find((t) => t.ruleId === 'placenta')?.escalate_en).toMatch(/24 h/)
    // Without a calf record, calf tasks stay on the mother.
    expect(eventTasks(calving).every((t) => t.animalId === 'cow1')).toBe(true)
  })

  it('uses stable ids, so logging twice does not duplicate', () => {
    expect(eventTasks(calving).map((t) => t.id)).toEqual(eventTasks(calving).map((t) => t.id))
    expect(eventTasks(calving)[0].id).toBe('e1:navel')
  })
})

describe('done-when: logging an AI', () => {
  it('creates pregnancy check, drying off and calving tasks', () => {
    const tasks = eventTasks(ev('ai', '2026-01-01T17:00', {}, 'ai1'))
    const d = due(tasks)
    expect(d.pregnancy_check).toBe('2026-03-02T00:00') // +60 d
    expect(d.start_drying_off).toBe('2026-08-17T00:00') // +228 d
    expect(d.expected_calving).toBe('2026-10-11T00:00') // +283 d
    expect(d.repeat_heat).toBe('2026-01-19T00:00')
    expect(tasks.find((t) => t.ruleId === 'repeat_heat')?.dueTo).toBe('2026-01-22T00:00')
  })

  it('other events make no tasks', () => {
    expect(eventTasks(ev('milk', '2026-01-01'))).toEqual([])
  })
})

describe('heat → AI', () => {
  it('seen in the morning → AI this evening; window is the middle third of 24 h', () => {
    const p = heatPlan(new Date('2026-05-01T06:00'))
    expect(p.aiAt).toEqual(new Date('2026-05-01T17:00'))
    expect(p.windowFrom).toEqual(new Date('2026-05-01T14:00'))
    expect(p.windowTo).toEqual(new Date('2026-05-01T22:00'))
    expect(p.sexedFrom).toEqual(new Date('2026-05-01T22:00'))
    expect(p.heatEnds).toEqual(new Date('2026-05-02T06:00'))
    expect(p.nextHeatFrom).toEqual(new Date('2026-05-19T00:00'))
    expect(p.nextHeatTo).toEqual(new Date('2026-05-22T00:00'))
  })

  it('seen in the evening → AI next morning', () => {
    expect(heatPlan(new Date('2026-05-01T18:00')).aiAt).toEqual(new Date('2026-05-02T07:00'))
  })

  it('logging a heat creates the AI task and the next-heat watch', () => {
    const d = due(eventTasks(ev('heat', '2026-05-01T06:00', {}, 'h1')))
    expect(d.do_ai).toBe('2026-05-01T17:00')
    expect(d.next_heat).toBe('2026-05-19T00:00')
  })

  it('sexed semen only over 350 kg with 2–5 calvings', () => {
    expect(sexedSemenOk(400, 2)).toBe(true)
    expect(sexedSemenOk(350, 3)).toBe(false)
    expect(sexedSemenOk(400, 1)).toBe(false)
    expect(sexedSemenOk(400, 6)).toBe(false)
    expect(sexedSemenOk(null, 3)).toBe(false)
  })

  it('warns for a heifer on her first heat or under the breed weight', () => {
    expect(heiferWarnings({ breed: 'hf_cross', weightKg: 230 }, 0, 1)).toEqual([
      'first_heat',
      'underweight',
    ])
    expect(heiferWarnings({ breed: 'hf_cross', weightKg: 260 }, 0, 2)).toEqual([])
    expect(heiferWarnings({ breed: 'hf_cross', weightKg: null }, 0, 2)).toEqual(['weight_unknown'])
    expect(heiferWarnings({ breed: 'hf_cross', weightKg: 100 }, 1, 1)).toEqual([])
  })
})

describe('age tasks', () => {
  const calf = cow({ id: 'c1', status: 'calf', birthDate: '2026-01-01', sex: 'female' })

  it('vaccines and deworming by age, with deterministic ids', () => {
    const tasks = ageTasks(calf, new Date('2026-01-01'), new Date('2026-07-01'))
    const ids = tasks.map((t) => t.id)
    expect(ids).toContain('c1:deworm_calf:2026-01-16')
    expect(ids).toContain('c1:theileriosis:2026-04-01')
    expect(ids).toContain('c1:fmd:2026-05-01')
    expect(ids).toContain('c1:brucellosis:2026-05-01')
    expect(tasks.find((t) => t.ruleId === 'brucellosis')?.dueTo).toBe('2026-09-01T00:00')
    expect(tasks.find((t) => t.ruleId === 'hs_bq')?.unconfirmed).toBe(true)
  })

  it('skips female-only and crossbred-only rules when they do not apply', () => {
    const bull = ageTasks(
      { ...calf, sex: 'male', breed: 'hallikar' },
      new Date('2026-01-01'),
      new Date('2026-12-01'),
    ).map((t) => t.ruleId)
    expect(bull).not.toContain('brucellosis')
    expect(bull).not.toContain('theileriosis')
  })

  it('no tasks for sold animals or without a birth date', () => {
    const range = [new Date('2026-01-01'), new Date('2026-12-01')] as const
    expect(ageTasks({ ...calf, status: 'sold' }, ...range)).toEqual([])
    expect(ageTasks({ ...calf, birthDate: null }, ...range)).toEqual([])
  })

  it('keeps only tasks inside the window', () => {
    const tasks = ageTasks(calf, new Date('2026-03-01'), new Date('2026-03-31'))
    expect(tasks.every((t) => (t.dueTo ?? t.dueDate) >= '2026-03-01')).toBe(true)
    expect(tasks.every((t) => t.dueDate <= '2026-03-31T23:59')).toBe(true)
  })
})

describe('herd and seasonal tasks', () => {
  it('tick spray weekly for 4 times, then every 14 days; CMT every 15 days', () => {
    const tasks = herdTasks(new Date('2026-01-01'), new Date('2026-01-01'), new Date('2026-02-28'))
    const tick = tasks.filter((t) => t.ruleId === 'tick_spray').map((t) => t.dueDate.slice(0, 10))
    expect(tick).toEqual([
      '2026-01-01',
      '2026-01-08',
      '2026-01-15',
      '2026-01-22',
      '2026-02-05',
      '2026-02-19',
    ])
    const cmt = tasks.filter((t) => t.ruleId === 'cmt').map((t) => t.dueDate.slice(0, 10))
    expect(cmt.slice(0, 3)).toEqual(['2026-01-01', '2026-01-16', '2026-01-31'])
  })

  it('summer banner in Mar–May; HS task in Apr–May', () => {
    expect(seasonalBanners(new Date('2026-04-10'))).toHaveLength(1)
    expect(seasonalBanners(new Date('2026-07-10'))).toHaveLength(0)
    const [hs] = seasonalTasks(new Date('2026-05-03'))
    expect(hs.id).toBe('season:hs_before_monsoon:2026')
    expect(hs.dueDate).toBe('2026-04-01T00:00')
    expect(hs.dueTo).toBe('2026-05-31T00:00')
    expect(seasonalTasks(new Date('2026-03-03'))).toEqual([])
  })

  it('calendar tasks: no herd routines without live animals', () => {
    const today = new Date('2026-06-01')
    expect(calendarTasks([], new Date('2026-01-01'), today).some((t) => t.type === 'herd')).toBe(
      false,
    )
    const tasks = calendarTasks([cow()], new Date('2026-01-01'), today)
    expect(tasks.some((t) => t.type === 'herd')).toBe(true)
    expect(tasks.every((t) => t.dueDate >= '2026-05-02')).toBe(true)
  })
})

describe('today buckets', () => {
  const t = (id: string, dueDate: string, dueTo?: string, done = false) => ({
    id,
    type: 'x',
    dueDate,
    dueTo,
    title_en: id,
    title_kn: '',
    done,
    source: 'rule' as const,
  })

  it('splits overdue, today (incl. open windows) and next 7 days; skips done', () => {
    const b = bucketTasks(
      [
        t('late', '2026-06-01T00:00'),
        t('now', '2026-06-10T08:00'),
        t('window', '2026-06-08T00:00', '2026-06-12T00:00'),
        t('soon', '2026-06-15T00:00'),
        t('far', '2026-07-15T00:00'),
        t('done', '2026-06-10T00:00', undefined, true),
      ],
      new Date('2026-06-10T09:00'),
    )
    expect(b.overdue.map((x) => x.id)).toEqual(['late'])
    expect(b.today.map((x) => x.id)).toEqual(['window', 'now'])
    expect(b.soon.map((x) => x.id)).toEqual(['soon'])
  })

  it('title falls back to English when Kannada is missing', () => {
    expect(taskTitle({ title_en: 'Deworm', title_kn: '' }, 'kn')).toBe('Deworm')
    expect(taskTitle({ title_en: 'Deworm', title_kn: 'ಜಂತು' }, 'kn')).toBe('ಜಂತು')
  })
})

describe('herd facts', () => {
  const events = [
    ev('calving', '2025-01-01T06:00'),
    ev('heat', '2025-02-20T06:00'),
    ev('ai', '2025-02-20T17:00'),
    ev('heat', '2025-03-12T06:00'),
    ev('ai', '2025-03-12T17:00'),
  ]

  it('days in milk and lactation phase', () => {
    expect(daysInMilk(events, new Date('2025-01-11'))).toBe(10)
    expect(lactationPhase(0)).toBe('colostrum')
    expect(lactationPhase(10)).toBe('colostrum')
    expect(lactationPhase(11)).toBe('early')
    expect(lactationPhase(215)).toBe('late') // shared edge: open question 11
    expect(lactationPhase(405)).toBe('dry')
    expect(lactationPhase(500)).toBeNull()
    expect(daysInMilk([], new Date())).toBeNull()
  })

  it('pregnancy follows the last AI and the check result', () => {
    const p = pregnancy(events)
    expect(p.state).toBe('inseminated')
    if (p.state === 'inseminated') {
      expect(p.checkDue).toEqual(new Date('2025-05-11T00:00'))
      expect(p.calving).toEqual(new Date('2025-12-20T00:00'))
    }
    expect(
      pregnancy([...events, ev('pregnancy_check', '2025-05-11', { result: 'positive' })]).state,
    ).toBe('pregnant')
    expect(
      pregnancy([...events, ev('pregnancy_check', '2025-05-11', { result: 'negative' })]).state,
    ).toBe('open')
    expect(pregnancy([...events, ev('heat', '2025-04-01T06:00')]).state).toBe('open')
    expect(pregnancy([ev('calving', '2025-01-01')]).state).toBe('open')
  })

  it('counts calvings and heats since calving; finds an open heat', () => {
    expect(calvingsCount(events)).toBe(1)
    expect(heatsSince(events)).toBe(2)
    const heat = ev('heat', '2025-06-01T06:00')
    expect(openHeat([heat], new Date('2025-06-01T20:00'))?.id).toBe(heat.id)
    expect(openHeat([heat], new Date('2025-06-02T07:00'))).toBeNull()
    expect(openHeat([heat, ev('ai', '2025-06-01T17:00')], new Date('2025-06-01T20:00'))).toBeNull()
  })

  it('stage and age', () => {
    expect(stageOf(cow({ status: 'dry' }), [], new Date())).toBe('dry_cow')
    expect(stageOf(cow(), events, new Date('2025-03-01'))).toBe('early')
    expect(stageOf(cow(), [], new Date('2025-03-01'))).toBe('milking')
    expect(ageMonths({ birthDate: '2025-01-15' }, new Date('2026-01-14'))).toBe(11)
    expect(ageMonths({ birthDate: '2025-01-15' }, new Date('2026-01-15'))).toBe(12)
    expect(ageMonths({ birthDate: null }, new Date())).toBeNull()
  })
})
