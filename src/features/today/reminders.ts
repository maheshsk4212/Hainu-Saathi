/**
 * Phone reminders (opt-in, Settings). A web app cannot wake itself without a server, so reminders
 * are checked when the app opens and every hour while it stays open. Each task is notified once.
 */
import { useEffect } from 'react'
import { db, type Task } from '../../db/db'
import i18n from '../../lib/i18n'
import { useAppStore } from '../../lib/store'
import { bucketTasks, taskTitle } from './rules'

const KEY = 'hainu_saathi_notified'
export const CHECK_EVERY_MS = 60 * 60 * 1000

/** Open tasks due today or overdue that have not been notified yet. */
export function tasksToNotify(tasks: Task[], notified: Set<string>, now: Date): Task[] {
  const b = bucketTasks(tasks, now)
  return [...b.overdue, ...b.today].filter((t) => !notified.has(t.id))
}

/** The notification text: one line per task, at most `max`. */
export function reminderBody(
  tasks: Task[],
  lang: 'kn' | 'en',
  more: (n: number) => string,
  max = 4,
) {
  const lines = tasks.slice(0, max).map((t) => `• ${taskTitle(t, lang)}`)
  if (tasks.length > max) lines.push(more(tasks.length - max))
  return lines.join('\n')
}

const readNotified = () => {
  try {
    return new Set<string>(JSON.parse(localStorage.getItem(KEY) ?? '[]'))
  } catch {
    return new Set<string>()
  }
}

async function check() {
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return
  const tasks = await db.tasks.filter((t) => !t.done).toArray()
  const notified = readNotified()
  const due = tasksToNotify(tasks, notified, new Date())
  if (!due.length) return
  const { lang } = useAppStore.getState()
  const t = i18n.getFixedT(lang)
  const title = t('today.reminder.title', { count: due.length })
  const body = reminderBody(due, lang, (n) => t('today.reminder.more', { count: n }))
  const opts: NotificationOptions = { body, icon: '/icons/pwa-192x192.png', tag: 'hainu-today' }
  const reg = await navigator.serviceWorker?.getRegistration()
  if (reg) await reg.showNotification(title, opts)
  else new Notification(title, opts)
  // Keep the list short: only ids of tasks that are still open.
  const open = new Set(tasks.map((x) => x.id))
  const keep = [...notified].filter((id) => open.has(id))
  localStorage.setItem(KEY, JSON.stringify([...keep, ...due.map((x) => x.id)]))
}

/** Run reminder checks while reminders are on. */
export function useReminders() {
  const on = useAppStore((s) => s.notifications)
  useEffect(() => {
    if (!on) return
    void check().catch(() => {})
    const id = setInterval(() => void check().catch(() => {}), CHECK_EVERY_MS)
    return () => clearInterval(id)
  }, [on])
}
