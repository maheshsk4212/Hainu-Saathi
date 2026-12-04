import { z } from 'zod'

/** A user-facing string. `kn` may be missing: the UI then shows English (see docs/missing-kn.md). */
export const L = z.object({ en: z.string().min(1), kn: z.string().min(1).optional() }).strict()
export type L = z.infer<typeof L>

const status = z.literal('unconfirmed').optional()
const range = z.string().regex(/^[~<>]?\d+(\.\d+)?(–\d+(\.\d+)?)?/, 'range like "11–115"')
const num = z.number().nonnegative()

export const appSchema = z.object({
  version: z.string(),
  source_note: L,
  disclaimer: L,
  defaults: z.object({ milkPricePerL: num }),
})

const ingredientKeys = [
  'silage',
  'green',
  'dry',
  'oil_cake',
  'maize_grits',
  'mineral',
  'jaggery',
  'salt',
  'soda',
  'toxin_binder',
] as const
export const IngredientKey = z.enum(ingredientKeys)
export type IngredientKey = z.infer<typeof IngredientKey>

const stageRation = z.object({
  days: range,
  milkL: z.string(),
  ...Object.fromEntries(ingredientKeys.map((k) => [k, num])),
  costPerDay: num,
}) as z.ZodObject<
  {
    days: z.ZodString
    milkL: z.ZodString
    costPerDay: z.ZodNumber
  } & Record<IngredientKey, z.ZodNumber>
>

const heiferRation = z.record(z.string(), z.union([num, range]))

export const tmrSchema = z.object({
  prices_rs_per_kg: z.object(
    Object.fromEntries(ingredientKeys.map((k) => [k, num])) as Record<IngredientKey, z.ZodNumber>,
  ),
  ingredients: z.record(z.string(), L),
  stages: z.object({ early: stageRation, mid: stageRation, late: stageRation, dry: stageRation }),
  heifer: z.record(z.string(), heiferRation),
  rules: z.array(L),
  oil_cakes: z.array(
    z.object({
      id: z.string(),
      label: L,
      protein: z.string().optional(),
      avoid: z.literal(true).optional(),
    }),
  ),
  concentrate_kg_per_L_milk: num,
  summer_months: z.array(z.number().int().min(1).max(12)),
  summer_note: L,
})

export const calfSchema = z.object({
  first_hours: z.array(L),
  plan_columns: z.tuple([
    z.literal('milkAM_L'),
    z.literal('milkPM_L'),
    z.literal('starter_g'),
    z.literal('grass_g'),
  ]),
  plan: z.record(range, z.tuple([num, num, num, num])),
  milk_rules: z.object({
    whiteboard: z.object({ '20–25kg': num, '>25kg': z.string(), status }),
    signboard: z.object({ rule: L, status }),
  }),
  starter_recipe_10kg: z.array(z.object({ id: z.string(), kg: num, label: L, status })),
  starter_note: L,
  growth_targets_kg_per_day: z.record(z.string(), range),
})

export const dryingOffSchema = z.object({
  when: L,
  days_1_7: z.object({
    oil_cake: z.array(num),
    maize_grits: z.array(num),
    dry_fodder: z.array(num),
    status,
  }),
  days_8_11: L,
  days_12_15: L,
  after: L,
  alert: L,
})

export const breedSchema = z.enum(['hf_cross', 'jersey_cross', 'hallikar', 'amrit_mahal'])

export const breedingSchema = z.object({
  heat_cycle_days: range,
  heat_length_h: num,
  ai_success: z.object({ early_8h: num, middle_8h: num, late_8h: num }),
  am_pm_rule: L,
  heifer_min_weight_kg: z.record(breedSchema, num),
  heifer_rule: L,
  ai_after_calving_days: range,
  gestation_days: num,
  dry_off_after_ai_days: num,
  dry_off: L,
  sexed_semen: z.object({
    female_pct: num,
    use_in: L,
    only_if: L,
    min_weight_kg: num,
    calvings: range,
  }),
  heat_signs: z.array(L),
  repeat_breeding_causes: z.array(L),
  lactation: z.array(
    z.object({
      days: range,
      phase: z.enum(['colostrum', 'early', 'mid', 'late', 'dry']),
      milk: z.string().optional(),
      peak: z.literal(true).optional(),
    }),
  ),
})

export const cowSelectionSchema = z.object({
  checks: z.array(z.object({ item: z.string(), label: L, good: L, bad: L.optional() })),
  also: z.array(L),
})

export const shedSchema = z.object({
  cross_section_ft: z.array(
    z.object({
      part: z.string(),
      ft: num,
      depth_in: num.optional(),
      slope_in: z.string().optional(),
      mat: z.string().optional(),
      kerb_ft: num.optional(),
    }),
  ),
  parts: z.record(z.string(), L),
  total_width_ft: num,
  floor: L,
  roof: z.object({ poles_ft: L, ridge_ft: num, eaves_ft: num, sheets: L }),
  neck_rail_ft: z.string(),
  orientation: L,
  paddock_sqft_per_cow: z.object({ ideal: num, minimum: num }),
  water_tub: L,
  calf_pen: L,
  lights: L,
  cooling: L,
  machines: z.object({
    milking: L,
    chaff_cutter_cows: z.record(z.string(), z.union([num, range])),
    blades: L,
  }),
})

export const fodderSchema = z.object({
  varieties: z.array(
    z.object({
      id: z.string(),
      name: L,
      yield_t_acre: z.string().optional(),
      cp: z.string().optional(),
      use: L.optional(),
      note: L.optional(),
      items: z.array(L).optional(),
      dose: L.optional(),
    }),
  ),
  planning_yield_t_acre: range,
  planning_yield_note: L,
  cows_per_fodder_acre: num,
  slips_per_acre: z.object({ method1: num, method2: num }),
  first_cut_days: num,
  cut_interval_days: range,
  planting: z.array(L),
  donts: z.array(L),
  savings_10_cows_rs_month: z.object({ silage: num, hay: num, total: num }),
})

export const silageSchema = z.object({
  steps: z.array(L),
  sugar_per_tonne: z.object({
    sugarcane_kg: num,
    dorb_kg: num,
    maize_powder_kg: num,
    plus_jaggery_kg: num,
  }),
  silo_sure: z.object({ g_per_tonne: num, water_L_per_tonne: num }),
  rules: z.array(L),
  quality: z.object({ good: z.array(L), bad: z.array(L) }),
  stores: z.object({ bunker: L, pit: L }),
  bunker_min_cows: num,
  pit_depth_ft: num,
  default_kg_per_cow_per_day: num,
  density_kg_per_cuft: num,
})

export const milkingSchema = z.object({
  cmp_steps: z.array(L),
  machine: z.object({ vacuum: z.string(), pulsation: z.string() }),
  cleaning: z.object({ rinse_times: num, hot_water_C: num, morning: L, evening: L, never: L }),
  cmt: z.object({ every_days: num, scores: z.record(z.enum(['0', '1', '2', '3']), L) }),
  after_milking: L,
})

export const Severity = z.enum(['low', 'moderate', 'high', 'emergency', 'emergency_if_severe'])
export const remedyId = z.string().regex(/^R\d+$/)

export const diseasesSchema = z.object({
  normal_temp_F: range,
  fever_above_F: num,
  diseases: z.array(
    z.object({
      id: z.string(),
      name: L,
      signs: z.array(L).min(1),
      severity: Severity,
      action: L.optional(),
      remedies: z.array(remedyId).optional(),
      vet_if: L.optional(),
      note: L.optional(),
    }),
  ),
})

export const vaccinesSchema = z.object({
  vaccines: z.array(
    z.object({
      id: z.string(),
      disease: L,
      first: L,
      booster: L.optional(),
      repeat: L,
      note: L.optional(),
      status,
    }),
  ),
  deworming: z.object({ calf: L, adult: z.object({ text: L, status, alt: L }), rule: L }),
  tick_control: L,
})

export const remediesSchema = z.object({
  disclaimer: L,
  source: z.string(),
  general: z.array(L),
  items: z.array(
    z.object({
      id: remedyId,
      for: L,
      ingredients: L.optional(),
      make: L.optional(),
      give: L,
      vet_if: L.optional(),
      evidence: L.optional(),
      severity: z.literal('emergency').optional(),
      status,
    }),
  ),
})

const contact = z.object({
  id: z.string(),
  name: L,
  phone: z.string().regex(/^(\+?\d{4,15}|from_settings)$/),
  email: z.string().email().optional(),
  note: L.optional(),
  status,
})
export const contactsSchema = z.object({
  emergency: z.array(contact),
  akshayakalpa: z.array(contact),
  other: z.array(contact),
})

export const setupPathSchema = z.object({
  steps: z.array(z.object({ id: z.number().int().positive(), title: L, tasks: z.array(L).min(1) })),
})

export const economicsSchema = z.object({
  per_cow_cycle_405d: z.object({
    feed: num,
    medical: num,
    insurance: num,
    ai: num,
    other: num,
    labour: num,
    total: num,
    milkL: num,
  }),
  cop_rs_per_L: num,
  trainer_price: num,
  note: L,
})

export const glossarySchema = z.object({
  status: z.enum(['pending_source', 'ready']),
  note: L,
  terms: z.array(z.object({ kn: z.string(), en: z.string(), meaning: L.optional() })),
})

const duration = z
  .object({ h: num.optional(), d: num.optional(), m: num.optional() })
  .refine((o) => Object.keys(o).length > 0, 'empty duration')
export type Duration = z.infer<typeof duration>

export const toolsSchema = z.object({
  days_per_month: num,
  weight: z.object({ divisor: num, plus_minus_kg: num }),
  silage_sizer: z.object({ example_widths_ft: z.array(num).min(1), example_height_ft: num }),
  cost_per_litre: z.object({ amber_within_pct: num, history_months: num }),
})

const eventRule = z.object({
  id: z.string(),
  title: L,
  due: duration,
  due_to: duration.optional(),
  for: z.literal('calf').optional(),
  note: L.optional(),
  escalate: L.optional(),
})
const ageRule = z.object({
  id: z.string(),
  title: L,
  every: duration.optional(),
  from: duration.optional(),
  to: duration.optional(),
  at: duration.optional(),
  at_to: duration.optional(),
  once: z.literal(true).optional(),
  then_every: duration.optional(),
  sex: z.enum(['female', 'male']).optional(),
  crossbred_only: z.literal(true).optional(),
  note: L.optional(),
  status,
})
export type AgeRule = z.infer<typeof ageRule>

export const taskRulesSchema = z.object({
  calving: z.array(eventRule),
  ai: z.array(eventRule),
  animal_age: z.array(ageRule),
  herd: z.array(
    z.object({
      id: z.string(),
      title: L,
      every: duration,
      for_count: num.optional(),
      then_every: duration.optional(),
    }),
  ),
  seasonal: z.array(
    z.object({
      id: z.string(),
      months: z.array(z.number().int().min(1).max(12)),
      banner: L.optional(),
      task: L.optional(),
    }),
  ),
})

export const contentSchemas = {
  tools: toolsSchema,
  task_rules: taskRulesSchema,
  app: appSchema,
  tmr: tmrSchema,
  calf: calfSchema,
  drying_off: dryingOffSchema,
  breeding: breedingSchema,
  cow_selection: cowSelectionSchema,
  shed: shedSchema,
  fodder: fodderSchema,
  silage: silageSchema,
  milking: milkingSchema,
  diseases: diseasesSchema,
  vaccines: vaccinesSchema,
  remedies: remediesSchema,
  contacts: contactsSchema,
  setup_path: setupPathSchema,
  economics: economicsSchema,
  glossary: glossarySchema,
} as const
