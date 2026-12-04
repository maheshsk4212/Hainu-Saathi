/**
 * "Add to home screen". Chrome on Android fires `beforeinstallprompt` once, early: we keep it so the
 * Install button can show the real prompt later. iPhone Safari has no prompt: the guide shows the steps.
 */
import { useSyncExternalStore } from 'react'

type InstallEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: string }>
}

let deferred: InstallEvent | null = null
let installed = false
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    deferred = e as InstallEvent
    emit()
  })
  window.addEventListener('appinstalled', () => {
    installed = true
    deferred = null
    emit()
  })
}

/** Running from the home screen (installed). */
export const isStandalone = () =>
  typeof window !== 'undefined' &&
  (window.matchMedia?.('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true)

export type Platform = 'ios' | 'android' | 'other'
export function platform(
  ua = typeof navigator !== 'undefined' ? navigator.userAgent : '',
): Platform {
  if (/iPhone|iPad|iPod/i.test(ua)) return 'ios'
  if (/Android/i.test(ua)) return 'android'
  return 'other'
}

const subscribe = (l: () => void) => (listeners.add(l), () => listeners.delete(l))
const snapshot = () => `${!!deferred}|${installed || isStandalone()}`

/** { canPrompt, installed, install() } */
export function useInstall() {
  const [canPrompt, isInstalled] = useSyncExternalStore(subscribe, snapshot, snapshot).split('|')
  return {
    canPrompt: canPrompt === 'true',
    installed: isInstalled === 'true',
    install: async () => {
      if (!deferred) return false
      await deferred.prompt()
      const { outcome } = await deferred.userChoice
      deferred = null
      emit()
      return outcome === 'accepted'
    },
  }
}
