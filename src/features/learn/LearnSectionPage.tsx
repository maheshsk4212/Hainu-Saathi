import { Bookmark, BookmarkCheck, ListChecks } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import { PageHeader } from '../../components/PageHeader'
import { useAppStore } from '../../lib/store'
import { NotFoundCard } from '../help/NotFoundCard'
import { BlockView } from './Blocks'
import { getSection } from './sections'
import { useTxt } from './useTxt'

export function LearnSectionPage() {
  const { id } = useParams()
  const { hash } = useLocation()
  const { t, txt } = useTxt()
  const section = getSection(id)
  const saved = useAppStore((s) => (id ? s.bookmarks.includes(id) : false))
  const toggleBookmark = useAppStore((s) => s.toggleBookmark)
  const [stepsMode, setStepsMode] = useState(false)

  useEffect(() => {
    if (hash)
      document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ block: 'start' })
    else window.scrollTo(0, 0)
  }, [id, hash])

  if (!section) return <NotFoundCard back="/learn" />
  const hasSteps = section.blocks.some((b) => b.kind === 'steps')

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={txt(section.title)} back="/learn">
        <button
          type="button"
          aria-pressed={saved}
          aria-label={saved ? t('learn.unsave') : t('learn.save')}
          onClick={() => toggleBookmark(section.id)}
          className="flex min-h-tap min-w-tap items-center justify-center rounded-button text-primary-text active:bg-border/40"
        >
          {saved ? (
            <BookmarkCheck aria-hidden size={28} fill="currentColor" />
          ) : (
            <Bookmark aria-hidden size={28} />
          )}
        </button>
      </PageHeader>
      {hasSteps && (
        <button
          type="button"
          aria-pressed={stepsMode}
          onClick={() => setStepsMode((v) => !v)}
          className={`flex min-h-tap items-center justify-center gap-2 rounded-button border-2 px-4 font-semibold ${
            stepsMode
              ? 'border-primary-dark bg-primary-dark text-on-primary'
              : 'border-primary text-primary-text'
          }`}
        >
          <ListChecks aria-hidden size={22} />
          {stepsMode ? t('learn.stepsModeOn') : t('learn.stepsMode')}
        </button>
      )}
      {section.blocks.map((b) => (
        <BlockView key={b.id} b={b} checkable={stepsMode} />
      ))}
    </div>
  )
}
