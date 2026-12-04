import { useText } from '../../lib/i18n'
import type { Cell, Unit } from './sections'
import i18n from '../../lib/i18n'
import type { Lang } from '../../lib/store'

const isKey = (c: object): c is { key: string; vars?: Record<string, string | number> } =>
  'key' in c

/** Resolve a cell (content string, UI key, plain string or number) in one language. */
export function resolveCell(c: Cell, lang: Lang): string {
  if (typeof c === 'number') return String(c)
  if (typeof c === 'string') return c
  if (isKey(c)) return i18n.t(c.key, { ...c.vars, lng: lang })
  return lang === 'kn' && c.kn ? c.kn : c.en
}

export function useTxt() {
  const { t, lang } = useText()
  return {
    t,
    lang,
    txt: (c: Cell) => resolveCell(c, lang),
    unit: (u?: Unit) => (u ? t(`units.${u}`) : ''),
  }
}
