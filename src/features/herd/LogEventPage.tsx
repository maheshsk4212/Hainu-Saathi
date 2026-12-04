import { AlertTriangle } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { DateTimeField } from '../../components/DateTimeField'
import { NumberStepper } from '../../components/NumberStepper'
import { PageHeader } from '../../components/PageHeader'
import { Segmented } from '../../components/Segmented'
import { SelectField } from '../../components/SelectField'
import { StickyActions } from '../../components/StickyActions'
import { TextField } from '../../components/TextField'
import { content } from '../../content'
import type { Animal, FarmEvent } from '../../db/db'
import { logEvent, type LogOptions } from '../../db/herd'
import { calvingsCount, heatsSince } from '../../lib/herd'
import { useText } from '../../lib/i18n'
import { NotFoundCard } from '../help/NotFoundCard'
import { HeatPlanCard } from '../today/HeatPlanCard'
import { heiferWarnings, sexedSemenOk } from '../today/rules'
import { LOGGABLE } from './eventText'
import { animalLabel, useAnimals, useEvents } from './useHerd'

type Loggable = (typeof LOGGABLE)[number]
const isLoggable = (s: string | undefined): s is Loggable =>
  !!s && (LOGGABLE as readonly string[]).includes(s)

function Warn({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-start gap-2 rounded-card border-2 border-warning p-3 font-semibold text-warning-text">
      <AlertTriangle aria-hidden size={22} className="mt-0.5 shrink-0" />
      <span>{children}</span>
    </p>
  )
}

function LogForm({ type, animal }: { type: Loggable; animal: Animal }) {
  const { t, tl } = useText()
  const navigate = useNavigate()
  const events = useEvents(animal.id) ?? []
  const [date, setDate] = useState(() => new Date())
  const [maxDate] = useState(() => new Date(Date.now() + 60_000))
  const [data, setData] = useState<Record<string, unknown>>(() =>
    type === 'pregnancy_check'
      ? { result: 'positive' }
      : type === 'vaccine'
        ? { vaccineId: content.vaccines.vaccines[0].id }
        : type === 'disease'
          ? { diseaseId: content.diseases.diseases[0].id }
          : type === 'weight'
            ? { kg: animal.weightKg }
            : {},
  )
  const [calf, setCalf] = useState<NonNullable<LogOptions['calf']> & { add: boolean }>({
    add: true,
    tag: `${animal.tag}-${calvingsCount(events) + 1}`,
    sex: 'female',
    weightKg: null,
  })
  const [saving, setSaving] = useState(false)
  const set = (patch: Record<string, unknown>) => setData((d) => ({ ...d, ...patch }))
  const str = (k: string) => (typeof data[k] === 'string' ? (data[k] as string) : '')
  const num = (k: string) => (typeof data[k] === 'number' ? (data[k] as number) : null)

  const calvings = calvingsCount(events)
  const heifer = heiferWarnings(animal, calvings, heatsSince(events) + (type === 'heat' ? 1 : 0))
  const invalid = type === 'weight' && !num('kg')

  const save = async () => {
    if (invalid || saving) return
    setSaving(true)
    const clean = Object.fromEntries(
      Object.entries(data).filter(([, v]) => v !== '' && v !== null && v !== undefined),
    )
    await logEvent(
      {
        animalId: animal.id,
        type: type as FarmEvent['type'],
        date: date.toISOString(),
        data: clean,
      },
      type === 'calving' && calf.add && calf.tag.trim()
        ? { calf: { tag: calf.tag.trim(), sex: calf.sex, weightKg: calf.weightKg } }
        : {},
    )
    navigate(`/herd/${animal.id}`, { replace: true })
  }

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        void save()
      }}
    >
      <Card className="flex flex-col gap-4">
        <DateTimeField
          label={t(type === 'heat' ? 'events.form.seenAt' : 'events.form.when')}
          value={date}
          max={maxDate}
          onChange={setDate}
        />

        {type === 'heat' && (
          <>
            <details>
              <summary className="min-h-tap cursor-pointer py-2 font-semibold text-primary-text">
                {t('events.form.heatSigns')}
              </summary>
              <ul className="list-disc pl-6">
                {content.breeding.heat_signs.map((s, i) => (
                  <li key={i}>{tl(s)}</li>
                ))}
              </ul>
            </details>
          </>
        )}

        {type === 'ai' && (
          <>
            <TextField
              label={t('events.form.bull')}
              value={str('bull')}
              autoComplete="off"
              onChange={(e) => set({ bull: e.target.value })}
            />
            <Segmented
              label={t('events.form.semen')}
              value={data.sexed ? 'sexed' : 'normal'}
              onChange={(v) => set({ sexed: v === 'sexed' })}
              options={[
                { value: 'normal', label: t('events.form.semenNormal') },
                { value: 'sexed', label: t('events.sexed') },
              ]}
            />
            {!!data.sexed && !sexedSemenOk(animal.weightKg, calvings) && (
              <Warn>
                {t('events.form.sexedNotOk', { rule: tl(content.breeding.sexed_semen.only_if) })}
              </Warn>
            )}
            <TextField
              label={t('events.form.technician')}
              value={str('technician')}
              autoComplete="off"
              onChange={(e) => set({ technician: e.target.value })}
            />
          </>
        )}

        {type === 'pregnancy_check' && (
          <Segmented
            label={t('events.form.result')}
            value={str('result')}
            onChange={(result) => set({ result })}
            options={[
              { value: 'positive', label: t('events.result.positive') },
              { value: 'negative', label: t('events.result.negative') },
            ]}
          />
        )}

        {type === 'calving' && (
          <>
            <Segmented
              label={t('events.form.addCalf')}
              value={calf.add ? 'yes' : 'no'}
              onChange={(v) => setCalf((c) => ({ ...c, add: v === 'yes' }))}
              options={[
                { value: 'yes', label: t('common.yes') },
                { value: 'no', label: t('common.no') },
              ]}
            />
            {calf.add && (
              <>
                <TextField
                  label={t('events.form.calfTag')}
                  value={calf.tag}
                  autoComplete="off"
                  onChange={(e) => setCalf((c) => ({ ...c, tag: e.target.value }))}
                />
                <Segmented<Animal['sex']>
                  label={t('herd.form.sex')}
                  value={calf.sex}
                  onChange={(sex) => setCalf((c) => ({ ...c, sex }))}
                  options={[
                    { value: 'female', label: t('herd.sex.female') },
                    { value: 'male', label: t('herd.sex.male') },
                  ]}
                />
                <NumberStepper
                  label={t('events.form.calfWeight')}
                  value={calf.weightKg}
                  max={80}
                  unit={t('units.kg')}
                  onChange={(weightKg) => setCalf((c) => ({ ...c, weightKg }))}
                />
              </>
            )}
          </>
        )}

        {type === 'milk' && (
          <>
            <NumberStepper
              label={t('events.form.milkAm')}
              value={num('am')}
              step={0.5}
              max={60}
              unit={t('units.L')}
              onChange={(am) => set({ am })}
            />
            <NumberStepper
              label={t('events.form.milkPm')}
              value={num('pm')}
              step={0.5}
              max={60}
              unit={t('units.L')}
              onChange={(pm) => set({ pm })}
            />
          </>
        )}

        {type === 'weight' && (
          <NumberStepper
            label={t('herd.form.weight')}
            value={num('kg')}
            step={5}
            max={1500}
            unit={t('units.kg')}
            onChange={(kg) => set({ kg })}
          />
        )}

        {type === 'vaccine' && (
          <SelectField
            label={t('events.form.vaccine')}
            value={str('vaccineId')}
            onChange={(e) => set({ vaccineId: e.target.value })}
            options={content.vaccines.vaccines.map((v) => ({ value: v.id, label: tl(v.disease) }))}
          />
        )}

        {type === 'disease' && (
          <SelectField
            label={t('events.form.disease')}
            value={str('diseaseId')}
            onChange={(e) => set({ diseaseId: e.target.value })}
            options={content.diseases.diseases.map((d) => ({ value: d.id, label: tl(d.name) }))}
          />
        )}

        {(type === 'deworm' || type === 'treatment' || type === 'vaccine') && (
          <TextField
            label={t('events.form.medicine')}
            value={str('medicine')}
            autoComplete="off"
            onChange={(e) => set({ medicine: e.target.value })}
          />
        )}

        <TextField
          label={t('events.form.notes')}
          value={str('notes')}
          autoComplete="off"
          onChange={(e) => set({ notes: e.target.value })}
        />
      </Card>

      {(type === 'heat' || type === 'ai') && heifer.length > 0 && (
        <Warn>
          {heifer
            .map((w) => t(`events.heifer.${w}`, { rule: tl(content.breeding.heifer_rule) }))
            .join(' ')}
        </Warn>
      )}
      {type === 'heat' && (
        <HeatPlanCard seen={date} weightKg={animal.weightKg} calvings={calvings} />
      )}

      <StickyActions>
        <Button type="submit" disabled={invalid || saving}>
          {t('common.save')}
        </Button>
      </StickyActions>
    </form>
  )
}

/** /herd/log/:type?animal=id – log one event; without an animal, pick one first. */
export function LogEventPage() {
  const { t } = useText()
  const { type } = useParams()
  const [params, setParams] = useSearchParams()
  const animals = useAnimals()
  const animalId = params.get('animal')

  if (!isLoggable(type)) return <NotFoundCard back="/herd" />
  if (!animals) return null
  const animal = animals.find((a) => a.id === animalId)
  const title = t(`events.type.${type}`)

  if (!animal) {
    const females = !['vaccine', 'deworm', 'disease', 'treatment', 'weight'].includes(type)
    const choices = animals.filter(
      (a) => a.status !== 'sold' && a.status !== 'dead' && (!females || a.sex === 'female'),
    )
    return (
      <div className="flex flex-col gap-4">
        <PageHeader title={title} back="/" />
        <p className="font-semibold">{t('events.form.pickAnimal')}</p>
        {choices.length === 0 ? (
          <p className="text-text-muted">{t('herd.empty')}</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {choices.map((a) => (
              <li key={a.id}>
                <button
                  type="button"
                  onClick={() => setParams({ animal: a.id }, { replace: true })}
                  className="flex min-h-[56px] w-full items-center rounded-card border border-border bg-surface px-4 text-left font-bold active:bg-background"
                >
                  {animalLabel(a)}
                  <span className="ml-auto font-normal text-text-muted">
                    {t(`herd.status.${a.status}`)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    )
  }

  return (
    <div>
      <PageHeader title={`${title} · ${animal.tag}`} back={`/herd/${animal.id}`} />
      <LogForm key={`${type}-${animal.id}`} type={type} animal={animal} />
    </div>
  )
}
