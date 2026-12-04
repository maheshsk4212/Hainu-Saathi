import { expect, test, type Page } from '@playwright/test'

// Any console error (including a Content-Security-Policy violation) fails the test.
const errors = new WeakMap<Page, string[]>()
test.beforeEach(({ page }) => {
  const list: string[] = []
  errors.set(page, list)
  page.on('console', (m) => m.type() === 'error' && list.push(m.text()))
  page.on('pageerror', (e) => list.push(e.message))
})
test.afterEach(({ page }) => expect(errors.get(page)).toEqual([]))

/** Skip first-run setup and use English (the app's own saved preferences). */
async function startOnboarded(page: Page) {
  await page.addInitScript(() => {
    if (!localStorage.getItem('hainu_saathi_prefs'))
      localStorage.setItem(
        'hainu_saathi_prefs',
        JSON.stringify({ state: { lang: 'en', onboarded: true }, version: 1 }),
      )
  })
}

test('onboarding: language → farm → "I have cows" opens Add animal', async ({ page }) => {
  await page.goto('/')
  // The app starts in Kannada; the language step is bilingual.
  await expect(page.getByRole('heading', { name: /Choose language/ })).toBeVisible()
  await page.getByRole('button', { name: 'English' }).click()
  await page.getByLabel('Farm name').fill('Test farm')
  await page.getByRole('button', { name: 'Next' }).click()
  await page.getByRole('button', { name: /I have cows/ }).click()
  await expect(page).toHaveURL(/\/herd\/new$/)
  await expect(page.getByRole('heading', { name: 'Add animal' })).toBeVisible()

  // Reloading keeps the setup done.
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Today', exact: true })).toBeVisible()
})

test('log heat → AI task and countdown appear', async ({ page }) => {
  await startOnboarded(page)
  await page.goto('/herd/new')
  await page.getByLabel('Ear tag number').fill('21')
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByRole('heading', { name: '21' })).toBeVisible()

  await page.getByRole('link', { name: 'Heat', exact: true }).click()
  await expect(page.getByText('When to do AI')).toBeVisible()
  await page.getByRole('button', { name: 'Save' }).click()

  // Back on the cow: open heat countdown and the AI task.
  await expect(page.getByText('21 is in heat')).toBeVisible()
  await expect(page.getByText('AI – best time')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Record AI' })).toBeVisible()

  // Today shows the countdown too.
  await page.getByRole('link', { name: 'Today' }).click()
  await expect(page.getByText('21 is in heat')).toBeVisible()
})

test('TMR: early stage, 1 cow = ₹453 per cow per day', async ({ page }) => {
  await startOnboarded(page)
  await page.goto('/tools/tmr')
  await expect(page.getByText('Cost per cow per day').locator('..')).toContainText('₹453')
  // 10 cows: group cost scales.
  await page.getByLabel('Number of cows', { exact: true }).fill('10')
  await expect(page.getByText(/All cows: ₹4,530 a day/)).toBeVisible()
})
