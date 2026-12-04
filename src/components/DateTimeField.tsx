import { useId } from 'react'
import { format } from 'date-fns'

/** Native date + time picker, full width, tap-sized. */
export function DateTimeField({
  label,
  value,
  onChange,
  max,
}: {
  label: string
  value: Date
  onChange: (d: Date) => void
  max?: Date
}) {
  const id = useId()
  const fmt = (d: Date) => format(d, "yyyy-MM-dd'T'HH:mm")
  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-semibold">
        {label}
      </label>
      <input
        id={id}
        type="datetime-local"
        value={fmt(value)}
        max={max ? fmt(max) : undefined}
        onChange={(e) => {
          const d = new Date(e.target.value)
          if (!Number.isNaN(d.getTime())) onChange(d)
        }}
        className="num min-h-[56px] w-full rounded-button border-2 border-border-input bg-surface px-3"
      />
    </div>
  )
}
