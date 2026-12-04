import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { Button } from '../../components/Button'
import { Card, CardTitle } from '../../components/Card'
import { NumberStepper } from '../../components/NumberStepper'
import { PageHeader } from '../../components/PageHeader'
import { HeroResult } from '../../components/Result'
import { content } from '../../content'
import { db, type MonthlyRecord } from '../../db/db'
import { costPerLitre, type Band } from '../../lib/formulas'
import { fmtNum, fmtRs } from '../../lib/format'
import { format } from 'date-fns'
import { useText } from '../../lib/i18n'
import { useFarm } from '../../lib/useFarm'

const empty = (month: string): MonthlyRecord => ({
  id: month,
  month,
  animals: 0,
  tmrKg: 0,
  tmrCost: 0,
  calfCost: 0,
  otherCost: 0,
  milkL: 0,
  revenue: 0,
})

const bandStyle: Record<Band, string> = {
  green: 'border-primary text-primary-text',
  amber: 'border-warning text-warning-text',
  red: 'border-danger text-danger-text',
}

export function CostTool() {
  const { t } = useText()
  const farm = useFarm()
  const [rec, setRec] = useState<MonthlyRecord>(() => empty(format(new Date(), 'yyyy-MM')))
  const [saved, setSaved] = useState(false)
  const history =
    useLiveQuery(
      () =>
        db.monthlyRecords
          .orderBy('month')
          .reverse()
          .limit(content.tools.cost_per_litre.history_months)
          .toArray(),
      [],
    ) ?? []
  const r = costPerLitre(rec)
  const set = (patch: Partial<MonthlyRecord>) => {
    setSaved(false)
    setRec((x) => ({ ...x, ...patch }))
  }
  const load = async (month: string) => {
    setSaved(false)
    setRec((await db.monthlyRecords.get(month)) ?? empty(month))
  }
  const num = (key: keyof MonthlyRecord, label: string, step: number, unit?: string) => (
    <NumberStepper
      label={label}
      value={rec[key] as number}
      step={step}
      min={0}
      unit={unit}
      onChange={(v) => set({ [key]: v ?? 0 } as Partial<MonthlyRecord>)}
    />
  )

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={t('tools.cost_per_litre.title')} back="/tools" />
      <Card className="flex flex-col gap-4">
        <label className="block">
          <span className="mb-1 block font-semibold">{t('tools.cost_per_litre.month')}</span>
          <input
            type="month"
            value={rec.month}
            onChange={(e) => e.target.value && void load(e.target.value)}
            className="num min-h-[56px] w-full rounded-button border-2 border-border bg-surface px-3"
          />
        </label>
        {num('animals', t('tools.cost_per_litre.animals'), 1)}
        {num('milkL', t('tools.cost_per_litre.milkL'), 50, t('units.L'))}
        {num('tmrKg', t('tools.cost_per_litre.tmrKg'), 100, t('units.kg'))}
        {num('tmrCost', t('tools.cost_per_litre.tmrCost'), 500, '₹')}
        {num('calfCost', t('tools.cost_per_litre.calfCost'), 100, '₹')}
        {num('otherCost', t('tools.cost_per_litre.otherCost'), 100, '₹')}
        {num('revenue', t('tools.cost_per_litre.revenue'), 500, '₹')}
        <Button
          variant="secondary"
          disabled={!rec.milkL}
          onClick={() => set({ revenue: Math.round(rec.milkL * farm.milkPricePerL) })}
        >
          {t('tools.cost_per_litre.useMilkPrice', { price: fmtRs(farm.milkPricePerL) })}
        </Button>
      </Card>

      <HeroResult
        label={t('tools.cost_per_litre.result')}
        value={r.costPerL === null ? '–' : fmtRs(r.costPerL)}
        tone={r.band ?? 'primary'}
        note={
          <>
            {r.band && (
              <p className={`font-bold ${bandStyle[r.band].split(' ')[1]}`}>
                {t(`tools.cost_per_litre.band.${r.band}`, { benchmark: fmtRs(r.benchmark) })}
              </p>
            )}
            <p>
              {t('tools.cost_per_litre.totals', {
                cost: fmtRs(r.totalCost, 0),
                profit: fmtRs(r.profit, 0),
              })}
            </p>
          </>
        }
      />
      <Button
        disabled={!rec.milkL}
        onClick={async () => {
          await db.monthlyRecords.put(rec)
          setSaved(true)
        }}
      >
        {t('tools.cost_per_litre.save', { month: rec.month })}
      </Button>
      {saved && (
        <p role="status" className="font-semibold text-primary-text">
          {t('common.saved')}
        </p>
      )}

      {history.length > 0 && (
        <Card>
          <CardTitle>
            {t('tools.cost_per_litre.history', { n: content.tools.cost_per_litre.history_months })}
          </CardTitle>
          <ul className="flex flex-col gap-2">
            {history.map((h) => {
              const hr = costPerLitre(h)
              return (
                <li key={h.id}>
                  <button
                    type="button"
                    onClick={() => void load(h.month)}
                    className="flex min-h-tap w-full items-center justify-between gap-2 rounded-button border border-border px-3 py-2 text-left active:bg-background"
                  >
                    <span className="font-semibold tabular-nums">{h.month}</span>
                    <span className="text-text-muted tabular-nums">
                      {fmtNum(h.milkL, 0)} {t('units.L')}
                    </span>
                    <span
                      className={`rounded-full border-2 px-2 font-bold tabular-nums ${hr.band ? bandStyle[hr.band] : ''}`}
                    >
                      {hr.costPerL === null ? '–' : fmtRs(hr.costPerL)}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </Card>
      )}
    </div>
  )
}
