import type { Stage } from '../../lib/herd'
import { useText } from '../../lib/i18n'

const tone: Partial<Record<Stage, string>> = {
  calf: 'border-warning text-warning-text',
  heifer: 'border-primary text-primary-text',
  dry_cow: 'border-border text-text-muted',
  sold: 'border-border text-text-muted',
  dead: 'border-border text-text-muted',
}

/** Small label for where an animal is: calf, heifer, lactation phase, dry. */
export function StageChip({ stage }: { stage: Stage }) {
  const { t } = useText()
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full border px-2 py-0.5 font-semibold ${
        tone[stage] ?? 'border-primary-dark bg-primary-dark text-on-primary'
      }`}
    >
      {t(`herd.stage.${stage}`)}
    </span>
  )
}
