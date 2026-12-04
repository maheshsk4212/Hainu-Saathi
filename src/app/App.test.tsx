import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import '../lib/i18n'
import { AppRoutes } from './App'
import { useAppStore } from '../lib/store'
import en from '../locales/en.json'
import kn from '../locales/kn.json'

const renderAt = (path = '/') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  )

beforeEach(() => act(() => useAppStore.setState({ lang: 'kn' })))

describe('app shell', () => {
  it('starts in Kannada and the header toggle switches every tab to English', async () => {
    renderAt()
    const nav = screen.getByRole('navigation', { name: kn.header.mainNav })
    for (const tab of Object.values(kn.tabs)) expect(within(nav).getByText(tab)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: kn.header.switchLanguage }))
    for (const tab of Object.values(en.tabs)) expect(within(nav).getByText(tab)).toBeInTheDocument()
    expect(document.documentElement.lang).toBe('en')
  })

  it.each(['/', '/herd', '/tools', '/learn', '/help', '/settings'])(
    'emergency button is on %s and offers 1962',
    (path) => {
      renderAt(path)
      fireEvent.click(screen.getByRole('button', { name: kn.emergency.button }))
      const call = screen.getAllByRole('link', { name: new RegExp(kn.emergency.call1962) })[0]
      expect(call).toHaveAttribute('href', 'tel:1962')
    },
  )

  it('settings shows backup buttons and the content version', () => {
    act(() => useAppStore.setState({ lang: 'en' }))
    renderAt('/settings')
    expect(screen.getByRole('button', { name: en.settings.export })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: en.settings.import })).toBeInTheDocument()
    expect(screen.getByText('2026-12-04')).toBeInTheDocument()
  })
})
