/**
 * Learn sections, assembled from content/*.json. Every number and farm fact comes from content;
 * headings and row labels are UI strings (keys into locales/*.json).
 */
import { content, type L } from '../../content'
import { IngredientKey } from '../../content/schema'

/** Text is either a content string ({ en, kn }) or a UI string key. */
export type Txt = L | { key: string; vars?: Record<string, string | number> }
export type Cell = Txt | string | number
export type Unit =
  | 'kg'
  | 'g'
  | 'L'
  | 'ft'
  | 'in'
  | 'days'
  | 'h'
  | 'pct'
  | 'rs'
  | 'rsPerL'
  | 'tAcre'
  | 'kgPerDay'
  | 'sqft'
  | 'cows'
  | 'degF'
  | 'degC'
  | 'slipsAcre'
  | 'kgPerCuft'
  | 'times'
  | 'months'

export type Row = { label: Txt; value: Cell; unit?: Unit; status?: string }

export type Block =
  | { kind: 'steps'; id: string; title: Txt; items: Txt[]; status?: string }
  | { kind: 'list'; id: string; title: Txt; items: Txt[]; tone?: 'good' | 'bad' }
  | { kind: 'facts'; id: string; title: Txt; rows: Row[]; status?: string }
  | {
      kind: 'table'
      id: string
      title: Txt
      columns: Cell[]
      rows: { cells: Cell[]; status?: string; art?: string }[]
      status?: string
      unitNote?: Txt
      /** A chart above shows the same numbers; keep the table one tap away. */
      collapsed?: boolean
    }
  | { kind: 'chart'; id: string; chart: ChartId }
  | { kind: 'text'; id: string; title?: Txt; text: Txt; tone?: 'warn' | 'danger'; status?: string }
  | { kind: 'setup'; id: string }
  | { kind: 'shed'; id: string }
  | { kind: 'links'; id: string; title: Txt; items: { to: string; label: Txt }[] }
  | { kind: 'pending'; id: string; text: Txt }

export type SectionId =
  | 'setup_path'
  | 'shed'
  | 'fodder'
  | 'silage'
  | 'feeding'
  | 'calves'
  | 'breeding'
  | 'milking'
  | 'health_basics'
  | 'biogas_compost'
  | 'side_income'
  | 'glossary'

export type ChartId =
  'tmr' | 'fodder' | 'lactation' | 'ai_timing' | 'cow_year' | 'calf' | 'costs' | 'drying'

export type Section = { id: SectionId; title: Txt; blocks: Block[] }

const k = (key: string, vars?: Record<string, string | number>): Txt => ({ key, vars })
const c = content
/** "3–6m" (content key) → "3–6 months" in the reader's language. */
const months = (age: string): Txt => k('learn.ageMonths', { range: age.replace(/m$/, '') })
const ingredient = (id: string): Txt => c.tmr.ingredients[id] ?? { en: id }
const setupStep = (id: number) => c.setup_path.steps.find((s) => s.id === id)!

function feeding(): Block[] {
  const stages = ['early', 'mid', 'late', 'dry'] as const
  const heiferAges = Object.keys(c.tmr.heifer)
  const heiferKeys = [...new Set(heiferAges.flatMap((a) => Object.keys(c.tmr.heifer[a])))]
  return [
    { kind: 'chart', id: 'tmr_chart', chart: 'tmr' },
    {
      kind: 'table',
      id: 'tmr_stages',
      collapsed: true,
      title: k('learn.blocks.tmrByStage'),
      columns: [k('learn.cols.item'), ...stages.map((s) => k(`stages.${s}`))],
      unitNote: k('learn.perCowPerDayKg'),
      rows: [
        { cells: [k('learn.cols.days'), ...stages.map((s) => c.tmr.stages[s].days)] },
        { cells: [k('learn.cols.milkL'), ...stages.map((s) => c.tmr.stages[s].milkL)] },
        ...IngredientKey.options.map((i) => ({
          cells: [ingredient(i), ...stages.map((s) => c.tmr.stages[s][i])],
          art: i,
        })),
        {
          cells: [
            k('learn.cols.costPerDay'),
            ...stages.map((s) => `₹${c.tmr.stages[s].costPerDay}`),
          ],
        },
      ],
    },
    {
      kind: 'table',
      id: 'tmr_prices',
      title: k('learn.blocks.defaultPrices'),
      columns: [k('learn.cols.item'), k('learn.cols.rsPerKg')],
      rows: IngredientKey.options.map((i) => ({
        cells: [ingredient(i), `₹${c.tmr.prices_rs_per_kg[i]}`],
        art: i,
      })),
    },
    { kind: 'text', id: 'summer', text: c.tmr.summer_note, tone: 'warn' },
    {
      kind: 'table',
      id: 'heifer',
      title: k('learn.blocks.heiferRation'),
      columns: [k('learn.cols.item'), ...heiferAges.map(months)],
      unitNote: k('learn.perAnimalPerDayKg'),
      rows: heiferKeys.map((key) => ({
        cells: [ingredient(key), ...heiferAges.map((a) => c.tmr.heifer[a][key] ?? '–')],
        art: key,
      })),
    },
    { kind: 'list', id: 'feeding_rules', title: k('learn.blocks.rules'), items: c.tmr.rules },
    {
      kind: 'table',
      id: 'oil_cakes',
      title: k('learn.blocks.oilCakes'),
      columns: [k('learn.cols.cake'), k('learn.cols.protein')],
      rows: c.tmr.oil_cakes.map((o) => ({
        cells: [o.label, o.avoid ? k('learn.avoid') : o.protein!],
      })),
    },
  ]
}

function shed(): Block[] {
  const s = c.shed
  return [
    { kind: 'shed', id: 'shed_svg' },
    {
      kind: 'facts',
      id: 'shed_build',
      title: k('learn.blocks.building'),
      rows: [
        { label: k('learn.labels.totalWidth'), value: s.total_width_ft, unit: 'ft' },
        { label: k('learn.labels.floor'), value: s.floor },
        { label: k('learn.labels.poles'), value: s.roof.poles_ft },
        { label: k('learn.labels.ridge'), value: s.roof.ridge_ft, unit: 'ft' },
        { label: k('learn.labels.eaves'), value: s.roof.eaves_ft, unit: 'ft' },
        { label: k('learn.labels.sheets'), value: s.roof.sheets },
        { label: k('learn.labels.neckRail'), value: s.neck_rail_ft, unit: 'ft' },
        { label: k('learn.labels.orientation'), value: s.orientation },
        { label: k('learn.labels.lights'), value: s.lights },
      ],
    },
    {
      kind: 'facts',
      id: 'shed_space',
      title: k('learn.blocks.space'),
      rows: [
        {
          label: k('learn.labels.paddockIdeal'),
          value: s.paddock_sqft_per_cow.ideal,
          unit: 'sqft',
        },
        {
          label: k('learn.labels.paddockMin'),
          value: s.paddock_sqft_per_cow.minimum,
          unit: 'sqft',
        },
        { label: k('learn.labels.waterTub'), value: s.water_tub },
        { label: k('learn.labels.calfPen'), value: s.calf_pen },
      ],
    },
    {
      kind: 'text',
      id: 'cooling',
      title: k('learn.blocks.cooling'),
      text: s.cooling,
      tone: 'warn',
    },
    {
      kind: 'facts',
      id: 'machines',
      title: k('learn.blocks.machines'),
      rows: [
        { label: k('learn.labels.milkingMachine'), value: s.machines.milking },
        ...Object.entries(s.machines.chaff_cutter_cows).map(([hp, cows]) => ({
          label: k('learn.labels.chaffCutter', { hp }),
          value: cows,
          unit: 'cows' as const,
        })),
        { label: k('learn.labels.blades'), value: s.machines.blades },
      ],
    },
  ]
}

function fodder(): Block[] {
  const f = c.fodder
  const tree = f.varieties.find((v) => v.items)
  return [
    { kind: 'chart', id: 'fodder_chart', chart: 'fodder' },
    {
      kind: 'table',
      id: 'varieties',
      collapsed: true,
      title: k('learn.blocks.varieties'),
      columns: [
        k('learn.cols.variety'),
        k('learn.cols.yield'),
        k('learn.cols.cp'),
        k('learn.cols.use'),
      ],
      rows: f.varieties
        .filter((v) => !v.items)
        .map((v) => ({
          cells: [v.name, v.yield_t_acre ?? '–', v.cp ?? '–', v.use ?? '–'],
        })),
    },
    ...f.varieties
      .filter((v) => v.note)
      .map((v) => ({ kind: 'text' as const, id: `note_${v.id}`, title: v.name, text: v.note! })),
    ...(tree
      ? [
          {
            kind: 'list' as const,
            id: 'tree_fodder',
            title: tree.name,
            items: [...tree.items!, ...(tree.dose ? [tree.dose] : [])],
          },
        ]
      : []),
    {
      kind: 'facts',
      id: 'fodder_plan',
      title: k('learn.blocks.planning'),
      rows: [
        { label: k('learn.labels.planningYield'), value: f.planning_yield_t_acre, unit: 'tAcre' },
        { label: k('learn.labels.cowsPerAcre'), value: f.cows_per_fodder_acre, unit: 'cows' },
        { label: k('learn.labels.slips1'), value: f.slips_per_acre.method1, unit: 'slipsAcre' },
        { label: k('learn.labels.slips2'), value: f.slips_per_acre.method2, unit: 'slipsAcre' },
        { label: k('learn.labels.firstCut'), value: f.first_cut_days, unit: 'days' },
        { label: k('learn.labels.cutEvery'), value: f.cut_interval_days, unit: 'days' },
      ],
    },
    { kind: 'text', id: 'yield_note', text: f.planning_yield_note },
    { kind: 'steps', id: 'planting', title: k('learn.blocks.planting'), items: f.planting },
    {
      kind: 'list',
      id: 'fodder_donts',
      title: k('learn.blocks.donts'),
      items: f.donts,
      tone: 'bad',
    },
    {
      kind: 'facts',
      id: 'savings',
      title: k('learn.blocks.savings10'),
      rows: [
        { label: ingredient('silage'), value: f.savings_10_cows_rs_month.silage, unit: 'rs' },
        { label: k('learn.labels.hay'), value: f.savings_10_cows_rs_month.hay, unit: 'rs' },
        { label: k('learn.labels.total'), value: f.savings_10_cows_rs_month.total, unit: 'rs' },
      ],
    },
  ]
}

function silage(): Block[] {
  const s = c.silage
  return [
    { kind: 'steps', id: 'silage_steps', title: k('learn.blocks.howToMake'), items: s.steps },
    {
      kind: 'facts',
      id: 'sugar',
      title: k('learn.blocks.sugarPerTonne'),
      rows: [
        { label: k('learn.labels.sugarcane'), value: s.sugar_per_tonne.sugarcane_kg, unit: 'kg' },
        { label: k('learn.labels.dorb'), value: s.sugar_per_tonne.dorb_kg, unit: 'kg' },
        {
          label: k('learn.labels.maizePowder'),
          value: k('learn.labels.plusJaggery', {
            maize: s.sugar_per_tonne.maize_powder_kg,
            jaggery: s.sugar_per_tonne.plus_jaggery_kg,
          }),
        },
        {
          label: k('learn.labels.siloSure'),
          value: k('learn.labels.siloSureDose', {
            g: s.silo_sure.g_per_tonne,
            L: s.silo_sure.water_L_per_tonne,
          }),
        },
      ],
    },
    { kind: 'text', id: 'one_sugar', text: k('learn.oneSugarSource'), tone: 'warn' },
    { kind: 'list', id: 'silage_rules', title: k('learn.blocks.rules'), items: s.rules },
    {
      kind: 'list',
      id: 'quality_good',
      title: k('learn.blocks.goodSilage'),
      items: s.quality.good,
      tone: 'good',
    },
    {
      kind: 'list',
      id: 'quality_bad',
      title: k('learn.blocks.badSilage'),
      items: s.quality.bad,
      tone: 'bad',
    },
    {
      kind: 'facts',
      id: 'stores',
      title: k('learn.blocks.stores'),
      rows: [
        { label: k('learn.labels.bunker'), value: s.stores.bunker },
        { label: k('learn.labels.pit'), value: s.stores.pit },
        { label: k('learn.labels.density'), value: s.density_kg_per_cuft, unit: 'kgPerCuft' },
      ],
    },
  ]
}

function calves(): Block[] {
  const cf = c.calf
  const wb = cf.milk_rules.whiteboard
  return [
    {
      kind: 'steps',
      id: 'first_hours',
      title: k('learn.blocks.firstHours'),
      items: cf.first_hours,
    },
    { kind: 'chart', id: 'calf_chart', chart: 'calf' },
    {
      kind: 'table',
      id: 'calf_plan',
      collapsed: true,
      title: k('learn.blocks.calfPlan'),
      columns: [
        k('learn.cols.ageDays'),
        k('learn.cols.milkAM'),
        k('learn.cols.milkPM'),
        k('learn.cols.starterG'),
        k('learn.cols.grassG'),
      ],
      rows: Object.entries(cf.plan).map(([days, v]) => ({ cells: [days, ...v] })),
    },
    {
      kind: 'facts',
      id: 'milk_rules',
      title: k('learn.blocks.calfMilkRules'),
      status: 'unconfirmed',
      rows: [
        {
          label: k('learn.labels.whiteboard2025'),
          value: wb['20–25kg'],
          unit: 'L',
          status: wb.status,
        },
        { label: k('learn.labels.whiteboard25'), value: wb['>25kg'], unit: 'L', status: wb.status },
        {
          label: k('learn.labels.signboard'),
          value: cf.milk_rules.signboard.rule,
          status: cf.milk_rules.signboard.status,
        },
      ],
    },
    {
      kind: 'table',
      id: 'starter',
      title: k('learn.blocks.starterRecipe'),
      columns: [k('learn.cols.item'), k('learn.cols.kg')],
      rows: cf.starter_recipe_10kg.map((r) => ({ cells: [r.label, r.kg], status: r.status })),
    },
    { kind: 'text', id: 'starter_note', text: cf.starter_note },
    {
      kind: 'facts',
      id: 'growth',
      title: k('learn.blocks.growth'),
      rows: Object.entries(cf.growth_targets_kg_per_day).map(([age, v]) => ({
        label: months(age),
        value: v,
        unit: 'kgPerDay' as const,
      })),
    },
  ]
}

function breeding(): Block[] {
  const b = c.breeding
  return [
    {
      kind: 'facts',
      id: 'heat',
      title: k('learn.blocks.heat'),
      rows: [
        { label: k('learn.labels.heatCycle'), value: b.heat_cycle_days, unit: 'days' },
        { label: k('learn.labels.heatLength'), value: b.heat_length_h, unit: 'h' },
        { label: k('learn.labels.aiEarly'), value: b.ai_success.early_8h, unit: 'pct' },
        { label: k('learn.labels.aiMiddle'), value: b.ai_success.middle_8h, unit: 'pct' },
        { label: k('learn.labels.aiLate'), value: b.ai_success.late_8h, unit: 'pct' },
      ],
    },
    { kind: 'chart', id: 'ai_timing_chart', chart: 'ai_timing' },
    {
      kind: 'text',
      id: 'am_pm',
      title: k('learn.blocks.aiTiming'),
      text: b.am_pm_rule,
      tone: 'warn',
    },
    { kind: 'list', id: 'heat_signs', title: k('learn.blocks.heatSigns'), items: b.heat_signs },
    { kind: 'text', id: 'heifer_rule', title: k('learn.blocks.heifers'), text: b.heifer_rule },
    {
      kind: 'table',
      id: 'heifer_weight',
      title: k('learn.blocks.heiferWeight'),
      columns: [k('learn.cols.breed'), k('learn.cols.kg')],
      rows: Object.entries(b.heifer_min_weight_kg).map(([breed, kg]) => ({
        cells: [k(`breeds.${breed}`), kg],
      })),
    },
    {
      kind: 'facts',
      id: 'pregnancy',
      title: k('learn.blocks.pregnancy'),
      rows: [
        { label: k('learn.labels.aiAfterCalving'), value: b.ai_after_calving_days, unit: 'days' },
        { label: k('learn.labels.gestation'), value: b.gestation_days, unit: 'days' },
        { label: k('learn.labels.dryOff'), value: b.dry_off },
      ],
    },
    { kind: 'chart', id: 'cow_year_chart', chart: 'cow_year' },
    {
      kind: 'facts',
      id: 'sexed',
      title: k('learn.blocks.sexed'),
      rows: [
        { label: k('learn.labels.femaleCalves'), value: b.sexed_semen.female_pct, unit: 'pct' },
        { label: k('learn.labels.when'), value: b.sexed_semen.use_in },
        { label: k('learn.labels.onlyIf'), value: b.sexed_semen.only_if },
      ],
    },
    {
      kind: 'list',
      id: 'repeat',
      title: k('learn.blocks.repeatBreeding'),
      items: b.repeat_breeding_causes,
      tone: 'bad',
    },
    { kind: 'chart', id: 'lactation_chart', chart: 'lactation' },
    {
      kind: 'table',
      id: 'lactation',
      collapsed: true,
      title: k('learn.blocks.lactation'),
      columns: [k('learn.cols.phase'), k('learn.cols.days'), k('learn.cols.milkLDay')],
      rows: b.lactation.map((l) => ({
        cells: [
          k(`stages.${l.phase}`),
          l.days,
          l.peak ? k('learn.peak', { v: l.milk ?? '' }) : (l.milk ?? '–'),
        ],
      })),
    },
  ]
}

function milking(): Block[] {
  const m = c.milking
  const d = c.drying_off
  return [
    { kind: 'steps', id: 'cmp', title: k('learn.blocks.cleanMilking'), items: m.cmp_steps },
    { kind: 'text', id: 'after_milking', text: m.after_milking, tone: 'warn' },
    {
      kind: 'facts',
      id: 'machine',
      title: k('learn.blocks.machine'),
      rows: [
        { label: k('learn.labels.vacuum'), value: m.machine.vacuum },
        { label: k('learn.labels.pulsation'), value: m.machine.pulsation },
      ],
    },
    {
      kind: 'facts',
      id: 'cleaning',
      title: k('learn.blocks.cleaning'),
      rows: [
        { label: k('learn.labels.rinse'), value: m.cleaning.rinse_times, unit: 'times' },
        { label: k('learn.labels.hotWater'), value: m.cleaning.hot_water_C, unit: 'degC' },
        { label: k('learn.labels.morning'), value: m.cleaning.morning },
        { label: k('learn.labels.evening'), value: m.cleaning.evening },
      ],
    },
    { kind: 'text', id: 'never_mix', text: m.cleaning.never, tone: 'danger' },
    {
      kind: 'table',
      id: 'cmt',
      title: k('learn.blocks.cmt', { days: m.cmt.every_days }),
      columns: [k('learn.cols.score'), k('learn.cols.meaning')],
      rows: Object.entries(m.cmt.scores).map(([score, meaning]) => ({ cells: [score, meaning] })),
    },
    { kind: 'text', id: 'dry_when', title: k('learn.blocks.dryingOff'), text: d.when },
    { kind: 'chart', id: 'drying_chart', chart: 'drying' },
    {
      kind: 'table',
      id: 'dry_feed',
      title: k('learn.blocks.dryDays1to7'),
      status: d.days_1_7.status,
      columns: [
        k('learn.cols.item'),
        ...d.days_1_7.oil_cake.map((_, i) => k('learn.cols.step', { n: i + 1 })),
      ],
      unitNote: k('learn.perCowPerDayKg'),
      rows: [
        { cells: [ingredient('oil_cake'), ...d.days_1_7.oil_cake], art: 'oil_cake' },
        { cells: [ingredient('maize_grits'), ...d.days_1_7.maize_grits], art: 'maize_grits' },
        { cells: [ingredient('dry'), ...d.days_1_7.dry_fodder], art: 'dry' },
      ],
    },
    {
      kind: 'facts',
      id: 'dry_later',
      title: k('learn.blocks.dryLater'),
      rows: [
        { label: k('learn.labels.days8to11'), value: d.days_8_11 },
        { label: k('learn.labels.days12to15'), value: d.days_12_15 },
        { label: k('learn.labels.after'), value: d.after },
      ],
    },
    { kind: 'text', id: 'dry_alert', text: d.alert, tone: 'danger' },
  ]
}

function health(): Block[] {
  const v = c.vaccines
  return [
    {
      kind: 'links',
      id: 'health_links',
      title: k('learn.blocks.healthTools'),
      items: [
        { to: '/help/symptoms', label: k('help.symptoms.title') },
        { to: '/help/remedies', label: k('help.remedies.title') },
        { to: '/help/vaccines', label: k('help.vaccines.title') },
      ],
    },
    {
      kind: 'facts',
      id: 'temp',
      title: k('learn.blocks.temperature'),
      rows: [
        { label: k('learn.labels.normalTemp'), value: c.diseases.normal_temp_F, unit: 'degF' },
        { label: k('learn.labels.fever'), value: `> ${c.diseases.fever_above_F}`, unit: 'degF' },
      ],
    },
    {
      kind: 'facts',
      id: 'deworm',
      title: k('vaccines.deworming'),
      rows: [
        { label: k('vaccines.calves'), value: v.deworming.calf },
        {
          label: k('vaccines.adults'),
          value: v.deworming.adult.text,
          status: v.deworming.adult.status,
        },
      ],
    },
    { kind: 'text', id: 'deworm_rule', text: v.deworming.rule },
    { kind: 'text', id: 'ticks', title: k('vaccines.ticks'), text: v.tick_control },
    { kind: 'list', id: 'remedy_rules', title: k('remedies.general'), items: c.remedies.general },
  ]
}

function setup(): Block[] {
  const e = c.economics
  const cs = c.cow_selection
  const p = e.per_cow_cycle_405d
  return [
    { kind: 'setup', id: 'setup_steps' },
    {
      kind: 'table',
      id: 'cow_checks',
      title: k('learn.blocks.cowSelection'),
      columns: [k('learn.cols.check'), k('learn.cols.good'), k('learn.cols.bad')],
      rows: cs.checks.map((x) => ({ cells: [x.label, x.good, x.bad ?? '–'] })),
    },
    { kind: 'steps', id: 'before_buying', title: k('learn.blocks.beforeBuying'), items: cs.also },
    { kind: 'chart', id: 'costs_chart', chart: 'costs' },
    {
      kind: 'facts',
      id: 'economics',
      title: k('learn.blocks.economics'),
      rows: [
        { label: k('learn.labels.feed'), value: p.feed, unit: 'rs' },
        { label: k('learn.labels.medical'), value: p.medical, unit: 'rs' },
        { label: k('learn.labels.insurance'), value: p.insurance, unit: 'rs' },
        { label: k('learn.labels.ai'), value: p.ai, unit: 'rs' },
        { label: k('learn.labels.labour'), value: p.labour, unit: 'rs' },
        { label: k('learn.labels.other'), value: p.other, unit: 'rs' },
        { label: k('learn.labels.total'), value: p.total, unit: 'rs' },
        { label: k('learn.labels.milkPerCycle'), value: p.milkL, unit: 'L' },
        { label: k('learn.labels.cop'), value: e.cop_rs_per_L, unit: 'rsPerL' },
        { label: k('learn.labels.trainerPrice'), value: e.trainer_price, unit: 'rsPerL' },
      ],
    },
    { kind: 'text', id: 'econ_note', text: e.note },
  ]
}

function fromSetupStep(id: number, blockId: string): Block[] {
  const step = setupStep(id)
  return [
    { kind: 'pending', id: `${blockId}_pending`, text: k('learn.pendingDetail') },
    { kind: 'steps', id: blockId, title: step.title, items: step.tasks },
  ]
}

function glossary(): Block[] {
  const g = c.glossary
  if (g.status !== 'ready' || !g.terms.length)
    return [{ kind: 'pending', id: 'glossary_pending', text: g.note }]
  return [
    {
      kind: 'table',
      id: 'glossary_terms',
      title: k('learn.sections.glossary'),
      columns: [
        { en: 'ಕನ್ನಡ', kn: 'ಕನ್ನಡ' },
        { en: 'English', kn: 'English' },
      ],
      rows: g.terms.map((t) => ({ cells: [t.kn, t.en] })),
    },
  ]
}

export const SECTIONS: Section[] = [
  { id: 'setup_path', title: k('learn.sections.setup_path'), blocks: setup() },
  { id: 'shed', title: k('learn.sections.shed'), blocks: shed() },
  { id: 'fodder', title: k('learn.sections.fodder'), blocks: fodder() },
  { id: 'silage', title: k('learn.sections.silage'), blocks: silage() },
  { id: 'feeding', title: k('learn.sections.feeding'), blocks: feeding() },
  { id: 'calves', title: k('learn.sections.calves'), blocks: calves() },
  { id: 'breeding', title: k('learn.sections.breeding'), blocks: breeding() },
  { id: 'milking', title: k('learn.sections.milking'), blocks: milking() },
  { id: 'health_basics', title: k('learn.sections.health_basics'), blocks: health() },
  {
    id: 'biogas_compost',
    title: k('learn.sections.biogas_compost'),
    blocks: fromSetupStep(6, 'biogas_tasks'),
  },
  {
    id: 'side_income',
    title: k('learn.sections.side_income'),
    blocks: fromSetupStep(13, 'side_income_tasks'),
  },
  { id: 'glossary', title: k('learn.sections.glossary'), blocks: glossary() },
]

export const getSection = (id: string | undefined) => SECTIONS.find((s) => s.id === id)
