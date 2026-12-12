import { expect, test } from '@playwright/test'

// Exercise a configured calendar. An empty set of slots still enables the message form.
test.beforeEach(async ({ page }) => {
  await page.route('**/api/schedule/availability?*', route => route.fulfill({ json: { slots: {}, slotMinutes: 30 } }))
})

const choices = [['hiring', 'Work'], ['project', 'Project'], ['general', 'Hello']] as const

for (const width of [320, 1280]) {
  test(`all conversation destinations are in the initial document at ${width}px`, async ({ browser, baseURL }) => {
    const page = await browser.newPage({ baseURL, javaScriptEnabled: false, viewport: { width, height: 812 } })
    try {
      await page.goto('/')
      const contact = page.locator('#contact')
      await expect(contact.getByRole('heading', { level: 2 })).toBeVisible()
      await expect(contact.locator('#ctaButton')).toHaveAttribute('href', '/contact')
      for (const [intent] of choices) {
        const link = contact.locator(`a[href="/contact?intent=${intent}"]`)
        await expect(link).toBeVisible()
        const box = (await link.boundingBox())!
        expect(box.height).toBeGreaterThanOrEqual(44)
        expect(box.x + box.width).toBeLessThanOrEqual(width + 1)
      }
    } finally { await page.close() }
  })
}

for (const width of [320, 375, 1280]) {
  test(`conversation links stay legible, reachable and still at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 812 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await page.getByRole('button', { name: 'Decline', exact: true }).click()
    const cta = page.locator('#contact')
    const links = cta.getByRole('link')
    await expect(links).toHaveCount(4)
    for (const link of await links.all()) {
      await link.scrollIntoViewIfNeeded()
      await link.focus()
      await expect(link).toBeFocused()
      await expect(link).toBeInViewport()
      await expect(link).toHaveCSS('opacity', '1')
      expect(await link.evaluate(el => el.scrollWidth <= el.clientWidth + 1 && el.getBoundingClientRect().height >= 44)).toBe(true)
    }
    await cta.locator('#ctaButton').click()
    await expect(page).toHaveURL(/\/contact$/)
    await expect(page.getByRole('button', { name: 'Book an intro', exact: true })).toHaveAttribute('aria-pressed', 'true')
  })
}

for (const [intent, topic] of choices) {
  test(`the ${intent} link opens the email form with the visitor’s topic selected`, async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Decline', exact: true }).click()
    const message = page.locator(`#contact a[href="/contact?intent=${intent}"]`)
    await message.focus()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(new RegExp('/contact\\?intent=' + intent + '$'))
    await expect(page.getByRole('button', { name: 'Send email', exact: true })).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByRole('button', { name: topic, exact: true })).toHaveAttribute('aria-pressed', 'true')
    await page.goBack()
    await expect(page.locator('#contact')).toBeVisible()
  })
}
