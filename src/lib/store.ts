import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type Lang = 'kn' | 'en'
export type Theme = 'system' | 'light' | 'dark'

type AppState = {
  lang: Lang
  theme: Theme
  notifications: boolean
  setLang: (lang: Lang) => void
  setTheme: (theme: Theme) => void
  setNotifications: (on: boolean) => void
}

/** Small UI preferences, kept in localStorage. Farm data lives in IndexedDB (src/db). */
export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      lang: 'kn',
      theme: 'system',
      notifications: false,
      setLang: (lang) => set({ lang }),
      setTheme: (theme) => set({ theme }),
      setNotifications: (notifications) => set({ notifications }),
    }),
    { name: 'hainu_saathi_prefs', version: 1 },
  ),
)
