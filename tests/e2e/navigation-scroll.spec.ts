import { expect, test, type Page } from '@playwright/test'
import { site } from '../../src/config/site'

async function expectPageTop(page: Page, path: string) {
  await expect(page).toHaveURL(new RegExp(`${path === '/' ? '/' : path}$`))
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
  const geometry = await page.evaluate(() => ({
    headingTop: document.querySelector('h1')!.getBoundingClientRect().top,
    headerBottom: document.querySelector('header')!.getBoundingClientRect().bottom,
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  }))
  expect(geometry.headingTop).toBeGreaterThanOrEqual(geometry.headerBottom)
  expect(geometry.overflow).toBe(0)
}

for (const viewport of [{ width: 1280, height: 800 }, { width: 375, height: 812 }]) {
  test.describe(`page navigation at ${viewport.width}px`, () => {
    test.use({ viewport })

    test.beforeEach(async ({ page }) => {
      await page.addInitScript(() => {
        localStorage.setItem('gv.analytics-consent.v1', JSON.stringify({ choice: 'declined', at: Date.now() }))
      })
      await page.goto('/about', { waitUntil: 'networkidle' })
    })

    test('header and wordmark navigation starts above the hero', async ({ page }) => {
      for (const y of [20, 500, 1500]) {
        await page.evaluate(y => window.scrollTo(0, y), y)
        await page.locator('header').getByRole('link', { name: site.name, exact: true }).click()
        await expectPageTop(page, '/')

        await page.evaluate(y => window.scrollTo(0, y), y)
        if (viewport.width < 768) {
          await page.getByRole('button', { name: 'Open menu', exact: true }).click()
          await page.getByRole('dialog', { name: 'Navigation menu' }).getByRole('link', { name: 'About', exact: true }).click()
          await expect(page.getByRole('dialog', { name: 'Navigation menu' })).toBeHidden()
        } else {
          await page.locator('header').getByRole('link', { name: 'About', exact: true }).click()
        }
        await expectPageTop(page, '/about')
      }
    })

    test('footer navigation starts Home, About and Contact at the top', async ({ page }) => {
      for (const [name, path] of [['Home', '/'], ['About', '/about'], ['Contact', '/contact'], ['Home', '/']]) {
        await page.locator('footer').getByRole('link', { name, exact: true }).click()
        await expectPageTop(page, path)
      }
    })

    test('Back and Forward restore each page scroll position', async ({ page }) => {
      await page.evaluate(() => window.scrollTo(0, 600))
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(600)
      await page.locator('header').getByRole('link', { name: site.name, exact: true }).click()
      await expectPageTop(page, '/')
      await page.evaluate(() => window.scrollTo(0, 900))
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(900)
      await page.goBack()
      await expect(page).toHaveURL(/\/about$/)
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(600)
      await page.goForward()
      await expect(page).toHaveURL(/\/$/)
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(900)
    })

    test('hash destinations and the skip link retain native navigation', async ({ page }) => {
      await page.locator('footer').getByRole('link', { name: 'Privacy', exact: true }).click()
      await expect(page).toHaveURL(/\/privacy#cookies$/)
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0)
      await expect(page.locator('#cookies')).toBeInViewport()
      await page.goto('/')
      await page.keyboard.press('Tab')
      await expect(page.getByRole('link', { name: 'Skip to main content' })).toBeFocused()
      await page.keyboard.press('Enter')
      await expect(page).toHaveURL(/\/#main-content$/)
      await expect(page.locator('main')).toBeInViewport()
    })
  })
}
