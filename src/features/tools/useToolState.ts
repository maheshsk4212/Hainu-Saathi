import { useAppStore } from '../../lib/store'

/** Calculator inputs remembered between visits (localStorage via the app store). Dates are kept as ISO strings. */
export function useToolState<T extends Record<string, unknown>>(tool: string, defaults: T) {
  const saved = useAppStore((s) => s.toolInputs[tool])
  const setToolInput = useAppStore((s) => s.setToolInput)
  const state = { ...defaults, ...(saved as Partial<T>) } as T
  const set = (patch: Partial<T>) => setToolInput(tool, patch)
  return [state, set] as const
}
