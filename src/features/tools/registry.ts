import {
  Baby,
  CalendarClock,
  Coins,
  Droplet,
  Factory,
  Scale,
  Sprout,
  Wheat,
  type LucideIcon,
} from 'lucide-react'

export type ToolId =
  'tmr' | 'calf' | 'weight' | 'silage' | 'fodder' | 'drying_off' | 'cost_per_litre' | 'heat_ai'

export const TOOLS: { id: ToolId; Icon: LucideIcon; ready: boolean }[] = [
  { id: 'tmr', Icon: Wheat, ready: true },
  { id: 'calf', Icon: Baby, ready: true },
  { id: 'weight', Icon: Scale, ready: true },
  { id: 'heat_ai', Icon: CalendarClock, ready: false }, // phase 4 (needs the herd)
  { id: 'silage', Icon: Factory, ready: true },
  { id: 'cost_per_litre', Icon: Coins, ready: true },
  { id: 'drying_off', Icon: Droplet, ready: true },
  { id: 'fodder', Icon: Sprout, ready: true },
]
