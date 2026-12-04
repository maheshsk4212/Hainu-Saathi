import { AlertTriangle, Check } from 'lucide-react'
import { differenceInCalendarDays } from 'date-fns'
import { Link } from 'react-router-dom'
import { Badge } from '../../components/Badge'
import type { Animal, Task } from '../../db/db'
import { setTaskDone } from '../../db/herd'
import { fmtDate } from '../../lib/format'
import { useText } from '../../lib/i18n'
import { parseTaskTime, taskTitle } from './rules'

/** "Today 5:00 PM", "Tomorrow", "Mon, 3 Jun" … and the window end when there is one. */
export function useDueText() {
  const { t, lang } = useText()
  const one = (s: string, today: Date) => {
    const d = parseTaskTime(s)
    const diff = differenceInCalendarDays(d, today)
    const day =
      diff === 0
        ? t('today.when.today')
        : diff === 1
          ? t('today.when.tomorrow')
          : diff === -1
            ? t('today.when.yesterday')
            : fmtDate(d, lang, 'EEE, d MMM')
    const timed = s.length > 10 && !s.endsWith('T00:00')
    return timed ? `${day} ${fmtDate(d, lang, 'h:mm a')}` : day
  }
  return (task: Pick<Task, 'dueDate' | 'dueTo'>, today = new Date()) =>
    task.dueTo && task.dueTo.slice(0, 10) !== task.dueDate.slice(0, 10)
      ? `${one(task.dueDate, today)} – ${one(task.dueTo, today)}`
      : one(task.dueDate, today)
}

export function TaskCard({
  task,
  animal,
  overdue,
}: {
  task: Task
  animal?: Pick<Animal, 'id' | 'tag' | 'name'>
  overdue?: boolean
}) {
  const { t, lang } = useText()
  const due = useDueText()
  const title = taskTitle(task, lang)
  const note = lang === 'kn' && task.note_kn ? task.note_kn : task.note_en
  const escalate = lang === 'kn' && task.escalate_kn ? task.escalate_kn : task.escalate_en

  return (
    <div
      className={`flex items-start gap-3 rounded-card border bg-surface p-3 ${
        overdue ? 'border-danger' : 'border-border'
      } ${task.done ? 'opacity-60' : ''}`}
    >
      <button
        type="button"
        role="checkbox"
        aria-checked={task.done}
        aria-label={t(task.done ? 'today.markNotDone' : 'today.markDone', { task: title })}
        onClick={() => void setTaskDone(task.id, !task.done)}
        className="-m-1 flex min-h-tap min-w-tap shrink-0 items-center justify-center rounded-button active:bg-border/40"
      >
        <span
          className={`flex h-8 w-8 items-center justify-center rounded-lg border-2 ${
            task.done ? 'border-primary-dark bg-primary-dark text-on-primary' : 'border-primary'
          }`}
        >
          {task.done && <Check aria-hidden size={22} strokeWidth={3} />}
        </span>
      </button>
      <div className="min-w-0 flex-1">
        <p className={`font-bold ${task.done ? 'line-through' : ''}`}>
          {title} {task.unconfirmed && <Badge kind="unconfirmed" />}
        </p>
        <p className={`font-semibold ${overdue ? 'text-danger-text' : 'text-text-muted'}`}>
          {overdue && `${t('today.overdue')} · `}
          {due(task)}
          {animal && (
            <>
              {' · '}
              <Link to={`/herd/${animal.id}`} className="text-primary-text underline">
                {animal.name ? `${animal.tag} ${animal.name}` : animal.tag}
              </Link>
            </>
          )}
        </p>
        {note && <p className="text-text-muted">{note}</p>}
        {escalate && !task.done && (
          <p className="mt-1 flex items-start gap-1 font-semibold text-danger-text">
            <AlertTriangle aria-hidden size={20} className="mt-0.5 shrink-0" />
            {escalate}
          </p>
        )}
      </div>
    </div>
  )
}
