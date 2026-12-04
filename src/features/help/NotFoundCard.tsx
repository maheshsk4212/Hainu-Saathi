import { Link } from 'react-router-dom'
import { buttonClass } from '../../components/Button'
import { Card } from '../../components/Card'
import { useText } from '../../lib/i18n'

export function NotFoundCard({ back }: { back: string }) {
  const { t } = useText()
  return (
    <Card className="py-8 text-center">
      <p className="mb-4 text-title font-bold">{t('common.notFound')}</p>
      <Link to={back} className={buttonClass('primary')}>
        {t('common.back')}
      </Link>
    </Card>
  )
}
