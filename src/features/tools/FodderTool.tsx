import { Card, CardTitle } from '../../components/Card'
import { DateField } from '../../components/DateField'
import { NumberStepper } from '../../components/NumberStepper'
import { PageHeader } from '../../components/PageHeader'
import { HeroResult } from '../../components/Result'
import { content } from '../../content'
import { fodderPlan } from '../../lib/formulas'
import { fmtDate, fmtNum, isoDay, parseIsoDay } from '../../lib/format'
import { useText } from '../../lib/i18n'
import { useFarm } from '../../lib/useFarm'
import { useToolState } from './useToolState'

export function FodderTool() {
  const { t, tl, lang } = useText()
  const farm = useFarm()
  const [s, set] = useToolState('fodder', {
    cows: 10 as number | null,
    planted: isoDay(new Date()),
  })
  const planted = parseIsoDay(s.planted) ?? new Date()
  const f = s.cows ? fodderPlan(s.cows, planted) : null
  const have = farm.fodderAcres

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={t('tools.fodder.title')} back="/tools" />
      <Card className="flex flex-col gap-4">
        <NumberStepper
          label={t('tools.cows')}
          value={s.cows}
          min={0}
          max={500}
          onChange={(cows) => set({ cows })}
        />
        <DateField
          label={t('tools.fodder.planted')}
          value={planted}
          onChange={(d) => set({ planted: isoDay(d ?? new Date()) })}
        />
      </Card>
      {f && (
        <>
          <HeroResult
            label={t('tools.fodder.acresNeeded')}
            value={fmtNum(f.acres)}
            unit={t('tools.fodder.acres')}
            note={
              <>
                <p>{t('tools.fodder.rule', { n: content.fodder.cows_per_fodder_acre })}</p>
                {have !== null && (
                  <p
                    className={`font-semibold ${have >= f.acres ? 'text-primary-text' : 'text-warning-text'}`}
                  >
                    {have >= f.acres
                      ? t('tools.fodder.enough', { have })
                      : t('tools.fodder.short', { have, short: fmtNum(f.acres - have) })}
                  </p>
                )}
              </>
            }
          />
          <Card>
            <CardTitle>{t('tools.fodder.slips')}</CardTitle>
            <dl className="divide-y divide-border">
              <div className="flex justify-between py-2">
                <dt>{t('learn.labels.slips1')}</dt>
                <dd className="num">{fmtNum(f.slips1, 0)}</dd>
              </div>
              <div className="flex justify-between py-2">
                <dt>{t('learn.labels.slips2')}</dt>
                <dd className="num">{fmtNum(f.slips2, 0)}</dd>
              </div>
            </dl>
          </Card>
          <Card>
            <CardTitle>{t('tools.fodder.cuts')}</CardTitle>
            <ol className="flex flex-col gap-2">
              {f.cuts.map((c) => (
                <li
                  key={c.n}
                  className="flex justify-between gap-2 border-b border-border py-2 last:border-0"
                >
                  <span className="font-semibold">{t('tools.fodder.cutN', { n: c.n })}</span>
                  <span className="tabular-nums">
                    {c.n === 1
                      ? fmtDate(c.from, lang)
                      : `${fmtDate(c.from, lang)} – ${fmtDate(c.to, lang)}`}
                  </span>
                </li>
              ))}
            </ol>
          </Card>
          <Card>
            <CardTitle>{t('tools.fodder.yield')}</CardTitle>
            <p className="num">
              {fmtNum(f.yieldLowT, 0)}–{fmtNum(f.yieldHighT, 0)} {t('tools.fodder.tPerYear')}
            </p>
            <p className="mt-1 text-text-muted">{tl(content.fodder.planning_yield_note)}</p>
          </Card>
        </>
      )}
    </div>
  )
}
