import type { LucideIcon } from 'lucide-react'
import { useText } from '../lib/i18n'
import { Card } from './Card'

export function ComingSoon({
  tab,
  Icon,
}: {
  tab: 'today' | 'herd' | 'tools' | 'learn' | 'help'
  Icon: LucideIcon
}) {
  const { t } = useText()
  return (
    <Card className="flex flex-col items-center gap-3 py-10 text-center">
      <Icon aria-hidden size={48} className="text-primary-text" />
      <h1 className="text-title font-bold">{t(`tabs.${tab}`)}</h1>
      <p className="text-text-muted">{t(`pages.${tab}.soon`)}</p>
      <p className="font-semibold text-text-muted">{t('common.comingSoon')}</p>
    </Card>
  )
}
