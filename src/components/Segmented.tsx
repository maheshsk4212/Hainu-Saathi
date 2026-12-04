/** One-tap choice between a few options (big buttons, aria-pressed). */
export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: { value: T; label: string }[]
  onChange: (v: T) => void
}) {
  return (
    <fieldset>
      <legend className="mb-1 font-semibold">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={value === o.value}
            onClick={() => onChange(o.value)}
            className={`min-h-tap flex-1 rounded-button border-2 px-2 font-semibold ${
              // More than 3 choices: two per row, so labels stay on one or two lines at 360 px.
              options.length > 3 ? 'basis-[calc(50%-4px)]' : ''
            } ${
              value === o.value
                ? 'border-primary-dark bg-primary-dark text-on-primary'
                : 'border-border-input bg-surface text-text'
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  )
}
