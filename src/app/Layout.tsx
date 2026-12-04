import { BookOpen, Calculator, CalendarCheck, LifeBuoy, Settings, Users } from 'lucide-react'
import { useEffect } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { Onboarding } from '../features/onboarding/Onboarding'
import { useReminders } from '../features/today/reminders'
import { EmergencyButton } from '../components/EmergencyButton'
import { useText } from '../lib/i18n'
import { useAppStore } from '../lib/store'
import { useThemeClass } from './useTheme'

const TABS = [
  { to: '/', key: 'today', Icon: CalendarCheck },
  { to: '/herd', key: 'herd', Icon: Users },
  { to: '/tools', key: 'tools', Icon: Calculator },
  { to: '/learn', key: 'learn', Icon: BookOpen },
  { to: '/help', key: 'help', Icon: LifeBuoy },
] as const

function LanguageToggle() {
  const { t, lang } = useText()
  const setLang = useAppStore((s) => s.setLang)
  return (
    <button
      type="button"
      onClick={() => setLang(lang === 'kn' ? 'en' : 'kn')}
      aria-label={t('header.switchLanguage')}
      className="min-h-tap min-w-tap rounded-button border-2 border-on-primary/70 px-2 font-bold text-on-primary active:bg-primary"
    >
      {t('header.otherLanguage')}
    </button>
  )
}

export function Layout() {
  const { t } = useText()
  const onboarded = useAppStore((s) => s.onboarded)
  useThemeClass()
  useReminders()
  useEffect(() => {
    document.title = t('app.name')
  }, [t])
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-20 bg-primary-dark pt-[env(safe-area-inset-top)] text-on-primary shadow">
        <div className="mx-auto flex max-w-3xl items-center gap-2 px-3 py-2">
          <Link
            to="/"
            aria-label={t('app.name')}
            className="mr-auto flex min-h-tap min-w-0 items-center gap-2"
          >
            <img
              src="/favicon.svg"
              alt=""
              width={32}
              height={32}
              className="shrink-0 rounded-lg ring-2 ring-on-primary/30"
            />
            {/* Name hides on narrow phones so the Emergency label always fits. */}
            <span className="hidden truncate text-title font-bold min-[400px]:block">
              {t('app.name')}
            </span>
          </Link>
          <LanguageToggle />
          <Link
            to="/settings"
            aria-label={t('header.settings')}
            className="flex min-h-tap min-w-tap items-center justify-center rounded-button active:bg-primary"
          >
            <Settings aria-hidden size={26} />
          </Link>
          <EmergencyButton />
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-28 pt-4">
        {onboarded ? <Outlet /> : <Onboarding />}
      </main>

      <nav
        aria-label={t('header.mainNav')}
        className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)]"
      >
        <ul className="mx-auto grid max-w-3xl grid-cols-5">
          {TABS.map(({ to, key, Icon }) => (
            <li key={key}>
              <NavLink
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `flex min-h-[64px] flex-col items-center justify-center gap-0.5 font-semibold ${
                    isActive ? 'text-primary-text' : 'text-text-muted'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className={`rounded-full px-4 py-1 ${isActive ? 'bg-primary/15' : ''}`}>
                      <Icon aria-hidden size={24} strokeWidth={isActive ? 2.5 : 2} />
                    </span>
                    {t(`tabs.${key}`)}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
