import { expect, test } from '@playwright/test'
import { site } from '../../src/config/site'
import { hero as hero_copy } from '../../src/content/home'

const PHONE_WIDTHS = [320, 360, 375, 430]

test('homepage hero exposes a single H1 with the accented name and the value line', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')

  const hero = page.locator('#home')
  const heading = hero.locator('h1')

  await expect(heading).toHaveCount(1)
  await expect(heading).toHaveText(`Hi, I’m ${site.firstName}.`)
  await expect(heading.locator('> span')).toHaveText(site.firstName)
  await expect(hero.locator('.sg-hero-value')).toContainText(hero_copy.valueLine)

  const colors = await page.evaluate(() => {
    const heading = document.querySelector('#home h1') as HTMLElement
    const name = document.querySelector('#home h1 > span') as HTMLElement
    return { heading: getComputedStyle(heading).color, name: getComputedStyle(name).color }
  })
  expect(colors.heading).toBe('rgb(6, 37, 74)')
  expect(colors.name).not.toBe(colors.heading)
  await page.getByRole('button', { name: 'Decline', exact: true }).click()
  await expect(hero.locator('img')).toBeVisible()
  await expect.poll(() => hero.locator('img').evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
  await page.evaluate(() => document.fonts.ready)
  // Keep a real rendering with the test artifacts; also used for the README
  // and the portfolio's laptop preview when preparing a release.
  await page.screenshot({ path: 'output/template-home.png' })
})

test('homepage hero keeps the value line readable on narrow phones', async ({ page }) => {
  for (const width of [320, 375]) {
    await page.setViewportSize({ width, height: 812 })
    await page.goto('/')
    const valueSize = await page.locator('#home .sg-hero-value').evaluate(node => Number.parseFloat(getComputedStyle(node).fontSize))
    expect(valueSize).toBeGreaterThanOrEqual(14)
  }
})

test('the mobile introduction shares a row with the portrait and puts actions before the terminal', async ({ page }) => {
  for (const width of PHONE_WIDTHS) {
    await page.setViewportSize({ width, height: 812 })
    await page.goto('/')
    await page.evaluate(() => document.fonts.ready)
    const hero = page.locator('#home')
    const rect = async (selector: string) => (await hero.locator(selector).boundingBox())!
    const heading = await rect('h1'), portrait = await rect('.sg-portrait')
    const line = await rect('.sg-hero-value'), actions = await rect('.sg-hero-actions')
    const terminal = await rect('.sg-terminal-slot')
    expect(heading.y + heading.height).toBeLessThanOrEqual(portrait.y)
    expect(line.x + line.width).toBeLessThanOrEqual(portrait.x)
    expect(line.y).toBeLessThan(portrait.y + portrait.height)
    expect(portrait.y + portrait.height).toBeLessThan(actions.y)
    expect(actions.y + actions.height).toBeLessThan(terminal.y)
    await expect(hero.locator('.sg-primary-link')).toHaveAttribute('href', '#projects')
    await expect(hero.locator('.sg-cv-link')).toHaveAttribute('href', /\.pdf$/i)
  }
})

for (const [width, height] of [[320, 568], [375, 812], [390, 844]]) {
  test(`first visit keeps primary actions accessible above cookie controls at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    await page.evaluate(() => document.fonts.ready)
    const panel = page.locator('[data-analytics-panel]')
    await expect(panel).toBeVisible()
    for (const action of await page.locator('#home .sg-hero-actions a').all()) {
      const firstView = (await action.boundingBox())!
      expect(firstView.y + firstView.height).toBeLessThanOrEqual((await panel.boundingBox())!.y + 1)
      await action.scrollIntoViewIfNeeded()
      await action.focus()
      await action.click({ trial: true })
      const box = (await action.boundingBox())!
      const consent = (await panel.boundingBox())!
      expect(box.y + box.height).toBeLessThanOrEqual(consent.y + 1)
      expect(box.y).toBeGreaterThanOrEqual((await page.locator('header').first().boundingBox())!.height)
    }
    await expect(panel).toBeVisible()
  })
}

test('homepage hero has no horizontal overflow on mobile widths', async ({ page }) => {
  for (const width of PHONE_WIDTHS) {
    await page.setViewportSize({ width, height: 812 })
    await page.goto('/')

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow).toBeLessThanOrEqual(0)
  }
})

test('homepage hero keeps mobile actions side by side without overlap', async ({ page }) => {
  for (const width of PHONE_WIDTHS) {
    await page.setViewportSize({ width, height: 812 })
    await page.goto('/')

    const layout = await page.evaluate(() => {
      const actions = document.querySelector('#home .sg-hero-actions') as HTMLElement | null
      const links = Array.from(document.querySelectorAll('#home .sg-hero-actions > a')) as HTMLElement[]

      if (!actions || links.length !== 2) {
        throw new Error('Hero action links missing')
      }

      const actionRect = actions.getBoundingClientRect()
      const [primaryRect, secondaryRect] = links.map(link => link.getBoundingClientRect())

      return {
        primaryTop: primaryRect.top,
        secondaryTop: secondaryRect.top,
        primaryRight: primaryRect.right,
        secondaryLeft: secondaryRect.left,
        primaryHeight: primaryRect.height,
        secondaryHeight: secondaryRect.height,
        actionLeft: actionRect.left,
        actionRight: actionRect.right,
        viewportWidth: window.innerWidth,
      }
    })

    expect(Math.abs(layout.primaryTop - layout.secondaryTop)).toBeLessThanOrEqual(2)
    expect(layout.primaryRight).toBeLessThanOrEqual(layout.secondaryLeft)
    expect(layout.primaryHeight).toBeLessThanOrEqual(52)
    expect(layout.secondaryHeight).toBeLessThanOrEqual(52)
    expect(layout.actionLeft).toBeGreaterThanOrEqual(0)
    expect(layout.actionRight).toBeLessThanOrEqual(layout.viewportWidth)
  }
})

test('narrow hero actions fit together with wide fallback glyphs', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 812 })
  await page.goto('/')
  await page.addStyleTag({ content: '.sg-hero-actions a { font-family: Verdana, sans-serif !important; letter-spacing: .025em !important; }' })
  for (const width of [320, 340, 360, 375]) {
    await page.setViewportSize({ width, height: 812 })
    const links = page.locator('#home .sg-hero-actions a')
    const [projects, cv] = await links.evaluateAll(nodes => nodes.map(a => a.getBoundingClientRect().toJSON()))
    expect(Math.abs(projects.top - cv.top)).toBeLessThanOrEqual(2)
    expect(projects.right).toBeLessThan(cv.left)
    expect(cv.right).toBeLessThanOrEqual(width)
    expect(Math.min(projects.height, cv.height)).toBeGreaterThanOrEqual(44)
  }
})
