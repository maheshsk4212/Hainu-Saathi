import { Card, CardTitle } from '../../components/Card'
import { NumberStepper } from '../../components/NumberStepper'
import { PageHeader } from '../../components/PageHeader'
import { HeroResult, ResultTable } from '../../components/Result'
import { content } from '../../content'
import { silageSize } from '../../lib/formulas'
import { fmtNum } from '../../lib/format'
import { useText } from '../../lib/i18n'
import { useToolState } from './useToolState'

export function SilageTool() {
  const { t, tl } = useText()
  const [s, set] = useToolState('silage', {
    cows: 10 as number | null,
    months: 3 as number | null,
    kg: content.silage.default_kg_per_cow_per_day as number | null,
  })
  const r = s.cows && s.months && s.kg ? silageSize(s.cows, s.months, s.kg) : null
  const kg = t('units.kg')

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={t('tools.silage.title')} back="/tools" />
      <Card className="flex flex-col gap-4">
        <NumberStepper
          label={t('tools.cows')}
          value={s.cows}
          min={0}
          max={500}
          onChange={(cows) => set({ cows })}
        />
        <NumberStepper
          label={t('tools.silage.months')}
          value={s.months}
          min={0}
          max={24}
          onChange={(months) => set({ months })}
        />
        <NumberStepper
          label={t('tools.silage.kgPerCow')}
          value={s.kg}
          min={0}
          max={60}
          unit={kg}
          onChange={(v) => set({ kg: v })}
        />
      </Card>
      {r && (
        <>
          <HeroResult
            label={t('tools.silage.needed')}
            value={fmtNum(r.tonnes)}
            unit={t('tools.silage.tonnes')}
            note={t('tools.silage.volume', {
              cuft: fmtNum(r.cubicFeet, 0),
              density: content.silage.density_kg_per_cuft,
            })}
          />
          <Card>
            <CardTitle>
              {r.store === 'bunker' ? t('learn.labels.bunker') : t('learn.labels.pit')}
            </CardTitle>
            <p className="mb-3">
              {tl(r.store === 'bunker' ? content.silage.stores.bunker : content.silage.stores.pit)}
            </p>
            <p className="mb-2 font-semibold">{t('tools.silage.exampleSizes')}</p>
            <ResultTable
              head={[t('tools.silage.width'), t('tools.silage.height'), t('tools.silage.length')]}
              rows={r.examples.map((e) => [
                `${e.width} ${t('units.ft')}`,
                `${e.height} ${t('units.ft')}`,
                `${fmtNum(e.length, 1)} ${t('units.ft')}`,
              ])}
            />
          </Card>
          <Card>
            <CardTitle>{t('tools.silage.sugarTitle', { t: fmtNum(r.tonnes) })}</CardTitle>
            <p className="mb-2 font-semibold text-warning-text">{t('learn.oneSugarSource')}</p>
            <ResultTable
              head={[t('tools.silage.option'), t('learn.cols.kg')]}
              rows={[
                [t('learn.labels.sugarcane'), fmtNum(r.sugar.sugarcaneKg)],
                [t('learn.labels.dorb'), fmtNum(r.sugar.dorbKg)],
                [
                  t('learn.labels.maizePowder'),
                  t('learn.labels.plusJaggery', {
                    maize: fmtNum(r.sugar.maizePowderKg),
                    jaggery: fmtNum(r.sugar.jaggeryKg),
                  }),
                ],
              ]}
            />
            <p className="mt-3">
              <span className="font-semibold">{t('learn.labels.siloSure')}: </span>
              {t('learn.labels.siloSureDose', {
                g: fmtNum(r.siloSure.g),
                L: fmtNum(r.siloSure.waterL),
              })}
            </p>
          </Card>
        </>
      )}
    </div>
  )
}
