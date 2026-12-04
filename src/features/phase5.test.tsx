import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import '../lib/i18n'
import { AppRoutes } from '../app/App'
import { db } from '../db/db'
import { platform } from '../lib/install'
import { useAppStore } from '../lib/store'
import en from '../locales/en.json'
import { notesAsText } from './settings/FieldNotesPage'

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  )

beforeEach(async () => {
  act(() => useAppStore.setState({ lang: 'en', onboarded: true, theme: 'light' }))
  await db.fieldNotes.clear()
})

describe('phase 5', () => {
  it('field-test notes: add, list, mark fixed', async () => {
    renderAt('/settings/notes')
    fireEvent.change(await screen.findByLabelText(en.notes.textLabel), {
      target: { value: 'Heat button hard to find' },
    })
    fireEvent.click(screen.getByRole('button', { name: en.notes.add }))
    expect(await screen.findByText('Heat button hard to find')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: en.notes.markFixed }))
    await waitFor(async () => expect((await db.fieldNotes.toArray())[0].fixed).toBe(true))
  })

  it('notes share text lists only open notes', () => {
    const base = { screen: 'today', kind: 'problem' as const, createdAt: '2026-12-01T10:00:00Z' }
    const text = notesAsText(
      [
        { ...base, id: '1', text: 'open one', fixed: false },
        { ...base, id: '2', text: 'done one', fixed: true },
      ],
      () => 'Problem',
    )
    expect(text).toBe('• [2026-12-01] Problem: open one')
  })

  it('install guide shows both phone types, Android first off iPhone', () => {
    renderAt('/help/install')
    const titles = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)
    expect(titles).toEqual([en.install.androidTitle, en.install.iosTitle])
    expect(platform('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)')).toBe('ios')
    expect(platform('Mozilla/5.0 (Linux; Android 14)')).toBe('android')
  })

  it('sunlight theme puts the class on <html>', async () => {
    renderAt('/settings')
    fireEvent.click(screen.getByRole('button', { name: en.settings.themeSunlight }))
    await waitFor(() => expect(document.documentElement.classList.contains('sunlight')).toBe(true))
    expect(document.documentElement.classList.contains('dark')).toBe(false)
  })

  it('Help lists the install guide', () => {
    renderAt('/help')
    expect(screen.getByRole('link', { name: new RegExp(en.help.install.title) })).toHaveAttribute(
      'href',
      '/help/install',
    )
  })
})
