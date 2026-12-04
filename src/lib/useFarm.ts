import { useLiveQuery } from 'dexie-react-hooks'
import { useMemo } from 'react'
import { db, defaultFarm, FARM_ID, type Farm } from '../db/db'

/**
 * Live farm record: undefined while loading, else the saved farm (or defaults until the
 * farmer saves something). The returned object only changes when the stored record does.
 */
export function useFarmRecord(): Farm | undefined {
  const stored = useLiveQuery(async () => (await db.farm.get(FARM_ID)) ?? null, [])
  return useMemo(() => (stored === undefined ? undefined : (stored ?? defaultFarm())), [stored])
}

/** Same, but never undefined (defaults while loading). For read-only use. */
export function useFarm(): Farm {
  const farm = useFarmRecord()
  return useMemo(() => farm ?? defaultFarm(), [farm])
}
