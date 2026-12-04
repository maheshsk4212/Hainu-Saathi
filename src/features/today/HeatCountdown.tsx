import { differenceInMinutes } from 'date-fns'
import { Link } from 'react-router-dom'
import { buttonClass } from '../../components/Button'
import { Card, CardTitle } from '../../components/Card'
import type { Animal, FarmEvent } from '../../db/db'
import { fmtDate } from '../../lib/format'
import { useText } from '../../lib/i18n'
import { aiSlot } from './HeatPlanCard'
import { heatPlan } from './rules'

/** An open heat: when to do AI, the best window, and a button to log the AI. */
export function HeatCountdown({
  event,
  animal,
  now = new Date(),
}: {
  event: FarmEvent
  animal: Pick<Animal, 'id' | 'tag'>
  now?: Date
}) {
  const { t, lang } = useText()
  const p = heatPlan(new Date(event.date))
  const time = (d: Date) => fmtDate(d, lang, 'EEE h:mm a')
  const mins = (d: Date) => Math.max(0, differenceInMinutes(d, now))
  const hm = (m: number) => t('today.heat.hm', { h: Math.floor(m / 60), m: m % 60 })
  const status =
    now < p.windowFrom
      ? t('today.heat.startsIn', { time: hm(mins(p.windowFrom)) })
      : now <= p.windowTo
        ? t('today.heat.nowBest', { time: hm(mins(p.windowTo)) })
        : t('today.heat.late', { time: hm(mins(p.heatEnds)) })
  return (
    <Card className="border-2 border-warning">
      <CardTitle>{t('today.heat.title', { tag: animal.tag })}</CardTitle>
      <p className="text-number font-bold">{t(aiSlot(p.seen))}</p>
      <p className="font-semibold text-warning-text">{status}</p>
      <p className="mb-3 text-text-muted">
        {t('today.heat.window', { from: time(p.windowFrom), to: time(p.windowTo) })}
      </p>
      <Link to={`/herd/log/ai?animal=${animal.id}`} className={buttonClass('primary', 'w-full')}>
        {t('today.heat.logAi')}
      </Link>
    </Card>
  )
}
