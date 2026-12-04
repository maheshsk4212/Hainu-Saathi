import { Plus, Search } from 'lucide-react'
import { CowPicture } from '../../components/art/CowArt'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { buttonClass } from '../../components/Button'
import { Card } from '../../components/Card'
import { ListLink } from '../../components/ListLink'
import type { Animal } from '../../db/db'
import { stageOf } from '../../lib/herd'
import { useText } from '../../lib/i18n'
import { matchesQuery } from '../../lib/search'
import { StageChip } from './StageChip'
import { animalLabel, useAllEvents, useAnimals } from './useHerd'

const FILTERS = ['all', 'milking', 'dry', 'heifer', 'calf', 'gone'] as const
type Filter = (typeof FILTERS)[number]

const inFilter = (a: Animal, f: Filter) =>
  f === 'all'
    ? a.status !== 'sold' && a.status !== 'dead'
    : f === 'gone'
      ? a.status === 'sold' || a.status === 'dead'
      : a.status === f

export function HerdPage() {
  const { t } = useText()
  const animals = useAnimals()
  const events = useAllEvents()
  const [filter, setFilter] = useState<Filter>('all')
  const [q, setQ] = useState('')
  const today = new Date()

  if (!animals || !events) return null

  const counts = Object.fromEntries(
    FILTERS.map((f) => [f, animals.filter((a) => inFilter(a, f)).length]),
  ) as Record<Filter, number>
  const shown = animals.filter(
    (a) => inFilter(a, filter) && (!q || matchesQuery(`${a.tag} ${a.name}`, q)),
  )

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <h1 className="flex-1 text-title font-bold">{t('herd.title')}</h1>
      </div>

      {animals.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 py-8 text-center">
          <CowPicture size={140} />
          <p className="font-semibold">{t('herd.empty')}</p>
          <p className="text-text-muted">{t('herd.emptyHelp')}</p>
          <Link to="/herd/new" className={buttonClass('primary')}>
            <Plus aria-hidden size={22} />
            {t('herd.addFirst')}
          </Link>
        </Card>
      ) : (
        <>
          <div
            role="group"
            aria-label={t('herd.filter')}
            className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1"
          >
            {FILTERS.filter((f) => f === 'all' || counts[f] > 0).map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
                className={`min-h-tap shrink-0 rounded-full border-2 px-4 font-semibold ${
                  filter === f
                    ? 'border-primary-dark bg-primary-dark text-on-primary'
                    : 'border-border-input bg-surface'
                }`}
              >
                {t(`herd.filters.${f}`)} <span className="num">({counts[f]})</span>
              </button>
            ))}
          </div>

          {animals.length > 6 && (
            <label className="relative block">
              <span className="sr-only">{t('herd.search')}</span>
              <Search
                aria-hidden
                size={22}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
              />
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={t('herd.search')}
                className="min-h-tap w-full rounded-button border-2 border-border-input bg-surface pl-11 pr-3"
              />
            </label>
          )}

          {/* Add button near the thumb (one-hand use), above the bottom tabs */}
          <Link
            to="/herd/new"
            className={buttonClass(
              'primary',
              'fixed bottom-[calc(80px+env(safe-area-inset-bottom))] right-4 z-10 min-h-[56px] rounded-full px-5 shadow-lg',
            )}
          >
            <Plus aria-hidden size={24} />
            {t('herd.add')}
          </Link>
          <ul className="flex flex-col gap-2 pb-16">
            {shown.map((a) => (
              <li key={a.id}>
                <ListLink
                  to={`/herd/${a.id}`}
                  aside={<StageChip stage={stageOf(a, events.get(a.id) ?? [], today)} />}
                >
                  <span className="block truncate font-bold">{animalLabel(a)}</span>
                  <span className="block truncate text-text-muted">
                    {t(`breeds.${a.breed}`)} · {t(`herd.sex.${a.sex}`)}
                  </span>
                </ListLink>
              </li>
            ))}
            {shown.length === 0 && (
              <li className="py-6 text-center text-text-muted">{t('common.noResults')}</li>
            )}
          </ul>
        </>
      )}
    </div>
  )
}
