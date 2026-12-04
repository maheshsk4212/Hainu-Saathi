import { Pencil, Trash2 } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { buttonClass } from '../../components/Button'
import { Card, CardTitle } from '../../components/Card'
import { PageHeader } from '../../components/PageHeader'
import { LineChart } from '../../components/charts'
import type { FarmEvent } from '../../db/db'
import { deleteEvent } from '../../db/herd'
import { fmtDate, fmtNum } from '../../lib/format'
import { ageMonths, calvingsCount, daysInMilk, openHeat, pregnancy, stageOf } from '../../lib/herd'
import { useText } from '../../lib/i18n'
import { NotFoundCard } from '../help/NotFoundCard'
import { HeatCountdown } from '../today/HeatCountdown'
import { TaskCard } from '../today/TaskCard'
import { AnimalPhoto } from './AnimalPhoto'
import { eventDetail, LOGGABLE } from './eventText'
import { StageChip } from './StageChip'
import { useAnimal, useEvents, useOpenTasks } from './useHerd'

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <>
      <dt className="text-text-muted">{label}</dt>
      <dd className="font-semibold">{children}</dd>
    </>
  )
}

/** Which "Log" buttons make sense for this animal. */
function logTypesFor(sex: 'female' | 'male', status: string) {
  if (sex === 'male')
    return LOGGABLE.filter(
      (x) => !['heat', 'ai', 'pregnancy_check', 'calving', 'dry_off', 'milk'].includes(x),
    )
  if (status === 'calf')
    return LOGGABLE.filter(
      (x) => !['ai', 'pregnancy_check', 'calving', 'dry_off', 'milk'].includes(x),
    )
  if (status === 'heifer') return LOGGABLE.filter((x) => !['dry_off', 'milk'].includes(x))
  return LOGGABLE
}

/** Milk per day for one cow (AM + PM records), last 60 days, as a line. */
function CowMilkChart({ events, now }: { events: FarmEvent[]; now: Date }) {
  const { t, lang } = useText()
  const from = now.getTime() - 60 * 86_400_000
  const byDay = new Map<string, number>()
  for (const e of events) {
    if (e.type !== 'milk' || new Date(e.date).getTime() < from) continue
    const day = e.date.slice(0, 10)
    byDay.set(day, (byDay.get(day) ?? 0) + (Number(e.data.am) || 0) + (Number(e.data.pm) || 0))
  }
  const points = [...byDay.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([day, y]) => {
      const d = new Date(`${day}T00:00:00`)
      return { x: Math.round(d.getTime() / 86_400_000), y, label: fmtDate(d, lang, 'EEE d MMM') }
    })
  if (!points.length) return null
  const first = points[0]
  const last = points[points.length - 1]
  return (
    <Card>
      <CardTitle>{t('herd.detail.milkChart')}</CardTitle>
      {points.length > 1 ? (
        <LineChart
          points={points}
          unit={t('units.L')}
          title={t('herd.detail.milkChartSub')}
          xLabels={[first.label, last.label]}
        />
      ) : (
        <p>
          {last.label}: <span className="num text-number font-bold">{fmtNum(last.y, 1)}</span>{' '}
          {t('units.L')}
          <span className="block text-text-muted">{t('herd.detail.milkChartMore')}</span>
        </p>
      )}
    </Card>
  )
}

export function AnimalPage() {
  const { t, lang } = useText()
  const { id } = useParams()
  const animal = useAnimal(id)
  const events = useEvents(id)
  const tasks = useOpenTasks(id)
  const now = new Date()

  if (animal === undefined || !events || !tasks) return null
  if (animal === null) return <NotFoundCard back="/herd" />

  const age = ageMonths(animal, now)
  const dim = animal.status === 'milking' ? daysInMilk(events, now) : null
  const preg = animal.sex === 'female' ? pregnancy(events) : null
  const heat = openHeat(events, now)
  const today = fmtDate(now, 'en', 'yyyy-MM-dd')
  const upcoming = tasks.slice(0, 8)

  const removeEvent = async (eventId: string, label: string) => {
    if (window.confirm(t('herd.detail.deleteEventConfirm', { event: label })))
      await deleteEvent(eventId)
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={animal.name ? `${animal.tag} · ${animal.name}` : animal.tag} back="/herd">
        <Link
          to={`/herd/${animal.id}/edit`}
          aria-label={t('herd.detail.edit')}
          className="flex min-h-tap min-w-tap items-center justify-center rounded-button text-primary-text active:bg-border/40"
        >
          <Pencil aria-hidden size={24} />
        </Link>
      </PageHeader>

      <Card className="flex gap-4">
        <AnimalPhoto blob={animal.photoBlob} />
        <dl className="grid min-w-0 flex-1 grid-cols-[auto_1fr] content-start gap-x-3 gap-y-1">
          <Fact label={t('herd.detail.stage')}>
            <StageChip stage={stageOf(animal, events, now)} />
          </Fact>
          <Fact label={t('herd.form.breed')}>{t(`breeds.${animal.breed}`)}</Fact>
          <Fact label={t('herd.detail.age')}>
            {age === null ? (
              <span className="text-text-muted">–</span>
            ) : (
              <span className="num">{t('herd.detail.months', { count: age })}</span>
            )}
          </Fact>
          <Fact label={t('herd.form.weight')}>
            {animal.weightKg ? (
              <span className="num">
                {fmtNum(animal.weightKg)} {t('units.kg')}
              </span>
            ) : (
              <Link to="/tools/weight" className="text-primary-text underline">
                {t('herd.detail.measure')}
              </Link>
            )}
          </Fact>
          {animal.sex === 'female' && animal.status !== 'calf' && (
            <Fact label={t('herd.detail.calvings')}>
              <span className="num">{calvingsCount(events)}</span>
            </Fact>
          )}
          {dim !== null && (
            <Fact label={t('herd.detail.dim')}>
              <span className="num">{dim}</span>
            </Fact>
          )}
        </dl>
      </Card>

      {heat && <HeatCountdown event={heat} animal={animal} />}

      {preg && preg.state !== 'open' && (
        <Card>
          <CardTitle>
            {t(preg.state === 'pregnant' ? 'herd.detail.pregnant' : 'herd.detail.inseminated')}
          </CardTitle>
          <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
            <Fact label={t('events.type.ai')}>{fmtDate(preg.aiDate, lang)}</Fact>
            {preg.state === 'inseminated' && (
              <Fact label={t('events.type.pregnancy_check')}>{fmtDate(preg.checkDue, lang)}</Fact>
            )}
            <Fact label={t('herd.detail.dryOff')}>{fmtDate(preg.dryOff, lang)}</Fact>
            <Fact label={t('herd.detail.calvingDue')}>{fmtDate(preg.calving, lang)}</Fact>
          </dl>
        </Card>
      )}

      <CowMilkChart events={events} now={now} />

      {animal.status !== 'sold' && animal.status !== 'dead' && (
        <Card>
          <CardTitle>{t('herd.detail.log')}</CardTitle>
          <div className="grid grid-cols-2 gap-2">
            {logTypesFor(animal.sex, animal.status).map((type) => (
              <Link
                key={type}
                to={`/herd/log/${type}?animal=${animal.id}`}
                className={buttonClass('secondary', 'w-full px-2 text-center')}
              >
                {t(`events.type.${type}`)}
              </Link>
            ))}
          </div>
        </Card>
      )}

      <section>
        <h2 className="mb-2 text-title font-bold">{t('herd.detail.tasks')}</h2>
        {upcoming.length === 0 ? (
          <p className="text-text-muted">{t('herd.detail.noTasks')}</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {upcoming.map((task) => (
              <li key={task.id}>
                <TaskCard task={task} overdue={(task.dueTo ?? task.dueDate).slice(0, 10) < today} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="mb-2 text-title font-bold">{t('herd.detail.history')}</h2>
        {events.length === 0 ? (
          <p className="text-text-muted">{t('herd.detail.noEvents')}</p>
        ) : (
          <ol className="flex flex-col border-l-2 border-border pl-4">
            {events.map((e) => {
              const label = t(`events.type.${e.type}`)
              const detail = eventDetail(e, t, lang)
              return (
                <li key={e.id} className="relative flex items-start gap-2 py-2">
                  <span
                    aria-hidden
                    className="absolute -left-[23px] top-4 h-3 w-3 rounded-full bg-primary"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-bold">{label}</p>
                    <p className="text-text-muted">
                      <span className="num">{fmtDate(new Date(e.date), lang)}</span>
                      {detail && ` · ${detail}`}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={`${t('herd.detail.deleteEvent')}: ${label}`}
                    onClick={() => void removeEvent(e.id, label)}
                    className="flex min-h-tap min-w-tap items-center justify-center rounded-button text-text-muted active:bg-border/40"
                  >
                    <Trash2 aria-hidden size={20} />
                  </button>
                </li>
              )
            })}
          </ol>
        )}
      </section>
    </div>
  )
}
