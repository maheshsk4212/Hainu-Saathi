import { TriangleAlert } from 'lucide-react'
import { content } from '../content'
import { useText } from '../lib/i18n'
import { CallButtons } from './CallButtons'

/** First-aid note + call buttons. Required on every remedy screen (build rule). */
export function Disclaimer() {
  const { t, tl } = useText()
  return (
    <aside
      className="rounded-card border-2 border-danger bg-surface p-4"
      aria-labelledby="disclaimer-title"
    >
      <h2
        id="disclaimer-title"
        className="mb-2 flex items-center gap-2 text-title font-bold text-danger-text"
      >
        <TriangleAlert aria-hidden size={24} />
        {t('disclaimer.title')}
      </h2>
      <p className="mb-4">{tl(content.remedies.disclaimer)}</p>
      <CallButtons />
    </aside>
  )
}
