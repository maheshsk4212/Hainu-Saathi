import { Search } from 'lucide-react'
import { useState } from 'react'
import { StatusBadge } from '../../components/Badge'
import { Disclaimer } from '../../components/Disclaimer'
import { ListLink } from '../../components/ListLink'
import { PageHeader } from '../../components/PageHeader'
import { SeverityBadge } from '../../components/SeverityBadge'
import { content } from '../../content'
import { useText } from '../../lib/i18n'
import { matchesQuery } from '../../lib/search'

export function RemediesPage() {
  const { t, tl } = useText()
  const [q, setQ] = useState('')
  const items = content.remedies.items.filter(
    (r) =>
      !q.trim() ||
      matchesQuery([r.id, r.for.en, r.for.kn, r.ingredients?.en, r.ingredients?.kn].join(' '), q),
  )
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={t('help.remedies.title')} back="/help" />
      <Disclaimer />
      <label className="relative block">
        <span className="sr-only">{t('remedies.search')}</span>
        <Search
          aria-hidden
          size={22}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
        />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t('remedies.search')}
          className="min-h-tap w-full rounded-button border-2 border-border bg-surface pl-11 pr-3"
        />
      </label>
      <ul className="flex flex-col gap-3">
        {items.map((r) => (
          <li key={r.id}>
            <ListLink
              to={`/help/remedies/${r.id}`}
              aside={r.severity === 'emergency' ? <SeverityBadge severity="emergency" /> : null}
            >
              <span className="block font-bold">
                {tl(r.for)} <StatusBadge status={r.status} />
              </span>
              <span className="block text-sm text-text-muted">{r.id}</span>
            </ListLink>
          </li>
        ))}
        {!items.length && <li className="text-text-muted">{t('common.noResults')}</li>}
      </ul>
    </div>
  )
}
