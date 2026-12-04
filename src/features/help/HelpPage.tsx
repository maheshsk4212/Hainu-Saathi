import { BookUser, Leaf, Smartphone, Stethoscope, Syringe } from 'lucide-react'
import { CallButtons } from '../../components/CallButtons'
import { ListLink } from '../../components/ListLink'
import { useText } from '../../lib/i18n'

export function HelpPage() {
  const { t } = useText()
  const items = [
    { to: '/help/symptoms', Icon: Stethoscope, key: 'symptoms' },
    { to: '/help/remedies', Icon: Leaf, key: 'remedies' },
    { to: '/help/vaccines', Icon: Syringe, key: 'vaccines' },
    { to: '/help/contacts', Icon: BookUser, key: 'contacts' },
    { to: '/help/install', Icon: Smartphone, key: 'install' },
  ] as const
  return (
    <div className="flex flex-col gap-6">
      <section aria-labelledby="help-call">
        <h1 id="help-call" className="mb-3 text-title font-bold">
          {t('help.callFirst')}
        </h1>
        <CallButtons />
      </section>
      <nav aria-label={t('tabs.help')} className="flex flex-col gap-3">
        {items.map(({ to, Icon, key }) => (
          <ListLink key={key} to={to} icon={<Icon aria-hidden size={28} />}>
            <span className="block text-title font-bold">{t(`help.${key}.title`)}</span>
            <span className="block text-text-muted">{t(`help.${key}.sub`)}</span>
          </ListLink>
        ))}
      </nav>
    </div>
  )
}
