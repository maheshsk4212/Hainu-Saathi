import Dexie, { type EntityTable } from 'dexie'
import { content } from '../content'

export const BREEDS = [
  'hf_cross',
  'jersey_cross',
  'hallikar',
  'amrit_mahal',
  'desi_other',
  'buffalo',
] as const
export const ANIMAL_STATUS = ['calf', 'heifer', 'milking', 'dry', 'sold', 'dead'] as const
export const EVENT_TYPES = [
  'calving',
  'heat',
  'ai',
  'pregnancy_check',
  'dry_off',
  'vaccine',
  'deworm',
  'disease',
  'treatment',
  'weight',
  'milk',
] as const

export type Breed = (typeof BREEDS)[number]
export type AnimalStatus = (typeof ANIMAL_STATUS)[number]
export type EventType = (typeof EVENT_TYPES)[number]

export const FARM_ID = 'main'

export interface Farm {
  id: string
  name: string
  acres: number | null
  fodderAcres: number | null
  milkPricePerL: number
  language: 'kn' | 'en'
  vetName: string
  vetPhone: string
  createdAt: string
}
export interface Animal {
  id: string
  tag: string
  name: string
  breed: Breed
  sex: 'female' | 'male'
  birthDate: string | null
  weightKg: number | null
  status: AnimalStatus
  notes: string
  photoBlob?: Blob
}
export interface FarmEvent {
  id: string
  animalId: string
  type: EventType
  date: string
  data: Record<string, unknown>
  createdAt: string
}
export interface Task {
  id: string
  animalId?: string
  type: string
  dueDate: string
  title_kn: string
  title_en: string
  done: boolean
  source: 'rule' | 'manual'
  /** End of the task's window (same format as dueDate), e.g. "watch for repeat heat, days 18–21". */
  dueTo?: string
  /** The event that created it; deleting the event deletes its tasks. */
  eventId?: string
  /** The content rule it came from (task_rules.json), e.g. "pregnancy_check". */
  ruleId?: string
  note_en?: string
  note_kn?: string
  /** What to do if it goes wrong, e.g. "Call vet if not out by 24 h". */
  escalate_en?: string
  escalate_kn?: string
  /** The rule is marked unconfirmed in content. */
  unconfirmed?: boolean
  doneAt?: string
}
export interface SetupProgress {
  stepId: number
  done: boolean
  doneAt: string | null
  notes: string
}
export interface MonthlyRecord {
  id: string
  month: string // YYYY-MM
  animals: number
  tmrKg: number
  tmrCost: number
  calfCost: number
  otherCost: number
  milkL: number
  revenue: number
}

/** Field-test notes: problems and ideas found while using the app on the farm (phase 5). */
export interface FieldNote {
  id: string
  createdAt: string
  screen: string
  text: string
  kind: 'problem' | 'idea'
  fixed: boolean
}

export class HainuDB extends Dexie {
  farm!: EntityTable<Farm, 'id'>
  animals!: EntityTable<Animal, 'id'>
  events!: EntityTable<FarmEvent, 'id'>
  tasks!: EntityTable<Task, 'id'>
  setupProgress!: EntityTable<SetupProgress, 'stepId'>
  monthlyRecords!: EntityTable<MonthlyRecord, 'id'>
  fieldNotes!: EntityTable<FieldNote, 'id'>

  constructor(name = 'hainu_saathi') {
    super(name)
    this.version(1).stores({
      farm: 'id',
      animals: 'id, tag, status, breed',
      events: 'id, animalId, type, date',
      tasks: 'id, animalId, dueDate, done, type',
      setupProgress: 'stepId',
      monthlyRecords: 'id, month',
    })
    this.version(2).stores({ fieldNotes: 'id, createdAt' })
  }
}

export const db = new HainuDB()

export const TABLES = [
  'farm',
  'animals',
  'events',
  'tasks',
  'setupProgress',
  'monthlyRecords',
  'fieldNotes',
] as const
export type TableName = (typeof TABLES)[number]

export function defaultFarm(): Farm {
  return {
    id: FARM_ID,
    name: '',
    acres: null,
    fodderAcres: null,
    milkPricePerL: content.app.defaults.milkPricePerL,
    language: 'kn',
    vetName: '',
    vetPhone: '',
    createdAt: new Date().toISOString(),
  }
}

export async function getFarm(database: HainuDB = db): Promise<Farm> {
  return (await database.farm.get(FARM_ID)) ?? defaultFarm()
}

export async function saveFarm(patch: Partial<Farm>, database: HainuDB = db): Promise<Farm> {
  const next = { ...(await getFarm(database)), ...patch, id: FARM_ID }
  await database.farm.put(next)
  return next
}
