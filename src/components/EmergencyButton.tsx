import { Siren, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useText } from '../lib/i18n'
import { CallButtons } from './CallButtons'

/** Fixed red button (top-right, every screen) that opens the call sheet. */
export function EmergencyButton() {
  const { t } = useText()
  const [open, setOpen] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const d = dialog.current
    if (!d) return
    if (open && !d.open) {
      if (typeof d.showModal === 'function') d.showModal()
      else d.setAttribute('open', '') // very old browsers / test DOM
    }
    if (!open && d.open) {
      if (typeof d.close === 'function') d.close()
      else d.removeAttribute('open')
    }
  }, [open])

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex min-h-tap items-center gap-1 rounded-button bg-danger px-3 font-bold text-on-danger shadow-md active:opacity-90"
        aria-haspopup="dialog"
      >
        <Siren aria-hidden size={22} />
        <span>{t('emergency.button')}</span>
      </button>
      <dialog
        ref={dialog}
        onClose={() => setOpen(false)}
        onClick={(e) => e.target === dialog.current && setOpen(false)}
        aria-labelledby="emergency-title"
        className="m-0 mt-auto w-full max-w-none rounded-t-card bg-surface p-0 text-text backdrop:bg-black/60 sm:m-auto sm:max-w-md sm:rounded-card"
      >
        {open && (
          <div className="p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <div className="mb-4 flex items-center justify-between">
              <h2 id="emergency-title" className="text-title font-bold text-danger-text">
                {t('emergency.title')}
              </h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t('common.close')}
                className="flex min-h-tap min-w-tap items-center justify-center rounded-button active:bg-border/40"
              >
                <X aria-hidden size={28} />
              </button>
            </div>
            <CallButtons onNavigate={() => setOpen(false)} />
          </div>
        )}
      </dialog>
    </>
  )
}
