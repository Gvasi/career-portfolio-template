import { expect, test, type Page } from '@playwright/test'
import { HOW_I_WORK } from '../../src/content/home'

const { support, floor, feeds } = HOW_I_WORK
const cases = [support, floor, feeds]

async function visit(page: Page) {
  await page.goto('/')
  await page.getByRole('button', { name: 'Decline', exact: true }).click()
  const section = page.locator('#how-i-work')
  await section.scrollIntoViewIfNeeded()
  await page.evaluate(() => document.fonts.ready)
  await expect(section.getByRole('tab')).toHaveCount(cases.length)
  return section
}

for (const width of [320, 375, 768, 1280]) {
  test('simulations have three stable, motion-free states at ' + width + 'px', async ({ page }) => {
    const requests: string[] = []
    page.on('request', request => requests.push(request.url()))
    await page.setViewportSize({ width, height: 812 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const section = await visit(page)
    await expect(section.getByText('Simulations with fictional data')).toBeVisible()
    await expect(section.getByRole('button', { name: /simulation/ })).toHaveCount(0)
    for (const data of cases) {
      const tab = section.getByRole('tab', { name: data.tab, exact: true })
      const target = (await tab.boundingBox())!
      expect(Math.min(target.width, target.height)).toBeGreaterThanOrEqual(44)
      await tab.click()
      await expect(tab).toHaveAttribute('aria-selected', 'true')
      const panel = section.getByRole('tabpanel', { name: data.tab })
      await expect(panel.getByRole('heading', { name: data.title })).toBeVisible()
      await expect(panel.getByText(data.body)).toBeVisible()
      await expect(panel).toHaveAttribute('data-phase', '2')
      const height = (await panel.boundingBox())!.height
      for (const [index, label] of data.steps.entries()) {
        const action = panel.getByRole('button', { name: label, exact: true })
        const box = (await action.boundingBox())!
        expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44)
        await action.click()
        await expect(action).toHaveAttribute('aria-pressed', 'true')
        await expect(panel).toHaveAttribute('data-phase', String(index))
        await expect(panel.locator('[aria-live]')).toHaveText(data.descriptions[index])
        expect(Math.abs((await panel.boundingBox())!.height - height)).toBeLessThan(2)
        expect(await section.evaluate(s => s.scrollWidth - s.clientWidth)).toBeLessThanOrEqual(1)
        expect(await section.evaluate(s => s.getAnimations({ subtree: true }).some(a => a.playState === 'running'))).toBe(false)
      }
    }
    expect(requests.filter(url => /\/how-i-work\/|\.wasm(?:\?|$)|cdn\.jsdelivr\.net/.test(url))).toEqual([])
  })
}

test('keyboard tabs wrap and let the visitor inspect a specific step', async ({ page }) => {
  const section = await visit(page)
  const tab = (name: string) => section.getByRole('tab', { name })
  await tab(support.tab).focus()
  for (const [key, name] of [['ArrowLeft', feeds.tab], ['Home', support.tab], ['End', feeds.tab], ['ArrowRight', support.tab]]) {
    await page.keyboard.press(key)
    await expect(tab(name)).toBeFocused()
    await expect(tab(name)).toHaveAttribute('aria-selected', 'true')
  }
  await page.keyboard.press('Tab')
  await expect(section.getByRole('link', { name: 'BI case study' })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(section.getByRole('button', { name: 'Pause simulation' })).toBeFocused()
  await page.keyboard.press('Space')
  await expect(section.getByRole('button', { name: 'Play simulation' })).toBeFocused()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')
  await expect(section.getByRole('button', { name: support.steps[1] })).toHaveAttribute('aria-pressed', 'true')
})

test('one visible run, explicit replay, and a manual selection that survives resize', async ({ page }) => {
  await page.clock.install()
  const section = await visit(page)
  const panel = section.getByRole('tabpanel')
  for (const data of cases) {
    await section.getByRole('tab', { name: data.tab, exact: true }).click()
    await page.clock.runFor(1900)
    await expect(panel).toHaveAttribute('data-phase', '1')
    await page.clock.runFor(3000)
    await expect(panel).toHaveAttribute('data-phase', '2')
    await expect(section.getByRole('button', { name: 'Replay simulation' })).toBeVisible()
  }
  await page.clock.fastForward(30_000)
  await expect(panel).toHaveAttribute('data-phase', '2')
  await section.getByRole('button', { name: 'Replay simulation' }).click()
  await expect(panel).toHaveAttribute('data-phase', '0')
  await section.getByRole('button', { name: feeds.steps[1] }).click()
  await page.clock.fastForward(30_000)
  await page.setViewportSize({ width: 375, height: 812 })
  await expect(panel).toHaveAttribute('data-phase', '1')
  await expect(section.getByRole('button', { name: 'Play simulation' })).toBeVisible()
})

test.describe('touch examples', () => {
  test.use({ hasTouch: true, viewport: { width: 375, height: 812 } })
  test('tabs and simulation steps respond to a single tap', async ({ page }) => {
    const section = await visit(page)
    for (const data of cases) {
      await section.getByRole('tab', { name: data.tab }).tap()
      await section.getByRole('button', { name: data.steps[2] }).tap()
      await expect(section.locator('[aria-live]')).toHaveText(data.descriptions[2])
    }
  })
})
