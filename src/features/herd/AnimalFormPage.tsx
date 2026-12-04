import { Camera, Trash2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { DateField } from '../../components/DateField'
import { NumberStepper } from '../../components/NumberStepper'
import { PageHeader } from '../../components/PageHeader'
import { Segmented } from '../../components/Segmented'
import { SelectField } from '../../components/SelectField'
import { StickyActions } from '../../components/StickyActions'
import { TextField } from '../../components/TextField'
import { NotFoundCard } from '../help/NotFoundCard'
import { ANIMAL_STATUS, BREEDS, type Animal } from '../../db/db'
import { addAnimal, deleteAnimal, updateAnimal, type AnimalInput } from '../../db/herd'
import { isoDay, parseIsoDay } from '../../lib/format'
import { useText } from '../../lib/i18n'
import { shrinkPhoto } from '../../lib/photo'
import { AnimalPhoto } from './AnimalPhoto'
import { useAnimal } from './useHerd'

const blank: AnimalInput = {
  tag: '',
  name: '',
  breed: 'hf_cross',
  sex: 'female',
  birthDate: null,
  weightKg: null,
  status: 'milking',
  notes: '',
}

function Form({ animal }: { animal?: Animal }) {
  const { t } = useText()
  const navigate = useNavigate()
  const [draft, setDraft] = useState<AnimalInput>(() => {
    if (!animal) return blank
    const { id: _id, ...rest } = animal
    void _id
    return rest
  })
  const [tried, setTried] = useState(false)
  const photoInput = useRef<HTMLInputElement>(null)
  const set = (patch: Partial<AnimalInput>) => setDraft((d) => ({ ...d, ...patch }))
  const tagError = tried && !draft.tag.trim() ? t('herd.form.tagRequired') : undefined
  const today = new Date()

  const save = async () => {
    setTried(true)
    if (!draft.tag.trim()) return
    const clean = { ...draft, tag: draft.tag.trim(), name: draft.name.trim() }
    if (animal) {
      await updateAnimal(animal.id, clean)
      navigate(`/herd/${animal.id}`, { replace: true })
    } else {
      const a = await addAnimal(clean)
      navigate(`/herd/${a.id}`, { replace: true })
    }
  }

  const remove = async () => {
    if (!animal || !window.confirm(t('herd.form.deleteConfirm', { tag: animal.tag }))) return
    await deleteAnimal(animal.id)
    navigate('/herd', { replace: true })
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
        <div className="flex items-center gap-4">
          <AnimalPhoto blob={draft.photoBlob} />
          <div className="flex flex-col gap-2">
            <Button
              variant="secondary"
              icon={<Camera aria-hidden size={22} />}
              onClick={() => photoInput.current?.click()}
            >
              {draft.photoBlob ? t('herd.form.changePhoto') : t('herd.form.addPhoto')}
            </Button>
            {draft.photoBlob && (
              <Button variant="ghost" onClick={() => set({ photoBlob: undefined })}>
                {t('herd.form.removePhoto')}
              </Button>
            )}
          </div>
          <input
            ref={photoInput}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={async (e) => {
              const f = e.target.files?.[0]
              if (f) set({ photoBlob: await shrinkPhoto(f) })
              e.target.value = ''
            }}
          />
        </div>
        <TextField
          label={t('herd.form.tag')}
          value={draft.tag}
          error={tagError}
          inputMode="text"
          autoComplete="off"
          onChange={(e) => set({ tag: e.target.value })}
        />
        <TextField
          label={t('herd.form.name')}
          value={draft.name}
          autoComplete="off"
          onChange={(e) => set({ name: e.target.value })}
        />
        <SelectField
          label={t('herd.form.breed')}
          value={draft.breed}
          onChange={(e) => set({ breed: e.target.value as Animal['breed'] })}
          options={BREEDS.map((b) => ({ value: b, label: t(`breeds.${b}`) }))}
        />
        <Segmented<Animal['sex']>
          label={t('herd.form.sex')}
          value={draft.sex}
          onChange={(sex) => set({ sex })}
          options={[
            { value: 'female', label: t('herd.sex.female') },
            { value: 'male', label: t('herd.sex.male') },
          ]}
        />
        <SelectField
          label={t('herd.form.status')}
          value={draft.status}
          onChange={(e) => set({ status: e.target.value as Animal['status'] })}
          options={ANIMAL_STATUS.map((s) => ({ value: s, label: t(`herd.status.${s}`) }))}
        />
        <DateField
          label={t('herd.form.birthDate')}
          value={draft.birthDate ? parseIsoDay(draft.birthDate.slice(0, 10)) : null}
          max={today}
          onChange={(d) => set({ birthDate: d ? isoDay(d) : null })}
        />
        <p className="-mt-2 text-text-muted">{t('herd.form.birthHelp')}</p>
        <NumberStepper
          label={t('herd.form.weight')}
          value={draft.weightKg}
          step={5}
          max={1500}
          unit={t('units.kg')}
          onChange={(weightKg) => set({ weightKg })}
        />
        <div>
          <label htmlFor="animal-notes" className="mb-1 block font-semibold">
            {t('herd.form.notes')}
          </label>
          <textarea
            id="animal-notes"
            rows={3}
            value={draft.notes}
            onChange={(e) => set({ notes: e.target.value })}
            className="w-full rounded-button border-2 border-border-input bg-surface p-3"
          />
        </div>
      </Card>
      <StickyActions>
        <Button type="submit">{t('common.save')}</Button>
      </StickyActions>
      {animal && (
        <Button
          variant="danger"
          icon={<Trash2 aria-hidden size={22} />}
          onClick={() => void remove()}
        >
          {t('herd.form.delete')}
        </Button>
      )}
    </form>
  )
}

export function AnimalFormPage() {
  const { t } = useText()
  const { id } = useParams()
  const animal = useAnimal(id)
  if (id && animal === undefined) return null
  if (id && animal === null) return <NotFoundCard back="/herd" />
  return (
    <div>
      <PageHeader
        title={animal ? t('herd.form.editTitle', { tag: animal.tag }) : t('herd.form.newTitle')}
        back={animal ? `/herd/${animal.id}` : '/herd'}
      />
      <Form key={animal?.id ?? 'new'} animal={animal ?? undefined} />
    </div>
  )
}
