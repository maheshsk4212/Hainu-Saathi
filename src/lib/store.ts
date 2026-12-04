import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type Lang = 'kn' | 'en'
export type Theme = 'system' | 'light' | 'dark'

type AppState = {
  lang: Lang
  theme: Theme
  notifications: boolean
  /** Bookmarked Learn section ids */
  bookmarks: string[]
  /** Ticked items in Learn "steps" lists, by block id */
  stepChecks: Record<string, number[]>
  /** Last inputs of each calculator, so a tool opens where the farmer left it */
  toolInputs: Record<string, Record<string, unknown>>
  setLang: (lang: Lang) => void
  setTheme: (theme: Theme) => void
  setNotifications: (on: boolean) => void
  toggleBookmark: (id: string) => void
  toggleStep: (blockId: string, index: number) => void
  resetSteps: (blockId: string) => void
  setToolInput: (tool: string, patch: Record<string, unknown>) => void
}

/** Small UI preferences, kept in localStorage. Farm data lives in IndexedDB (src/db). */
export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      lang: 'kn',
      theme: 'system',
      notifications: false,
      bookmarks: [],
      stepChecks: {},
      toolInputs: {},
      setLang: (lang) => set({ lang }),
      setTheme: (theme) => set({ theme }),
      setNotifications: (notifications) => set({ notifications }),
      toggleBookmark: (id) =>
        set((s) => ({
          bookmarks: s.bookmarks.includes(id)
            ? s.bookmarks.filter((b) => b !== id)
            : [...s.bookmarks, id],
        })),
      toggleStep: (blockId, index) =>
        set((s) => {
          const cur = s.stepChecks[blockId] ?? []
          const next = cur.includes(index) ? cur.filter((i) => i !== index) : [...cur, index]
          return { stepChecks: { ...s.stepChecks, [blockId]: next } }
        }),
      setToolInput: (tool, patch) =>
        set((s) => ({
          toolInputs: { ...s.toolInputs, [tool]: { ...s.toolInputs[tool], ...patch } },
        })),
      resetSteps: (blockId) =>
        set((s) => {
          const { [blockId]: _gone, ...rest } = s.stepChecks
          void _gone
          return { stepChecks: rest }
        }),
    }),
    { name: 'hainu_saathi_prefs', version: 1 },
  ),
)
