/**
 * Charts and infographics for Learn. Every number comes from content/*.json; the table with the
 * same numbers stays one tap away under each chart.
 */
import { Link } from 'react-router-dom'
import { FeedArt } from '../../components/art/FeedArt'
import { StatusBadge } from '../../components/Badge'
import { buttonClass } from '../../components/Button'
import { Card, CardTitle } from '../../components/Card'
import { BarChart, ReadOut, ShareBar, StackedBars, type Series } from '../../components/charts'
import { content } from '../../content'
import { endOf, niceMax, rangeOf } from '../../lib/chartMath'
import { IngredientKey } from '../../content/schema'
import { fmtNum, fmtRs } from '../../lib/format'
import { useText } from '../../lib/i18n'
import { useState } from 'react'
import type { ChartId } from './sections'

const c = content
const STAGES = ['early', 'mid', 'late', 'dry'] as const
/** Fixed stack order and colours (validated adjacent pairs, see tailwind tokens). */
const MAIN_FEEDS = ['dry', 'silage', 'green', 'maize_grits', 'oil_cake'] as const
const FEED_CLASS: Record<string, string> = {
  dry: 'fill-series-1',
  silage: 'fill-series-2',
  green: 'fill-series-3',
  maize_grits: 'fill-series-4',
  oil_cake: 'fill-series-5',
  other: 'fill-series-other',
}

function TmrChart() {
  const { t, tl } = useText()
  const others = IngredientKey.options.filter((i) => !(MAIN_FEEDS as readonly string[]).includes(i))
  const series: Series[] = [
    ...MAIN_FEEDS.map((id) => ({
      id,
      label: tl(c.tmr.ingredients[id]),
      className: FEED_CLASS[id],
      icon: <FeedArt id={id} size={24} />,
    })),
    { id: 'other', label: t('charts.tmr.others'), className: FEED_CLASS.other },
  ]
  const rows = STAGES.map((s) => {
    const st = c.tmr.stages[s]
    return {
      id: s,
      label: `${t(`stages.${s}`)} · ${st.milkL} ${t('units.L')}`,
      values: {
        ...Object.fromEntries(MAIN_FEEDS.map((f) => [f, st[f]])),
        other: others.reduce((sum, o) => sum + (st[o] ?? 0), 0),
      },
    }
  })
  return (
    <StackedBars
      title={t('charts.tmr.title')}
      unit={t('units.kg')}
      series={series}
      rows={rows}
      initial={0}
      detail={(row) => {
        const st = c.tmr.stages[row.id as (typeof STAGES)[number]]
        return (
          <div className="mt-3 rounded-card border border-border p-3">
            <p className="mb-2 font-bold">
              {t(`stages.${row.id}`)} · {t('charts.tmr.days', { days: st.days })}
            </p>
            <ul className="grid grid-cols-2 gap-2">
              {IngredientKey.options
                .filter((i) => st[i])
                .map((i) => (
                  <li key={i} className="flex items-center gap-2">
                    <FeedArt id={i} size={32} />
                    <span className="min-w-0">
                      <span className="block leading-tight">{tl(c.tmr.ingredients[i])}</span>
                      <span className="num font-bold">
                        {fmtNum(st[i])} {t('units.kg')}
                      </span>
                    </span>
                  </li>
                ))}
            </ul>
            <p className="mt-3 text-number font-bold">
              {t('charts.tmr.costDay', { rs: fmtRs(st.costPerDay) })}
            </p>
            <Link to="/tools/tmr" className={buttonClass('secondary', 'mt-2 w-full')}>
              {t('charts.tmr.openTool')}
            </Link>
          </div>
        )
      }}
    />
  )
}

function FodderChart() {
  const { t, tl } = useText()
  const crops = c.fodder.varieties.filter((v) => !v.items)
  const max = niceMax(Math.max(...crops.map((v) => rangeOf(v.yield_t_acre)?.[1] ?? 0)))
  return (
    <div>
      <p className="mb-3 font-semibold">{t('charts.fodder.title')}</p>
      <ul className="flex flex-col gap-3">
        {crops.map((v) => {
          const r = rangeOf(v.yield_t_acre)
          return (
            <li key={v.id} className="flex items-center gap-3 border-b border-border pb-3">
              <FeedArt id={v.id} size={56} className="rounded-button bg-background p-1" />
              <div className="min-w-0 flex-1">
                <p className="font-bold">{tl(v.name)}</p>
                <p className="text-text-muted">
                  {v.use ? tl(v.use) : ''}
                  {v.cp ? ` · ${t('charts.fodder.protein', { cp: v.cp })}` : ''}
                </p>
                {r ? (
                  <div className="mt-1 flex items-center gap-2">
                    <svg viewBox="0 0 200 12" className="h-3 flex-1" aria-hidden>
                      <rect width={200} height={12} rx={6} className="fill-border" />
                      <rect
                        x={0}
                        width={(r[1] / max) * 200}
                        height={12}
                        rx={6}
                        className="fill-series-3 opacity-40"
                      />
                      <rect
                        x={0}
                        width={(r[0] / max) * 200}
                        height={12}
                        rx={6}
                        className="fill-series-3"
                      />
                    </svg>
                    <span className="num shrink-0 font-semibold">
                      {v.yield_t_acre} {t('charts.fodder.unit')}
                    </span>
                  </div>
                ) : (
                  <p className="text-text-muted">{t('charts.fodder.noYield')}</p>
                )}
              </div>
            </li>
          )
        })}
      </ul>
      <p className="mt-2 text-text-muted">{t('charts.fodder.legend')}</p>
    </div>
  )
}

function LactationChart() {
  const { t } = useText()
  const [sel, setSel] = useState(1)
  const phases = c.breeding.lactation.map((l) => {
    const d = rangeOf(l.days)!
    return { ...l, from: d[0], to: d[1], milkR: rangeOf(l.milk), end: endOf(l.milk) }
  })
  const lastDay = Math.max(...phases.map((p) => p.to))
  // Axis top: next 10 L above the peak (keeps the curve tall on a phone).
  const topMilk = Math.ceil(Math.max(...phases.map((p) => p.milkR?.[1] ?? 0)) / 10) * 10 || 10
  const W = 320
  const H = 170
  const top = 16
  const base = H - 28
  const X = (d: number) => (d / lastDay) * W
  const Y = (m: number) => base - (m / topMilk) * (base - top)
  const p = phases[sel]
  const feed = p.phase in c.tmr.stages ? c.tmr.stages[p.phase as (typeof STAGES)[number]] : null
  return (
    <figure>
      <figcaption className="mb-1 font-semibold">{t('charts.lactation.title')}</figcaption>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full overflow-visible"
        role="group"
        aria-label={t('charts.lactation.title')}
      >
        {[0.5, 1].map((f) => (
          <g key={f}>
            <line
              x1={0}
              x2={W}
              y1={Y(topMilk * f)}
              y2={Y(topMilk * f)}
              className="stroke-border"
              strokeDasharray="3 4"
            />
            <text
              x={W}
              textAnchor="end"
              y={Y(topMilk * f) - 3}
              className="fill-text-muted num"
              fontSize={11}
            >
              {fmtNum(topMilk * f)} {t('units.L')}
            </text>
          </g>
        ))}
        {phases.map((ph, i) => {
          const x0 = X(ph.from)
          const x1 = X(ph.to)
          const on = i === sel
          const cls = `${on ? 'fill-primary' : 'fill-primary/40'}`
          let shape = null
          if (ph.milkR && ph.milkR[1] > 0) {
            const endV = ph.end ?? null
            shape =
              endV !== null ? (
                <polygon
                  points={`${x0},${Y(ph.milkR[1])} ${x1},${Y(endV)} ${x1},${base} ${x0},${base}`}
                  className={cls}
                />
              ) : (
                <rect
                  x={x0 + 1}
                  y={Y(ph.milkR[1])}
                  width={x1 - x0 - 2}
                  height={base - Y(ph.milkR[1])}
                  rx={3}
                  className={cls}
                />
              )
          }
          return (
            <g key={ph.phase}>
              {shape}
              {ph.peak && ph.milkR && (
                <text
                  x={(x0 + x1) / 2}
                  y={Y(ph.milkR[1]) - 5}
                  textAnchor="middle"
                  className="fill-text"
                  fontSize={12}
                  fontWeight={700}
                >
                  {t('charts.lactation.peak')}
                </text>
              )}
              <rect
                x={x0}
                y={base + 4}
                width={Math.max(x1 - x0 - 2, 2)}
                height={8}
                rx={2}
                className={on ? 'fill-text' : 'fill-border'}
              />
              <rect
                x={x0}
                y={0}
                width={x1 - x0}
                height={H}
                fill="transparent"
                role="button"
                tabIndex={0}
                aria-pressed={on}
                aria-label={t(`stages.${ph.phase}`)}
                onClick={() => setSel(i)}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSel(i)}
              />
            </g>
          )
        })}
        <line x1={0} x2={W} y1={base} y2={base} className="stroke-border" strokeWidth={1.5} />
        {[0, 100, 200, 300, lastDay].map((d) => (
          <text
            key={d}
            x={X(d)}
            y={H - 2}
            textAnchor={d === 0 ? 'start' : d === lastDay ? 'end' : 'middle'}
            className="fill-text-muted num"
            fontSize={11}
          >
            {d}
          </text>
        ))}
      </svg>
      <p className="text-center text-text-muted">{t('charts.lactation.axis')}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {phases.map((ph, i) => (
          <button
            key={ph.phase}
            type="button"
            aria-pressed={i === sel}
            onClick={() => setSel(i)}
            className={`min-h-tap rounded-full border-2 px-3 font-semibold ${
              i === sel
                ? 'border-primary-dark bg-primary-dark text-on-primary'
                : 'border-border-input'
            }`}
          >
            {t(`stages.${ph.phase}`)}
          </button>
        ))}
      </div>
      <ReadOut>
        <span className="block">{t('charts.lactation.days', { days: p.days })}</span>
        <span className="block">
          {p.milkR && p.milkR[1] > 0
            ? t('charts.lactation.milk', { milk: p.milk })
            : t(`charts.lactation.${p.phase === 'colostrum' ? 'colostrum' : 'noMilk'}`)}
        </span>
        {feed && (
          <span className="block">
            {t('charts.lactation.feedCost', { rs: fmtRs(feed.costPerDay) })}
          </span>
        )}
      </ReadOut>
    </figure>
  )
}

function AiTimingChart() {
  const { t } = useText()
  const b = c.breeding
  const hours = Number(b.heat_length_h)
  const third = hours / 3
  const keys = ['early_8h', 'middle_8h', 'late_8h'] as const
  return (
    <BarChart
      title={t('charts.ai.title')}
      unit="%"
      hint={t('charts.tapHint')}
      bars={keys.map((k, i) => ({
        label: t('charts.ai.window', { from: fmtNum(third * i), to: fmtNum(third * (i + 1)) }),
        value: b.ai_success[k],
        text: `${b.ai_success[k]}%`,
      }))}
    />
  )
}

function CowYearChart() {
  const { t, tl } = useText()
  const rules = c.task_rules.ai
  const steps = [
    { day: '0', title: t('charts.cowYear.ai'), tone: 'primary' },
    ...rules.map((r) => ({
      day: r.due_to ? `${r.due.d}–${r.due_to.d}` : String(r.due.d),
      title: tl(r.title),
      tone: r.id === 'expected_calving' ? 'accent' : 'muted',
    })),
  ]
  return (
    <div>
      <p className="mb-3 font-semibold">{t('charts.cowYear.title')}</p>
      <ol className="relative flex flex-col gap-3 border-l-4 border-primary/40 pl-5">
        {steps.map((s, i) => (
          <li key={i} className="relative">
            <span
              className={`absolute -left-[31px] top-1 h-5 w-5 rounded-full border-4 border-surface ${
                s.tone === 'primary'
                  ? 'bg-primary'
                  : s.tone === 'accent'
                    ? 'bg-accent'
                    : 'bg-text-muted'
              }`}
              aria-hidden
            />
            <p className="num text-number font-bold">{t('charts.cowYear.day', { d: s.day })}</p>
            <p>{s.title}</p>
          </li>
        ))}
      </ol>
      <p className="mt-3 rounded-button bg-background p-3 font-semibold">
        {t('charts.cowYear.nextAi', { days: c.breeding.ai_after_calving_days })}
      </p>
    </div>
  )
}

function CalfCharts() {
  const { t } = useText()
  const plan = Object.entries(c.calf.plan)
  const bars = (pick: (v: number[]) => number) =>
    plan.map(([days, v]) => ({ label: days, value: pick(v as number[]) }))
  return (
    <div className="flex flex-col gap-5">
      <p className="text-text-muted">{t('charts.calf.age')}</p>
      <BarChart
        title={t('charts.calf.milk')}
        unit={t('units.L')}
        bars={bars((v) => v[0] + v[1])}
        className="fill-series-2"
      />
      <BarChart
        title={t('charts.calf.starter')}
        unit={t('units.g')}
        bars={bars((v) => v[2])}
        className="fill-series-4"
      />
      <BarChart
        title={t('charts.calf.grass')}
        unit={t('units.g')}
        bars={bars((v) => v[3])}
        className="fill-series-3"
        hint={t('charts.tapHint')}
      />
    </div>
  )
}

function CostsChart() {
  const { t } = useText()
  const e = c.economics
  const p = e.per_cow_cycle_405d
  const margin = e.trainer_price - e.cop_rs_per_L
  return (
    <div>
      <div className="mb-4 grid grid-cols-3 gap-2 text-center">
        {[
          { label: t('charts.costs.perL'), v: fmtRs(e.cop_rs_per_L) },
          { label: t('charts.costs.price'), v: fmtRs(e.trainer_price) },
          { label: t('charts.costs.margin'), v: fmtRs(margin) },
        ].map((x, i) => (
          <div
            key={i}
            className={`rounded-card p-2 ${i === 2 ? 'bg-primary-dark text-on-primary' : 'bg-background'}`}
          >
            <p className="num text-number font-bold">{x.v}</p>
            <p className="leading-tight">{x.label}</p>
          </div>
        ))}
      </div>
      <ShareBar
        title={t('charts.costs.title', { L: fmtNum(p.milkL) })}
        format={(v) => fmtRs(v, 0)}
        parts={[
          { id: 'feed', label: t('learn.labels.feed'), value: p.feed, className: 'fill-series-3' },
          {
            id: 'labour',
            label: t('learn.labels.labour'),
            value: p.labour,
            className: 'fill-series-2',
          },
          {
            id: 'other',
            label: t('charts.costs.others'),
            value: p.medical + p.insurance + p.ai + p.other,
            className: 'fill-series-other',
          },
        ]}
      />
    </div>
  )
}

function DryingChart() {
  const { t, tl } = useText()
  const d = c.drying_off
  const segs = [
    { days: 7, label: t('charts.drying.d1'), cls: 'bg-series-5 text-on-accent' },
    { days: 4, label: t('learn.labels.days8to11'), cls: 'bg-series-1 text-on-accent' },
    { days: 4, label: t('learn.labels.days12to15'), cls: 'bg-series-2 text-on-accent' },
  ]
  const steps = d.days_1_7.oil_cake.map((_, i) => ({
    id: String(i),
    label: t('learn.cols.step', { n: i + 1 }),
    values: {
      dry: d.days_1_7.dry_fodder[i],
      maize_grits: d.days_1_7.maize_grits[i],
      oil_cake: d.days_1_7.oil_cake[i],
    },
  }))
  return (
    <div className="flex flex-col gap-4">
      <p className="font-semibold">{t('charts.drying.title')}</p>
      <div className="flex gap-0.5 overflow-hidden rounded-button" aria-hidden>
        {segs.map((s) => (
          <div
            key={s.label}
            className={`${s.cls} px-1 py-2 text-center font-bold leading-tight`}
            style={{ flex: s.days }}
          >
            {s.label}
          </div>
        ))}
      </div>
      <ul className="flex flex-col gap-1">
        <li>
          <b>{t('charts.drying.d1')}</b> – {t('charts.drying.d1Text')}
        </li>
        <li>
          <b>{t('learn.labels.days8to11')}</b> – {tl(d.days_8_11)}
        </li>
        <li>
          <b>{t('learn.labels.days12to15')}</b> – {tl(d.days_12_15)}
        </li>
      </ul>
      <StackedBars
        title={t('charts.drying.feedTitle')}
        badge={<StatusBadge status={d.days_1_7.status} />}
        unit={t('units.kg')}
        series={(['dry', 'maize_grits', 'oil_cake'] as const).map((id) => ({
          id,
          label: tl(c.tmr.ingredients[id]),
          className: FEED_CLASS[id],
          icon: <FeedArt id={id} size={24} />,
        }))}
        rows={steps}
      />
    </div>
  )
}

const CHARTS: Record<ChartId, { title: string; el: () => React.ReactNode }> = {
  tmr: { title: 'charts.tmr.card', el: () => <TmrChart /> },
  fodder: { title: 'charts.fodder.card', el: () => <FodderChart /> },
  lactation: { title: 'charts.lactation.card', el: () => <LactationChart /> },
  ai_timing: { title: 'charts.ai.card', el: () => <AiTimingChart /> },
  cow_year: { title: 'charts.cowYear.card', el: () => <CowYearChart /> },
  calf: { title: 'charts.calf.card', el: () => <CalfCharts /> },
  costs: { title: 'charts.costs.card', el: () => <CostsChart /> },
  drying: { title: 'charts.drying.card', el: () => <DryingChart /> },
}

export function ChartBlock({ id, chart }: { id: string; chart: ChartId }) {
  const { t } = useText()
  const ch = CHARTS[chart]
  return (
    <Card id={id} className="scroll-mt-24">
      <CardTitle>{t(ch.title)}</CardTitle>
      {ch.el()}
    </Card>
  )
}
