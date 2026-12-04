/** Simple cow drawings (original SVG). Decorative: always paired with text. */

/** Side view, facing right, drawn in a 120 × 80 box (feet at y = 80). */
export const COW_SIDE_PATH =
  'M8 30 Q6 18 20 16 L74 14 Q84 12 90 18 L100 14 Q104 10 108 14 L116 22 Q120 30 112 32 L104 34 ' +
  'Q98 38 94 46 L92 52 L92 80 L84 80 L83 56 L72 58 L70 80 L62 80 L60 58 L36 58 L34 80 L26 80 ' +
  'L25 56 L22 80 L14 80 L13 52 Q8 44 8 30 Z'

/** Spots drawn on top of the side view. */
const SPOTS = ['M30 20 q10 -2 14 6 q-4 10 -14 6 z', 'M58 30 q8 -4 12 2 q-2 8 -12 6 z']

export function CowSide({
  x = 0,
  y = 0,
  scale = 1,
  flip = false,
  body = 'currentColor',
  spots = 'none',
  opacity = 1,
}: {
  x?: number
  y?: number
  scale?: number
  flip?: boolean
  body?: string
  spots?: string
  opacity?: number
}) {
  const t = flip
    ? `translate(${x + 120 * scale} ${y}) scale(${-scale} ${scale})`
    : `translate(${x} ${y}) scale(${scale})`
  return (
    <g transform={t} opacity={opacity} aria-hidden>
      <path d={COW_SIDE_PATH} fill={body} />
      {SPOTS.map((d) => (
        <path key={d} d={d} fill={spots} />
      ))}
    </g>
  )
}

/** Top view, head pointing up, in a 40 × 90 box. */
export function CowTop({
  x,
  y,
  w,
  h,
  flip = false,
  className = '',
}: {
  x: number
  y: number
  w: number
  h: number
  flip?: boolean
  className?: string
}) {
  const sx = w / 40
  const sy = h / 90
  const t = flip
    ? `translate(${x} ${y + h}) scale(${sx} ${-sy})`
    : `translate(${x} ${y}) scale(${sx} ${sy})`
  return (
    <g transform={t} className={className} aria-hidden>
      {/* head */}
      <ellipse cx={20} cy={10} rx={7} ry={10} />
      {/* ears */}
      <ellipse cx={10} cy={10} rx={4} ry={2} />
      <ellipse cx={30} cy={10} rx={4} ry={2} />
      {/* body */}
      <rect x={4} y={20} width={32} height={62} rx={14} />
      {/* tail */}
      <rect x={19} y={80} width={2} height={10} rx={1} />
    </g>
  )
}

/** Friendly cow for empty screens. */
export function CowPicture({ size = 120 }: { size?: number }) {
  return (
    <svg viewBox="0 0 124 92" width={size} height={(size * 92) / 124} aria-hidden focusable="false">
      <ellipse cx={62} cy={88} rx={52} ry={4} className="fill-border" />
      <CowSide x={2} y={6} body="#F5F2EA" spots="#3B3A36" />
      <path
        d={COW_SIDE_PATH}
        transform="translate(2 6)"
        fill="none"
        stroke="#3B3A36"
        strokeWidth={2}
      />
      <circle cx={108} cy={24} r={2} fill="#3B3A36" />
      <ellipse cx={116} cy={34} rx={4} ry={3} fill="#E8A0A0" />
    </svg>
  )
}
