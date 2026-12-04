import { Card, CardTitle } from '../../components/Card'
import { content } from '../../content'
import { fmtDate } from '../../lib/format'
import { useText } from '../../lib/i18n'
import { heatPlan, NOON, sexedSemenOk } from './rules'

/** "AI this evening / tomorrow morning" (spec: breeding.am_pm_rule), from the time heat was seen. */
export const aiSlot = (seen: Date) =>
  seen.getHours() < NOON ? 'today.heat.slotEvening' : 'today.heat.slotMorning'

/** The full heat → AI plan for a sighting time. */
export function HeatPlanCard({
  seen,
  weightKg,
  calvings,
}: {
  seen: Date
  weightKg?: number | null
  calvings?: number
}) {
  const { t, tl, lang } = useText()
  const p = heatPlan(seen)
  const b = content.breeding
  const time = (d: Date) => fmtDate(d, lang, 'EEE d MMM, h:mm a')
  // Second end of a range: drop the day when it is the same day.
  const end = (a: Date, b: Date) =>
    a.toDateString() === b.toDateString() ? fmtDate(b, lang, 'h:mm a') : time(b)
  const sexedOk =
    weightKg !== undefined && calvings !== undefined && sexedSemenOk(weightKg ?? null, calvings)
  return (
    <Card className="border-2 border-primary">
      <CardTitle>{t('today.heat.planTitle')}</CardTitle>
      <p className="text-number font-bold text-primary-text">{t(aiSlot(seen))}</p>
      <p className="mb-3 text-text-muted">{tl(b.am_pm_rule)}</p>
      <dl className="flex flex-col">
        <dt className="mt-3 text-text-muted first:mt-0">
          {t('today.heat.best', { pct: b.ai_success.middle_8h })}
        </dt>
        <dd className="num font-semibold">
          {time(p.windowFrom)} – {end(p.windowFrom, p.windowTo)}
        </dd>
        <dt className="mt-3 text-text-muted first:mt-0">{t('today.heat.sexed')}</dt>
        <dd className="num font-semibold">
          {time(p.sexedFrom)} – {end(p.sexedFrom, p.sexedTo)}
          {calvings !== undefined && (
            <span className={`block ${sexedOk ? 'text-primary-text' : 'text-warning-text'}`}>
              {sexedOk ? t('today.heat.sexedOk') : tl(b.sexed_semen.only_if)}
            </span>
          )}
        </dd>
        <dt className="mt-3 text-text-muted first:mt-0">{t('today.heat.ends')}</dt>
        <dd className="num font-semibold">{time(p.heatEnds)}</dd>
        <dt className="mt-3 text-text-muted first:mt-0">{t('today.heat.next')}</dt>
        <dd className="num font-semibold">
          {fmtDate(p.nextHeatFrom, lang, 'd MMM')} – {fmtDate(p.nextHeatTo, lang, 'd MMM')}
        </dd>
      </dl>
      <p className="mt-3 text-text-muted">
        {t('today.heat.success', {
          early: b.ai_success.early_8h,
          middle: b.ai_success.middle_8h,
          late: b.ai_success.late_8h,
        })}
      </p>
    </Card>
  )
}
