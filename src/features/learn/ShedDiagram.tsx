import { useState } from 'react'
import { Card, CardTitle } from '../../components/Card'
import { content } from '../../content'
import { useText } from '../../lib/i18n'
import { CowSide, CowTop } from '../../components/art/CowArt'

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

        {/* two cows facing the manger, for scale (cow about 4.5 ft tall) */}
        {(() => {
          const cs = (4.5 * S) / 80
          const stands = laid.filter((p) => p.part === 'standing')
          if (stands.length < 2) return null
          const [l, r] = stands
          return (
            <g className="text-text" opacity={0.16}>
              <CowSide x={l.x - 0.3 * S} y={FLOOR - 24 - 80 * cs} scale={cs} />
              <CowSide
                x={r.x + r.w + 0.3 * S - 120 * cs}
                y={FLOOR - 24 - 80 * cs}
                scale={cs}
                flip
              />
            </g>
          )
        })()}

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

/**
 * Top view (plan) of two pole bays of the shed: the same parts as the cross-section, from above.
 * Long side runs east–west with paddocks north and south (content/shed.json). Cows stand on
 * their mats, heads to the manger. Space per cow along the manger is an open question.
 */
export function ShedPlan({ id }: { id: string }) {
  const { t, tl } = useText()
  const shed = content.shed
  const parts = shed.cross_section_ft
  const P = 12 // svg units per foot
  const bay = 10 // ft between poles (content: poles 10 ft apart)
  const bays = 2
  const len = bay * bays
  const matW = 4 // first number of the mat size "4x6 ft"
  const left = 26
  const topPad = 30
  const width = parts.reduce((s, p) => s + p.ft, 0)
  const W = left * 2 + len * P
  const H = topPad * 2 + width * P
  const rows = parts.map((p, i) => ({
    ...p,
    y: topPad + parts.slice(0, i).reduce((sum, q) => sum + q.ft * P, 0),
    h: p.ft * P,
  }))
  const standIdx = rows.map((r, i) => (r.part === 'standing' ? i : -1)).filter((i) => i >= 0)
  const mangerIdx = rows.findIndex((r) => r.part === 'manger')
  const cowsPerRow = Math.floor(len / matW)
  return (
    <Card id={id} className="scroll-mt-24">
      <CardTitle>{t('learn.shed.planTitle')}</CardTitle>
      <p className="mb-2 text-text-muted">{t('learn.shed.planHelp', { bays, bay })}</p>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full text-text"
        role="img"
        aria-label={t('learn.shed.planTitle')}
      >
        {/* compass */}
        <text
          x={W / 2}
          y={16}
          textAnchor="middle"
          fontSize={13}
          fontWeight={700}
          fill="currentColor"
        >
          {t('learn.shed.north')}
        </text>
        <text
          x={W / 2}
          y={H - 6}
          textAnchor="middle"
          fontSize={13}
          fontWeight={700}
          fill="currentColor"
        >
          {t('learn.shed.south')}
        </text>
        <text x={4} y={H / 2} fontSize={13} fontWeight={700} fill="currentColor">
          {t('learn.shed.west')}
        </text>
        <text
          x={W - 4}
          y={H / 2}
          textAnchor="end"
          fontSize={13}
          fontWeight={700}
          fill="currentColor"
        >
          {t('learn.shed.east')}
        </text>
        {rows.map((r, i) => (
          <rect
            key={i}
            x={left}
            y={r.y}
            width={len * P}
            height={r.h}
            className={`${fill[r.part] ?? 'fill-border'} stroke-text-muted`}
            strokeWidth={1}
          />
        ))}
        {/* mats and cows */}
        {standIdx.map((si) => {
          const r = rows[si]
          const facingDown = si < mangerIdx
          return Array.from({ length: cowsPerRow }, (_, k) => {
            const x = left + k * matW * P
            return (
              <g key={`${si}-${k}`}>
                <rect
                  x={x + 2}
                  y={r.y + 2}
                  width={matW * P - 4}
                  height={r.h - 4}
                  rx={3}
                  className="fill-surface/50"
                />
                <CowTop
                  x={x + matW * P * 0.18}
                  y={facingDown ? r.y + 4 : r.y - 4 - 0.15 * P}
                  w={matW * P * 0.64}
                  h={r.h + 0.15 * P}
                  flip={facingDown}
                  className="fill-text/70"
                />
              </g>
            )
          })
        })}
        {/* poles on both long sides */}
        {Array.from({ length: bays + 1 }, (_, k) => left + k * bay * P).map((x) =>
          [topPad, topPad + width * P].map((py) => (
            <rect
              key={`${x}-${py}`}
              x={x - 5}
              y={py - 5}
              width={10}
              height={10}
              className="fill-text"
            />
          )),
        )}
        {/* part names */}
        {rows.map((r, i) =>
          r.part === 'manger' || r.part === 'walk' ? (
            <text
              key={`t${i}`}
              x={left + (len * P) / 2}
              y={r.y + r.h / 2 + 5}
              textAnchor="middle"
              fontSize={13}
              fontWeight={700}
              fill="currentColor"
            >
              {tl(shed.parts[r.part])} · {r.ft} {t('units.ft')}
            </text>
          ) : null,
        )}
      </svg>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
        {Object.keys(fill).map((part) => (
          <li key={part} className="flex items-center gap-1.5">
            <svg width={14} height={14} aria-hidden>
              <rect width={14} height={14} rx={3} className={`${fill[part]} stroke-text-muted`} />
            </svg>
            {tl(shed.parts[part as keyof typeof shed.parts])}
          </li>
        ))}
        <li className="flex items-center gap-1.5">
          <svg width={14} height={14} aria-hidden>
            <rect width={14} height={14} className="fill-text" />
          </svg>
          {t('learn.shed.pole')}
        </li>
      </ul>
      <p className="mt-2 text-text-muted">
        {t('learn.shed.planNote', {
          mat: (parts.find((p) => p.mat)?.mat ?? '').replace('ft', t('units.ft')),
        })}
      </p>
    </Card>
  )
}
