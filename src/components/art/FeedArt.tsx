/**
 * Small hand-drawn pictures of feeds and fodder crops (original SVG, works offline).
 * Pictures only help recognition: the name is always shown next to them, so they are aria-hidden.
 */
import type { ReactNode } from 'react'

const C = {
  leaf: '#3F8F2F',
  leafDark: '#2A6B1F',
  leafLight: '#7CC062',
  straw: '#E0B84C',
  strawDark: '#B98E2A',
  silage: '#9C9A3C',
  silageDark: '#6E6C24',
  soil: '#8A5A2B',
  cake: '#A86B32',
  cakeDark: '#7A4A1E',
  maize: '#F2B705',
  maizeDark: '#C98F00',
  purple: '#8E5BC8',
  sack: '#D9CBA8',
  sackDark: '#A8956A',
  white: '#F5F5F0',
  grey: '#8D918A',
  jaggery: '#B5651D',
}

/** Napier-type grass clump; `head` adds the feathery seed head of hybrids. */
const Grass = ({ tall = 1, head = false }: { tall?: number; head?: boolean }) => (
  <g>
    {[-14, -8, -2, 4, 10, 15].map((dx, i) => (
      <path
        key={i}
        d={`M${24 + dx / 3} 44 Q${24 + dx} ${30 - 6 * tall} ${24 + dx * 1.4} ${8 + (i % 2) * 6 - 4 * (tall - 1)}`}
        fill="none"
        stroke={i % 2 ? C.leaf : C.leafDark}
        strokeWidth={3}
        strokeLinecap="round"
      />
    ))}
    {head && <path d="M27 10 q3 -6 1 -8 q-4 3 -1 8z" fill={C.strawDark} />}
    <ellipse cx={24} cy={44} rx={12} ry={2.5} fill={C.soil} opacity={0.5} />
  </g>
)

const Maize = () => (
  <g>
    <line
      x1={24}
      y1={44}
      x2={24}
      y2={4}
      stroke={C.leafDark}
      strokeWidth={3}
      strokeLinecap="round"
    />
    <path
      d="M24 30 Q12 26 6 32"
      fill="none"
      stroke={C.leaf}
      strokeWidth={3}
      strokeLinecap="round"
    />
    <path
      d="M24 20 Q36 14 42 20"
      fill="none"
      stroke={C.leaf}
      strokeWidth={3}
      strokeLinecap="round"
    />
    <path
      d="M24 12 Q14 6 10 10"
      fill="none"
      stroke={C.leaf}
      strokeWidth={3}
      strokeLinecap="round"
    />
    <ellipse cx={30} cy={28} rx={4} ry={8} fill={C.maize} stroke={C.maizeDark} strokeWidth={1.5} />
    <path d="M27 21 q3 -5 6 0" fill={C.leafLight} />
    <path d="M24 4 l-3 -3 M24 4 l3 -3" stroke={C.strawDark} strokeWidth={1.5} />
  </g>
)

/** Legume (lucerne): three-part leaves and a small purple flower. */
const Legume = ({ flower = C.purple }: { flower?: string }) => (
  <g>
    <path d="M24 44 Q22 28 24 10" fill="none" stroke={C.leafDark} strokeWidth={2.5} />
    {[
      [24, 12],
      [16, 22],
      [32, 26],
      [18, 34],
    ].map(([x, y], i) => (
      <g key={i}>
        <ellipse cx={x - 4} cy={y} rx={4} ry={2.6} fill={C.leaf} />
        <ellipse cx={x + 4} cy={y} rx={4} ry={2.6} fill={C.leaf} />
        <ellipse cx={x} cy={y - 4} rx={2.6} ry={4} fill={C.leafLight} />
      </g>
    ))}
    <circle cx={24} cy={6} r={3.5} fill={flower} />
  </g>
)

const Tree = () => (
  <g>
    <rect x={21} y={26} width={6} height={18} rx={2} fill={C.cake} />
    <circle cx={24} cy={18} r={13} fill={C.leaf} />
    <circle cx={16} cy={22} r={7} fill={C.leafDark} />
    <circle cx={32} cy={21} r={7} fill={C.leafLight} />
  </g>
)

const HayBale = () => (
  <g>
    <rect
      x={6}
      y={16}
      width={36}
      height={24}
      rx={4}
      fill={C.straw}
      stroke={C.strawDark}
      strokeWidth={2}
    />
    {[12, 20, 28, 36].map((x) => (
      <path key={x} d={`M${x} 18 l-3 20`} stroke={C.strawDark} strokeWidth={1.2} />
    ))}
    <line x1={6} y1={24} x2={42} y2={24} stroke={C.cakeDark} strokeWidth={2} />
    <line x1={6} y1={32} x2={42} y2={32} stroke={C.cakeDark} strokeWidth={2} />
  </g>
)

const SilagePile = () => (
  <g>
    <path d="M4 42 Q24 6 44 42 z" fill={C.silage} stroke={C.silageDark} strokeWidth={2} />
    {[
      [16, 34],
      [24, 24],
      [30, 34],
      [21, 38],
      [34, 38],
    ].map(([x, y], i) => (
      <path key={i} d={`M${x} ${y} l4 -2`} stroke={C.silageDark} strokeWidth={1.5} />
    ))}
  </g>
)

const CakeSlab = () => (
  <g>
    <path d="M8 30 L24 22 L42 28 L26 38 z" fill={C.cake} stroke={C.cakeDark} strokeWidth={2} />
    <path
      d="M8 30 v6 L26 44 v-6 M26 44 L42 34 v-6"
      fill={C.cakeDark}
      stroke={C.cakeDark}
      strokeWidth={2}
    />
    {[
      [18, 28],
      [26, 30],
      [32, 28],
    ].map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r={1.3} fill={C.cakeDark} />
    ))}
  </g>
)

const Grits = () => (
  <g>
    <path d="M6 42 Q24 14 42 42 z" fill={C.maize} stroke={C.maizeDark} strokeWidth={2} />
    {[
      [18, 34],
      [24, 28],
      [30, 36],
      [22, 39],
      [33, 31],
      [14, 39],
    ].map(([x, y], i) => (
      <rect key={i} x={x} y={y} width={2.5} height={2.5} fill={C.maizeDark} />
    ))}
  </g>
)

const Sack = ({ band }: { band: string }) => (
  <g>
    <path d="M12 12 h24 l4 30 H8 z" fill={C.sack} stroke={C.sackDark} strokeWidth={2} />
    <path d="M12 12 q12 -6 24 0" fill="none" stroke={C.sackDark} strokeWidth={2} />
    <rect x={12} y={24} width={24} height={8} fill={band} />
  </g>
)

const Block = ({ fill }: { fill: string }) => (
  <g>
    <rect x={10} y={16} width={28} height={22} rx={5} fill={fill} />
    <path d="M14 20 h10" stroke="#fff" strokeOpacity={0.35} strokeWidth={2} strokeLinecap="round" />
  </g>
)

const Heap = ({ fill }: { fill: string }) => (
  <g>
    <ellipse cx={24} cy={38} rx={16} ry={5} fill={C.grey} opacity={0.35} />
    <path d="M8 38 Q24 14 40 38 z" fill={fill} stroke={C.grey} strokeWidth={1.5} />
  </g>
)

const ART: Record<string, () => ReactNode> = {
  // feeds (content/tmr.json ingredient ids)
  silage: () => <SilagePile />,
  green: () => <Grass />,
  dry: () => <HayBale />,
  oil_cake: () => <CakeSlab />,
  cake: () => <CakeSlab />,
  maize_grits: () => <Grits />,
  mineral: () => <Sack band="#4A6FA5" />,
  toxin_binder: () => <Sack band="#8D918A" />,
  jaggery: () => <Block fill={C.jaggery} />,
  salt: () => <Heap fill={C.white} />,
  soda: () => <Heap fill="#E8EEF2" />,
  // fodder varieties (content/fodder.json ids)
  super_napier: () => <Grass tall={1.3} />,
  cumbu_napier: () => <Grass tall={1.15} head />,
  bnh_11: () => <Grass head />,
  bnh_14: () => <Grass tall={0.8} head />,
  maize: () => <Maize />,
  lucerne: () => <Legume />,
  hedge_lucerne: () => <Legume flower="#E9C46A" />,
  tree_fodder: () => <Tree />,
}

/** Picture of a feed or fodder crop, or nothing if there is none for this id. */
export function FeedArt({
  id,
  size = 48,
  className = '',
}: {
  id: string
  size?: number
  className?: string
}) {
  const draw = ART[id]
  if (!draw) return null
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      aria-hidden
      focusable="false"
      className={`shrink-0 ${className}`}
    >
      {draw()}
    </svg>
  )
}
