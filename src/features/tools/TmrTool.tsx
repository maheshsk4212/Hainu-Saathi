import { RotateCcw, Sun } from 'lucide-react'
import { Button } from '../../components/Button'
import { Card, CardTitle } from '../../components/Card'
import { NumberStepper } from '../../components/NumberStepper'
import { PageHeader } from '../../components/PageHeader'
import { HeroResult, ResultTable } from '../../components/Result'
import { Segmented } from '../../components/Segmented'
import { content } from '../../content'
import { FeedArt } from '../../components/art/FeedArt'
import { IngredientKey } from '../../content/schema'
import {
  concentrateCheck,
  defaultPrices,
  isSummer,
  STAGES,
  tmrPlan,
  type Prices,
  type Stage,
} from '../../lib/formulas'
import { fmtNum, fmtRs } from '../../lib/format'
import { useText } from '../../lib/i18n'
import { useToolState } from './useToolState'

export function TmrTool() {
  const { t, tl } = useText()
  const [s, set] = useToolState('tmr', {
    stage: 'early' as Stage,
    cows: 1 as number | null,
    milkL: null as number | null,
    prices: null as Prices | null,
  })
  const prices = { ...defaultPrices(), ...(s.prices ?? {}) }
  const cows = s.cows ?? 0
  const plan = tmrPlan(s.stage, cows, prices)
  const check = s.milkL ? concentrateCheck(s.stage, s.milkL) : null
  const stageInfo = content.tmr.stages[s.stage]

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={t('tools.tmr.title')} back="/tools" />
      {isSummer(new Date()) && (
        <p className="flex items-start gap-2 rounded-card border-2 border-warning bg-surface p-3 font-semibold">
          <Sun aria-hidden size={22} className="mt-0.5 shrink-0 text-warning-text" />
          {tl(content.tmr.summer_note)}
        </p>
      )}
      <Card className="flex flex-col gap-4">
        <Segmented<Stage>
          label={t('tools.tmr.stage')}
          value={s.stage}
          onChange={(stage) => set({ stage })}
          options={STAGES.map((v) => ({ value: v, label: t(`stages.${v}`) }))}
        />
        <p className="-mt-2 text-text-muted">
          {t('tools.tmr.stageInfo', { days: stageInfo.days, milk: stageInfo.milkL })}
        </p>
        <NumberStepper
          label={t('tools.cows')}
          value={s.cows}
          min={0}
          max={500}
          onChange={(cows) => set({ cows })}
        />
        <NumberStepper
          label={t('tools.tmr.milkPerCow')}
          value={s.milkL}
          min={0}
          max={60}
          unit={t('units.L')}
          onChange={(milkL) => set({ milkL })}
        />
      </Card>

      <HeroResult
        label={t('tools.tmr.costPerCowDay')}
        value={fmtRs(plan.costPerCowDay)}
        note={
          <>
            <p>
              {t('tools.tmr.groupDay', {
                cost: fmtRs(plan.costGroupDay),
                kg: fmtNum(plan.kgGroup),
              })}
            </p>
            <p>
              {t('tools.tmr.groupMonth', {
                cost: fmtRs(plan.costGroupMonth, 0),
                days: content.tools.days_per_month,
              })}
            </p>
          </>
        }
      />

      {check && (
        <Card className={`border-2 ${check.diffKg < 0 ? 'border-warning' : 'border-primary'}`}>
          <CardTitle>{t('tools.tmr.concentrateTitle')}</CardTitle>
          <p>{t('tools.tmr.concentrateRule', { kg: content.tmr.concentrate_kg_per_L_milk })}</p>
          <p className="mt-1 font-semibold">
            {t('tools.tmr.concentrateResult', {
              fed: fmtNum(check.fedKg),
              needed: fmtNum(check.neededKg),
            })}
          </p>
          {check.diffKg < 0 && (
            <p className="mt-1 font-semibold text-warning-text">
              {t('tools.tmr.concentrateLow', { kg: fmtNum(-check.diffKg) })}
            </p>
          )}
        </Card>
      )}

      <Card>
        <CardTitle>{t('tools.tmr.forGroup', { count: cows })}</CardTitle>
        <ResultTable
          head={[
            t('learn.cols.item'),
            t('tools.tmr.kgPerCow'),
            t('tools.tmr.kgTotal'),
            t('tools.tmr.cost'),
          ]}
          rows={plan.rows.map((r) => [
            <span key={r.id} className="flex items-center gap-2">
              <FeedArt id={r.id} size={32} />
              {tl(content.tmr.ingredients[r.id])}
            </span>,
            fmtNum(r.kgPerCow),
            fmtNum(r.kgGroup),
            fmtRs(r.costGroup),
          ])}
          foot={[t('learn.labels.total'), '', fmtNum(plan.kgGroup), fmtRs(plan.costGroupDay)]}
        />
      </Card>

      <details className="rounded-card border border-border bg-surface p-4">
        <summary className="min-h-tap cursor-pointer py-2 text-title font-bold">
          {t('tools.tmr.editPrices')}
        </summary>
        <div className="mt-3 flex flex-col gap-4">
          {IngredientKey.options.map((id) => (
            <NumberStepper
              key={id}
              label={`${tl(content.tmr.ingredients[id])} (${t('learn.cols.rsPerKg')})`}
              value={prices[id]}
              step={prices[id] >= 10 ? 1 : 0.5}
              min={0}
              onChange={(v) => set({ prices: { ...prices, [id]: v ?? 0 } })}
            />
          ))}
          <Button
            variant="secondary"
            icon={<RotateCcw aria-hidden size={20} />}
            onClick={() => set({ prices: null })}
          >
            {t('tools.resetPrices')}
          </Button>
        </div>
      </details>
    </div>
  )
}
