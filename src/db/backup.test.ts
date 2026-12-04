import { HainuDB, saveFarm, getFarm } from './db'
import {
  BackupError,
  countRecords,
  deserializeRow,
  serializeRow,
  exportBackup,
  importBackup,
  parseBackup,
  backupFileName,
} from './backup'

let n = 0
const freshDb = () => new HainuDB(`test_${Date.now()}_${n++}`)

describe('backup', () => {
  it('round-trips every table and replaces existing data', async () => {
    const a = freshDb()
    await saveFarm({ name: 'Test farm', vetPhone: '9876543210' }, a)
    await a.animals.put({
      id: 'a1',
      tag: '101',
      name: 'Gowri',
      breed: 'hf_cross',
      sex: 'female',
      birthDate: '2024-01-01',
      weightKg: 400,
      status: 'milking',
      notes: '',
    })
    await a.events.put({
      id: 'e1',
      animalId: 'a1',
      type: 'heat',
      date: '2026-12-01T06:00:00Z',
      data: {},
      createdAt: '2026-12-01T06:00:00Z',
    })
    await a.setupProgress.put({ stepId: 1, done: true, doneAt: '2026-12-01', notes: '' })

    const text = JSON.stringify(await exportBackup(a))
    const backup = parseBackup(text)
    expect(countRecords(backup)).toBe(4)

    const b = freshDb()
    await b.tasks.put({
      id: 'old',
      type: 'x',
      dueDate: '2026-01-01',
      title_kn: 'x',
      title_en: 'x',
      done: false,
      source: 'manual',
    })
    expect(await importBackup(backup, b)).toBe(4)

    expect((await getFarm(b)).name).toBe('Test farm')
    expect(await b.tasks.count()).toBe(0) // replaced, not merged
    const cow = await b.animals.get('a1')
    expect(cow?.name).toBe('Gowri')
  })

  // fake-indexeddb can't store Blobs under jsdom, so the photo conversion is tested on its own.
  it('turns a photo Blob into JSON and back', async () => {
    const row = {
      id: 'a1',
      photoBlob: new Blob([new Uint8Array([1, 2, 3])], { type: 'image/png' }),
    }
    const json = JSON.parse(JSON.stringify(await serializeRow(row)))
    expect(json.photoBlob.dataUrl).toBe('data:image/png;base64,AQID')
    const photo = deserializeRow(json).photoBlob as Blob
    expect(photo).toBeInstanceOf(Blob)
    expect(photo.type).toBe('image/png')
    expect([...new Uint8Array(await photo.arrayBuffer())]).toEqual([1, 2, 3])
  })

  it('accepts an older backup without the field notes table', () => {
    const old = {
      app: 'hainu_saathi',
      format: 1,
      dbVersion: 1,
      exportedAt: '2026-12-01T00:00:00.000Z',
      tables: {
        farm: [],
        animals: [],
        events: [],
        tasks: [],
        setupProgress: [],
        monthlyRecords: [],
      },
    }
    expect(parseBackup(JSON.stringify(old)).tables.fieldNotes).toEqual([])
  })

  it('rejects files that are not our backup', () => {
    expect(() => parseBackup('not json')).toThrow(BackupError)
    expect(() => parseBackup('{"app":"other"}')).toThrow(BackupError)
    expect(() =>
      parseBackup(
        JSON.stringify({
          app: 'hainu_saathi',
          format: 1,
          dbVersion: 1,
          exportedAt: 'x',
          tables: {},
        }),
      ),
    ).toThrow(BackupError)
  })

  it('names the file by date', () => {
    expect(backupFileName(new Date(2026, 11, 4))).toBe('hainu-saathi-backup-2026-12-04.json')
  })

  it('a farm that was never saved gets the default milk price from content', async () => {
    expect((await getFarm(freshDb())).milkPricePerL).toBe(37)
  })
})
