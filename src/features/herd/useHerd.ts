import { useLiveQuery } from 'dexie-react-hooks'
import { db, type Animal, type FarmEvent, type Task } from '../../db/db'

const byTag = (a: Animal, b: Animal) =>
  a.tag.localeCompare(b.tag, undefined, { numeric: true, sensitivity: 'base' })

/** All animals, sorted by tag. undefined while loading. */
export function useAnimals(): Animal[] | undefined {
  return useLiveQuery(async () => (await db.animals.toArray()).sort(byTag), [])
}

/** One animal: undefined while loading, null if it does not exist. */
export function useAnimal(id: string | undefined): Animal | null | undefined {
  return useLiveQuery(async () => (id ? ((await db.animals.get(id)) ?? null) : null), [id])
}

/** An animal's events, newest first. */
export function useEvents(animalId: string | undefined): FarmEvent[] | undefined {
  return useLiveQuery(
    async () =>
      animalId
        ? (await db.events.where('animalId').equals(animalId).toArray()).sort((a, b) =>
            b.date.localeCompare(a.date),
          )
        : [],
    [animalId],
  )
}

/** All events grouped by animal (for the herd list). */
export function useAllEvents(): Map<string, FarmEvent[]> | undefined {
  return useLiveQuery(async () => {
    const m = new Map<string, FarmEvent[]>()
    for (const e of await db.events.toArray()) {
      const list = m.get(e.animalId) ?? []
      list.push(e)
      m.set(e.animalId, list)
    }
    return m
  }, [])
}

/** Open tasks, optionally for one animal, earliest first. */
export function useOpenTasks(animalId?: string): Task[] | undefined {
  return useLiveQuery(async () => {
    const coll = animalId ? db.tasks.where('animalId').equals(animalId) : db.tasks.toCollection()
    return (await coll.filter((t) => !t.done).toArray()).sort((a, b) =>
      a.dueDate.localeCompare(b.dueDate),
    )
  }, [animalId])
}

export const animalLabel = (a: Pick<Animal, 'tag' | 'name'>) =>
  a.name ? `${a.tag} · ${a.name}` : a.tag
