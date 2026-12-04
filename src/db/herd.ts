/**
 * Herd data: animals, events and the tasks they create. All writes go through here so the
 * rules engine (features/today/rules.ts) stays in step with the database.
 */
import { startOfDay } from 'date-fns'
import { calendarTasks, eventTasks, taskTime } from '../features/today/rules'
import {
  db as defaultDb,
  getFarm,
  type Animal,
  type FarmEvent,
  type HainuDB,
  type Task,
} from './db'

export const newId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`

export type AnimalInput = Omit<Animal, 'id'>

export async function addAnimal(input: AnimalInput, database: HainuDB = defaultDb) {
  const animal: Animal = { ...input, id: newId() }
  await database.animals.add(animal)
  await syncCalendarTasks(new Date(), database)
  return animal
}

export async function updateAnimal(
  id: string,
  patch: Partial<AnimalInput>,
  database: HainuDB = defaultDb,
) {
  await database.animals.update(id, patch)
  // Birth date, sex, breed or status may change which age tasks apply: redo the open ones.
  await database.tasks
    .where('animalId')
    .equals(id)
    .filter((t) => !t.done && t.source === 'rule' && !t.eventId)
    .delete()
  await syncCalendarTasks(new Date(), database)
}

/** Delete an animal with its events and tasks. */
export async function deleteAnimal(id: string, database: HainuDB = defaultDb) {
  await database.transaction('rw', database.animals, database.events, database.tasks, async () => {
    await database.events.where('animalId').equals(id).delete()
    await database.tasks.where('animalId').equals(id).delete()
    await database.animals.delete(id)
  })
}

export type LogOptions = {
  /** Calving only: also record the calf. */
  calf?: { tag: string; sex: Animal['sex']; weightKg: number | null; name?: string }
}

/**
 * Log an event and create its tasks. Calving makes the cow "milking" (and can add the calf);
 * dry-off makes her "dry"; a positive pregnancy check removes the repeat-heat watch.
 */
export async function logEvent(
  input: Omit<FarmEvent, 'id' | 'createdAt'>,
  opts: LogOptions = {},
  database: HainuDB = defaultDb,
) {
  const event: FarmEvent = { ...input, id: newId(), createdAt: new Date().toISOString() }
  await database.transaction('rw', database.animals, database.events, database.tasks, async () => {
    const mother = await database.animals.get(event.animalId)
    let calfId: string | undefined
    if (event.type === 'calving') {
      if (opts.calf && mother) {
        calfId = newId()
        await database.animals.add({
          id: calfId,
          tag: opts.calf.tag,
          name: opts.calf.name ?? '',
          breed: mother.breed,
          sex: opts.calf.sex,
          birthDate: event.date,
          weightKg: opts.calf.weightKg,
          status: 'calf',
          notes: '',
        })
        event.data = { ...event.data, calfId }
      }
      await database.animals.update(event.animalId, { status: 'milking' })
    }
    if (event.type === 'dry_off') await database.animals.update(event.animalId, { status: 'dry' })
    if (event.type === 'weight' && typeof event.data.kg === 'number')
      await database.animals.update(event.animalId, { weightKg: event.data.kg })
    if (event.type === 'heat' || event.type === 'ai') {
      // A new heat or AI closes the open heat/AI tasks before it.
      await database.tasks
        .where('animalId')
        .equals(event.animalId)
        .filter(
          (t) =>
            !t.done &&
            ((event.type === 'ai' && t.ruleId === 'do_ai') ||
              t.ruleId === 'next_heat' ||
              t.ruleId === 'repeat_heat'),
        )
        .modify({ done: true, doneAt: new Date().toISOString() })
    }
    if (event.type === 'pregnancy_check') {
      const positive = event.data.result === 'positive'
      const open = () =>
        database.tasks
          .where('animalId')
          .equals(event.animalId)
          .filter((t) => !t.done)
      // The check is done; a pregnant cow needs no repeat-heat watch.
      await open()
        .filter((t) => t.ruleId === 'pregnancy_check' || (positive && t.ruleId === 'repeat_heat'))
        .modify({ done: true, doneAt: new Date().toISOString() })
      // Not pregnant: drop the dry-off and calving tasks from that AI.
      if (!positive)
        await open()
          .filter((t) => t.ruleId === 'start_drying_off' || t.ruleId === 'expected_calving')
          .delete()
    }
    await database.events.add(event)
    const tasks = eventTasks(event, { calfId })
    if (tasks.length) await database.tasks.bulkPut(tasks)
  })
  await syncCalendarTasks(new Date(), database)
  return event
}

/** Delete an event and the tasks it created. */
export async function deleteEvent(id: string, database: HainuDB = defaultDb) {
  await database.transaction('rw', database.events, database.tasks, async () => {
    await database.tasks.filter((t) => t.eventId === id).delete()
    await database.events.delete(id)
  })
}

export async function setTaskDone(id: string, done: boolean, database: HainuDB = defaultDb) {
  await database.tasks.update(id, { done, doneAt: done ? new Date().toISOString() : undefined })
}

export async function addManualTask(
  input: { title: string; date: Date; animalId?: string },
  database: HainuDB = defaultDb,
) {
  const task: Task = {
    id: `manual:${newId()}`,
    animalId: input.animalId,
    type: 'manual',
    dueDate: taskTime(input.date),
    title_en: input.title,
    title_kn: input.title,
    done: false,
    source: 'manual',
  }
  await database.tasks.add(task)
  return task
}

/**
 * Add the age, herd and seasonal tasks for the window around today that are not there yet.
 * Never overwrites a task (so ticks are kept). Safe to call on every app open.
 */
export async function syncCalendarTasks(today = new Date(), database: HainuDB = defaultDb) {
  const [animals, farm] = await Promise.all([database.animals.toArray(), getFarm(database)])
  const farmStart = startOfDay(new Date(farm.createdAt))
  const wanted = calendarTasks(animals, farmStart, today)
  const have = new Set(
    (await database.tasks.bulkGet(wanted.map((t) => t.id))).flatMap((t) => (t ? [t.id] : [])),
  )
  const fresh = wanted.filter((t) => !have.has(t.id))
  if (fresh.length) await database.tasks.bulkPut(fresh)
  return fresh.length
}
