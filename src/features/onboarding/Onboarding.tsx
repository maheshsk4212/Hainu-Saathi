import { Sprout, Users } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { TextField } from '../../components/TextField'
import { saveFarm } from '../../db/db'
import { useText } from '../../lib/i18n'
import { isValidPhone } from '../../lib/phone'
import { useAppStore, type Lang, type Mode } from '../../lib/store'

/** First run: language → farm basics → planning or have cows. Every step can be skipped. */
export function Onboarding() {
  const { t } = useText()
  const navigate = useNavigate()
  const setLang = useAppStore((s) => s.setLang)
  const finish = useAppStore((s) => s.finishOnboarding)
  const [step, setStep] = useState(0)
  const [name, setName] = useState('')
  const [vetPhone, setVetPhone] = useState('')
  const phoneError = vetPhone && !isValidPhone(vetPhone) ? t('settings.vetPhoneInvalid') : undefined

  const done = (mode: Mode) => {
    finish(mode)
    navigate(mode === 'have_cows' ? '/herd/new' : '/', { replace: true })
  }
  const skip = () => {
    finish('have_cows')
    navigate('/', { replace: true })
  }
  const chooseLang = (l: Lang) => {
    setLang(l)
    void saveFarm({ language: l })
    setStep(1)
  }

  return (
    <div className="flex flex-col gap-5">
      <p className="text-text-muted" aria-live="polite">
        {t('onboarding.step', { n: step + 1, total: 3 })}
      </p>

      {step === 0 && (
        <>
          <h1 className="text-title font-bold">ಭಾಷೆ ಆಯ್ಕೆಮಾಡಿ · Choose language</h1>
          <Button className="min-h-[72px] text-title" onClick={() => chooseLang('kn')}>
            ಕನ್ನಡ
          </Button>
          <Button
            variant="secondary"
            className="min-h-[72px] text-title"
            onClick={() => chooseLang('en')}
          >
            English
          </Button>
        </>
      )}

      {step === 1 && (
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            if (phoneError) return
            void saveFarm({ name: name.trim(), vetPhone: vetPhone.trim() })
            setStep(2)
          }}
        >
          <h1 className="text-title font-bold">{t('onboarding.farmTitle')}</h1>
          <Card className="flex flex-col gap-4">
            <TextField
              label={t('settings.farmName')}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <TextField
              label={t('settings.vetPhone')}
              type="tel"
              inputMode="tel"
              autoComplete="off"
              value={vetPhone}
              error={phoneError}
              onChange={(e) => setVetPhone(e.target.value)}
            />
            <p className="text-text-muted">{t('onboarding.vetHelp')}</p>
          </Card>
          <Button type="submit" disabled={!!phoneError}>
            {t('onboarding.next')}
          </Button>
        </form>
      )}

      {step === 2 && (
        <>
          <h1 className="text-title font-bold">{t('onboarding.modeTitle')}</h1>
          <button
            type="button"
            onClick={() => done('have_cows')}
            className="flex min-h-[88px] items-center gap-4 rounded-card border-2 border-primary bg-surface p-4 text-left active:bg-background"
          >
            <Users aria-hidden size={36} className="shrink-0 text-primary-text" />
            <span>
              <span className="block font-bold">{t('onboarding.haveCows')}</span>
              <span className="block text-text-muted">{t('onboarding.haveCowsHelp')}</span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => done('planning')}
            className="flex min-h-[88px] items-center gap-4 rounded-card border-2 border-primary bg-surface p-4 text-left active:bg-background"
          >
            <Sprout aria-hidden size={36} className="shrink-0 text-primary-text" />
            <span>
              <span className="block font-bold">{t('onboarding.planning')}</span>
              <span className="block text-text-muted">{t('onboarding.planningHelp')}</span>
            </span>
          </button>
        </>
      )}

      <Button variant="ghost" onClick={skip}>
        {t('onboarding.skip')}
      </Button>
    </div>
  )
}
