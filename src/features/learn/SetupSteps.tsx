import { Check } from 'lucide-react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Card, CardTitle } from '../../components/Card'
import { content } from '../../content'
import { db } from '../../db/db'
import { useText } from '../../lib/i18n'

/** The 15-step setup path. "Done" is saved on the phone (setupProgress table). */
export function SetupSteps({ id }: { id: string }) {
  const { t, tl } = useText()
  const progress = useLiveQuery(() => db.setupProgress.toArray(), []) ?? []
  const doneIds = new Set(progress.filter((p) => p.done).map((p) => p.stepId))
  const steps = content.setup_path.steps
  const done = steps.filter((s) => doneIds.has(s.id)).length

  const toggle = async (stepId: number) => {
    const cur = await db.setupProgress.get(stepId)
    const next = !cur?.done
    await db.setupProgress.put({
      stepId,
      done: next,
      doneAt: next ? new Date().toISOString() : null,
      notes: cur?.notes ?? '',
    })
  }

  return (
    <section id={id} className="flex scroll-mt-24 flex-col gap-3">
      <div>
        <p className="mb-1 font-semibold">{t('learn.progress', { done, total: steps.length })}</p>
        <div
          className="h-3 overflow-hidden rounded-full bg-border"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={steps.length}
          aria-valuenow={done}
        >
          <div
            className="h-full bg-primary transition-all"
            style={{ width: `${(done / steps.length) * 100}%` }}
          />
        </div>
      </div>
      <ol className="flex flex-col gap-3">
        {steps.map((s) => {
          const on = doneIds.has(s.id)
          return (
            <li key={s.id}>
              <Card className={on ? 'border-2 border-primary' : ''}>
                <CardTitle className="flex items-center gap-3">
                  <span
                    className={`num flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${on ? 'bg-primary-dark text-on-primary' : 'bg-border text-text'}`}
                  >
                    {on ? <Check aria-hidden size={20} strokeWidth={3} /> : s.id}
                  </span>
                  {tl(s.title)}
                </CardTitle>
                <ul className="mb-3 list-disc space-y-1 pl-6">
                  {s.tasks.map((task) => (
                    <li key={task.en}>{tl(task)}</li>
                  ))}
                </ul>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => void toggle(s.id)}
                  className={`flex min-h-tap w-full items-center justify-center gap-2 rounded-button border-2 font-semibold ${
                    on
                      ? 'border-primary-dark bg-primary-dark text-on-primary'
                      : 'border-primary text-primary-text'
                  }`}
                >
                  <Check aria-hidden size={20} />
                  {on ? t('learn.stepDone') : t('learn.markDone')}
                </button>
              </Card>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
