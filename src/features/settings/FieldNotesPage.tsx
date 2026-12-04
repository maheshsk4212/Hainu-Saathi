import { useLiveQuery } from 'dexie-react-hooks'
import { Check, Share2, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { PageHeader } from '../../components/PageHeader'
import { Segmented } from '../../components/Segmented'
import { SelectField } from '../../components/SelectField'
import { db, type FieldNote } from '../../db/db'
import { newId } from '../../db/herd'
import { fmtDate } from '../../lib/format'
import { useText } from '../../lib/i18n'

export const NOTE_SCREENS = [
  'today',
  'herd',
  'tools',
  'learn',
  'help',
  'settings',
  'other',
] as const

/** Plain-text list of open notes, for WhatsApp or a message to the developer. */
export function notesAsText(notes: FieldNote[], label: (n: FieldNote) => string) {
  return notes
    .filter((n) => !n.fixed)
    .map((n) => `• [${n.createdAt.slice(0, 10)}] ${label(n)}: ${n.text}`)
    .join('\n')
}

export function FieldNotesPage() {
  const { t, lang } = useText()
  const notes =
    useLiveQuery(
      async () =>
        (await db.fieldNotes.toArray()).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      [],
    ) ?? []
  const [text, setText] = useState('')
  const [screen, setScreen] = useState<string>('today')
  const [kind, setKind] = useState<FieldNote['kind']>('problem')
  const [shared, setShared] = useState(false)
  const open = notes.filter((n) => !n.fixed)
  const label = (n: FieldNote) => `${t(`notes.kind.${n.kind}`)} · ${t(`notes.screen.${n.screen}`)}`

  const add = async () => {
    if (!text.trim()) return
    await db.fieldNotes.add({
      id: newId(),
      createdAt: new Date().toISOString(),
      screen,
      kind,
      text: text.trim(),
      fixed: false,
    })
    setText('')
  }

  const share = async () => {
    const body = `${t('notes.shareTitle')}\n${notesAsText(notes, label)}`
    try {
      if (navigator.share) await navigator.share({ text: body })
      else await navigator.clipboard.writeText(body)
      setShared(true)
    } catch {
      /* cancelled */
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={t('notes.title')} back="/settings" />
      <p className="text-text-muted">{t('notes.help')}</p>

      <Card className="flex flex-col gap-4">
        <Segmented<FieldNote['kind']>
          label={t('notes.kindLabel')}
          value={kind}
          onChange={setKind}
          options={[
            { value: 'problem', label: t('notes.kind.problem') },
            { value: 'idea', label: t('notes.kind.idea') },
          ]}
        />
        <SelectField
          label={t('notes.screenLabel')}
          value={screen}
          onChange={(e) => setScreen(e.target.value)}
          options={NOTE_SCREENS.map((s) => ({ value: s, label: t(`notes.screen.${s}`) }))}
        />
        <div>
          <label htmlFor="note-text" className="mb-1 block font-semibold">
            {t('notes.textLabel')}
          </label>
          <textarea
            id="note-text"
            rows={3}
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full rounded-button border-2 border-border-input bg-surface p-3"
          />
        </div>
        <Button onClick={() => void add()} disabled={!text.trim()}>
          {t('notes.add')}
        </Button>
      </Card>

      <div className="flex items-center gap-2">
        <h2 className="flex-1 text-title font-bold">{t('notes.open', { count: open.length })}</h2>
        {open.length > 0 && (
          <Button
            variant="secondary"
            icon={<Share2 aria-hidden size={20} />}
            onClick={() => void share()}
          >
            {t('notes.share')}
          </Button>
        )}
      </div>
      {shared && (
        <p role="status" className="font-semibold text-primary-text">
          {t('notes.shared')}
        </p>
      )}

      <ul className="flex flex-col gap-2">
        {notes.map((n) => (
          <li
            key={n.id}
            className={`flex items-start gap-2 rounded-card border border-border bg-surface p-3 ${n.fixed ? 'opacity-60' : ''}`}
          >
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-text-muted">
                {fmtDate(new Date(n.createdAt), lang)} · {label(n)}
              </p>
              <p className={n.fixed ? 'line-through' : ''}>{n.text}</p>
            </div>
            <button
              type="button"
              aria-pressed={n.fixed}
              aria-label={t('notes.markFixed')}
              onClick={() => void db.fieldNotes.update(n.id, { fixed: !n.fixed })}
              className={`flex min-h-tap min-w-tap items-center justify-center rounded-button border-2 ${
                n.fixed
                  ? 'border-primary-dark bg-primary-dark text-on-primary'
                  : 'border-border-input'
              }`}
            >
              <Check aria-hidden size={22} />
            </button>
            <button
              type="button"
              aria-label={t('notes.delete')}
              onClick={() => {
                if (window.confirm(t('notes.deleteConfirm'))) void db.fieldNotes.delete(n.id)
              }}
              className="flex min-h-tap min-w-tap items-center justify-center rounded-button text-text-muted active:bg-border/40"
            >
              <Trash2 aria-hidden size={20} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
