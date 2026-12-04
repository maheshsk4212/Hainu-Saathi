/** Lower-case, trim, and collapse spaces. Kannada has no case, so it passes through unchanged. */
export const normalize = (s: string) => s.toLowerCase().replace(/\s+/g, ' ').trim()

/** True when every word of the query appears somewhere in the text (any order). */
export function matchesQuery(text: string, query: string): boolean {
  const words = normalize(query).split(' ').filter(Boolean)
  if (!words.length) return false
  const hay = normalize(text)
  return words.every((w) => hay.includes(w))
}
