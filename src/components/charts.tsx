/**
 * Small dependency-free SVG charts. Rules (dataviz skill): thin marks with rounded data ends,
 * 2 px surface gaps between segments, one axis, colour by entity in a fixed order, text in text
 * colours, a legend for ≥2 series, tap to read a value (phones have no hover), table kept nearby.
 */
import { useState, type ReactNode } from 'react'
import { niceMax, roundTop } from '../lib/chartMath'
import { fmtNum } from '../lib/format'

/** Tapped-value read-out under a chart (announced to screen readers). */
export function ReadOut({ children }: { children: ReactNode }) {
  return (
    <p
      aria-live="polite"
      className="mt-2 min-h-[48px] rounded-button bg-background px-3 py-2 font-semibold"
    >
      {children}
    </p>
  )
}

/** `full` is the longer name used in the read-out (bars only have room for a short label). */
export type Bar = { label: string; value: number; text?: string; full?: string }

/**
 * Vertical bars, one series. Every bar is a button; the value prints above the bar (few bars).
 */
export function BarChart({
  bars,
  unit,
  title,
  className = 'fill-primary',
  hint,
}: {
  bars: Bar[]
  unit: string
  title: string
  className?: string
  hint?: string
}) {
  const [sel, setSel] = useState<number | null>(null)
  const W = 320
  const H = 150
  const top = 22
  const base = H - 26
  const max = niceMax(Math.max(...bars.map((b) => b.value)))
  const slot = W / bars.length
  const bw = Math.min(40, slot * 0.6)
  return (
    <figure>
      <figcaption className="mb-1 font-semibold">{title}</figcaption>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full overflow-visible"
        role="group"
        aria-label={title}
      >
        <line x1={0} x2={W} y1={base} y2={base} className="stroke-border" strokeWidth={1.5} />
        {bars.map((b, i) => {
          const h = (b.value / max) * (base - top)
          const x = i * slot + (slot - bw) / 2
          const on = sel === i
          return (
            <g key={i}>
              <path
                d={roundTop(x, base - h, bw, h, 4)}
                className={`${className} ${sel !== null && !on ? 'opacity-40' : ''}`}
              />
              <text
                x={x + bw / 2}
                y={base - h - 6}
                textAnchor="middle"
                className="fill-text num"
                fontSize={13}
                fontWeight={700}
              >
                {fmtNum(b.value)}
                {unit === '%' ? '%' : ''}
              </text>
              <text
                x={i * slot + slot / 2}
                y={H - 8}
                textAnchor="middle"
                className="fill-text-muted num"
                fontSize={bars.length > 5 ? 10 : 12}
              >
                {b.label}
              </text>
              {/* big hit area */}
              <rect
                x={i * slot}
                y={0}
                width={slot}
                height={H}
                fill="transparent"
                role="button"
                tabIndex={0}
                aria-label={`${b.label}: ${fmtNum(b.value)} ${unit}`}
                aria-pressed={on}
                onClick={() => setSel(on ? null : i)}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSel(on ? null : i)}
              />
            </g>
          )
        })}
      </svg>
      {sel !== null ? (
        <ReadOut>
          {bars[sel].full ?? bars[sel].label}:{' '}
          <span className="num">{bars[sel].text ?? `${fmtNum(bars[sel].value)} ${unit}`}</span>
        </ReadOut>
      ) : (
        hint && <p className="mt-1 text-text-muted">{hint}</p>
      )}
    </figure>
  )
}

export type Series = { id: string; label: string; className: string; icon?: ReactNode }
export type StackRow = { id: string; label: string; values: Record<string, number>; note?: string }

/**
 * Horizontal stacked bars (one row per group, e.g. lactation stage), shared kg scale.
 * Tap a row to list its parts. Legend with pictures above.
 */
export function StackedBars({
  series,
  rows,
  unit,
  title,
  initial = null,
  detail,
  badge,
}: {
  series: Series[]
  rows: StackRow[]
  unit: string
  title: string
  initial?: number | null
  detail?: (row: StackRow) => ReactNode
  /** e.g. the "unconfirmed" badge when the numbers are not yet confirmed */
  badge?: ReactNode
}) {
  const [sel, setSel] = useState<number | null>(initial)
  const totals = rows.map((r) => series.reduce((s, x) => s + (r.values[x.id] ?? 0), 0))
  const max = niceMax(Math.max(...totals))
  const W = 320
  const rowH = 44
  const barH = 22
  const labelW = 0
  const plotW = W - labelW - 44
  return (
    <figure>
      <figcaption className="mb-2 font-semibold">
        {title} {badge}
      </figcaption>
      <ul className="mb-3 flex flex-wrap gap-x-4 gap-y-1" aria-label="legend">
        {series.map((s) => (
          <li key={s.id} className="flex items-center gap-1.5">
            <svg width={14} height={14} aria-hidden>
              <rect width={14} height={14} rx={3} className={s.className} />
            </svg>
            {s.icon}
            <span>{s.label}</span>
          </li>
        ))}
      </ul>
      <div className="flex flex-col gap-1">
        {rows.map((r, i) => {
          const on = sel === i
          const starts = series.map((_, k) =>
            series
              .slice(0, k)
              .reduce((sum, q) => sum + ((r.values[q.id] ?? 0) / max) * plotW, labelW),
          )
          return (
            <button
              key={r.id}
              type="button"
              aria-pressed={on}
              onClick={() => setSel(on ? null : i)}
              className={`min-h-tap rounded-button px-1 text-left ${on ? 'bg-background ring-2 ring-primary' : ''}`}
            >
              <span className="flex justify-between font-semibold">
                <span>{r.label}</span>
                <span className="num">
                  {fmtNum(totals[i])} {unit}
                </span>
              </span>
              <svg viewBox={`0 0 ${W} ${rowH - 16}`} className="w-full" aria-hidden>
                {series.map((s, k) => {
                  const v = r.values[s.id] ?? 0
                  if (!v) return null
                  const w = (v / max) * plotW
                  return (
                    <rect
                      key={s.id}
                      x={starts[k]}
                      y={2}
                      width={Math.max(w - 2, 1.5)}
                      height={barH}
                      rx={3}
                      className={s.className}
                    />
                  )
                })}
              </svg>
            </button>
          )
        })}
      </div>
      {sel !== null && detail && <div aria-live="polite">{detail(rows[sel])}</div>}
    </figure>
  )
}

/** One 100 % bar split into shares, with a list (value + %) underneath. */
export function ShareBar({
  parts,
  format,
  title,
}: {
  parts: { id: string; label: string; value: number; className: string }[]
  format: (v: number) => string
  title: string
}) {
  const total = parts.reduce((s, p) => s + p.value, 0)
  const starts = parts.map((_, k) =>
    parts.slice(0, k).reduce((s, p) => s + (p.value / total) * 320, 0),
  )
  return (
    <figure>
      <figcaption className="mb-2 font-semibold">{title}</figcaption>
      <svg viewBox="0 0 320 28" className="w-full" aria-hidden>
        {parts.map((p, k) => (
          <rect
            key={p.id}
            x={starts[k]}
            y={0}
            width={Math.max((p.value / total) * 320 - 2, 1.5)}
            height={28}
            rx={4}
            className={p.className}
          />
        ))}
      </svg>
      <ul className="mt-2 flex flex-col">
        {parts.map((p) => (
          <li key={p.id} className="flex items-center gap-2 border-b border-border py-2">
            <svg width={14} height={14} aria-hidden>
              <rect width={14} height={14} rx={3} className={p.className} />
            </svg>
            <span className="flex-1">{p.label}</span>
            <span className="num font-semibold">{format(p.value)}</span>
            <span className="num w-12 text-right text-text-muted">
              {Math.round((p.value / total) * 100)}%
            </span>
          </li>
        ))}
      </ul>
    </figure>
  )
}

export type Point = { x: number; y: number; label: string }

/** Line with dots over time (x = day number). Tap a dot to read it. */
export function LineChart({
  points,
  unit,
  title,
  xLabels,
}: {
  points: Point[]
  unit: string
  title: string
  xLabels: [string, string]
}) {
  const [sel, setSel] = useState<number | null>(points.length - 1)
  const W = 320
  const H = 160
  const top = 14
  const base = H - 24
  const max = niceMax(Math.max(...points.map((p) => p.y)))
  const minX = Math.min(...points.map((p) => p.x))
  const spanX = Math.max(1, Math.max(...points.map((p) => p.x)) - minX)
  const px = (p: Point) => 44 + ((p.x - minX) / spanX) * (W - 52)
  const py = (p: Point) => base - (p.y / max) * (base - top)
  const d = points.map((p, i) => `${i ? 'L' : 'M'}${px(p)} ${py(p)}`).join(' ')
  return (
    <figure>
      <figcaption className="mb-1 font-semibold">{title}</figcaption>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full overflow-visible"
        role="group"
        aria-label={title}
      >
        {[0.5, 1].map((f) => (
          <g key={f}>
            <line
              x1={40}
              x2={W}
              y1={base - f * (base - top)}
              y2={base - f * (base - top)}
              className="stroke-border"
              strokeDasharray="3 4"
            />
            <text
              x={0}
              y={base - f * (base - top) - 3}
              className="fill-text-muted num"
              fontSize={11}
            >
              {fmtNum(max * f)} {unit}
            </text>
          </g>
        ))}
        <line x1={0} x2={W} y1={base} y2={base} className="stroke-border" strokeWidth={1.5} />
        <path d={d} fill="none" className="stroke-primary" strokeWidth={2} strokeLinejoin="round" />
        {points.map((p, i) => (
          <g key={i}>
            <circle
              cx={px(p)}
              cy={py(p)}
              r={sel === i ? 7 : 4.5}
              className="fill-primary stroke-surface"
              strokeWidth={2}
            />
            <circle
              cx={px(p)}
              cy={py(p)}
              r={16}
              fill="transparent"
              role="button"
              tabIndex={0}
              aria-label={`${p.label}: ${fmtNum(p.y, 1)} ${unit}`}
              onClick={() => setSel(i)}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSel(i)}
            />
          </g>
        ))}
        <text x={0} y={H - 4} className="fill-text-muted" fontSize={12}>
          {xLabels[0]}
        </text>
        <text x={W} y={H - 4} textAnchor="end" className="fill-text-muted" fontSize={12}>
          {xLabels[1]}
        </text>
      </svg>
      {sel !== null && points[sel] && (
        <ReadOut>
          {points[sel].label}:{' '}
          <span className="num">
            {fmtNum(points[sel].y, 1)} {unit}
          </span>
        </ReadOut>
      )}
    </figure>
  )
}
