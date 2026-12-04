import { LifeBuoy } from 'lucide-react'
import { ComingSoon } from '../../components/ComingSoon'
import { Disclaimer } from '../../components/Disclaimer'

/** Phase 1: the call buttons are already useful here; the rest of Help comes in phase 2. */
export function HelpPage() {
  return (
    <div className="flex flex-col gap-4">
      <Disclaimer />
      <ComingSoon tab="help" Icon={LifeBuoy} />
    </div>
  )
}
