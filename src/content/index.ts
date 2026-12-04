/**
 * All farm content, validated against the zod schemas at load time.
 * Components read numbers from here only (build rule: never hard-code farm numbers).
 */
import { z } from 'zod'
import { contentSchemas } from './schema'
import app from './app.json'
import tmr from './tmr.json'
import calf from './calf.json'
import drying_off from './drying_off.json'
import breeding from './breeding.json'
import cow_selection from './cow_selection.json'
import shed from './shed.json'
import fodder from './fodder.json'
import silage from './silage.json'
import milking from './milking.json'
import diseases from './diseases.json'
import vaccines from './vaccines.json'
import remedies from './remedies.json'
import contacts from './contacts.json'
import setup_path from './setup_path.json'
import economics from './economics.json'
import glossary from './glossary.json'
import tools from './tools.json'
import task_rules from './task_rules.json'

export const rawContent = {
  tools,
  task_rules,
  app,
  tmr,
  calf,
  drying_off,
  breeding,
  cow_selection,
  shed,
  fodder,
  silage,
  milking,
  diseases,
  vaccines,
  remedies,
  contacts,
  setup_path,
  economics,
  glossary,
}

type Schemas = typeof contentSchemas
export type Content = { [K in keyof Schemas]: z.infer<Schemas[K]> }

export function parseContent(raw: Record<keyof Schemas, unknown>): Content {
  const out = {} as Record<string, unknown>
  for (const key of Object.keys(contentSchemas) as (keyof Schemas)[]) {
    const result = contentSchemas[key].safeParse(raw[key])
    if (!result.success) {
      throw new Error(`content/${key}.json is invalid:\n${z.prettifyError(result.error)}`)
    }
    out[key] = result.data
  }
  return out as Content
}

export const content: Content = parseContent(rawContent)
export const CONTENT_VERSION = content.app.version
export type { L } from './schema'
