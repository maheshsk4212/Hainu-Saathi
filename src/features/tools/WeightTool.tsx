import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../../components/Button'
import { Card, CardTitle } from '../../components/Card'
import { NumberStepper } from '../../components/NumberStepper'
import { PageHeader } from '../../components/PageHeader'
import { HeroResult } from '../../components/Result'
import { content } from '../../content'
import { db } from '../../db/db'
import { estimateWeight } from '../../lib/formulas'
import { useText } from '../../lib/i18n'
import { useToolState } from './useToolState'

/** Side view of a cow: L = point of shoulder → pin bone, G = heart girth (around the chest behind the front legs). */
function CowDiagram() {
  const { t } = useText()
  return (
    <svg
      viewBox="0 0 360 200"
      className="w-full text-text"
      role="img"
      aria-label={t('tools.weight.diagram')}
    >
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth={4}
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {/* body */}
        <path d="M70 70 Q90 52 140 56 L250 54 Q285 52 296 70 L300 120 Q298 138 284 140 L270 142 L268 186 M254 142 L252 186 M110 142 L108 186 M92 140 L90 186 M86 140 Q70 136 70 118 Z" />
        {/* neck + head */}
        <path d="M70 76 L40 70 Q24 72 20 88 L22 104 Q30 112 42 108 L70 104" />
        {/* tail */}
        <path d="M298 72 Q316 96 312 150" />
        {/* udder */}
        <path d="M232 140 Q244 156 256 140" />
      </g>
      {/* L: shoulder → pin bone */}
      <g className="text-primary-text" stroke="currentColor" fill="currentColor">
        <line x1={84} y1={90} x2={296} y2={90} strokeWidth={4} strokeDasharray="10 6" />
        <circle cx={84} cy={90} r={6} />
        <circle cx={296} cy={90} r={6} />
        <text x={190} y={84} textAnchor="middle" fontSize={22} fontWeight={700} stroke="none">
          L
        </text>
      </g>
      {/* G: heart girth */}
      <g className="text-danger-text" stroke="currentColor" fill="none">
        <ellipse cx={118} cy={98} rx={14} ry={44} strokeWidth={4} />
        <text
          x={118}
          y={36}
          textAnchor="middle"
          fontSize={22}
          fontWeight={700}
          fill="currentColor"
          stroke="none"
        >
          G
        </text>
      </g>
    </svg>
  )
}

export function WeightTool() {
  const { t } = useText()
  const [s, set] = useToolState('weight', {
    lengthIn: 60 as number | null,
    girthIn: 70 as number | null,
  })
  const animals =
    useLiveQuery(() => db.animals.where('status').noneOf(['sold', 'dead']).toArray(), []) ?? []
  const [animalId, setAnimalId] = useState('')
  const [saved, setSaved] = useState(false)
  const ok = !!s.lengthIn && !!s.girthIn
  const w = ok ? estimateWeight(s.lengthIn!, s.girthIn!) : null

  const save = async () => {
    if (!w || !animalId) return
    const now = new Date().toISOString()
    await db.transaction('rw', db.animals, db.events, async () => {
      await db.animals.update(animalId, { weightKg: w.kg })
      await db.events.add({
        id: crypto.randomUUID(),
        animalId,
        type: 'weight',
        date: now,
        data: { kg: w.kg, lengthIn: s.lengthIn, girthIn: s.girthIn },
        createdAt: now,
      })
    })
    setSaved(true)
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={t('tools.weight.title')} back="/tools" />
      <Card>
        <CowDiagram />
        <ul className="mt-2 space-y-1">
          <li>
            <span className="font-bold text-primary-text">L</span> – {t('tools.weight.lengthHelp')}
          </li>
          <li>
            <span className="font-bold text-danger-text">G</span> – {t('tools.weight.girthHelp')}
          </li>
        </ul>
      </Card>
      <Card className="flex flex-col gap-4">
        <NumberStepper
          label={t('tools.weight.length')}
          value={s.lengthIn}
          min={0}
          max={150}
          unit={t('units.in')}
          onChange={(lengthIn) => {
            set({ lengthIn })
            setSaved(false)
          }}
        />
        <NumberStepper
          label={t('tools.weight.girth')}
          value={s.girthIn}
          min={0}
          max={150}
          unit={t('units.in')}
          onChange={(girthIn) => {
            set({ girthIn })
            setSaved(false)
          }}
        />
      </Card>
      {w && (
        <HeroResult
          label={t('tools.weight.result')}
          value={w.kg}
          unit={t('units.kg')}
          note={t('tools.weight.range', {
            low: w.low,
            high: w.high,
            pm: content.tools.weight.plus_minus_kg,
          })}
        />
      )}
      <Card>
        <CardTitle>{t('tools.weight.saveTitle')}</CardTitle>
        {animals.length === 0 ? (
          <p className="text-text-muted">
            {t('tools.weight.noAnimals')}{' '}
            <Link to="/herd" className="font-semibold text-primary-text underline">
              {t('tabs.herd')}
            </Link>
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            <label className="block">
              <span className="mb-1 block font-semibold">{t('tools.weight.animal')}</span>
              <select
                value={animalId}
                onChange={(e) => {
                  setAnimalId(e.target.value)
                  setSaved(false)
                }}
                className="min-h-[56px] w-full rounded-button border-2 border-border bg-surface px-3"
              >
                <option value="">–</option>
                {animals.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.tag}
                    {a.name ? ` · ${a.name}` : ''}
                  </option>
                ))}
              </select>
            </label>
            <Button disabled={!w || !animalId} onClick={() => void save()}>
              {t('tools.weight.save')}
            </Button>
            {saved && (
              <p role="status" className="font-semibold text-primary-text">
                {t('common.saved')}
              </p>
            )}
          </div>
        )}
      </Card>
    </div>
  )
}
