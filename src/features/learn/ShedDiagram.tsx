import { useState } from 'react'
import { Card, CardTitle } from '../../components/Card'
import { content } from '../../content'
import { useText } from '../../lib/i18n'

const S = 30 // svg units per foot
const M = 40 // side margin
const FLOOR = 340 // y of the floor line

const fill: Record<string, string> = {
  walk: 'fill-border',
  dung_channel: 'fill-warning/40',
  standing: 'fill-primary/30',
  manger: 'fill-accent/60',
}

/** Cross-section of the 2-row shed from content/shed.json, with tappable dimensions. */
export function ShedDiagram({ id }: { id: string }) {
  const { t, tl } = useText()
  const shed = content.shed
  const parts = shed.cross_section_ft
  const [sel, setSel] = useState<number | null>(null)

  const laid = parts.map((p, i) => ({
    ...p,
    x: M + parts.slice(0, i).reduce((sum, q) => sum + q.ft * S, 0),
    w: p.ft * S,
  }))
  const right = M + parts.reduce((sum, q) => sum + q.ft * S, 0)
  const width = right + M
  const mid = (M + right) / 2
  const eavesY = FLOOR - shed.roof.eaves_ft * S
  const ridgeY = FLOOR - shed.roof.ridge_ft * S
  const selected = sel === null ? null : parts[sel]

  return (
    <Card id={id} className="scroll-mt-24">
      <CardTitle>{t('learn.blocks.crossSection')}</CardTitle>
      <p className="mb-2 text-text-muted">{t('learn.tapNumber')}</p>
      <svg
        viewBox={`0 0 ${width} ${FLOOR + 200}`}
        className="w-full text-text"
        role="group"
        aria-label={t('learn.blocks.crossSection')}
      >
        <defs>
          <marker
            id="arr"
            viewBox="0 0 10 10"
            refX="5"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M0,0 L10,5 L0,10 z" fill="currentColor" />
          </marker>
        </defs>
        {/* roof */}
        <polyline
          points={`${M},${eavesY} ${mid},${ridgeY} ${right},${eavesY}`}
          fill="none"
          stroke="currentColor"
          strokeWidth={6}
          strokeLinejoin="round"
        />
        <line
          x1={M}
          y1={eavesY}
          x2={M}
          y2={FLOOR}
          stroke="currentColor"
          strokeWidth={3}
          strokeDasharray="8 8"
          opacity={0.4}
        />
        <line
          x1={right}
          y1={eavesY}
          x2={right}
          y2={FLOOR}
          stroke="currentColor"
          strokeWidth={3}
          strokeDasharray="8 8"
          opacity={0.4}
        />
        <text
          x={mid}
          y={ridgeY + 56}
          textAnchor="middle"
          fontSize={32}
          fontWeight={700}
          fill="currentColor"
        >
          {t('learn.labels.ridge')} {shed.roof.ridge_ft} {t('units.ft')}
        </text>
        <text x={M + 10} y={eavesY + 44} fontSize={30} fill="currentColor">
          {t('learn.labels.eaves')} {shed.roof.eaves_ft} {t('units.ft')}
        </text>

        {/* floor parts */}
        {laid.map((p, i) => {
          const raised = p.kerb_ft ? p.kerb_ft * S : 0
          return (
            <rect
              key={i}
              x={p.x}
              y={FLOOR - 24 - raised}
              width={p.w}
              height={24 + raised}
              className={`${fill[p.part] ?? 'fill-border'} ${sel === i ? 'stroke-primary-dark' : 'stroke-text-muted'}`}
              strokeWidth={sel === i ? 6 : 1.5}
            />
          )
        })}

        {/* tappable dimension labels: narrow parts drop to a second row so numbers stay big */}
        {laid.map((p, i) => {
          const cx = p.x + p.w / 2
          const name = tl(shed.parts[p.part] ?? { en: p.part })
          const on = sel === i
          const row2 = p.w < 70
          const y = FLOOR + (row2 ? 84 : 16)
          const raised = p.kerb_ft ? p.kerb_ft * S : 0
          return (
            <g
              key={`d${i}`}
              role="button"
              tabIndex={0}
              aria-pressed={on}
              aria-label={`${name}: ${p.ft} ${t('units.ft')}`}
              onClick={() => setSel(on ? null : i)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  setSel(on ? null : i)
                }
              }}
              className="cursor-pointer outline-none"
            >
              {/* the whole column is the hit area */}
              <rect
                x={p.x}
                y={FLOOR - 80 - raised}
                width={p.w}
                height={y + 60 - (FLOOR - 80 - raised)}
                fill="transparent"
              />
              {row2 && (
                <line
                  x1={cx}
                  y1={FLOOR}
                  x2={cx}
                  y2={y}
                  stroke="currentColor"
                  strokeWidth={2}
                  opacity={0.5}
                />
              )}
              <rect
                x={cx - 34}
                y={y}
                width={68}
                height={56}
                rx={12}
                className={on ? 'fill-primary-dark' : 'fill-surface stroke-primary'}
                strokeWidth={on ? 0 : 3}
              />
              <text
                x={cx}
                y={y + 39}
                textAnchor="middle"
                fontSize={32}
                fontWeight={700}
                className={on ? 'fill-on-primary' : 'fill-primary-text'}
              >
                {p.ft}
              </text>
            </g>
          )
        })}

        {/* total width */}
        <line
          x1={M}
          y1={FLOOR + 176}
          x2={right}
          y2={FLOOR + 176}
          stroke="currentColor"
          strokeWidth={3}
          markerStart="url(#arr)"
          markerEnd="url(#arr)"
        />
        <rect x={mid - 190} y={FLOOR + 150} width={380} height={48} className="fill-surface" />
        <text
          x={mid}
          y={FLOOR + 188}
          textAnchor="middle"
          fontSize={32}
          fontWeight={700}
          fill="currentColor"
        >
          {t('learn.labels.totalWidth')} {shed.total_width_ft} {t('units.ft')}
        </text>
      </svg>
      {/* Same parts as full-size buttons, for easy tapping */}
      <ul className="mt-3 flex flex-wrap gap-2">
        {parts.map((p, i) => (
          <li key={i}>
            <button
              type="button"
              aria-pressed={sel === i}
              onClick={() => setSel(sel === i ? null : i)}
              className={`min-h-tap rounded-full border-2 px-3 font-semibold ${
                sel === i
                  ? 'border-primary-dark bg-primary-dark text-on-primary'
                  : 'border-border bg-surface'
              }`}
            >
              {tl(shed.parts[p.part] ?? { en: p.part })}{' '}
              <span className="tabular-nums">{p.ft}</span>
            </button>
          </li>
        ))}
      </ul>
      <div aria-live="polite" className="mt-3 min-h-[72px] rounded-button bg-background p-3">
        {selected ? (
          <>
            <p className="text-title font-bold">
              {tl(shed.parts[selected.part] ?? { en: selected.part })}:{' '}
              <span className="num">{selected.ft}</span> {t('units.ft')}
            </p>
            <ul className="text-text-muted">
              {selected.depth_in !== undefined && (
                <li>{t('learn.shed.depth', { v: selected.depth_in })}</li>
              )}
              {selected.slope_in !== undefined && (
                <li>{t('learn.shed.slope', { v: selected.slope_in })}</li>
              )}
              {selected.mat !== undefined && <li>{t('learn.shed.mat', { v: selected.mat })}</li>}
              {selected.kerb_ft !== undefined && (
                <li>{t('learn.shed.kerb', { v: selected.kerb_ft })}</li>
              )}
            </ul>
          </>
        ) : (
          <p className="text-text-muted">{t('learn.tapNumberHint')}</p>
        )}
      </div>
    </Card>
  )
}
