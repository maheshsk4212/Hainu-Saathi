import { Phone, Stethoscope } from 'lucide-react'
import { Link } from 'react-router-dom'
import { content } from '../content'
import { useText } from '../lib/i18n'
import { telHref } from '../lib/phone'
import { useFarm } from '../lib/useFarm'
import { buttonClass } from './Button'

const mvu = content.contacts.emergency.find((c) => c.id === 'mvu_1962')!

/** 1962 + "my vet" call buttons. Used by the emergency sheet and every Disclaimer. */
export function CallButtons({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useText()
  const farm = useFarm()
  return (
    <div className="flex flex-col gap-3">
      <a
        href={telHref(mvu.phone)}
        className={buttonClass('danger', 'min-h-[64px] w-full justify-start text-title')}
      >
        <Phone aria-hidden size={28} />
        <span className="flex flex-col items-start leading-tight">
          <span>{t('emergency.call1962')}</span>
          <span className="text-sm font-normal">{t('emergency.call1962Note')}</span>
        </span>
      </a>
      {farm.vetPhone ? (
        <a
          href={telHref(farm.vetPhone)}
          className={buttonClass('primary', 'min-h-[64px] w-full justify-start text-title')}
        >
          <Stethoscope aria-hidden size={28} />
          <span className="flex flex-col items-start leading-tight">
            <span>{t('emergency.callMyVet')}</span>
            <span className="num text-sm font-normal">
              {farm.vetName ? `${farm.vetName} · ` : ''}
              {farm.vetPhone}
            </span>
          </span>
        </a>
      ) : (
        <div className="rounded-button border-2 border-dashed border-border p-3">
          <p className="mb-2">{t('emergency.noVet')}</p>
          <Link
            to="/settings#vet"
            onClick={onNavigate}
            className={buttonClass('secondary', 'w-full')}
          >
            <Stethoscope aria-hidden size={22} />
            {t('emergency.addVet')}
          </Link>
        </div>
      )}
    </div>
  )
}
