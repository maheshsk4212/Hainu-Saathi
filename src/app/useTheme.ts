import { useEffect } from 'react'
import { useAppStore } from '../lib/store'

/** Puts `dark` or `sunlight` on <html>, following the phone when theme = system. */
export function useThemeClass() {
  const theme = useAppStore((s) => s.theme)
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)')
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && !!mq?.matches)
      document.documentElement.classList.toggle('dark', dark)
      document.documentElement.classList.toggle('sunlight', theme === 'sunlight')
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute('content', dark || theme === 'sunlight' ? '#1B5E20' : '#2E7D32')
    }
    apply()
    mq?.addEventListener?.('change', apply)
    return () => mq?.removeEventListener?.('change', apply)
  }, [theme])
}
