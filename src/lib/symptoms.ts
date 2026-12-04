import { content, type L } from '../content'

type Disease = (typeof content.diseases.diseases)[number]
export type Severity = Disease['severity']

export const SEVERITY_WEIGHT: Record<Severity, number> = {
  emergency: 4,
  emergency_if_severe: 3,
  high: 2,
  moderate: 1,
  low: 0,
}

const signKey = (s: L) => s.en.trim().toLowerCase()

export type Sign = { key: string; label: L; diseaseIds: string[] }

/** Every distinct sign across all diseases, in content order. */
export function allSigns(diseases: Disease[] = content.diseases.diseases): Sign[] {
  const map = new Map<string, Sign>()
  for (const d of diseases) {
    for (const s of d.signs) {
      const key = signKey(s)
      const sign = map.get(key) ?? { key, label: s, diseaseIds: [] }
      sign.diseaseIds.push(d.id)
      map.set(key, sign)
    }
  }
  return [...map.values()]
}

export type Ranked = { disease: Disease; matched: number; total: number; score: number }

/**
 * Diseases that share at least one selected sign, best match first:
 * most matching signs, then the larger share of the disease's signs, then the more serious one.
 */
export function rankDiseases(
  selected: Iterable<string>,
  diseases: Disease[] = content.diseases.diseases,
): Ranked[] {
  const picked = new Set(selected)
  return diseases
    .map((disease) => {
      const matched = disease.signs.filter((s) => picked.has(signKey(s))).length
      const total = disease.signs.length
      return { disease, matched, total, score: matched / total }
    })
    .filter((r) => r.matched > 0)
    .sort(
      (a, b) =>
        b.matched - a.matched ||
        b.score - a.score ||
        SEVERITY_WEIGHT[b.disease.severity] - SEVERITY_WEIGHT[a.disease.severity],
    )
}

export const isEmergency = (d: Pick<Disease, 'severity'>) => d.severity === 'emergency'
export const mayBeEmergency = (d: Pick<Disease, 'severity'>) =>
  d.severity === 'emergency' || d.severity === 'emergency_if_severe'

export const getDisease = (id: string | undefined) =>
  content.diseases.diseases.find((d) => d.id === id)
export const getRemedy = (id: string | undefined) => content.remedies.items.find((r) => r.id === id)
export const diseasesForRemedy = (id: string) =>
  content.diseases.diseases.filter((d) => d.remedies?.includes(id))
