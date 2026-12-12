import { expect, test } from '@playwright/test'
import { projects as PROJECTS } from '../../src/content/projects'

for (const width of [320, 390, 1280]) {
  test(`project choices and illustrations work without motion at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 320 ? 568 : 812 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await page.getByRole('button', { name: 'Decline', exact: true }).click()
    await page.getByRole('link', { name: 'See my projects' }).click()
    const stage = page.locator('[data-project-stage]')
    const reel = page.locator('[data-project-reel]')
    if (width < 768) {
      for (const project of PROJECTS) {
        const button = reel.getByRole('button', { name: 'Select project: ' + project.title, exact: true })
        await expect(button).toBeInViewport({ ratio: 1 })
        const box = (await button.boundingBox())!
        expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44)
      }
    }
    for (const project of PROJECTS) {
      const button = reel.getByRole('button', { name: 'Select project: ' + project.title, exact: true })
      await button.click()
      await expect(stage).toHaveAttribute('data-active', project.id)
      await expect(stage.getByRole('heading', { name: project.title, exact: true }).getByRole('link')).toHaveAttribute('href', '/projects/' + project.id)
      if (width < 768) {
        const heading = (await stage.getByRole('heading', { name: project.title, exact: true }).boundingBox())!
        const illustration = (await stage.locator('[data-art-project]').boundingBox())!
        expect(heading.y + heading.height).toBeLessThan(illustration.y)
      }
      const player = stage.getByRole('group', { name: project.title + ' illustration' })
      const modes = player.getByRole('button')
      await expect(modes).toHaveCount(3)
      const copy = new Set()
      for (const mode of await modes.all()) {
        await mode.click()
        await expect(mode).toHaveAttribute('aria-pressed', 'true')
        expect((await mode.boundingBox())!.height).toBeGreaterThanOrEqual(44)
        copy.add(await player.locator('[aria-live]').innerText())
      }
      expect(copy.size).toBe(3)
      expect(await stage.evaluate(s => s.scrollWidth - s.clientWidth)).toBeLessThanOrEqual(2)
      expect(await stage.locator('[data-art-project]').evaluate(s => s.getAnimations({ subtree: true }).some(a => a.playState === 'running'))).toBe(false)
    }
  })
}

test('the project dialog keeps the new selection, restores focus and offers a direct route to booking', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.getByRole('button', { name: 'Decline', exact: true }).click()
  const open = page.getByRole('button', { name: 'Explore the build', exact: true })
  await open.click()
  const dialog = page.locator('.project-dialog')
  await dialog.getByRole('button', { name: 'Next project' }).click()
  await expect(dialog.getByRole('link', { name: 'Full story' })).toHaveAttribute('href', '/projects/' + PROJECTS[1].id)
  await page.keyboard.press('Escape')
  await expect(open).toBeFocused()
  await expect(page.locator('[data-project-stage]')).toHaveAttribute('data-active', PROJECTS[1].id)
  await open.click()
  await page.route('**/api/schedule/availability?*', route => route.fulfill({ json: { slots: {}, slotMinutes: 30 } }))
  await dialog.getByRole('link', { name: 'Book a call' }).click()
  await expect(page).toHaveURL(/\/contact$/)
  await expect(page.getByRole('button', { name: 'Book an intro', exact: true })).toHaveAttribute('aria-pressed', 'true')
})

for (const project of PROJECTS) {
  test(`${project.title} has an independent, shareable story`, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', e => errors.push(e.message))
    for (const width of [320, 1280]) {
      await page.setViewportSize({ width, height: 812 })
      const response = await page.goto('/projects/' + project.id)
      expect(response?.status()).toBe(200)
      await expect(page.getByRole('heading', { level: 1, name: project.title, exact: true })).toBeVisible()
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp('/projects/' + project.id + '$'))
      await expect(page.locator('meta[property="og:image"]').first()).toHaveAttribute('content', new RegExp('/projects/' + project.id + '/opengraph-image'))
      await expect(page.getByText(project.story.contribution)).toBeVisible()
      const article = page.getByRole('article')
      await expect(article.locator('details')).toHaveCount(project.story.decisions.length + project.story.tools.length)
      await article.locator('summary').last().click()
      await expect(article.getByText(project.story.tools.at(-1)!.detail)).toBeVisible()
      await expect(article.getByRole('link', { name: 'Discuss a project' })).toHaveAttribute('href', '/contact?intent=project')
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    }
    expect(errors).toEqual([])
  })
}

test('only explicit interactions make a tap and the footer preference survives refresh', async ({ page }) => {
  await page.addInitScript(() => {
    const original = AudioContext.prototype.createOscillator
    AudioContext.prototype.createOscillator = function () {
      const root = document.documentElement
      root.dataset.tones = String(Number(root.dataset.tones ?? 0) + 1)
      return original.call(this)
    }
  })
  await page.goto('/')
  await page.getByRole('button', { name: 'Decline', exact: true }).click()
  const sound = page.getByRole('button', { name: 'Interaction sounds' })
  const tones = () => page.locator('html').getAttribute('data-tones')
  await expect(page.locator('header').getByRole('button', { name: 'Interaction sounds' })).toHaveCount(0)
  await expect(page.locator('footer').getByRole('button', { name: 'Interaction sounds' })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('tab', { name: 'Data', exact: true }).hover()
  expect(await tones()).toBeNull()
  await page.getByRole('tab', { name: 'Data', exact: true }).click()
  await expect.poll(tones).toBe('1')
  await sound.click()
  await expect(sound).toHaveAttribute('aria-pressed', 'false')
  await page.getByRole('tab', { name: 'AI', exact: true }).click()
  expect(await tones()).toBe('1')
  await page.reload()
  await expect(sound).toHaveAttribute('aria-pressed', 'false')
  await page.getByRole('tab', { name: 'Data', exact: true }).click()
  expect(await tones()).toBeNull()
  await sound.press('Enter')
  await expect(sound).toHaveAttribute('aria-pressed', 'true')
  await expect.poll(tones).toBe('1')
})

test('the booking illustration explains both outcomes without submitting anything', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const requests: string[] = []
  await page.route('**/api/schedule/**', route => {
    requests.push(route.request().url())
    return route.abort()
  })
  await page.goto('/projects/this-portfolio')
  await page.getByRole('button', { name: 'Decline', exact: true }).click()
  const scene = page.locator('[data-art-project="this-portfolio"]')
  await scene.getByRole('button', { name: 'Booking', exact: true }).click()
  const status = scene.getByRole('status')
  await expect(status).toHaveText('Prepare a Meet invitation')
  const taken = scene.getByRole('button', { name: 'Just taken' })
  await taken.press('Space')
  await expect(taken).toHaveAttribute('aria-pressed', 'true')
  await expect(status).toHaveText('Refresh available times')
  await scene.getByRole('button', { name: 'Still free' }).click()
  await expect(status).toHaveText('Prepare a Meet invitation')
  expect(requests).toEqual([])
})

test('a project swipe only suppresses its own click', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.getByRole('button', { name: 'Decline', exact: true }).click()
  const stage = page.locator('[data-project-stage]')
  await stage.scrollIntoViewIfNeeded()
  const results = await stage.evaluate(el => {
    const pointer = (kind: string, id: number, x: number) => el.dispatchEvent(new PointerEvent(kind, {
      bubbles: true, isPrimary: true, pointerId: id, pointerType: 'touch', clientX: x, clientY: 100,
    }))
    const click = (detail: number) => el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail }))
    pointer('pointerdown', 1, 225)
    pointer('pointerup', 1, 115)
    const synthetic = click(1)
    pointer('pointerdown', 2, 225)
    pointer('pointerup', 2, 115)
    const keyboard = click(0)
    pointer('pointerdown', 3, 125)
    pointer('pointerup', 3, 125)
    const freshTap = click(1)
    return { synthetic, keyboard, freshTap }
  })
  expect(results).toEqual({ synthetic: false, keyboard: true, freshTap: true })
})
