import { expect, test, type Page } from '@playwright/test'
import { AVAILABILITY_TTL_MS } from '../../src/lib/contact/availability'

const now = new Date('2026-09-10T07:00:00Z')
function calendar(days: number[]) {
  const slots = Object.fromEntries(days.map(day => {
    const key = '2026-09-' + day
    return [key, Array.from({ length: 10 }, (_, index) => {
      const start = Date.parse(key + 'T09:00:00Z') + index * 1_800_000
      return { time: new Date(start).toISOString(), end: new Date(start + 1_800_000).toISOString() }
    })]
  }))
  return { slots, slotMinutes: 30 }
}

test.use({ timezoneId: 'Europe/Paris' })
test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(now)
  await page.route('**/api/schedule/book', route => route.abort())
  await page.route('**/api/contact', route => route.abort())
})

async function openCalendar(page: Page) {
  await page.goto('/contact')
  await expect(page.locator('.contact-calendar-days')).toHaveAttribute('aria-busy', 'false')
}

for (const width of [320, 375, 1280]) {
  test('topic help and every choice can be used together at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height: width === 320 ? 568 : 812 })
    await page.route('**/api/schedule/availability?*', route => route.fulfill({ json: calendar([14]) }))
    await openCalendar(page)
    const help = page.getByRole('button', { name: 'About the conversation topics' })
    const guide = page.locator('.contact-topic-guide')
    for (const name of ['Project', 'Work', 'Hello']) {
      const choice = page.getByRole('button', { name, exact: true })
      await help.click()
      await expect(guide).toBeVisible()
      await expect(help).toHaveAttribute('aria-expanded', 'true')
      const target = await choice.boundingBox()
      expect(target!.y + target!.height).toBeLessThanOrEqual((await guide.boundingBox())!.y)
      await choice.click()
      await expect(choice).toHaveAttribute('aria-pressed', 'true')
      await expect(guide).toBeHidden()
    }
    await help.press('Enter')
    await expect(guide).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(guide).toBeHidden()
    await expect(help).toBeFocused()
    await help.click()
    await page.getByRole('button', { name: 'Send email' }).click()
    await expect(guide).toBeHidden()
    await expect(page.locator('.contact-aside')).not.toContainText('Google Meet')
    await expect(page.locator('.contact-form a[href="/privacy"]')).toBeVisible()
  })
}

test('date arrows skip unavailable days, and one Tab reaches times after selection', async ({ page }) => {
  await page.route('**/api/schedule/availability?*', route => route.fulfill({ json: calendar([14, 16, 23, 24]) }))
  await openCalendar(page)
  const days = page.locator('.contact-calendar-days button:enabled')
  await expect(days).toHaveCount(4)
  await page.getByRole('button', { name: 'Next month' }).focus()
  await page.keyboard.press('Tab')
  await expect(days.nth(0)).toBeFocused()
  for (const [key, index] of [['ArrowRight', 1], ['ArrowDown', 2], ['End', 3], ['Home', 0], ['End', 3], ['ArrowLeft', 2], ['ArrowUp', 1]] as const) {
    await page.keyboard.press(key)
    await expect(days.nth(index)).toBeFocused()
  }
  await expect(page.locator('.contact-times button')).toHaveCount(0)
  await page.keyboard.press('Enter')
  await expect(days.nth(1)).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('status').filter({ hasText: '10 times available for Sep 16' })).toHaveCount(1)
  await page.keyboard.press('Tab')
  const times = page.locator('.contact-times button')
  await expect(times.first()).toBeFocused()
  const finishTimes = await times.evaluateAll(elements => elements.map(element => {
    const style = getComputedStyle(element)
    return Number.parseFloat(style.animationDelay) + Number.parseFloat(style.animationDuration)
  }))
  expect(Math.max(...finishTimes)).toBeLessThanOrEqual(.3)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(times.last()).toHaveCSS('animation-name', 'none')
})

for (const result of ['free', 'taken', 'offline'] as const) {
  test('a returning visitor keeps booking details while a cached slot is rechecked and ' + result, async ({ page }) => {
    let requests = 0
    let release!: () => void
    const response = new Promise<void>(resolve => { release = resolve })
    await page.route('**/api/schedule/availability?*', async route => {
      if (++requests === 1) return route.fulfill({ json: calendar([14]) })
      await response
      if (result === 'offline') return route.abort()
      return route.fulfill({ json: calendar(result === 'free' ? [14] : [15]) })
    })
    await openCalendar(page)
    await page.locator('.contact-calendar-days button:enabled').first().click()
    await page.locator('.contact-times button').first().click()
    await page.getByRole('button', { name: 'Continue' }).click()
    const name = page.getByLabel('Your name')
    const email = page.getByLabel('Email address')
    const draft = page.locator('.contact-form textarea')
    await name.fill('Local fixture')
    await email.fill('fixture@example.com')
    await draft.fill('Private meeting notes')
    await page.getByRole('button', { name: 'Send email' }).click()
    await expect(name).toHaveValue('Local fixture')
    await expect(email).toHaveValue('fixture@example.com')
    await expect(draft).toHaveValue('')
    await draft.fill('Separate message')
    await name.fill('Updated fixture')
    await page.clock.setFixedTime(new Date(now.getTime() + AVAILABILITY_TTL_MS + 10_000))
    const confirm = page.getByRole('button', { name: 'Confirm intro' })
    try {
      await page.getByRole('button', { name: 'Book an intro' }).click()
      await expect.poll(() => requests).toBe(2)
      await expect(confirm).toBeDisabled()
      await expect(page.locator('.contact-form')).toContainText(' · 30 min · ')
      await expect(page.locator('.contact-aside')).toContainText('30-minute intro')
      await expect(page.locator('.contact-form')).toContainText('Checking availability')
      await expect(name).toHaveValue('Updated fixture')
      await expect(draft).toHaveValue('Private meeting notes')
    } finally { release() }
    if (result === 'free') await expect(confirm).toBeEnabled()
    else {
      await expect(page.locator('.contact-form')).toContainText(result === 'taken' ? 'no longer available' : 'couldn’t check')
      await expect(confirm).toBeDisabled()
      await page.getByRole('button', { name: 'Change time' }).click()
      if (result === 'offline') await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible()
      else await expect(page.locator('.contact-calendar-days button:enabled')).toHaveText('15')
    }
    await page.getByRole('button', { name: 'Send email' }).click()
    await expect(draft).toHaveValue('Separate message')
  })
}

test.describe('changing a stale booking on a narrow phone', () => {
  test.use({ viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true, timezoneId: 'America/Argentina/Catamarca' })
  for (const sameDay of [false, true]) {
    test('an unavailable time returns to ' + (sameDay ? 'other times on that date' : 'dates with open slots'), async ({ page }) => {
      let requested = false
      await page.route('**/api/schedule/availability?*', route => {
        const first = !requested
        requested = true
        const data = calendar(first || sameDay ? [14] : [15])
        if (!first && sameDay) data.slots['2026-09-14'].shift()
        return route.fulfill({ json: data })
      })
      await openCalendar(page)
      await page.getByRole('button', { name: 'Decline', exact: true }).tap()
      const dates = page.locator('.contact-calendar-days button:enabled')
      const times = page.locator('.contact-times button')
      const next = page.getByRole('button', { name: 'Continue' })
      await dates.first().tap()
      await times.first().tap()
      await next.tap()
      await page.getByLabel('Your name').fill('Test visitor')
      await page.getByRole('button', { name: 'Send email' }).tap()
      await page.clock.setFixedTime(new Date(now.getTime() + AVAILABILITY_TTL_MS + 10_000))
      await page.getByRole('button', { name: 'Book an intro' }).tap()
      await expect(page.locator('.contact-form')).toContainText('no longer available')
      const summary = page.locator('.contact-form > div').first()
      expect(await summary.locator('p').evaluateAll(elements => elements.every(p => p.scrollWidth <= p.clientWidth + 1))).toBe(true)
      await page.getByRole('button', { name: 'Change time' }).tap()
      await expect(next).toBeDisabled()
      if (!sameDay) {
        await expect(dates.first()).toBeVisible()
        await expect(dates.first()).toHaveText('15')
        await dates.first().tap()
      }
      await expect(times.first()).toBeVisible()
      await expect(times).toHaveCount(sameDay ? 9 : 10)
      await times.first().tap()
      await next.tap()
      await expect(page.getByLabel('Your name')).toHaveValue('Test visitor')
      await expect(page.locator('.contact-form')).not.toContainText('no longer available')
    })
  }
})
