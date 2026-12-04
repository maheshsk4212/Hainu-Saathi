import type { ReactNode } from 'react'

/** The main answer of a tool: big number, label above, small note below. */
export function HeroResult({
  label,
  value,
  unit,
  note,
  tone = 'primary',
}: {
  label: string
  value: ReactNode
  unit?: string
  note?: ReactNode
  tone?: 'primary' | 'green' | 'amber' | 'red'
}) {
  const ring = {
    primary: 'border-primary',
    green: 'border-primary',
    amber: 'border-warning',
    red: 'border-danger',
  }[tone]
  return (
    <div className={`rounded-card border-4 bg-surface p-4 ${ring}`} aria-live="polite">
      <p className="font-semibold text-text-muted">{label}</p>
      <p className="text-hero font-bold tabular-nums">
        {value}
        {unit && <span className="ml-2 text-title font-semibold text-text-muted">{unit}</span>}
      </p>
      {note && <div className="mt-1 text-text-muted">{note}</div>}
    </div>
  )
}

/** Ingredient / amount / cost table (spec: ResultTable). */
export function ResultTable({
  head,
  rows,
  foot,
}: {
  head: string[]
  rows: ReactNode[][]
  foot?: ReactNode[]
}) {
  return (
    <div className="-mx-4 overflow-x-auto px-4">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr>
            {head.map((h, i) => (
              <th
                key={i}
                scope="col"
                className={`border-b-2 border-border py-2 text-sm font-bold text-text-muted ${i ? 'pl-2 text-right' : ''}`}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-border">
              {r.map((c, j) =>
                j === 0 ? (
                  <th key={j} scope="row" className="py-2 pr-2 font-semibold">
                    {c}
                  </th>
                ) : (
                  <td
                    key={j}
                    className="py-2 pl-2 text-right text-[18px] font-semibold tabular-nums"
                  >
                    {c}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
        {foot && (
          <tfoot>
            <tr>
              {foot.map((c, j) => (
                <td
                  key={j}
                  className={`py-2 text-[18px] font-bold tabular-nums ${j ? 'pl-2 text-right' : ''}`}
                >
                  {c}
                </td>
              ))}
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  )
}
