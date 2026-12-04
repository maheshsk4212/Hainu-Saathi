import { StatusBadge } from '../../components/Badge'
import { Card, CardTitle } from '../../components/Card'
import { PageHeader } from '../../components/PageHeader'
import { content } from '../../content'
import { useText } from '../../lib/i18n'

export function VaccinesPage() {
  const { t, tl } = useText()
  const { vaccines, deworming, tick_control } = content.vaccines
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={t('help.vaccines.title')} back="/help" />
      <p className="text-text-muted">{t('vaccines.askVet')}</p>
      <ul className="flex flex-col gap-3">
        {vaccines.map((v) => (
          <li key={v.id}>
            <Card>
              <h2 className="mb-2 text-title font-bold">
                {tl(v.disease)} <StatusBadge status={v.status} />
              </h2>
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
                <dt className="text-text-muted">{t('vaccines.first')}</dt>
                <dd className="font-semibold">{tl(v.first)}</dd>
                {v.booster && (
                  <>
                    <dt className="text-text-muted">{t('vaccines.booster')}</dt>
                    <dd className="font-semibold">{tl(v.booster)}</dd>
                  </>
                )}
                <dt className="text-text-muted">{t('vaccines.repeat')}</dt>
                <dd className="font-semibold">{tl(v.repeat)}</dd>
              </dl>
              {v.note && <p className="mt-2 text-text-muted">{tl(v.note)}</p>}
            </Card>
          </li>
        ))}
      </ul>
      <Card>
        <CardTitle>{t('vaccines.deworming')}</CardTitle>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
          <dt className="text-text-muted">{t('vaccines.calves')}</dt>
          <dd className="font-semibold">{tl(deworming.calf)}</dd>
          <dt className="text-text-muted">{t('vaccines.adults')}</dt>
          <dd className="font-semibold">
            {tl(deworming.adult.text)} <StatusBadge status={deworming.adult.status} />
            <span className="block font-normal text-text-muted">{tl(deworming.adult.alt)}</span>
          </dd>
        </dl>
        <p className="mt-3 font-semibold">{tl(deworming.rule)}</p>
      </Card>
      <Card>
        <CardTitle>{t('vaccines.ticks')}</CardTitle>
        <p>{tl(tick_control)}</p>
      </Card>
    </div>
  )
}
