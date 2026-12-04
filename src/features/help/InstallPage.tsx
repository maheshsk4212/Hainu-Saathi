import { CheckCircle2, Download, MoreVertical, Share, SquarePlus } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '../../components/Button'
import { Card, CardTitle } from '../../components/Card'
import { PageHeader } from '../../components/PageHeader'
import { useText } from '../../lib/i18n'
import { platform, useInstall } from '../../lib/install'

function Steps({ title, steps }: { title: string; steps: ReactNode[] }) {
  return (
    <Card>
      <CardTitle>{title}</CardTitle>
      <ol className="flex flex-col gap-3">
        {steps.map((s, i) => (
          <li key={i} className="flex items-start gap-3">
            <span className="num flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-dark text-on-primary">
              {i + 1}
            </span>
            <span className="pt-1">{s}</span>
          </li>
        ))}
      </ol>
    </Card>
  )
}

const Icon = ({ children }: { children: ReactNode }) => (
  <span className="mx-1 inline-flex align-middle text-primary-text">{children}</span>
)

/** How to put the app on the home screen, so it opens like an app and works offline. */
export function InstallPage() {
  const { t } = useText()
  const { canPrompt, installed, install } = useInstall()
  const p = platform()

  const android = (
    <Steps
      key="android"
      title={t('install.androidTitle')}
      steps={[
        t('install.android1'),
        <>
          {t('install.android2')}
          <Icon>
            <MoreVertical aria-hidden size={22} />
          </Icon>
        </>,
        t('install.android3'),
        t('install.android4'),
      ]}
    />
  )
  const ios = (
    <Steps
      key="ios"
      title={t('install.iosTitle')}
      steps={[
        t('install.ios1'),
        <>
          {t('install.ios2')}
          <Icon>
            <Share aria-hidden size={22} />
          </Icon>
        </>,
        <>
          {t('install.ios3')}
          <Icon>
            <SquarePlus aria-hidden size={22} />
          </Icon>
        </>,
        t('install.ios4'),
      ]}
    />
  )

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={t('install.title')} back="/help" />
      <p>{t('install.why')}</p>

      {installed ? (
        <Card className="flex items-center gap-3">
          <CheckCircle2 aria-hidden size={32} className="shrink-0 text-primary-text" />
          <p className="font-semibold">{t('install.done')}</p>
        </Card>
      ) : (
        <>
          {canPrompt && (
            <Button icon={<Download aria-hidden size={22} />} onClick={() => void install()}>
              {t('install.button')}
            </Button>
          )}
          {p === 'ios' ? [ios, android] : [android, ios]}
        </>
      )}
      <p className="text-text-muted">{t('install.phoneLang')}</p>
      <p className="text-text-muted">{t('install.offline')}</p>
    </div>
  )
}
