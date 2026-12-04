import { useId } from 'react'
import { isoDay, parseIsoDay } from '../lib/format'

/** Native date picker, full width, tap-sized. Value is a Date or null. */
export function DateField({
  label,
  value,
  onChange,
  max,
}: {
  label: string
  value: Date | null
  onChange: (d: Date | null) => void
  max?: Date
}) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-semibold">
        {label}
      </label>
      <input
        id={id}
        type="date"
        value={value ? isoDay(value) : ''}
        max={max ? isoDay(max) : undefined}
        onChange={(e) => onChange(parseIsoDay(e.target.value))}
        className="num min-h-[56px] w-full rounded-button border-2 border-border-input bg-surface px-3"
      />
    </div>
  )
}
