import { act, fireEvent, render, screen, within, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import '../lib/i18n'
import { AppRoutes } from '../app/App'
import { useAppStore } from '../lib/store'
import { content } from '../content'
import { db } from '../db/db'
import en from '../locales/en.json'
import { SECTIONS } from './learn/sections'
import { searchLearn } from './learn/search'

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  )

beforeEach(() => act(() => useAppStore.setState({ lang: 'en', bookmarks: [], stepChecks: {} })))

const main = () => screen.getByRole('main')
const tel1962 = () =>
  within(main())
    .getAllByRole('link')
    .filter((a) => a.getAttribute('href') === 'tel:1962')

describe('disease screens (phase 2 done-when)', () => {
  const emergencies = content.diseases.diseases.filter((d) => d.severity === 'emergency')

  it('there are emergency diseases to check', () => expect(emergencies.length).toBeGreaterThan(3))

  it.each(emergencies.map((d) => [d.id]))('%s shows the call-vet screen first', (id) => {
    renderAt(`/help/diseases/${id}`)
    expect(screen.getByTestId('call-vet-first')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: en.disease.callNow })).toBeInTheDocument()
    expect(tel1962().length).toBeGreaterThan(0)
    // Signs and first aid are behind one more tap.
    expect(screen.queryByRole('heading', { name: en.disease.signs })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: en.disease.seeDetails }))
    expect(screen.getByRole('heading', { name: en.disease.signs })).toBeInTheDocument()
  })

  it('a non-emergency disease goes straight to signs and first aid', () => {
    renderAt('/help/diseases/mastitis')
    expect(screen.queryByTestId('call-vet-first')).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: en.disease.signs })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Mastitis \(water\)/ })).toHaveAttribute(
      'href',
      '/help/remedies/R8',
    )
  })
})

describe('remedies', () => {
  it.each(content.remedies.items.map((r) => [r.id]))(
    '%s shows the disclaimer and the 1962 button',
    (id) => {
      renderAt(`/help/remedies/${id}`)
      expect(screen.getByRole('heading', { name: en.disclaimer.title })).toBeInTheDocument()
      expect(screen.getByText(content.remedies.disclaimer.en)).toBeInTheDocument()
      expect(tel1962().length).toBeGreaterThan(0)
    },
  )

  it('the remedy list shows the disclaimer and filters by search', () => {
    renderAt('/help/remedies')
    expect(screen.getByText(content.remedies.disclaimer.en)).toBeInTheDocument()
    fireEvent.change(screen.getByPlaceholderText(en.remedies.search), {
      target: { value: 'ticks' },
    })
    const links = within(main())
      .getAllByRole('link')
      .filter((a) => a.getAttribute('href')?.startsWith('/help/remedies/'))
    expect(links.map((a) => a.getAttribute('href'))).toEqual(['/help/remedies/R7'])
  })
})

describe('symptom checker', () => {
  it('picking milk-fever signs ranks it first and shows the emergency call box', () => {
    renderAt('/help/symptoms')
    fireEvent.click(screen.getByRole('button', { name: 'Lies down, cannot rise' }))
    fireEvent.click(screen.getByRole('button', { name: 'Cold ears' }))
    fireEvent.click(
      screen.getByRole('button', { name: en.symptoms.seeResults.replace('{{count}}', '2') }),
    )
    expect(screen.getByRole('heading', { name: en.symptoms.emergencyTitle })).toBeInTheDocument()
    const first = within(main()).getAllByRole('listitem')[0]
    expect(first).toHaveTextContent('Milk fever')
    expect(tel1962().length).toBeGreaterThan(0)
  })

  it('results button is disabled until a sign is picked', () => {
    renderAt('/help/symptoms')
    expect(
      screen.getByRole('button', { name: en.symptoms.seeResults.replace('{{count}}', '0') }),
    ).toBeDisabled()
  })
})

describe('contacts', () => {
  it('every number is tap-to-call, with WhatsApp only for mobiles', () => {
    renderAt('/help/contacts')
    const links = within(main()).getAllByRole('link')
    for (const c of [...content.contacts.akshayakalpa, ...content.contacts.other]) {
      expect(links.some((a) => a.getAttribute('href') === `tel:${c.phone}`)).toBe(true)
    }
    const wa = links.filter((a) => a.getAttribute('href')?.startsWith('https://wa.me/'))
    expect(wa.some((a) => a.getAttribute('href') === 'https://wa.me/917795693581')).toBe(true)
    expect(wa.some((a) => a.getAttribute('href')?.includes('912692260148'))).toBe(false) // NDDB landline
  })
})

describe('vaccines', () => {
  it('lists every vaccine and marks HS/BQ unconfirmed', () => {
    renderAt('/help/vaccines')
    for (const v of content.vaccines.vaccines)
      expect(screen.getByText(v.disease.en)).toBeInTheDocument()
    const hs = screen.getByText('HS + BQ (TrioVac)').closest('h2')!
    expect(hs).toHaveTextContent(en.common.unconfirmed)
  })
})

describe('learn', () => {
  it.each(SECTIONS.map((s) => [s.id]))('section %s renders', (id) => {
    renderAt(`/learn/${id}`)
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument()
  })

  it('search finds content in English and Kannada', () => {
    expect(searchLearn('aflatoxin').some((h) => h.section.id === 'feeding')).toBe(true)
    expect(searchLearn('ಹಿಂಡಿ').some((h) => h.section.id === 'feeding')).toBe(true)
    expect(searchLearn('zzzz')).toEqual([])
  })

  it('bookmarking a section lists it under Saved', () => {
    renderAt('/learn/silage')
    fireEvent.click(screen.getByRole('button', { name: en.learn.save }))
    expect(useAppStore.getState().bookmarks).toEqual(['silage'])
  })

  it('steps mode turns steps into checkboxes and remembers them', () => {
    renderAt('/learn/silage')
    fireEvent.click(screen.getByRole('button', { name: en.learn.stepsMode }))
    const boxes = screen.getAllByRole('checkbox')
    expect(boxes.length).toBe(content.silage.steps.length)
    fireEvent.click(boxes[0])
    expect(useAppStore.getState().stepChecks.silage_steps).toEqual([0])
  })

  it('setup path steps are saved on the phone', async () => {
    renderAt('/learn/setup_path')
    const buttons = await screen.findAllByRole('button', { name: en.learn.markDone })
    fireEvent.click(buttons[0])
    await waitFor(async () => expect((await db.setupProgress.get(1))?.done).toBe(true))
  })

  it('the shed diagram has a tappable label for every part', () => {
    renderAt('/learn/shed')
    const labels = screen
      .getAllByRole('button', { pressed: false })
      .filter((b) => b.tagName.toLowerCase() === 'g')
    expect(labels.length).toBe(content.shed.cross_section_ft.length)
    fireEvent.click(labels[3])
    expect(screen.getByText(/Kerb 1 ft high/)).toBeInTheDocument()
  })
})
