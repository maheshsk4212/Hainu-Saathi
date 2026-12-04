import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import '../lib/i18n'
import { AppRoutes } from '../app/App'
import { useAppStore } from '../lib/store'
import { db } from '../db/db'
import en from '../locales/en.json'
import { TOOLS } from './tools/registry'

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  )

beforeEach(() => act(() => useAppStore.setState({ lang: 'en', toolInputs: {} })))

const ready = TOOLS.filter((t) => t.ready).map((t) => [t.id])

describe('tools', () => {
  it('the list links every ready tool', () => {
    renderAt('/tools')
    for (const [id] of ready)
      expect(
        screen.getByRole('link', {
          name: new RegExp(en.tools[id as 'tmr'].title.replace(/[()]/g, '.')),
        }),
      ).toHaveAttribute('href', `/tools/${id}`)
  })

  it.each(ready)('%s: every number input has big − and + buttons', (id) => {
    renderAt(`/tools/${id}`)
    const inputs = screen
      .queryAllByRole('textbox')
      .filter((i) => i.getAttribute('inputmode') === 'decimal')
    for (const input of inputs) {
      const row = input.closest('div.flex')!
      const buttons = within(row as HTMLElement).getAllByRole('button')
      expect(buttons).toHaveLength(2)
      for (const b of buttons)
        expect(b.className).toMatch(/min-h-\[56px\].*min-w-\[56px\]|min-w-\[56px\]/)
    }
  })

  it('TMR: early stage, 1 cow shows ₹453 per cow per day', () => {
    renderAt('/tools/tmr')
    expect(screen.getByText(en.tools.tmr.costPerCowDay).parentElement).toHaveTextContent('₹453')
  })

  it('TMR: + button adds a cow and doubles the day cost', () => {
    renderAt('/tools/tmr')
    fireEvent.click(screen.getByRole('button', { name: `${en.common.increase} ${en.tools.cows}` }))
    expect(screen.getByText(/All cows: ₹906 a day/)).toBeInTheDocument()
  })

  it('weight: 63 × 75 inches → 537 kg', () => {
    renderAt('/tools/weight')
    fireEvent.change(screen.getByLabelText(en.tools.weight.length), { target: { value: '63' } })
    fireEvent.change(screen.getByLabelText(en.tools.weight.girth), { target: { value: '75' } })
    expect(screen.getByText(en.tools.weight.result).parentElement).toHaveTextContent('537')
  })

  it('silage: 10 cows, 1 month, 20 kg → 6 tonnes, pit', () => {
    act(() => useAppStore.setState({ toolInputs: { silage: { cows: 10, months: 1, kg: 20 } } }))
    renderAt('/tools/silage')
    expect(screen.getByText(en.tools.silage.needed).parentElement).toHaveTextContent('6tonnes')
    expect(screen.getByText(/400 cubic feet/)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: en.learn.labels.pit })).toBeInTheDocument()
  })

  it('calf: shows unconfirmed milk rules when a weight is given', () => {
    act(() => useAppStore.setState({ toolInputs: { calf: { weightKg: 30 } } }))
    renderAt('/tools/calf')
    const card = screen.getByText(en.learn.blocks.calfMilkRules).closest('section')!
    expect(card).toHaveTextContent(en.common.unconfirmed)
    expect(card).toHaveTextContent('4.5–5')
    expect(card).toHaveTextContent('3 L/day')
  })

  it('drying off: day 15 carries the call-vet alert', () => {
    renderAt('/tools/drying_off')
    const items = screen
      .getAllByRole('listitem')
      .filter((li) => li.textContent?.includes('call vet'))
    expect(items).toHaveLength(1)
    expect(items[0]).toHaveTextContent(/^15/)
  })

  it('cost per litre: saving a month adds it to the history', async () => {
    renderAt('/tools/cost_per_litre')
    fireEvent.change(screen.getByLabelText(en.tools.cost_per_litre.milkL), {
      target: { value: '1000' },
    })
    fireEvent.change(screen.getByLabelText(en.tools.cost_per_litre.tmrCost), {
      target: { value: '25000' },
    })
    expect(screen.getByText(en.tools.cost_per_litre.result).parentElement).toHaveTextContent('₹25')
    fireEvent.click(screen.getByRole('button', { name: /^Save \d{4}-\d{2}$/ }))
    await waitFor(async () => expect(await db.monthlyRecords.count()).toBe(1))
    expect(await screen.findByText(/Last 12 months/)).toBeInTheDocument()
  })
})
