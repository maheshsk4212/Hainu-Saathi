import { Download, NotebookPen, Smartphone, Upload, WifiOff } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { format } from 'date-fns'
import { Button } from '../../components/Button'
import { Card, CardTitle } from '../../components/Card'
import { ListLink } from '../../components/ListLink'
import { NumberStepper } from '../../components/NumberStepper'
import { Segmented } from '../../components/Segmented'
import { TextField } from '../../components/TextField'
import { content, CONTENT_VERSION } from '../../content'
import { saveFarm, type Farm } from '../../db/db'
import {
  countRecords,
  exportBackup,
  importBackup,
  parseBackup,
  saveBackupFile,
} from '../../db/backup'
import { useText } from '../../lib/i18n'
import { isValidPhone } from '../../lib/phone'
import { useAppStore, type Lang, type Mode, type Theme } from '../../lib/store'
import { useFarmRecord } from '../../lib/useFarm'

function Status({ children, tone }: { children: ReactNode; tone: 'ok' | 'error' }) {
  return (
    <p
      role="status"
      className={`font-semibold ${tone === 'ok' ? 'text-primary-text' : 'text-danger-text'}`}
    >
      {children}
    </p>
  )
}

function FarmForm({ farm }: { farm: Farm }) {
  const { t } = useText()
  const [draft, setDraft] = useState(farm)
  const [saved, setSaved] = useState(false)

  const phoneError =
    draft.vetPhone && !isValidPhone(draft.vetPhone) ? t('settings.vetPhoneInvalid') : undefined
  const set = (patch: Partial<Farm>) => {
    setSaved(false)
    setDraft((d) => ({ ...d, ...patch }))
  }
  const onSave = async () => {
    if (phoneError) return
    await saveFarm({
      ...draft,
      vetPhone: draft.vetPhone.trim(),
      vetName: draft.vetName.trim(),
      name: draft.name.trim(),
    })
    setSaved(true)
  }

  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={(e) => {
        e.preventDefault()
        void onSave()
      }}
    >
      <Card>
        <CardTitle>{t('settings.farm')}</CardTitle>
        <div className="flex flex-col gap-4">
          <TextField
            label={t('settings.farmName')}
            value={draft.name}
            onChange={(e) => set({ name: e.target.value })}
          />
          <NumberStepper
            label={t('settings.acres')}
            value={draft.acres}
            step={0.5}
            onChange={(acres) => set({ acres })}
          />
          <NumberStepper
            label={t('settings.fodderAcres')}
            value={draft.fodderAcres}
            step={0.5}
            onChange={(fodderAcres) => set({ fodderAcres })}
          />
          <NumberStepper
            label={t('settings.milkPrice')}
            value={draft.milkPricePerL}
            onChange={(v) => set({ milkPricePerL: v ?? content.app.defaults.milkPricePerL })}
            unit="₹"
          />
        </div>
      </Card>

      <Card id="vet" className="scroll-mt-24">
        <CardTitle>{t('settings.vet')}</CardTitle>
        <div className="flex flex-col gap-4">
          <TextField
            label={t('settings.vetName')}
            value={draft.vetName}
            autoComplete="off"
            onChange={(e) => set({ vetName: e.target.value })}
          />
          <TextField
            label={t('settings.vetPhone')}
            type="tel"
            inputMode="tel"
            autoComplete="off"
            value={draft.vetPhone}
            error={phoneError}
            onChange={(e) => set({ vetPhone: e.target.value })}
          />
        </div>
      </Card>

      <div className="flex items-center gap-4">
        <Button type="submit" disabled={!!phoneError} className="flex-1">
          {t('common.save')}
        </Button>
        {saved && <Status tone="ok">{t('common.saved')}</Status>}
      </div>
    </form>
  )
}

function NotificationsCard() {
  const { t } = useText()
  const on = useAppStore((s) => s.notifications)
  const setOn = useAppStore((s) => s.setNotifications)
  const supported = typeof window !== 'undefined' && 'Notification' in window
  const [permission, setPermission] = useState(supported ? Notification.permission : 'denied')

  const toggle = async (next: boolean) => {
    if (next && supported && Notification.permission === 'default') {
      setPermission(await Notification.requestPermission())
    }
    setOn(next && supported && Notification.permission === 'granted')
  }

  return (
    <Card>
      <CardTitle>{t('settings.notifications')}</CardTitle>
      <p className="mb-3 text-text-muted">{t('settings.notificationsHelp')}</p>
      {!supported ? (
        <p className="font-semibold">{t('settings.notificationsUnsupported')}</p>
      ) : (
        <>
          <Segmented
            label={t('settings.notifications')}
            value={on ? 'on' : 'off'}
            onChange={(v) => void toggle(v === 'on')}
            options={[
              { value: 'on', label: t('settings.on') },
              { value: 'off', label: t('settings.off') },
            ]}
          />
          {permission === 'denied' && (
            <p className="mt-2 font-semibold text-warning-text">
              {t('settings.notificationsBlocked')}
            </p>
          )}
        </>
      )}
    </Card>
  )
}

function BackupCard({ onRestored }: { onRestored: () => void }) {
  const { t } = useText()
  const fileInput = useRef<HTMLInputElement>(null)
  const [msg, setMsg] = useState<{ text: string; tone: 'ok' | 'error' } | null>(null)

  const onExport = async () => {
    const backup = await exportBackup()
    const result = await saveBackupFile(backup)
    if (result !== 'cancelled')
      setMsg({ text: t('settings.exportDone', { count: countRecords(backup) }), tone: 'ok' })
  }

  const onFile = async (file: File | undefined) => {
    if (!file) return
    setMsg(null)
    try {
      const backup = parseBackup(await file.text())
      const date = format(new Date(backup.exportedAt), 'dd-MM-yyyy')
      if (!window.confirm(t('settings.importConfirm', { date, count: countRecords(backup) })))
        return
      const n = await importBackup(backup)
      const farmLang = backup.tables.farm[0]?.language
      if (farmLang === 'kn' || farmLang === 'en') useAppStore.getState().setLang(farmLang)
      onRestored()
      setMsg({ text: t('settings.importDone', { count: n }), tone: 'ok' })
    } catch {
      setMsg({ text: t('settings.importError'), tone: 'error' })
    } finally {
      if (fileInput.current) fileInput.current.value = ''
    }
  }

  return (
    <Card>
      <CardTitle>{t('settings.backup')}</CardTitle>
      <p className="mb-3 text-text-muted">{t('settings.backupHelp')}</p>
      <div className="flex flex-col gap-3">
        <Button onClick={() => void onExport()} icon={<Download aria-hidden size={22} />}>
          {t('settings.export')}
        </Button>
        <Button
          variant="secondary"
          onClick={() => fileInput.current?.click()}
          icon={<Upload aria-hidden size={22} />}
        >
          {t('settings.import')}
        </Button>
        <input
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          className="hidden"
          data-testid="backup-file"
          onChange={(e) => void onFile(e.target.files?.[0])}
        />
        {msg && <Status tone={msg.tone}>{msg.text}</Status>}
      </div>
    </Card>
  )
}

export function SettingsPage() {
  const { t, tl } = useText()
  const { lang, setLang, theme, setTheme, mode, setMode } = useAppStore()
  const farm = useFarmRecord()
  const [restores, setRestores] = useState(0) // remount the form with restored data
  const { hash } = useLocation()
  const [offlineReady] = useState(
    () => typeof navigator !== 'undefined' && !!navigator.serviceWorker?.controller,
  )

  const loaded = !!farm
  const scrolledFor = useRef('')
  useEffect(() => {
    // Jump to #vet etc. once, after the form has rendered.
    if (!hash || !loaded || scrolledFor.current === hash) return
    scrolledFor.current = hash
    document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' })
  }, [hash, loaded])

  const changeLang = (l: Lang) => {
    setLang(l)
    void saveFarm({ language: l })
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-title font-bold">{t('settings.title')}</h1>

      <Card>
        <div className="flex flex-col gap-4">
          <Segmented<Lang>
            label={t('settings.language')}
            value={lang}
            onChange={changeLang}
            options={[
              { value: 'kn', label: 'ಕನ್ನಡ' },
              { value: 'en', label: 'English' },
            ]}
          />
          <div>
            <Segmented<Theme>
              label={t('settings.theme')}
              value={theme}
              onChange={setTheme}
              options={[
                { value: 'system', label: t('settings.themeSystem') },
                { value: 'light', label: t('settings.themeLight') },
                { value: 'dark', label: t('settings.themeDark') },
                { value: 'sunlight', label: t('settings.themeSunlight') },
              ]}
            />
            <p className="mt-1 text-text-muted">{t('settings.themeHelp')}</p>
          </div>
          <Segmented<Mode>
            label={t('settings.mode')}
            value={mode}
            onChange={setMode}
            options={[
              { value: 'have_cows', label: t('onboarding.haveCows') },
              { value: 'planning', label: t('onboarding.planning') },
            ]}
          />
        </div>
      </Card>

      {farm && <FarmForm key={restores} farm={farm} />}
      <NotificationsCard />
      <ListLink to="/settings/notes" icon={<NotebookPen aria-hidden size={28} />}>
        <span className="block font-bold">{t('notes.title')}</span>
        <span className="block text-text-muted">{t('notes.sub')}</span>
      </ListLink>
      <ListLink to="/help/install" icon={<Smartphone aria-hidden size={28} />}>
        <span className="block font-bold">{t('install.title')}</span>
        <span className="block text-text-muted">{t('help.install.sub')}</span>
      </ListLink>
      <BackupCard onRestored={() => setRestores((n) => n + 1)} />

      <Card>
        <CardTitle>{t('settings.about')}</CardTitle>
        <p className="mb-3">{tl(content.app.disclaimer)}</p>
        <p className="mb-3 text-text-muted">
          <span className="font-semibold">{t('settings.sources')}: </span>
          {tl(content.app.source_note)}
        </p>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
          <dt className="text-text-muted">{t('settings.contentVersion')}</dt>
          <dd className="font-semibold tabular-nums">{CONTENT_VERSION}</dd>
          <dt className="text-text-muted">{t('settings.appVersion')}</dt>
          <dd className="font-semibold tabular-nums">{__APP_VERSION__}</dd>
        </dl>
        {offlineReady && (
          <p className="mt-3 flex items-center gap-2 text-primary-text">
            <WifiOff aria-hidden size={20} />
            {t('settings.offlineReady')}
          </p>
        )}
      </Card>
    </div>
  )
}
