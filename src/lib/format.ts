import { format } from 'date-fns'
import { enIN, kn } from 'date-fns/locale'
import type { Lang } from './store'

/** Indian digit grouping (1,35,900), Latin digits in both languages. */
export const fmtNum = (n: number, maxDp = 2) =>
  n.toLocaleString('en-IN', { maximumFractionDigits: maxDp })
export const fmtRs = (n: number, maxDp = 2) => `₹${fmtNum(n, maxDp)}`
export const fmtDate = (d: Date, lang: Lang, pattern = 'd MMM yyyy') =>
  format(d, pattern, { locale: lang === 'kn' ? kn : enIN })
export const fmtDay = (d: Date, lang: Lang) => fmtDate(d, lang, 'EEE, d MMM')
/** yyyy-MM-dd for <input type="date"> */
export const isoDay = (d: Date) => format(d, 'yyyy-MM-dd')
export const parseIsoDay = (s: string) => (s ? new Date(`${s}T00:00:00`) : null)
