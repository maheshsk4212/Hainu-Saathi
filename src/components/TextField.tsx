import { useId, type InputHTMLAttributes } from 'react'

type Props = InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string }

export function TextField({ label, error, className = '', ...rest }: Props) {
  const id = useId()
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block font-semibold">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-err` : undefined}
        className="min-h-tap w-full rounded-button border-2 border-border bg-surface px-3 text-body"
        {...rest}
      />
      {error && (
        <p id={`${id}-err`} className="mt-1 text-sm font-semibold text-danger-text">
          {error}
        </p>
      )}
    </div>
  )
}
