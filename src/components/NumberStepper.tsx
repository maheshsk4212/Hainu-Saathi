import { Minus, Plus } from 'lucide-react'
import { useId } from 'react'
import { useText } from '../lib/i18n'

type Props = {
  label: string
  value: number | null
  onChange: (v: number | null) => void
  step?: number
  min?: number
  max?: number
  unit?: string
}

const round = (n: number) => Math.round(n * 1000) / 1000

/** Big −/+ buttons around a number field, for one-thumb use. */
export function NumberStepper({
  label,
  value,
  onChange,
  step = 1,
  min = 0,
  max = Number.MAX_SAFE_INTEGER,
  unit,
}: Props) {
  const { t } = useText()
  const id = useId()
  const clamp = (n: number) => Math.min(max, Math.max(min, round(n)))
  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-semibold">
        {label}
      </label>
      <div className="flex items-stretch gap-2">
        <button
          type="button"
          aria-label={`${t('common.decrease')} ${label}`}
          className="flex min-h-[56px] min-w-[56px] items-center justify-center rounded-button border-2 border-primary text-primary-text active:bg-background"
          onClick={() => onChange(clamp((value ?? 0) - step))}
        >
          <Minus aria-hidden size={28} />
        </button>
        <div className="relative flex-1">
          <input
            id={id}
            inputMode="decimal"
            className="num h-full min-h-[56px] w-full rounded-button border-2 border-border-input bg-surface px-3 text-center text-hero"
            value={value ?? ''}
            onChange={(e) => {
              const raw = e.target.value.replace(',', '.').trim()
              if (raw === '') return onChange(null)
              const n = Number(raw)
              if (!Number.isNaN(n)) onChange(clamp(n))
            }}
          />
          {unit && (
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-text-muted">
              {unit}
            </span>
          )}
        </div>
        <button
          type="button"
          aria-label={`${t('common.increase')} ${label}`}
          className="flex min-h-[56px] min-w-[56px] items-center justify-center rounded-button bg-primary-dark text-on-primary active:bg-primary"
          onClick={() => onChange(clamp((value ?? 0) + step))}
        >
          <Plus aria-hidden size={28} />
        </button>
      </div>
    </div>
  )
}
