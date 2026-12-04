import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { DateTimeField } from '../../components/DateTimeField'
import { PageHeader } from '../../components/PageHeader'
import { SelectField } from '../../components/SelectField'
import { logEvent } from '../../db/herd'
import { calvingsCount } from '../../lib/herd'
import { useText } from '../../lib/i18n'
import { animalLabel, useAnimals, useEvents } from '../herd/useHerd'
import { HeatPlanCard } from '../today/HeatPlanCard'

/** Heat → AI timer: when was heat seen → when to do AI. Optionally saves the heat to a cow. */
export function HeatAiTool() {
  const { t } = useText()
  const navigate = useNavigate()
  const [seen, setSeen] = useState(() => new Date())
  const [animalId, setAnimalId] = useState('')
  const animals = (useAnimals() ?? []).filter(
    (a) => a.sex === 'female' && a.status !== 'sold' && a.status !== 'dead' && a.status !== 'calf',
  )
  const animal = animals.find((a) => a.id === animalId)
  const events = useEvents(animalId || undefined) ?? []

  const save = async () => {
    if (!animal) return
    await logEvent({ animalId: animal.id, type: 'heat', date: seen.toISOString(), data: {} })
    navigate(`/herd/${animal.id}`)
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={t('tools.heat_ai.title')} back="/tools" />
      <Card className="flex flex-col gap-4">
        <DateTimeField label={t('events.form.seenAt')} value={seen} onChange={setSeen} />
        {animals.length > 0 && (
          <SelectField
            label={t('tools.heat_ai.cow')}
            value={animalId}
            onChange={(e) => setAnimalId(e.target.value)}
            options={[
              { value: '', label: t('tools.heat_ai.noCow') },
              ...animals.map((a) => ({ value: a.id, label: animalLabel(a) })),
            ]}
          />
        )}
      </Card>
      <HeatPlanCard
        seen={seen}
        weightKg={animal?.weightKg}
        calvings={animal ? calvingsCount(events) : undefined}
      />
      {animal && (
        <Button onClick={() => void save()}>{t('tools.heat_ai.save', { tag: animal.tag })}</Button>
      )}
    </div>
  )
}
