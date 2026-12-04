import { useParams } from 'react-router-dom'
import { NotFoundCard } from '../help/NotFoundCard'
import { CalfTool } from './CalfTool'
import { CostTool } from './CostTool'
import { DryingOffTool } from './DryingOffTool'
import { FodderTool } from './FodderTool'
import { HeatAiTool } from './HeatAiTool'
import { SilageTool } from './SilageTool'
import { TmrTool } from './TmrTool'
import { WeightTool } from './WeightTool'

const PAGES = {
  tmr: TmrTool,
  calf: CalfTool,
  weight: WeightTool,
  heat_ai: HeatAiTool,
  silage: SilageTool,
  fodder: FodderTool,
  drying_off: DryingOffTool,
  cost_per_litre: CostTool,
} as const

export function ToolPage() {
  const { id } = useParams()
  const Page = PAGES[id as keyof typeof PAGES]
  return Page ? <Page /> : <NotFoundCard back="/tools" />
}
