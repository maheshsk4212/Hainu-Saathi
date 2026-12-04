import { ChevronLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useText } from '../lib/i18n'

/** Screen title with a big back link to the parent screen. */
export function PageHeader({
  title,
  back,
  children,
}: {
  title: string
  back?: string
  children?: ReactNode
}) {
  const { t } = useText()
  return (
    <div className="mb-4 flex items-start gap-2">
      {back && (
        <Link
          to={back}
          aria-label={t('common.back')}
          className="-ml-2 flex min-h-tap min-w-tap shrink-0 items-center justify-center rounded-button text-primary-text active:bg-border/40"
        >
          <ChevronLeft aria-hidden size={32} />
        </Link>
      )}
      <h1 className="flex-1 pt-2 text-title font-bold">{title}</h1>
      {children}
    </div>
  )
}
