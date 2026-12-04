import { TriangleAlert } from 'lucide-react'
import { StatusBadge } from '../../components/Badge'
import { Card, CardTitle } from '../../components/Card'
import { DateField } from '../../components/DateField'
import { PageHeader } from '../../components/PageHeader'
import { ResultTable } from '../../components/Result'
import { Segmented } from '../../components/Segmented'
import { content } from '../../content'
import { dryingOffPlan, dryOffStartFromAI } from '../../lib/formulas'
import { fmtDate, fmtDay, fmtNum, isoDay, parseIsoDay } from '../../lib/format'
import { useText } from '../../lib/i18n'
import { useToolState } from './useToolState'

export function DryingOffTool() {
  const { t, tl, lang } = useText()
  const d = content.drying_off
  const [s, set] = useToolState('drying_off', {
    mode: 'start' as 'start' | 'ai',
    start: isoDay(new Date()),
    ai: '',
  })
  const ai = parseIsoDay(s.ai)
  const start = s.mode === 'ai' ? (ai ? dryOffStartFromAI(ai) : null) : parseIsoDay(s.start)
  const plan = start ? dryingOffPlan(start) : null

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={t('tools.drying_off.title')} back="/tools" />
      <p className="text-text-muted">{tl(d.when)}</p>
      <Card className="flex flex-col gap-4">
        <Segmented
          label={t('tools.drying_off.from')}
          value={s.mode}
          onChange={(mode) => set({ mode })}
          options={[
            { value: 'start', label: t('tools.drying_off.startDate') },
            { value: 'ai', label: t('tools.drying_off.aiDate') },
          ]}
        />
        {s.mode === 'start' ? (
          <DateField
            label={t('tools.drying_off.startDate')}
            value={parseIsoDay(s.start)}
            onChange={(x) => set({ start: x ? isoDay(x) : '' })}
          />
        ) : (
          <>
            <DateField
              label={t('tools.drying_off.aiDate')}
              value={ai}
              onChange={(x) => set({ ai: x ? isoDay(x) : '' })}
            />
            {start && (
              <p className="font-semibold">
                {t('tools.drying_off.startFromAi', {
                  days: content.breeding.dry_off_after_ai_days,
                  date: fmtDate(start, lang),
                })}{' '}
                <StatusBadge status="unconfirmed" />
              </p>
            )}
          </>
        )}
      </Card>

      {plan && (
        <>
          <Card>
            <CardTitle>
              {t('learn.blocks.dryDays1to7')} <StatusBadge status={d.days_1_7.status} />
            </CardTitle>
            <p className="mb-2 text-sm text-text-muted">{t('learn.perCowPerDayKg')}</p>
            <ResultTable
              head={[
                t('learn.cols.item'),
                ...d.days_1_7.oil_cake.map((_, i) => t('learn.cols.step', { n: i + 1 })),
              ]}
              rows={[
                [
                  tl(content.tmr.ingredients.oil_cake),
                  ...d.days_1_7.oil_cake.map((v) => fmtNum(v)),
                ],
                [
                  tl(content.tmr.ingredients.maize_grits),
                  ...d.days_1_7.maize_grits.map((v) => fmtNum(v)),
                ],
                [tl(content.tmr.ingredients.dry), ...d.days_1_7.dry_fodder.map((v) => fmtNum(v))],
              ]}
            />
          </Card>
          <Card>
            <CardTitle>{t('tools.drying_off.dayByDay')}</CardTitle>
            <ol className="flex flex-col">
              {plan.days.map((day) => (
                <li
                  key={day.day}
                  className={`flex gap-3 border-b border-border py-2 last:border-0 ${day.alert ? 'rounded-button border-2 border-danger p-2' : ''}`}
                >
                  <span className="num w-10 shrink-0">{day.day}</span>
                  <span className="flex-1">
                    <span className="block text-sm text-text-muted">{fmtDay(day.date, lang)}</span>
                    <span className="block font-semibold">
                      {t(`tools.drying_off.kind.${day.kind}`)}
                    </span>
                    {day.alert && (
                      <span className="mt-1 flex items-start gap-1 font-semibold text-danger-text">
                        <TriangleAlert aria-hidden size={20} className="mt-0.5 shrink-0" />{' '}
                        {tl(d.alert)}
                      </span>
                    )}
                  </span>
                </li>
              ))}
            </ol>
          </Card>
          <Card>
            <CardTitle>
              {t('tools.drying_off.afterTitle', { date: fmtDate(plan.lowFeedUntil, lang) })}
            </CardTitle>
            <p>{tl(d.after)}</p>
          </Card>
        </>
      )}
    </div>
  )
}
