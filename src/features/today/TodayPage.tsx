import { CalendarCheck, Sun } from 'lucide-react'
import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { buttonClass } from '../../components/Button'
import { Card, CardTitle } from '../../components/Card'
import { content } from '../../content'
import type { L } from '../../content'
import { db, type Animal } from '../../db/db'
import { syncCalendarTasks } from '../../db/herd'
import { fmtDate } from '../../lib/format'
import { openHeat } from '../../lib/herd'
import { useText } from '../../lib/i18n'
import { useAppStore } from '../../lib/store'
import { useAllEvents, useAnimals, useOpenTasks } from '../herd/useHerd'
import { HeatCountdown } from './HeatCountdown'
import { bucketTasks, seasonalBanners } from './rules'
import { TaskCard } from './TaskCard'

const QUICK = ['heat', 'calving', 'milk', 'vaccine'] as const

/** Short rules from content, one a day. */
function tipOfTheDay(today: Date): L {
  const c = content
  const tips = [
    ...c.tmr.rules,
    ...c.silage.rules,
    ...c.remedies.general,
    ...c.breeding.heat_signs.slice(0, 1),
  ]
  const day = Math.floor(today.getTime() / 86_400_000)
  return tips[day % tips.length]
}

/** Keep "now" fresh for countdowns. */
function useNow(everyMs = 60_000) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), everyMs)
    return () => clearInterval(id)
  }, [everyMs])
  return now
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 text-title font-bold">{title}</h2>
      {children}
    </section>
  )
}

function SetupProgressCard() {
  const { t } = useText()
  const done = useLiveQuery(() => db.setupProgress.filter((p) => p.done).count(), []) ?? 0
  const total = content.setup_path.steps.length
  return (
    <Card>
      <CardTitle>{t('today.setup.title')}</CardTitle>
      <p className="mb-2">
        <span className="num text-number font-bold">{done}</span> /{' '}
        <span className="num">{total}</span> {t('today.setup.steps')}
      </p>
      <div
        className="mb-3 h-3 overflow-hidden rounded-full bg-background"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        aria-label={t('today.setup.title')}
      >
        <div className="h-full bg-primary" style={{ width: `${(done / total) * 100}%` }} />
      </div>
      <Link to="/learn/setup_path" className={buttonClass('secondary', 'w-full')}>
        {t('today.setup.open')}
      </Link>
    </Card>
  )
}

export function TodayPage() {
  const { t, tl, lang } = useText()
  const now = useNow()
  const mode = useAppStore((s) => s.mode)
  const animals = useAnimals()
  const events = useAllEvents()
  const tasks = useOpenTasks()

  useEffect(() => {
    void syncCalendarTasks()
  }, [])

  if (!animals || !events || !tasks) return null

  const byId = new Map<string, Animal>(animals.map((a) => [a.id, a]))
  const b = bucketTasks(tasks, now)
  const heats = animals.flatMap((a) => {
    const h = openHeat(events.get(a.id) ?? [], now)
    return h ? [{ a, h }] : []
  })
  // An open heat already shows as a countdown card.
  const heatEventIds = new Set(heats.map((x) => x.h.id))
  const hideHeatTask = (id: string) => heatEventIds.has(id.split(':')[0]) && id.endsWith(':do_ai')
  const todayTasks = b.today.filter((x) => !hideHeatTask(x.id))
  const nothing = !b.overdue.length && !todayTasks.length && !heats.length

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-title font-bold">{t('today.title')}</h1>
        <p className="text-text-muted">{fmtDate(now, lang, 'EEEE, d MMMM')}</p>
      </div>

      {seasonalBanners(now).map((s, i) => (
        <p
          key={i}
          role="note"
          className="flex items-start gap-2 rounded-card border-2 border-warning bg-surface p-3 font-semibold"
        >
          <Sun aria-hidden size={22} className="mt-0.5 shrink-0 text-warning-text" />
          {tl(s)}
        </p>
      ))}

      {heats.map(({ a, h }) => (
        <HeatCountdown key={h.id} event={h} animal={a} now={now} />
      ))}

      {b.overdue.length > 0 && (
        <Section title={t('today.overdueTitle', { count: b.overdue.length })}>
          <ul className="flex flex-col gap-2">
            {b.overdue.map((x) => (
              <li key={x.id}>
                <TaskCard task={x} animal={x.animalId ? byId.get(x.animalId) : undefined} overdue />
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section title={t('today.todayTitle')}>
        {todayTasks.length ? (
          <ul className="flex flex-col gap-2">
            {todayTasks.map((x) => (
              <li key={x.id}>
                <TaskCard task={x} animal={x.animalId ? byId.get(x.animalId) : undefined} />
              </li>
            ))}
          </ul>
        ) : (
          <Card className="flex items-center gap-3">
            <CalendarCheck aria-hidden size={32} className="shrink-0 text-primary-text" />
            <p>
              {nothing ? t('today.empty') : t('today.emptyToday')}{' '}
              <Link to="/herd" className="font-semibold text-primary-text underline">
                {t('today.checkHerd')}
              </Link>
            </p>
          </Card>
        )}
      </Section>

      {animals.length > 0 && (
        <Section title={t('today.quick')}>
          <div className="grid grid-cols-2 gap-2">
            {QUICK.map((type) => (
              <Link
                key={type}
                to={`/herd/log/${type}`}
                className={buttonClass('secondary', 'w-full px-2 text-center')}
              >
                {t(`events.type.${type}`)}
              </Link>
            ))}
          </div>
        </Section>
      )}

      {b.soon.length > 0 && (
        <Section title={t('today.soonTitle')}>
          <ul className="flex flex-col gap-2">
            {b.soon.map((x) => (
              <li key={x.id}>
                <TaskCard task={x} animal={x.animalId ? byId.get(x.animalId) : undefined} />
              </li>
            ))}
          </ul>
        </Section>
      )}

      {(mode === 'planning' || animals.length === 0) && <SetupProgressCard />}

      {animals.length === 0 && (
        <Link to="/herd/new" className={buttonClass('primary', 'w-full')}>
          {t('herd.addFirst')}
        </Link>
      )}

      <Card>
        <CardTitle>{t('today.tip')}</CardTitle>
        <p>{tl(tipOfTheDay(now))}</p>
      </Card>
    </div>
  )
}
