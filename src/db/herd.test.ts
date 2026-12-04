import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { HainuDB } from './db'
import {
  addAnimal,
  addManualTask,
  deleteAnimal,
  deleteEvent,
  logEvent,
  setTaskDone,
  syncCalendarTasks,
  updateAnimal,
} from './herd'

let db: HainuDB
beforeEach(async () => {
  db = new HainuDB(`herd-test-${Math.random()}`)
  await db.open()
})
afterEach(async () => {
  await db.delete()
})

const base = {
  tag: '12',
  name: 'Gowri',
  breed: 'hf_cross' as const,
  sex: 'female' as const,
  birthDate: '2022-01-01',
  weightKg: 420,
  status: 'heifer' as const,
  notes: '',
}

describe('herd data', () => {
  it('logging a calving makes her milking, adds the calf and both sets of tasks', async () => {
    const cow = await addAnimal(base, db)
    const ev = await logEvent(
      { animalId: cow.id, type: 'calving', date: '2026-03-10T06:30:00.000Z', data: {} },
      { calf: { tag: '12-1', sex: 'female', weightKg: 28 } },
      db,
    )
    expect((await db.animals.get(cow.id))?.status).toBe('milking')
    const calf = (await db.animals.where('status').equals('calf').toArray())[0]
    expect(calf.tag).toBe('12-1')
    expect(calf.birthDate).toBe(ev.date)
    expect(ev.data.calfId).toBe(calf.id)

    const tasks = await db.tasks.filter((t) => t.eventId === ev.id).toArray()
    const ruleIds = tasks.map((t) => t.ruleId)
    for (const id of ['navel', 'colostrum', 'placenta', 'watch_heat', 'calf_first_deworm'])
      expect(ruleIds).toContain(id)
    expect(tasks.find((t) => t.ruleId === 'calf_starter')?.animalId).toBe(calf.id)
  })

  it('AI then a positive check closes the check and the repeat-heat watch', async () => {
    const cow = await addAnimal({ ...base, status: 'milking' }, db)
    await logEvent({ animalId: cow.id, type: 'ai', date: '2026-01-01T17:00:00', data: {} }, {}, db)
    const open = async () =>
      (
        await db.tasks
          .where('animalId')
          .equals(cow.id)
          .filter((t) => !t.done && !!t.eventId)
          .toArray()
      )
        .map((t) => t.ruleId)
        .sort()
    expect(await open()).toEqual([
      'expected_calving',
      'pregnancy_check',
      'repeat_heat',
      'start_drying_off',
    ])
    await logEvent(
      {
        animalId: cow.id,
        type: 'pregnancy_check',
        date: '2026-03-02T09:00:00',
        data: { result: 'positive' },
      },
      {},
      db,
    )
    expect(await open()).toEqual(['expected_calving', 'start_drying_off'])
  })

  it('a negative check removes the dry-off and calving tasks', async () => {
    const cow = await addAnimal({ ...base, status: 'milking' }, db)
    await logEvent({ animalId: cow.id, type: 'ai', date: '2026-01-01T17:00:00', data: {} }, {}, db)
    await logEvent(
      {
        animalId: cow.id,
        type: 'pregnancy_check',
        date: '2026-03-02T09:00:00',
        data: { result: 'negative' },
      },
      {},
      db,
    )
    const left = await db.tasks.filter((t) => !!t.eventId && !t.done).toArray()
    expect(left.map((t) => t.ruleId)).toEqual(['repeat_heat'])
  })

  it('dry-off and weight events update the animal', async () => {
    const cow = await addAnimal({ ...base, status: 'milking' }, db)
    await logEvent({ animalId: cow.id, type: 'dry_off', date: '2026-01-01', data: {} }, {}, db)
    await logEvent(
      { animalId: cow.id, type: 'weight', date: '2026-01-02', data: { kg: 450 } },
      {},
      db,
    )
    const a = await db.animals.get(cow.id)
    expect(a?.status).toBe('dry')
    expect(a?.weightKg).toBe(450)
  })

  it('deleting an event deletes its tasks; deleting an animal deletes everything', async () => {
    const cow = await addAnimal({ ...base, status: 'milking' }, db)
    const ev = await logEvent(
      { animalId: cow.id, type: 'ai', date: '2026-01-01', data: {} },
      {},
      db,
    )
    await deleteEvent(ev.id, db)
    expect(await db.tasks.filter((t) => t.eventId === ev.id).count()).toBe(0)
    await logEvent({ animalId: cow.id, type: 'heat', date: '2026-02-01T06:00', data: {} }, {}, db)
    await deleteAnimal(cow.id, db)
    expect(await db.events.count()).toBe(0)
    expect(await db.tasks.where('animalId').equals(cow.id).count()).toBe(0)
  })

  it('calendar sync adds age tasks once and keeps ticks', async () => {
    const today = new Date()
    const calf = await addAnimal(
      { ...base, status: 'calf', birthDate: new Date(Date.now() - 20 * 86400_000).toISOString() },
      db,
    )
    const ageTasks = await db.tasks.where('animalId').equals(calf.id).toArray()
    expect(ageTasks.some((t) => t.ruleId === 'deworm_calf')).toBe(true)
    await setTaskDone(ageTasks[0].id, true, db)
    expect(await syncCalendarTasks(today, db)).toBe(0)
    expect((await db.tasks.get(ageTasks[0].id))?.done).toBe(true)
  })

  it('changing sex redoes open age tasks', async () => {
    const calf = await addAnimal(
      { ...base, status: 'calf', birthDate: new Date(Date.now() - 130 * 86400_000).toISOString() },
      db,
    )
    const has = async (rule: string) =>
      (await db.tasks.where('animalId').equals(calf.id).toArray()).some((t) => t.ruleId === rule)
    expect(await has('brucellosis')).toBe(true)
    await updateAnimal(calf.id, { sex: 'male' }, db)
    expect(await has('brucellosis')).toBe(false)
  })

  it('manual tasks', async () => {
    const t = await addManualTask(
      { title: 'Buy mineral mix', date: new Date('2026-06-01T00:00') },
      db,
    )
    expect((await db.tasks.get(t.id))?.dueDate).toBe('2026-06-01T00:00')
  })
})
