import type { ReactNode } from 'react'

/**
 * Main buttons of a form, kept just above the bottom tabs so they are always under the thumb
 * (one-hand use). Place it as the last child of the form.
 */
export function StickyActions({ children }: { children: ReactNode }) {
  return (
    <div className="sticky bottom-[calc(65px+env(safe-area-inset-bottom))] z-10 -mx-4 flex flex-col gap-2 border-t border-border bg-background/95 px-4 py-3 backdrop-blur">
      {children}
    </div>
  )
}
