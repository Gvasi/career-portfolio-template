import { expect, test } from '@playwright/test'
import { projects as PROJECTS } from '../../src/content/projects'

for (const [width, height] of [[320, 568], [320, 812], [375, 812], [1280, 800]]) {
  test('visitors can read each choice with its reasoning at ' + width + '×' + height, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await page.getByRole('button', { name: 'Decline', exact: true }).click()
    await page.getByRole('button', { name: /^Explore the (build|idea)$/ }).click()
    const dialog = page.locator('.project-dialog')
    for (const [index, project] of PROJECTS.entries()) {
      if (index) await dialog.getByRole('button', { name: 'Next project', exact: true }).click()
      await expect(dialog.getByRole('heading', { name: project.title, exact: true })).toBeVisible()
      await dialog.getByRole('tab', { name: 'Decisions', exact: true }).click()
      const decisions = project.story.decisions
      const panel = dialog.getByRole('tabpanel')
      const heights: number[] = []
      for (const [i, item] of decisions.entries()) {
        if (width < 768 && i) await dialog.getByRole('button', { name: item.label, exact: true }).click()
        const card = dialog.getByRole('article', { name: item.title, exact: true })
        await expect(card).toBeVisible()
        await expect(card.getByText(item.question, { exact: true })).toBeVisible()
        await expect(card.getByRole('heading', { name: item.title, exact: true })).toBeInViewport({ ratio: 1 })
        await expect(card.getByText(item.body, { exact: true })).toBeVisible()
        const takeaway = card.getByText(item.takeaway, { exact: true })
        await expect(takeaway).toBeVisible()
        if (width >= 375) await expect(takeaway).toBeInViewport({ ratio: .99 })
        heights.push((await card.boundingBox())!.height)
        expect(await card.evaluate(node => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(1)
      }
      await expect(dialog.getByRole('article')).toHaveCount(width < 768 ? 1 : decisions.length)
      if (width >= 1024) {
        for (const selector of ['article h4', 'article h4 + p', 'article div:last-child > span']) {
          const tops = await panel.locator(selector).evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect().top))
          expect(tops).toHaveLength(decisions.length)
          expect(Math.max(...tops) - Math.min(...tops)).toBeLessThanOrEqual(1)
        }
      }
      if (width < 768) expect(Math.max(...heights) - Math.min(...heights)).toBeLessThanOrEqual(1)
      if (width >= 375) expect(await panel.evaluate(node => node.scrollHeight - node.clientHeight)).toBeLessThanOrEqual(1)
      await dialog.getByRole('button', { name: 'Learning', exact: true }).click()
      await expect(dialog.getByText(project.story.learning.title, { exact: true })).toBeVisible()
      await dialog.getByRole('button', { name: 'Choices', exact: true }).click()
      if (width < 768) await expect(dialog.getByRole('article')).toHaveAccessibleName(decisions.at(-1)!.title)
    }
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  })
}
