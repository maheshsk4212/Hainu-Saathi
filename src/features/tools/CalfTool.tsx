import { addDays, subDays } from 'date-fns'
import { StatusBadge } from '../../components/Badge'
import { Card, CardTitle } from '../../components/Card'
import { DateField } from '../../components/DateField'
import { NumberStepper } from '../../components/NumberStepper'
import { PageHeader } from '../../components/PageHeader'
import { HeroResult, ResultTable } from '../../components/Result'
import { Segmented } from '../../components/Segmented'
import { content } from '../../content'
import {
  ageInDays,
  calfHealth,
  calfMilkRules,
  calfPlanForAge,
  calfPlanRows,
} from '../../lib/formulas'
import { fmtDate, fmtDay, fmtNum, isoDay, parseIsoDay } from '../../lib/format'
import { useText } from '../../lib/i18n'
import { useToolState } from './useToolState'

export function CalfTool() {
  const { t, tl, lang } = useText()
  const today = new Date()
  const [s, set] = useToolState('calf', {
    birth: isoDay(subDays(today, 20)),
    weightKg: null as number | null,
    sex: 'female' as 'female' | 'male',
    crossbred: 'yes' as 'yes' | 'no',
  })
  const birth = parseIsoDay(s.birth)
  const age = birth ? ageInDays(birth, today) : null
  const plan = age !== null && age >= 0 ? calfPlanForAge(age) : null
  const rules = s.weightKg ? calfMilkRules(s.weightKg) : null
  const health =
    birth && age !== null && age >= 0
      ? calfHealth(
          birth,
          { sex: s.sex, crossbred: s.crossbred === 'yes' },
          subDays(today, 7),
          addDays(today, 30),
        )
      : []
  const heiferAge = Object.keys(content.tmr.heifer)[0]
  const heiferRation = content.tmr.heifer[heiferAge]
  const lastPlanDay = calfPlanRows().at(-1)!.toDay

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={t('tools.calf.title')} back="/tools" />
      <Card className="flex flex-col gap-4">
        <DateField
          label={t('tools.calf.birth')}
          value={birth}
          max={today}
          onChange={(d) => set({ birth: d ? isoDay(d) : '' })}
        />
        <Segmented
          label={t('tools.calf.sex')}
          value={s.sex}
          onChange={(sex) => set({ sex })}
          options={[
            { value: 'female', label: t('tools.calf.female') },
            { value: 'male', label: t('tools.calf.male') },
          ]}
        />
        <Segmented
          label={t('tools.calf.crossbred')}
          value={s.crossbred}
          onChange={(crossbred) => set({ crossbred })}
          options={[
            { value: 'yes', label: t('common.yes') },
            { value: 'no', label: t('common.no') },
          ]}
        />
        <NumberStepper
          label={t('tools.calf.weight')}
          value={s.weightKg}
          min={0}
          max={300}
          unit={t('units.kg')}
          onChange={(weightKg) => set({ weightKg })}
        />
      </Card>

      {age !== null && age < 0 && (
        <p className="font-semibold text-danger-text">{t('tools.calf.future')}</p>
      )}

      {plan?.phase === 'newborn' && (
        <>
          <HeroResult
            label={t('tools.calf.age')}
            value={age}
            unit={t('units.days')}
            note={t('tools.calf.planStarts', {
              day: plan.nextChangeDay,
              date: fmtDate(addDays(birth!, plan.nextChangeDay), lang),
            })}
          />
          <Card>
            <CardTitle>{t('learn.blocks.firstHours')}</CardTitle>
            <ul className="list-disc space-y-1 pl-6">
              {content.calf.first_hours.map((x) => (
                <li key={x.en}>{tl(x)}</li>
              ))}
            </ul>
          </Card>
        </>
      )}

      {plan?.phase === 'plan' && (
        <>
          <HeroResult
            label={t('tools.calf.today', { age })}
            value={`${fmtNum(plan.milkAM)} + ${fmtNum(plan.milkPM)}`}
            unit={t('tools.calf.litresAmPm')}
            note={
              plan.nextChangeDay !== null
                ? t('tools.calf.nextChange', {
                    date: fmtDate(addDays(birth!, plan.nextChangeDay), lang),
                    day: plan.nextChangeDay,
                  })
                : t('tools.calf.lastStage', { day: lastPlanDay })
            }
          />
          <Card>
            <ResultTable
              head={[t('learn.cols.item'), t('tools.calf.perDay')]}
              rows={[
                [t('learn.cols.milkAM'), fmtNum(plan.milkAM)],
                [t('learn.cols.milkPM'), fmtNum(plan.milkPM)],
                [t('learn.cols.starterG'), fmtNum(plan.starterG)],
                [t('learn.cols.grassG'), fmtNum(plan.grassG)],
              ]}
            />
            <p className="mt-3 text-text-muted">{tl(content.calf.starter_note)}</p>
          </Card>
        </>
      )}

      {plan?.phase === 'after' && (
        <>
          <HeroResult
            label={t('tools.calf.age')}
            value={age}
            unit={t('units.days')}
            note={t('tools.calf.planEnded', { day: lastPlanDay })}
          />
          <Card>
            <CardTitle>{t('tools.calf.heiferRation', { age: heiferAge })}</CardTitle>
            <ResultTable
              head={[t('learn.cols.item'), t('learn.cols.kg')]}
              rows={Object.entries(heiferRation).map(([k, v]) => [
                tl(content.tmr.ingredients[k] ?? { en: k }),
                String(v),
              ])}
            />
          </Card>
        </>
      )}

      {rules && (
        <Card>
          <CardTitle>
            {t('learn.blocks.calfMilkRules')} <StatusBadge status="unconfirmed" />
          </CardTitle>
          <dl className="divide-y divide-border">
            <div className="flex justify-between gap-2 py-2">
              <dt>{t('tools.calf.whiteboard')}</dt>
              <dd className="num">
                {rules.whiteboardLPerDay === null
                  ? t('common.askTrainer')
                  : `${rules.whiteboardLPerDay} ${t('tools.calf.lPerDay')}`}
              </dd>
            </div>
            <div className="flex justify-between gap-2 py-2">
              <dt>{tl(content.calf.milk_rules.signboard.rule)}</dt>
              <dd className="num">
                {fmtNum(rules.signboardLPerDay, 1)} {t('tools.calf.lPerDay')}
              </dd>
            </div>
          </dl>
          <p className="mt-2 text-text-muted">{t('tools.calf.rulesDiffer')}</p>
        </Card>
      )}

      {health.length > 0 && (
        <Card>
          <CardTitle>{t('tools.calf.health')}</CardTitle>
          <ul className="flex flex-col gap-2">
            {health.map((h, i) => (
              <li
                key={i}
                className="flex flex-wrap justify-between gap-x-3 border-b border-border py-2 last:border-0"
              >
                <span className="font-semibold">
                  {tl(h.title)} <StatusBadge status={h.status} />
                </span>
                <span
                  className={`tabular-nums ${h.date < today ? 'font-semibold text-warning-text' : ''}`}
                >
                  {h.dateTo
                    ? `${fmtDay(h.date, lang)} – ${fmtDay(h.dateTo, lang)}`
                    : fmtDay(h.date, lang)}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-sm text-text-muted">{t('tools.calf.healthNote')}</p>
        </Card>
      )}
    </div>
  )
}
