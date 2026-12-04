import { Check, Search, TriangleAlert } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Button } from '../../components/Button'
import { CallButtons } from '../../components/CallButtons'
import { ListLink } from '../../components/ListLink'
import { PageHeader } from '../../components/PageHeader'
import { SeverityBadge } from '../../components/SeverityBadge'
import { useText } from '../../lib/i18n'
import { matchesQuery } from '../../lib/search'
import { allSigns, isEmergency, rankDiseases } from '../../lib/symptoms'

const SIGNS = allSigns()

/** Picked signs live in the URL (?s=0&s=5), so Back from a disease keeps them. */
export function SymptomCheckerPage() {
  const { t, tl } = useText()
  const [params, setParams] = useSearchParams()
  const [filter, setFilter] = useState('')
  const picked = useMemo(
    () =>
      new Set(
        params
          .getAll('s')
          .map(Number)
          .filter((i) => SIGNS[i]),
      ),
    [params],
  )
  const showResults = params.get('view') === 'results' && picked.size > 0
  const ranked = useMemo(() => rankDiseases([...picked].map((i) => SIGNS[i].key)), [picked])

  const update = (next: Set<number>, view?: 'results') => {
    const p = new URLSearchParams()
    ;[...next].sort((a, b) => a - b).forEach((i) => p.append('s', String(i)))
    if (view) p.set('view', view)
    setParams(p, { replace: !view })
  }
  const toggle = (i: number) => {
    const next = new Set(picked)
    if (next.has(i)) next.delete(i)
    else next.add(i)
    update(next)
  }

  if (showResults) {
    const emergencies = ranked.filter((r) => isEmergency(r.disease))
    return (
      <div className="flex flex-col gap-4">
        <PageHeader
          title={t('symptoms.results')}
          back={`/help/symptoms?${[...picked].map((i) => `s=${i}`).join('&')}`}
        />
        {emergencies.length > 0 && (
          <section
            className="rounded-card border-2 border-danger bg-surface p-4"
            aria-labelledby="sx-emergency"
          >
            <h2
              id="sx-emergency"
              className="mb-1 flex items-center gap-2 text-title font-bold text-danger-text"
            >
              <TriangleAlert aria-hidden size={26} />
              {t('symptoms.emergencyTitle')}
            </h2>
            <p className="mb-3">
              {t('symptoms.emergencyBody', {
                list: emergencies.map((r) => tl(r.disease.name)).join(', '),
              })}
            </p>
            <CallButtons />
          </section>
        )}
        <p className="text-text-muted">{t('symptoms.resultsHint')}</p>
        <ol className="flex flex-col gap-3">
          {ranked.map(({ disease, matched, total }) => (
            <li key={disease.id}>
              <ListLink
                to={`/help/diseases/${disease.id}`}
                aside={<SeverityBadge severity={disease.severity} />}
              >
                <span className="block text-title font-bold">{tl(disease.name)}</span>
                <span className="block text-text-muted">
                  {t('symptoms.matched', { matched, total })}
                </span>
              </ListLink>
            </li>
          ))}
        </ol>
        <Button variant="secondary" onClick={() => update(picked)}>
          {t('symptoms.changeSigns')}
        </Button>
      </div>
    )
  }

  const visible = SIGNS.map((s, i) => ({ s, i })).filter(
    ({ s }) => !filter.trim() || matchesQuery(`${s.label.en} ${s.label.kn ?? ''}`, filter),
  )

  return (
    <div className="flex flex-col gap-4 pb-20">
      <PageHeader title={t('help.symptoms.title')} back="/help" />
      <p>{t('symptoms.intro')}</p>
      <label className="relative block">
        <span className="sr-only">{t('symptoms.filter')}</span>
        <Search
          aria-hidden
          size={22}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
        />
        <input
          type="search"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder={t('symptoms.filter')}
          className="min-h-tap w-full rounded-button border-2 border-border bg-surface pl-11 pr-3"
        />
      </label>
      <ul className="flex flex-wrap gap-2" aria-label={t('symptoms.signs')}>
        {visible.map(({ s, i }) => {
          const on = picked.has(i)
          return (
            <li key={s.key}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => toggle(i)}
                className={`flex min-h-tap items-center gap-1 rounded-full border-2 px-4 py-2 text-left font-semibold ${
                  on
                    ? 'border-primary-dark bg-primary-dark text-on-primary'
                    : 'border-border bg-surface text-text'
                }`}
              >
                {on && <Check aria-hidden size={18} />}
                {tl(s.label)}
              </button>
            </li>
          )
        })}
      </ul>
      <div className="fixed inset-x-0 bottom-[calc(64px+env(safe-area-inset-bottom))] z-10 border-t border-border bg-surface/95 p-3">
        <div className="mx-auto flex max-w-3xl gap-2">
          {picked.size > 0 && (
            <Button variant="ghost" onClick={() => update(new Set())}>
              {t('symptoms.clear')}
            </Button>
          )}
          <Button
            className="flex-1"
            disabled={!picked.size}
            onClick={() => update(picked, 'results')}
          >
            {t('symptoms.seeResults', { count: picked.size })}
          </Button>
        </div>
      </div>
    </div>
  )
}
