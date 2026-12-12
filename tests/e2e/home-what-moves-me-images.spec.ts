import { expect, test } from '@playwright/test'
import { NOTES } from '../../src/content/home'

const notes = [NOTES.learning, NOTES.ai, NOTES.people, NOTES.build]

for (const width of [320, 375, 768, 1280]) {
  test(`desk notes support keyboard navigation and complete captions at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 1280 ? 800 : 812 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/about')
    await expect(page.locator('html')).toHaveAttribute('data-page-hidden', 'false')
    await page.evaluate(() => document.fonts.ready)
    const section = page.locator('#what-moves-me')
    await section.scrollIntoViewIfNeeded()
    await expect(section.getByRole('heading', { name: NOTES.title, exact: true })).toBeVisible()

    for (const [index, note] of notes.entries()) {
      if (width < 768) {
        const selector = section.locator('.mindset-lab-selector button').nth(index)
        await selector.press('Enter')
        await expect(selector).toHaveAttribute('aria-pressed', 'true')
        await expect(section.getByRole('article')).toHaveCount(1)
      }
      const card = section.getByRole('article', { name: note.title, exact: true })
      await expect(card).toBeVisible()
      await expect(card.getByRole('heading')).toBeVisible()
      const caption = card.locator('.thought-body')
      const sheet = card.locator('.note-sheet')
      const labels = sheet.locator('.note-label')
      const values = sheet.locator('.note-value')
      await expect(sheet).toBeVisible()
      const initialHeight = (await card.boundingBox())!.height
      const checkCaption = async (step: number) => {
        await expect(caption).toHaveText(note.captions[step])
        await expect(caption).toBeVisible()
        expect(await caption.evaluate(e => e.scrollWidth <= e.clientWidth + 1)).toBe(true)
        expect(await sheet.evaluate(e => e.scrollWidth <= e.clientWidth + 1)).toBe(true)
        expect((await card.boundingBox())!.height).toBeCloseTo(initialHeight, 0)
        if (index === 0) {
          const report = NOTES.learning.reports[step]
          await expect(sheet.locator('.note-sheet-heading > span')).toHaveText([report.title, report.detail])
          await expect(labels).toHaveText(report.rows.map(row => row[0]))
          await expect(values).toHaveText(report.rows.map(row => row[1]))
        }
      }
      await checkCaption(0)
      const targets = await card.locator('button, input').evaluateAll(elements => elements.map(element => {
        const rect = element.getBoundingClientRect()
        return Math.min(rect.width, rect.height)
      }))
      expect(Math.min(...targets)).toBeGreaterThanOrEqual(44)

      if (index === 0) {
        const report = card.getByRole('button', { name: 'Explore the report' })
        await report.press('Enter')
        await checkCaption(1)
        await card.getByRole('button', { name: NOTES.learning.actions[1] }).press('Enter')
        await checkCaption(2)
        await report.press('ArrowRight')
        await checkCaption(3)
        await card.getByRole('button', { name: 'Start again' }).press('Space')
        await checkCaption(0)
      }
      if (index === 1) {
        const slider = card.getByRole('slider', { name: 'Test the invoice total' })
        const [first, second] = NOTES.ai.amounts
        const total = sheet.locator('.note-detail')
        const original = [`€${first}`, `€${second}`]
        const repeated = [...original, original[0]]
        await expect(sheet.locator('.note-sheet-heading > span').first()).toHaveText('Sample total')
        await expect(labels).toHaveText(['INV-104', 'INV-105'])
        await expect(values).toHaveText(original)
        await expect(total).toHaveText(`€${first + second}`)
        await slider.press('ArrowRight')
        await checkCaption(1)
        await expect(labels).toHaveText(['INV-104', 'INV-105', 'INV-104'])
        await expect(values).toHaveText(repeated)
        await expect(total).toHaveText(`€${2 * first + second}`)
        await slider.press('ArrowRight')
        await checkCaption(2)
        await expect(sheet.locator('[data-emphasis="flag"] .note-label')).toHaveText(['INV-104', 'INV-104'])
        await expect(total).toHaveText(`€${2 * first + second}`)
        await slider.press('End')
        await checkCaption(3)
        await expect(slider).toHaveAttribute('aria-valuetext', /^4 of 4:/)
        await expect(labels).toHaveText(['INV-104', 'INV-105', 'INV-104'])
        await expect(values).toHaveText(repeated)
        await expect(values.last()).toHaveCSS('text-decoration-line', 'line-through')
        await expect(total).toHaveText(`€${first + second}`)
      }
      if (index === 2) {
        await expect(labels).toHaveText([...NOTES.people.invitees])
        await expect(values).toHaveText([...NOTES.people.times])
        for (const [step, choice] of ['Listen', 'Ask', 'Compare', 'Agree'].entries()) {
          const button = card.getByRole('button', { name: choice, exact: true })
          await button.press('Enter')
          await expect(button).toHaveAttribute('aria-pressed', 'true')
          await checkCaption(step)
          if (step < 3) await expect(values).toHaveText([...NOTES.people.times])
          if (step === 2) await expect(values.first()).toHaveCSS('text-decoration-line', 'line-through')
        }
        await expect(values).toHaveText([NOTES.people.times[1], String(NOTES.people.invitees.length)])
        await expect(sheet).not.toContainText(NOTES.people.times[0])
      }
      if (index === 3) {
        const contrast = await card.locator('.launch-key').evaluate(element => {
          const luminance = (color: string) => {
            const [r, g, b] = color.match(/\d+/g)!.slice(0, 3).map(channel => {
              const value = Number(channel) / 255
              return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
            })
            return 0.2126 * r + 0.7152 * g + 0.0722 * b
          }
          const style = getComputedStyle(element)
          return (luminance(style.color) + 0.05) / (luminance(style.backgroundColor) + 0.05)
        })
        expect(contrast).toBeGreaterThanOrEqual(4.5)
        const advance = card.locator('.launch-control')
        const statuses = [['Open', 'Open'], ['Selected', 'Open'], ['Taken', 'Open'], ['Taken', 'Booked']]
        await expect(labels).toHaveText([...NOTES.build.times])
        await expect(values).toHaveText(statuses[0])
        for (let step = 1; step <= 3; step++) {
          await expect(advance).toHaveAttribute('aria-disabled', 'false')
          await advance.press('Enter')
          await expect(advance).toBeFocused()
          await expect(card.locator('.flight-story')).toHaveAttribute('data-stage', String(step))
          await checkCaption(step)
          await expect(labels).toHaveText([...NOTES.build.times])
          await expect(values).toHaveText(statuses[step])
        }
        await expect(advance).toHaveAttribute('aria-disabled', 'false')
        await card.getByRole('button', { name: 'Replay booking steps' }).press('Enter')
        await checkCaption(0)
        await expect(values).toHaveText(statuses[0])
      }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  })
}
