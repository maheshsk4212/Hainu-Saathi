import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import '../lib/i18n'
import { AppRoutes } from '../app/App'
import { db, TABLES } from '../db/db'
import { addAnimal, logEvent } from '../db/herd'
import { useAppStore } from '../lib/store'
import en from '../locales/en.json'
import { reminderBody, tasksToNotify } from './today/reminders'

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  )

beforeEach(async () => {
  act(() => useAppStore.setState({ lang: 'en', onboarded: true, mode: 'have_cows' }))
  for (const t of TABLES) await db.table(t).clear()
})

const cow = {
  tag: '7',
  name: 'Lakshmi',
  breed: 'hf_cross' as const,
  sex: 'female' as const,
  birthDate: '2021-06-01',
  weightKg: 420,
  status: 'milking' as const,
  notes: '',
}

describe('phase 4: herd and today', () => {
  it('Today with no animals shows the empty state and the add button', async () => {
    renderAt('/')
    expect(await screen.findByText(en.today.empty, { exact: false })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: en.herd.addFirst })).toHaveAttribute(
      'href',
      '/herd/new',
    )
  })

  it('first run shows onboarding; skip goes to Today', async () => {
    act(() => useAppStore.setState({ onboarded: false }))
    renderAt('/')
    fireEvent.click(screen.getByRole('button', { name: 'English' }))
    fireEvent.click(await screen.findByRole('button', { name: en.onboarding.skip }))
    expect(useAppStore.getState().onboarded).toBe(true)
  })

  it('adding an animal: tag is required, then it opens the animal', async () => {
    renderAt('/herd/new')
    fireEvent.click(await screen.findByRole('button', { name: en.common.save }))
    expect(await screen.findByText(en.herd.form.tagRequired)).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText(en.herd.form.tag), { target: { value: '21' } })
    fireEvent.click(screen.getByRole('button', { name: en.common.save }))
    expect(await screen.findByRole('heading', { name: '21' })).toBeInTheDocument()
    expect(await db.animals.where('tag').equals('21').count()).toBe(1)
  })

  it('herd list shows animals with stage', async () => {
    await addAnimal(cow)
    renderAt('/herd')
    expect(await screen.findByText('7 · Lakshmi')).toBeInTheDocument()
  })

  it('logging a calving from the form adds the calf and shows its tasks on the cow', async () => {
    const a = await addAnimal({ ...cow, status: 'dry' })
    renderAt(`/herd/log/calving?animal=${a.id}`)
    fireEvent.click(await screen.findByRole('button', { name: en.common.save }))
    expect(await screen.findByRole('heading', { name: '7 · Lakshmi' })).toBeInTheDocument()
    await waitFor(async () =>
      expect(await db.animals.where('status').equals('calf').count()).toBe(1),
    )
    expect((await db.animals.get(a.id))?.status).toBe('milking')
    expect(await screen.findByText('Tie & iodine navel cord')).toBeInTheDocument()
  })

  it('an open heat shows the AI countdown on Today', async () => {
    const a = await addAnimal(cow)
    await logEvent({ animalId: a.id, type: 'heat', date: new Date().toISOString(), data: {} })
    renderAt('/')
    expect(await screen.findByText('7 is in heat')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: en.today.heat.logAi })).toHaveAttribute(
      'href',
      `/herd/log/ai?animal=${a.id}`,
    )
  })

  it('ticking a task marks it done', async () => {
    const a = await addAnimal(cow)
    await logEvent({ animalId: a.id, type: 'calving', date: new Date().toISOString(), data: {} })
    renderAt('/')
    const box = await screen.findByRole('checkbox', { name: /Feed colostrum/ })
    fireEvent.click(box)
    await waitFor(async () =>
      expect((await db.tasks.filter((t) => t.ruleId === 'colostrum').first())?.done).toBe(true),
    )
  })

  it('Heat → AI tool shows the plan', async () => {
    renderAt('/tools/heat_ai')
    expect(await screen.findByText(en.today.heat.planTitle)).toBeInTheDocument()
  })
})

describe('reminders', () => {
  const task = (id: string, dueDate: string) => ({
    id,
    type: 'x',
    dueDate,
    title_en: id,
    title_kn: '',
    done: false,
    source: 'rule' as const,
  })
  it('notifies due and overdue tasks once', () => {
    const tasks = [
      task('a', '2026-06-10T00:00'),
      task('b', '2026-06-01T00:00'),
      task('c', '2026-06-20T00:00'),
    ]
    const now = new Date('2026-06-10T09:00')
    expect(tasksToNotify(tasks, new Set(), now).map((t) => t.id)).toEqual(['b', 'a'])
    expect(tasksToNotify(tasks, new Set(['a', 'b']), now)).toEqual([])
  })
  it('body lists up to 4 and counts the rest', () => {
    const many = ['a', 'b', 'c', 'd', 'e', 'f'].map((x) => task(x, '2026-06-10T00:00'))
    expect(reminderBody(many, 'en', (n) => `+${n}`)).toBe('• a\n• b\n• c\n• d\n+2')
  })
})
