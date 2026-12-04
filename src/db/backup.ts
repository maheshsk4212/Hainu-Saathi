import { z } from 'zod'
import { format } from 'date-fns'
import { db as defaultDb, TABLES, type HainuDB, type TableName } from './db'

export const BACKUP_APP = 'hainu_saathi'
export const BACKUP_FORMAT = 1

/** Tables added after backup format 1 shipped (db version 2+). */
const ADDED_LATER = ['fieldNotes'] as const

/** Blobs (animal photos) can't go in JSON, so they travel as data URLs. */
type SerializedBlob = { __blob: true; type: string; dataUrl: string }

const backupSchema = z.object({
  app: z.literal(BACKUP_APP),
  format: z.literal(BACKUP_FORMAT),
  dbVersion: z.number().int().positive(),
  exportedAt: z.string(),
  tables: z.object(
    Object.fromEntries(
      TABLES.map((t) => {
        const rows = z.array(z.record(z.string(), z.unknown()))
        // Tables added after the first release may be missing from an older backup.
        return [t, (ADDED_LATER as readonly string[]).includes(t) ? rows.default([]) : rows]
      }),
    ) as Record<TableName, z.ZodDefault<z.ZodArray<z.ZodRecord<z.ZodString, z.ZodUnknown>>>>,
  ),
})
export type Backup = z.infer<typeof backupSchema>

export class BackupError extends Error {}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => resolve(r.result as string)
    r.onerror = () => reject(r.error)
    r.readAsDataURL(blob)
  })
}

function dataUrlToBlob(s: SerializedBlob): Blob {
  const base64 = s.dataUrl.split(',')[1] ?? ''
  const bin = atob(base64)
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  return new Blob([bytes], { type: s.type })
}

const isSerializedBlob = (v: unknown): v is SerializedBlob =>
  typeof v === 'object' && v !== null && (v as SerializedBlob).__blob === true

export async function serializeRow(row: Record<string, unknown>) {
  const out: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(row)) {
    out[k] = v instanceof Blob ? { __blob: true, type: v.type, dataUrl: await blobToDataUrl(v) } : v
  }
  return out
}

export function deserializeRow(row: Record<string, unknown>) {
  const out: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(row)) out[k] = isSerializedBlob(v) ? dataUrlToBlob(v) : v
  return out
}

export const countRecords = (b: Backup) => TABLES.reduce((n, t) => n + b.tables[t].length, 0)

export async function exportBackup(database: HainuDB = defaultDb): Promise<Backup> {
  const tables = {} as Backup['tables']
  for (const t of TABLES) {
    const rows = (await database.table(t).toArray()) as Record<string, unknown>[]
    tables[t] = await Promise.all(rows.map(serializeRow))
  }
  return {
    app: BACKUP_APP,
    format: BACKUP_FORMAT,
    dbVersion: database.verno,
    exportedAt: new Date().toISOString(),
    tables,
  }
}

/** Parse and check a backup file's text. Throws BackupError if it is not one of ours. */
export function parseBackup(text: string): Backup {
  let json: unknown
  try {
    json = JSON.parse(text)
  } catch {
    throw new BackupError('not JSON')
  }
  const result = backupSchema.safeParse(json)
  if (!result.success) throw new BackupError(z.prettifyError(result.error))
  return result.data
}

/** Replace every table with the backup's rows, in one transaction (all or nothing). */
export async function importBackup(backup: Backup, database: HainuDB = defaultDb): Promise<number> {
  const tables = TABLES.map((t) => database.table(t))
  await database.transaction('rw', tables, async () => {
    for (const t of TABLES) {
      await database.table(t).clear()
      await database.table(t).bulkPut(backup.tables[t].map(deserializeRow))
    }
  })
  return countRecords(backup)
}

export function backupFileName(date = new Date()) {
  return `hainu-saathi-backup-${format(date, 'yyyy-MM-dd')}.json`
}

/** Save the backup as a file: share sheet on phones that support it, else a download. */
export async function saveBackupFile(
  backup: Backup,
): Promise<'shared' | 'downloaded' | 'cancelled'> {
  const name = backupFileName()
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
  const file = new File([blob], name, { type: 'application/json' })
  if (typeof navigator !== 'undefined' && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: name })
      return 'shared'
    } catch (e) {
      if ((e as Error).name === 'AbortError') return 'cancelled'
      // fall through to download
    }
  }
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  return 'downloaded'
}
