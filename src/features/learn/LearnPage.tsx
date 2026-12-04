import {
  BookOpen,
  Bookmark,
  Building2,
  Baby,
  Coins,
  Factory,
  Heart,
  HeartPulse,
  Languages,
  Milk,
  Recycle,
  Search,
  Sprout,
  Wheat,
  type LucideIcon,
} from 'lucide-react'
import { useState } from 'react'
import { ListLink } from '../../components/ListLink'
import { useAppStore } from '../../lib/store'
import { SECTIONS, type SectionId } from './sections'
import { searchLearn } from './search'
import { useTxt } from './useTxt'

export const SECTION_ICONS: Record<SectionId, LucideIcon> = {
  setup_path: BookOpen,
  shed: Building2,
  fodder: Sprout,
  silage: Factory,
  feeding: Wheat,
  calves: Baby,
  breeding: Heart,
  milking: Milk,
  health_basics: HeartPulse,
  biogas_compost: Recycle,
  side_income: Coins,
  glossary: Languages,
}

export function LearnPage() {
  const { t, txt } = useTxt()
  const [q, setQ] = useState('')
  const bookmarks = useAppStore((s) => s.bookmarks)
  const hits = q.trim() ? searchLearn(q) : []
  const saved = SECTIONS.filter((s) => bookmarks.includes(s.id))

  const sectionLink = (s: (typeof SECTIONS)[number]) => {
    const Icon = SECTION_ICONS[s.id]
    return (
      <ListLink key={s.id} to={`/learn/${s.id}`} icon={<Icon aria-hidden size={28} />}>
        <span className="text-title font-bold">{txt(s.title)}</span>
      </ListLink>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-title font-bold">{t('tabs.learn')}</h1>
      <label className="relative block">
        <span className="sr-only">{t('learn.search')}</span>
        <Search
          aria-hidden
          size={22}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
        />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t('learn.search')}
          className="min-h-tap w-full rounded-button border-2 border-border bg-surface pl-11 pr-3"
        />
      </label>

      {q.trim() ? (
        <section aria-live="polite">
          <h2 className="mb-3 font-semibold text-text-muted">
            {t('learn.results', { count: hits.length })}
          </h2>
          <ul className="flex flex-col gap-3">
            {hits.map((h, i) => (
              <li key={i}>
                <ListLink to={`/learn/${h.section.id}${h.blockId ? `#${h.blockId}` : ''}`}>
                  <span className="block text-sm font-semibold text-primary-text">
                    {txt(h.section.title)}
                    {h.title ? ` › ${txt(h.title)}` : ''}
                  </span>
                  <span className="block">{txt(h.line)}</span>
                </ListLink>
              </li>
            ))}
            {!hits.length && <li className="text-text-muted">{t('common.noResults')}</li>}
          </ul>
        </section>
      ) : (
        <>
          {saved.length > 0 && (
            <section>
              <h2 className="mb-3 flex items-center gap-2 text-title font-bold">
                <Bookmark aria-hidden size={22} /> {t('learn.saved')}
              </h2>
              <ul className="flex flex-col gap-3">
                {saved.map((s) => (
                  <li key={s.id}>{sectionLink(s)}</li>
                ))}
              </ul>
            </section>
          )}
          <nav aria-label={t('tabs.learn')}>
            <ul className="flex flex-col gap-3">
              {SECTIONS.map((s) => (
                <li key={s.id}>{sectionLink(s)}</li>
              ))}
            </ul>
          </nav>
        </>
      )}
    </div>
  )
}
