import {
  Baby,
  Calculator,
  Flame,
  Milk,
  Pill,
  Plus,
  ShieldPlus,
  Syringe,
  Timer,
  type LucideIcon,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card, CardTitle } from '../../components/Card'
import { BarChart } from '../../components/charts'
import type { FarmEvent } from '../../db/db'
import { fmtDate, fmtNum } from '../../lib/format'
import { herdMilkByDay } from '../../lib/milk'
import { useText } from '../../lib/i18n'

type Action = { to: string; label: string; Icon: LucideIcon; needsAnimals: boolean; tone?: string }

/** Big icon tiles at the top of Today: the things a farmer records most, one tap away. */
export function QuickActions({ hasAnimals }: { hasAnimals: boolean }) {
  const { t } = useText()
  const log = (type: string, Icon: LucideIcon, tone?: string): Action => ({
    to: `/herd/log/${type}`,
    label: t(`events.type.${type}`),
    Icon,
    needsAnimals: true,
    tone,
  })
  const actions: Action[] = [
    log('heat', Flame, 'text-danger-text'),
    log('ai', Syringe),
    log('calving', Baby),
    log('milk', Milk),
    log('treatment', Pill),
    log('vaccine', ShieldPlus),
    { to: '/herd/new', label: t('herd.add'), Icon: Plus, needsAnimals: false },
    { to: '/tools/tmr', label: t('today.actions.tmr'), Icon: Calculator, needsAnimals: false },
    { to: '/tools/heat_ai', label: t('today.actions.heatAi'), Icon: Timer, needsAnimals: false },
  ]
  const shown = actions.filter((a) => hasAnimals || !a.needsAnimals)
  return (
    <section aria-labelledby="quick-title">
      <h2 id="quick-title" className="mb-2 text-title font-bold">
        {t('today.actions.title')}
      </h2>
      <ul className="grid grid-cols-3 gap-2">
        {shown.map(({ to, label, Icon, tone }) => (
          <li key={to}>
            <Link
              to={to}
              className="flex min-h-[88px] flex-col items-center justify-center gap-1 rounded-card border border-border bg-surface p-2 text-center font-semibold leading-tight shadow-sm active:bg-border/40"
            >
              <Icon aria-hidden size={30} className={tone ?? 'text-primary-text'} />
              <span>{label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** Herd milk today and a 7-day bar chart; hidden until milk has been recorded this week. */
export function HerdMilkCard({ events, today }: { events: FarmEvent[]; today: Date }) {
  const { t, lang } = useText()
  const week = herdMilkByDay(events, today)
  if (!week.some((d) => d.litres > 0)) return null
  const todayL = week[week.length - 1].litres
  const recorded = week.filter((d) => d.litres > 0)
  const avg = recorded.reduce((s, d) => s + d.litres, 0) / recorded.length
  return (
    <Card>
      <CardTitle>{t('today.milk.title')}</CardTitle>
      <div className="mb-3 grid grid-cols-2 gap-2 text-center">
        <div className="rounded-card bg-background p-2">
          <p className="num text-hero font-bold">{fmtNum(todayL, 1)}</p>
          <p>{t('today.milk.today')}</p>
        </div>
        <div className="rounded-card bg-background p-2">
          <p className="num text-hero font-bold">{fmtNum(avg, 1)}</p>
          <p>{t('today.milk.avg')}</p>
        </div>
      </div>
      <BarChart
        title={t('today.milk.week')}
        unit={t('units.L')}
        className="fill-series-2"
        hint={t('charts.tapHint')}
        bars={week.map((d) => ({
          label: fmtDate(d.date, lang, 'EEEEE'),
          value: d.litres,
          full: fmtDate(d.date, lang, 'EEE d MMM'),
        }))}
      />
      <Link
        to="/herd/log/milk"
        className="mt-2 flex min-h-tap items-center font-semibold text-primary-text underline"
      >
        {t('today.milk.record')}
      </Link>
    </Card>
  )
}
