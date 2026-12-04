/** Small maths for the SVG charts (tested in chartMath.test.ts). */

/** "25–28" → [25, 28]; "~30" → [30, 30]; 24 → [24, 24]; "10–13 → 5" → [10, 13] (start). */
export function rangeOf(v: string | number | undefined | null): [number, number] | null {
  if (v === undefined || v === null) return null
  if (typeof v === 'number') return [v, v]
  const nums = (v.split('→')[0].match(/\d+(?:\.\d+)?/g) ?? []).map(Number)
  if (!nums.length) return null
  return [nums[0], nums[1] ?? nums[0]]
}

/** End value of a "start → end" string, e.g. "10–13 → 5" → 5. */
export function endOf(v: string | number | undefined | null): number | null {
  if (typeof v !== 'string' || !v.includes('→')) return null
  const m = v.split('→')[1].match(/\d+(?:\.\d+)?/)
  return m ? Number(m[0]) : null
}

/** "Nice" axis top: 1, 2, 2.5, 5 × 10ⁿ above the max. */
export function niceMax(max: number) {
  if (max <= 0) return 1
  const p = 10 ** Math.floor(Math.log10(max))
  return [1, 2, 2.5, 5, 10].map((m) => m * p).find((v) => v >= max)!
}

/** Rect with rounded top corners only (data end), anchored on the baseline. */
export function roundTop(x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, h, w / 2)
  if (h <= 0) return ''
  return `M${x} ${y + h} V${y + rr} Q${x} ${y} ${x + rr} ${y} H${x + w - rr} Q${x + w} ${y} ${x + w} ${y + rr} V${y + h} Z`
}
