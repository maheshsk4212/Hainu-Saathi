import { Siren, TriangleAlert } from 'lucide-react'
import { useParams, useSearchParams } from 'react-router-dom'
import { Button } from '../../components/Button'
import { CallButtons } from '../../components/CallButtons'
import { Card, CardTitle } from '../../components/Card'
import { Disclaimer } from '../../components/Disclaimer'
import { ListLink } from '../../components/ListLink'
import { PageHeader } from '../../components/PageHeader'
import { SeverityBadge } from '../../components/SeverityBadge'
import { StatusBadge } from '../../components/Badge'
import { useText } from '../../lib/i18n'
import { getDisease, getRemedy, isEmergency } from '../../lib/symptoms'
import { NotFoundCard } from './NotFoundCard'

export function DiseasePage() {
  const { id } = useParams()
  const [params, setParams] = useSearchParams()
  const { t, tl } = useText()
  const d = getDisease(id)
  if (!d) return <NotFoundCard back="/help/symptoms" />

  // Build rule / phase 2 done-when: an emergency disease shows the call-vet screen first.
  if (isEmergency(d) && params.get('details') !== '1') {
    return (
      <div className="flex flex-col gap-4" data-testid="call-vet-first">
        <section className="rounded-card bg-danger p-4 text-on-danger" aria-labelledby="call-now">
          <p className="mb-1 flex items-center gap-2 font-bold uppercase tracking-wide">
            <Siren aria-hidden size={24} /> {t('severity.emergency')}
          </p>
          <h1 id="call-now" className="text-hero font-bold">
            {t('disease.callNow')}
          </h1>
          <p className="mt-2 text-title font-semibold">{tl(d.name)}</p>
          {d.action && <p className="mt-2 text-[18px]">{tl(d.action)}</p>}
        </section>
        <CallButtons />
        <Button variant="secondary" onClick={() => setParams({ details: '1' }, { replace: true })}>
          {t('disease.seeDetails')}
        </Button>
      </div>
    )
  }

  const remedies = (d.remedies ?? []).map(getRemedy).filter((r) => !!r)

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={tl(d.name)} back="/help/symptoms" />
      <p>
        <SeverityBadge severity={d.severity} />
      </p>
      {(isEmergency(d) || d.severity === 'emergency_if_severe') && (
        <section className="rounded-card border-2 border-danger bg-surface p-4">
          <h2 className="mb-3 flex items-center gap-2 text-title font-bold text-danger-text">
            <TriangleAlert aria-hidden size={24} />
            {isEmergency(d) ? t('disease.callNow') : t('disease.callIfSevere')}
          </h2>
          <CallButtons />
        </section>
      )}
      {d.action && (
        <Card className="border-2 border-warning">
          <CardTitle>{t('disease.whatToDo')}</CardTitle>
          <p className="text-[18px]">{tl(d.action)}</p>
        </Card>
      )}
      <Card>
        <CardTitle>{t('disease.signs')}</CardTitle>
        <ul className="list-disc space-y-1 pl-6 text-[18px]">
          {d.signs.map((s) => (
            <li key={s.en}>{tl(s)}</li>
          ))}
        </ul>
      </Card>
      {d.vet_if && (
        <Card className="border-2 border-danger">
          <CardTitle className="text-danger-text">{t('remedies.vetIf')}</CardTitle>
          <p>{tl(d.vet_if)}</p>
        </Card>
      )}
      {d.note && (
        <Card className="border-2 border-warning">
          <p className="font-semibold">{tl(d.note)}</p>
        </Card>
      )}
      {remedies.length > 0 && (
        <section>
          <h2 className="mb-3 text-title font-bold">{t('disease.firstAid')}</h2>
          <ul className="flex flex-col gap-3">
            {remedies.map((r) => (
              <li key={r.id}>
                <ListLink to={`/help/remedies/${r.id}`}>
                  <span className="block font-bold">
                    {tl(r.for)} <StatusBadge status={r.status} />
                  </span>
                  <span className="block text-sm text-text-muted">{r.id}</span>
                </ListLink>
              </li>
            ))}
          </ul>
        </section>
      )}
      <Disclaimer />
    </div>
  )
}
