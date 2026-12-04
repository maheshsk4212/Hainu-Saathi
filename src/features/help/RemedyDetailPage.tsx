import { useParams } from 'react-router-dom'
import { StatusBadge } from '../../components/Badge'
import { Card, CardTitle } from '../../components/Card'
import { Disclaimer } from '../../components/Disclaimer'
import { ListLink } from '../../components/ListLink'
import { PageHeader } from '../../components/PageHeader'
import { SeverityBadge } from '../../components/SeverityBadge'
import { content, type L } from '../../content'
import { useText } from '../../lib/i18n'
import { diseasesForRemedy, getRemedy } from '../../lib/symptoms'
import { NotFoundCard } from './NotFoundCard'

function Part({ title, text }: { title: string; text?: L }) {
  const { tl } = useText()
  if (!text) return null
  return (
    <div>
      <h3 className="font-bold text-text-muted">{title}</h3>
      <p className="text-[18px] leading-relaxed">{tl(text)}</p>
    </div>
  )
}

export function RemedyDetailPage() {
  const { id } = useParams()
  const { t, tl } = useText()
  const r = getRemedy(id)
  if (!r) return <NotFoundCard back="/help/remedies" />
  const emergency = r.severity === 'emergency'
  const diseases = diseasesForRemedy(r.id)

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={tl(r.for)} back="/help/remedies" />
      {/* Emergency remedies: call first, first aid after (build rule). */}
      {emergency && (
        <p className="flex items-center gap-2 text-title font-bold text-danger-text">
          <SeverityBadge severity="emergency" /> {t('disease.callNow')}
        </p>
      )}
      <Disclaimer />
      <Card>
        <CardTitle>
          {r.id} <StatusBadge status={r.status} />
        </CardTitle>
        <div className="flex flex-col gap-4">
          <Part title={t('remedies.ingredients')} text={r.ingredients} />
          <Part title={t('remedies.make')} text={r.make} />
          <Part title={t('remedies.give')} text={r.give} />
          {r.vet_if && (
            <div className="rounded-button border-2 border-danger p-3">
              <h3 className="font-bold text-danger-text">{t('remedies.vetIf')}</h3>
              <p>{tl(r.vet_if)}</p>
            </div>
          )}
          <Part title={t('remedies.evidence')} text={r.evidence} />
        </div>
      </Card>
      <Card>
        <CardTitle>{t('remedies.general')}</CardTitle>
        <ul className="list-disc space-y-1 pl-6">
          {content.remedies.general.map((g) => (
            <li key={g.en}>{tl(g)}</li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-text-muted">
          {t('remedies.source')}: {content.remedies.source}
        </p>
      </Card>
      {diseases.length > 0 && (
        <section>
          <h2 className="mb-3 text-title font-bold">{t('remedies.usedFor')}</h2>
          <ul className="flex flex-col gap-3">
            {diseases.map((d) => (
              <li key={d.id}>
                <ListLink
                  to={`/help/diseases/${d.id}`}
                  aside={<SeverityBadge severity={d.severity} />}
                >
                  <span className="font-bold">{tl(d.name)}</span>
                </ListLink>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
