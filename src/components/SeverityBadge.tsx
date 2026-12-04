import type { Severity } from '../lib/symptoms'
import { useText } from '../lib/i18n'

const style: Record<Severity, string> = {
  emergency: 'bg-danger text-on-danger border-danger',
  emergency_if_severe: 'border-danger text-danger-text',
  high: 'border-warning text-warning-text',
  moderate: 'border-border text-text',
  low: 'border-primary text-primary-text',
}

export function SeverityBadge({ severity }: { severity: Severity }) {
  const { t } = useText()
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full border-2 px-2 py-0.5 text-sm font-bold ${style[severity]}`}
    >
      {t(`severity.${severity}`)}
    </span>
  )
}
