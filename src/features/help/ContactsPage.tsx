import { Copy, Mail, MessageCircle, Phone } from 'lucide-react'
import { useRef, useState } from 'react'
import { Badge, StatusBadge } from '../../components/Badge'
import { buttonClass } from '../../components/Button'
import { Card } from '../../components/Card'
import { PageHeader } from '../../components/PageHeader'
import { content, type L } from '../../content'
import { useText } from '../../lib/i18n'
import { cleanPhone, telHref, whatsappHref } from '../../lib/phone'
import { useFarm } from '../../lib/useFarm'

type Contact = {
  id: string
  name: L | string
  phone: string
  email?: string
  note?: L
  status?: string
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

function ContactCard({ c }: { c: Contact }) {
  const { t, tl } = useText()
  const [copied, setCopied] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  const name = typeof c.name === 'string' ? c.name : tl(c.name)
  const wa = whatsappHref(c.phone)

  const copy = async () => {
    if (await copyText(cleanPhone(c.phone))) {
      setCopied(true)
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setCopied(false), 2000)
    }
  }
  // Long-press the call button to copy the number (spec); the copy button does the same.
  const press = useRef<number | undefined>(undefined)
  const startPress = () => (press.current = window.setTimeout(() => void copy(), 600))
  const endPress = () => window.clearTimeout(press.current)

  return (
    <li>
      <Card className="flex flex-col gap-3">
        <div>
          <p className="font-bold">
            {name} <StatusBadge status={c.status} />
          </p>
          {c.note && <p className="text-text-muted">{tl(c.note)}</p>}
        </div>
        <a
          href={telHref(c.phone)}
          className={buttonClass('primary', 'w-full justify-start')}
          onTouchStart={startPress}
          onTouchEnd={endPress}
          onTouchMove={endPress}
          onContextMenu={(e) => e.preventDefault()}
        >
          <Phone aria-hidden size={22} />
          <span className="num">{c.phone}</span>
          <span className="sr-only">{t('contacts.call', { name })}</span>
        </a>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => void copy()}
            className={buttonClass('secondary', 'flex-1')}
          >
            <Copy aria-hidden size={20} />
            {copied ? t('contacts.copied') : t('contacts.copy')}
          </button>
          {wa && (
            <a
              href={wa}
              target="_blank"
              rel="noreferrer"
              className={buttonClass('secondary', 'flex-1')}
            >
              <MessageCircle aria-hidden size={20} />
              WhatsApp
            </a>
          )}
        </div>
        {c.email && (
          <a
            href={`mailto:${c.email}`}
            className="flex min-h-tap items-center gap-2 break-all font-semibold text-primary-text underline"
          >
            <Mail aria-hidden size={20} className="shrink-0" />
            {c.email}
          </a>
        )}
      </Card>
    </li>
  )
}

export function ContactsPage() {
  const { t, tl } = useText()
  const farm = useFarm()
  const { emergency, akshayakalpa, other } = content.contacts

  const emergencyList: Contact[] = emergency.flatMap((c) => {
    if (c.phone !== 'from_settings') return [c]
    return farm.vetPhone
      ? [
          {
            ...c,
            name: farm.vetName ? `${tl(c.name)} – ${farm.vetName}` : c.name,
            phone: farm.vetPhone,
          },
        ]
      : []
  })

  const groups = [
    { key: 'emergency', list: emergencyList },
    { key: 'akshayakalpa', list: akshayakalpa },
    { key: 'other', list: other },
  ]

  return (
    <div>
      <PageHeader title={t('help.contacts.title')} back="/help" />
      <p className="mb-4 text-text-muted">{t('contacts.hint')}</p>
      {!farm.vetPhone && (
        <p className="mb-4">
          <Badge kind="vet-needed" /> {t('emergency.noVet')}
        </p>
      )}
      {groups.map(({ key, list }) => (
        <section key={key} className="mb-6" aria-labelledby={`contacts-${key}`}>
          <h2 id={`contacts-${key}`} className="mb-3 text-title font-bold">
            {t(`contacts.groups.${key}`)}
          </h2>
          <ul className="flex flex-col gap-3">
            {list.map((c) => (
              <ContactCard key={c.id} c={c} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
