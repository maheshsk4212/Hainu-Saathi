import { ListLink } from '../../components/ListLink'
import { useText } from '../../lib/i18n'
import { TOOLS } from './registry'

export function ToolsPage() {
  const { t } = useText()
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-title font-bold">{t('tabs.tools')}</h1>
      <ul className="flex flex-col gap-3">
        {TOOLS.map(({ id, Icon, ready }) => (
          <li key={id}>
            {ready ? (
              <ListLink to={`/tools/${id}`} icon={<Icon aria-hidden size={28} />}>
                <span className="block text-title font-bold">{t(`tools.${id}.title`)}</span>
                <span className="block text-text-muted">{t(`tools.${id}.sub`)}</span>
              </ListLink>
            ) : (
              <div className="flex min-h-[64px] items-center gap-3 rounded-card border border-dashed border-border px-4 py-3 text-text-muted">
                <Icon aria-hidden size={28} />
                <span>
                  <span className="block text-title font-bold">{t(`tools.${id}.title`)}</span>
                  <span className="block">{t('tools.comingWithHerd')}</span>
                </span>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
