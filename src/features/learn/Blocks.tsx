import { Check, CircleCheck, CircleX, RotateCcw, TriangleAlert } from 'lucide-react'
import { StatusBadge } from '../../components/Badge'
import { Card, CardTitle } from '../../components/Card'
import { ListLink } from '../../components/ListLink'
import { useAppStore } from '../../lib/store'
import type { Block } from './sections'
import { SetupSteps } from './SetupSteps'
import { ChartBlock } from './Infographics'
import { ShedDiagram, ShedPlan } from './ShedDiagram'
import { FeedArt } from '../../components/art/FeedArt'
import { useTxt } from './useTxt'

function StepsBlock({
  b,
  checkable,
}: {
  b: Extract<Block, { kind: 'steps' }>
  checkable: boolean
}) {
  const { t, txt } = useTxt()
  const checked = useAppStore((s) => s.stepChecks[b.id]) ?? []
  const toggle = useAppStore((s) => s.toggleStep)
  const reset = useAppStore((s) => s.resetSteps)
  const done = checked.filter((i) => i < b.items.length).length

  return (
    <Card id={b.id} className="scroll-mt-24">
      <CardTitle>
        {txt(b.title)} <StatusBadge status={b.status} />
      </CardTitle>
      {checkable && (
        <div className="mb-3">
          <div className="mb-1 flex justify-between font-semibold">
            <span>{t('learn.progress', { done, total: b.items.length })}</span>
            {done > 0 && (
              <button
                type="button"
                onClick={() => reset(b.id)}
                className="flex min-h-tap items-center gap-1 px-2 text-primary-text"
              >
                <RotateCcw aria-hidden size={16} /> {t('learn.reset')}
              </button>
            )}
          </div>
          <div
            className="h-3 overflow-hidden rounded-full bg-border"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={b.items.length}
            aria-valuenow={done}
          >
            <div
              className="h-full bg-primary transition-all"
              style={{ width: `${(done / b.items.length) * 100}%` }}
            />
          </div>
        </div>
      )}
      <ol className="flex flex-col gap-2">
        {b.items.map((item, i) => {
          const on = checked.includes(i)
          return (
            <li key={i}>
              {checkable ? (
                <label
                  className={`flex min-h-tap cursor-pointer items-start gap-3 rounded-button border-2 p-3 ${on ? 'border-primary bg-primary/10' : 'border-border'}`}
                >
                  <input
                    type="checkbox"
                    checked={on}
                    onChange={() => toggle(b.id, i)}
                    className="sr-only"
                  />
                  <span
                    aria-hidden
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border-2 ${on ? 'border-primary-dark bg-primary-dark text-on-primary' : 'border-text-muted'}`}
                  >
                    {on && <Check size={20} strokeWidth={3} />}
                  </span>
                  <span className={on ? 'text-text-muted line-through' : ''}>{txt(item)}</span>
                </label>
              ) : (
                <div className="flex items-start gap-3">
                  <span className="num flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-dark text-base text-on-primary">
                    {i + 1}
                  </span>
                  <span className="pt-1">{txt(item)}</span>
                </div>
              )}
            </li>
          )
        })}
      </ol>
    </Card>
  )
}

const toneIcon = {
  good: <CircleCheck aria-hidden size={22} className="mt-0.5 shrink-0 text-primary-text" />,
  bad: <CircleX aria-hidden size={22} className="mt-0.5 shrink-0 text-danger-text" />,
}

export function BlockView({ b, checkable }: { b: Block; checkable: boolean }) {
  const { t, txt, unit } = useTxt()
  switch (b.kind) {
    case 'steps':
      return <StepsBlock b={b} checkable={checkable} />
    case 'setup':
      return <SetupSteps id={b.id} />
    case 'shed':
      return (
        <>
          <ShedPlan id={`${b.id}_plan`} />
          <ShedDiagram id={b.id} />
        </>
      )
    case 'list':
      return (
        <Card id={b.id} className="scroll-mt-24">
          <CardTitle>{txt(b.title)}</CardTitle>
          <ul className="flex flex-col gap-2">
            {b.items.map((item, i) => (
              <li key={i} className="flex items-start gap-2">
                {b.tone ? (
                  toneIcon[b.tone]
                ) : (
                  <span aria-hidden className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-primary" />
                )}
                <span>{txt(item)}</span>
              </li>
            ))}
          </ul>
        </Card>
      )
    case 'facts':
      return (
        <Card id={b.id} className="scroll-mt-24">
          <CardTitle>
            {txt(b.title)} <StatusBadge status={b.status} />
          </CardTitle>
          <dl className="divide-y divide-border">
            {b.rows.map((r, i) => (
              <div key={i} className="flex flex-wrap items-baseline justify-between gap-x-4 py-2">
                <dt className="text-text-muted">
                  {txt(r.label)} {!b.status && <StatusBadge status={r.status} />}
                </dt>
                <dd className={typeof r.value === 'object' ? 'font-semibold' : 'num'}>
                  {txt(r.value)}
                  {r.unit && (
                    <span className="ml-1 text-body font-normal text-text-muted">
                      {unit(r.unit)}
                    </span>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </Card>
      )
    case 'chart':
      return <ChartBlock id={b.id} chart={b.chart} />
    case 'table': {
      const table = (
        <div className="-mx-4 overflow-x-auto px-4">
          <table className="w-full min-w-max border-collapse text-left">
            <thead>
              <tr>
                {b.columns.map((col, i) => (
                  <th
                    key={i}
                    scope="col"
                    className="border-b-2 border-border px-2 py-2 font-bold text-text-muted first:pl-0"
                  >
                    {txt(col)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.rows.map((r, i) => (
                <tr key={i} className="border-b border-border">
                  {r.cells.map((cell, j) =>
                    j === 0 ? (
                      <th key={j} scope="row" className="py-2 pr-2 text-left font-semibold">
                        <span className="flex items-center gap-2">
                          {r.art && <FeedArt id={r.art} size={32} />}
                          <span>
                            {txt(cell)} <StatusBadge status={r.status} />
                          </span>
                        </span>
                      </th>
                    ) : (
                      <td
                        key={j}
                        className={`px-2 py-2 ${typeof cell === 'object' ? '' : 'text-[18px] font-semibold tabular-nums'}`}
                      >
                        {txt(cell)}
                      </td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
      return (
        <Card id={b.id} className="scroll-mt-24">
          <CardTitle>
            {txt(b.title)} <StatusBadge status={b.status} />
          </CardTitle>
          {b.unitNote && <p className="mb-2 text-text-muted">{txt(b.unitNote)}</p>}
          {b.collapsed ? (
            <details>
              <summary className="flex min-h-tap cursor-pointer items-center font-semibold text-primary-text">
                {t('charts.showTable')}
              </summary>
              {table}
            </details>
          ) : (
            table
          )}
        </Card>
      )
    }
    case 'text': {
      const border =
        b.tone === 'danger'
          ? 'border-2 border-danger'
          : b.tone === 'warn'
            ? 'border-2 border-warning'
            : ''
      return (
        <Card id={b.id} className={`scroll-mt-24 ${border}`}>
          {b.title && <CardTitle>{txt(b.title)}</CardTitle>}
          <p className={`flex items-start gap-2 ${b.tone ? 'font-semibold' : ''}`}>
            {b.tone && (
              <TriangleAlert
                aria-hidden
                size={22}
                className={`mt-0.5 shrink-0 ${b.tone === 'danger' ? 'text-danger-text' : 'text-warning-text'}`}
              />
            )}
            <span>
              {txt(b.text)} <StatusBadge status={b.status} />
            </span>
          </p>
        </Card>
      )
    }
    case 'links':
      return (
        <section id={b.id} className="flex scroll-mt-24 flex-col gap-3">
          <h2 className="text-title font-bold">{txt(b.title)}</h2>
          {b.items.map((l) => (
            <ListLink key={l.to} to={l.to}>
              <span className="font-bold">{txt(l.label)}</span>
            </ListLink>
          ))}
        </section>
      )
    case 'pending':
      return (
        <Card id={b.id} className="scroll-mt-24 border-2 border-dashed">
          <p className="mb-1 font-bold">{t('common.askTrainer')}</p>
          <p className="text-text-muted">{txt(b.text)}</p>
        </Card>
      )
  }
}
