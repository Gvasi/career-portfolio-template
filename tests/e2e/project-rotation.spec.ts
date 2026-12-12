import { expect, test } from '@playwright/test'
import { projects } from '../../src/content/projects'

test('explicitly pausing the project reel survives leaving the section', async ({ page }) => {
  test.skip(projects.length < 2, 'Rotation requires at least two projects in the content catalogue.')
  await page.setViewportSize({ width: 1280, height: 812 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Decline', exact: true }).click()
  const stage = page.locator('[data-project-stage]')
  const reel = page.getByRole('group', { name: 'Project reel', exact: true })
  await page.getByRole('button', { name: 'Pause project rotation' }).click()
  const initial = await stage.getAttribute('data-active')
  await page.mouse.move(0, 0)
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await expect(stage).not.toBeInViewport()
  await reel.scrollIntoViewIfNeeded()
  await expect(reel).toHaveAttribute('data-rotating', 'false')
  await page.clock.install()
  await page.clock.runFor(12_500)
  await expect(stage).toHaveAttribute('data-active', initial!)
  await page.getByRole('button', { name: 'Resume project rotation' }).click()
  await page.mouse.move(0, 0)
  await expect(reel).toHaveAttribute('data-rotating', 'true')
  await page.clock.runFor(12_500)
  await expect(stage).not.toHaveAttribute('data-active', initial!)
})

for (const width of [375, 1280]) {
  test(`project rotation follows the ${width < 768 ? 'manual mobile' : 'desktop'} policy`, async ({ page }) => {
    test.skip(projects.length < 2, 'Rotation requires at least two projects in the content catalogue.')
    await page.setViewportSize({ width, height: 812 })
    // Install before the reel creates its first interval.
    await page.clock.install()
    await page.goto('/')
    const stage = page.locator('[data-project-stage]')
    const reel = page.getByRole('group', { name: 'Project reel', exact: true })
    await stage.scrollIntoViewIfNeeded()
    await page.mouse.move(0, 0)
    await expect(stage).toBeInViewport()
    await expect(reel).toHaveAttribute('data-rotating', width < 768 ? 'false' : 'true')
    const initial = await stage.getAttribute('data-active')
    await page.clock.runFor(12_500)
    if (width >= 768) {
      await expect(stage).not.toHaveAttribute('data-active', initial!)
      return
    }
    await expect(stage).toHaveAttribute('data-active', initial!)
    const target = projects.find(project => project.id !== initial)!
    await page.getByRole('button', { name: `Select project: ${target.title}`, exact: true }).click()
    await expect(stage).toHaveAttribute('data-active', target.id)
    await page.clock.runFor(12_500)
    await expect(stage).toHaveAttribute('data-active', target.id)
  })
}
