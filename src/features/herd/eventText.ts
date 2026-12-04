import type { TFunction } from 'i18next'
import { content } from '../../content'
import type { FarmEvent } from '../../db/db'
import { fmtNum } from '../../lib/format'
import { pick } from '../../lib/i18n'
import type { Lang } from '../../lib/store'

/** Event types the farmer can log, in the order of the "Log" buttons. */
export const LOGGABLE = [
  'heat',
  'ai',
  'pregnancy_check',
  'calving',
  'dry_off',
  'milk',
  'weight',
  'vaccine',
  'deworm',
  'disease',
  'treatment',
] as const satisfies readonly FarmEvent['type'][]

/** One line describing what was recorded, for the timeline. */
export function eventDetail(e: FarmEvent, t: TFunction, lang: Lang): string {
  const d = e.data
  const parts: string[] = []
  const str = (k: string) => (typeof d[k] === 'string' && d[k] ? (d[k] as string) : '')
  switch (e.type) {
    case 'pregnancy_check':
      if (d.result) parts.push(t(`events.result.${d.result as string}`))
      break
    case 'ai':
      if (str('bull')) parts.push(str('bull'))
      if (d.sexed) parts.push(t('events.sexed'))
      break
    case 'weight':
      if (typeof d.kg === 'number') parts.push(`${fmtNum(d.kg)} ${t('units.kg')}`)
      break
    case 'milk': {
      const total = (Number(d.am) || 0) + (Number(d.pm) || 0)
      if (total) parts.push(`${fmtNum(total, 1)} ${t('units.L')}`)
      break
    }
    case 'vaccine': {
      const v = content.vaccines.vaccines.find((x) => x.id === d.vaccineId)
      if (v) parts.push(pick(v.disease, lang))
      break
    }
    case 'disease': {
      const dis = content.diseases.diseases.find((x) => x.id === d.diseaseId)
      if (dis) parts.push(pick(dis.name, lang))
      break
    }
    case 'calving':
      if (d.calfId) parts.push(t('events.calfAdded'))
      break
  }
  if (str('medicine')) parts.push(str('medicine'))
  if (str('notes')) parts.push(str('notes'))
  return parts.join(' · ')
}
