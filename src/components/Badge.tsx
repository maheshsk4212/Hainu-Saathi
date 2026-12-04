import { useText } from '../lib/i18n'

type Kind = 'unconfirmed' | 'vet-needed' | 'safe'

const styles: Record<Kind, string> = {
  unconfirmed: 'border-warning text-warning-text',
  'vet-needed': 'border-danger text-danger-text',
  safe: 'border-primary text-primary-text',
}
const labelKey: Record<Kind, string> = {
  unconfirmed: 'common.unconfirmed',
  'vet-needed': 'common.vetNeeded',
  safe: 'common.safe',
}

export function Badge({ kind }: { kind: Kind }) {
  const { t } = useText()
  return (
    <span
      className={`inline-block rounded-full border px-2 py-0.5 align-middle text-sm font-semibold ${styles[kind]}`}
    >
      {t(labelKey[kind])}
    </span>
  )
}

/** Shows the "unconfirmed" badge when a content item is marked status: unconfirmed. */
export function StatusBadge({ status }: { status?: string }) {
  return status === 'unconfirmed' ? <Badge kind="unconfirmed" /> : null
}
