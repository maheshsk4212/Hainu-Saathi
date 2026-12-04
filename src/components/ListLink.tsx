import { ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

/** A full-width tappable row that opens another screen. */
export function ListLink({
  to,
  children,
  icon,
  aside,
}: {
  to: string
  children: ReactNode
  icon?: ReactNode
  aside?: ReactNode
}) {
  return (
    <Link
      to={to}
      className="flex min-h-[64px] items-center gap-3 rounded-card border border-border bg-surface px-4 py-3 active:bg-background"
    >
      {icon && <span className="shrink-0 text-primary-text">{icon}</span>}
      <span className="min-w-0 flex-1">{children}</span>
      {aside}
      <ChevronRight aria-hidden size={24} className="shrink-0 text-text-muted" />
    </Link>
  )
}
