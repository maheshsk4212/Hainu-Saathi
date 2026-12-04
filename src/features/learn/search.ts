import { matchesQuery } from '../../lib/search'
import { SECTIONS, type Block, type Cell, type Section, type Txt } from './sections'
import { resolveCell } from './useTxt'
import { content } from '../../content'

/** All searchable lines of a block (titles, items, table cells), in both languages. */
function blockLines(b: Block): Cell[] {
  switch (b.kind) {
    case 'steps':
    case 'list':
      return [b.title, ...b.items]
    case 'facts':
      return [b.title, ...b.rows.flatMap((r) => [r.label, r.value])]
    case 'table':
      return [
        b.title,
        ...b.rows.map((r) => ({
          en: r.cells.map((c) => resolveCell(c, 'en')).join(' · '),
          kn: r.cells.map((c) => resolveCell(c, 'kn')).join(' · '),
        })),
      ]
    case 'text':
      return [...(b.title ? [b.title] : []), b.text]
    case 'links':
      return [b.title, ...b.items.map((i) => i.label)]
    case 'pending':
      return [b.text]
    case 'setup':
      return content.setup_path.steps.flatMap((s) => [s.title, ...s.tasks])
    case 'shed':
      return Object.values(content.shed.parts)
    case 'chart':
      return []
  }
}

export type Hit = { section: Section; blockId: string; line: Cell; title?: Txt }

export function searchLearn(query: string, sections: Section[] = SECTIONS, limit = 40): Hit[] {
  const hits: Hit[] = []
  for (const section of sections) {
    const sectionText = `${resolveCell(section.title, 'en')} ${resolveCell(section.title, 'kn')}`
    if (matchesQuery(sectionText, query)) hits.push({ section, blockId: '', line: section.title })
    for (const b of section.blocks) {
      for (const line of blockLines(b)) {
        const text = `${resolveCell(line, 'en')} ${resolveCell(line, 'kn')}`
        if (matchesQuery(text, query)) {
          hits.push({ section, blockId: b.id, line, title: 'title' in b ? b.title : undefined })
          break // one hit per block is enough
        }
      }
      if (hits.length >= limit) return hits
    }
  }
  return hits
}
