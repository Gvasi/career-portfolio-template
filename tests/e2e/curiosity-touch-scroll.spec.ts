import { expect, test, type CDPSession, type Page } from '@playwright/test'

async function swipe(session: CDPSession, x: number, y: number, dx: number, dy: number) {
  await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
  for (let step = 1; step <= 10; step++) {
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchMove', touchPoints: [{ x: x + dx * step / 10, y: y + dy * step / 10 }],
    })
    await new Promise(resolve => setTimeout(resolve, 20))
  }
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
}

async function waitForScrollToSettle(page: Page) {
  let previous = await page.evaluate(() => scrollY)
  let stableSamples = 0
  await expect.poll(async () => {
    const current = await page.evaluate(() => scrollY)
    stableSamples = current === previous ? stableSamples + 1 : 0
    previous = current
    return stableSamples
  }, { intervals: [50], timeout: 5000 }).toBeGreaterThanOrEqual(4)
}

async function centerLearn(page: Page) {
  // A synthetic swipe can leave compositor momentum after touchEnd. Finish
  // that gesture before measuring whether a separate report drag scrolls.
  await waitForScrollToSettle(page)
  const report = page.getByRole('button', { name: 'Explore the report' })
  await report.evaluate(e => e.scrollIntoView({ block: 'center' }))
  await waitForScrollToSettle(page)
  return report.evaluate(e => {
    const button = e.getBoundingClientRect()
    const zone = e.querySelector('.report-pointer-zone')!.getBoundingClientRect()
    return { left: button.left, right: button.right, zoneLeft: zone.left, zoneRight: zone.right, y: zone.y + zone.height / 2 }
  })
}

for (const width of [320, 375, 412]) {
  test(`vertical swipes scroll the page and horizontal drags explore the report at ${width}px`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width, height: 812 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' })
    const page = await context.newPage()
    try {
      await page.goto('/about')
      await page.evaluate(() => document.fonts.ready)
      await page.getByRole('button', { name: 'Decline', exact: true }).click()
      const card = page.locator('.mindset-thought-card[data-tone="growth"]')
      const report = card.getByRole('button', { name: 'Explore the report' })
      const caption = card.locator('.thought-body')
      const initialCaption = await caption.innerText()
      const session = await context.newCDPSession(page)
      for (const side of ['left', 'right', 'centre'] as const) {
        const box = await centerLearn(page)
        const x = side === 'left' ? (box.left + box.zoneLeft) / 2
          : side === 'right' ? (box.right + box.zoneRight) / 2 : (box.zoneLeft + box.zoneRight) / 2
        const initialScroll = await page.evaluate(() => scrollY)
        await swipe(session, x, box.y, 0, -110)
        await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(initialScroll + 50)
        await expect(caption).toHaveText(initialCaption)
        await expect(report).toHaveAttribute('data-exploring', 'false')
      }

      const { zoneLeft, zoneRight, y } = await centerLearn(page)
      const segment = (zoneRight - zoneLeft) / 4
      expect(segment).toBeGreaterThanOrEqual(44)
      const initialScroll = await page.evaluate(() => scrollY)
      await swipe(session, zoneLeft + segment / 2, y, 3 * segment, 3)
      await expect(caption).not.toHaveText(initialCaption)
      await expect(card.getByRole('button', { name: 'Replay', exact: true })).toBeVisible()
      await expect(report).toHaveAttribute('data-exploring', 'false')
      expect(Math.abs(await page.evaluate(() => scrollY) - initialScroll)).toBeLessThan(2)
      await report.press('Home')
      await expect(caption).toHaveText(initialCaption)
      await page.touchscreen.tap(zoneLeft + segment * 1.5, y)
      await expect(caption).not.toHaveText(initialCaption)
      await expect(report).toHaveAttribute('aria-description', /^Step 2 of 4\./)
      const selectedCaption = await caption.innerText()
      const selector = page.getByRole('group', { name: 'Choose a note' })
      await selector.getByRole('button', { name: 'AI', exact: true }).tap()
      await expect(report).toBeHidden()
      const slider = page.getByRole('slider', { name: 'Test the invoice total' })
      const track = (await slider.boundingBox())!
      await slider.tap({ position: { x: track.width - 10, y: track.height / 2 } })
      await expect(slider).toHaveValue('3')
      await selector.getByRole('button', { name: 'People', exact: true }).tap()
      const compare = page.locator('#what-moves-me').getByRole('button', { name: 'Compare', exact: true })
      await compare.tap()
      await expect(compare).toHaveAttribute('aria-pressed', 'true')
      await selector.getByRole('button', { name: 'Build', exact: true }).tap()
      await page.getByRole('button', { name: 'Next step in the pilot' }).tap()
      await expect(page.locator('.flight-story')).toHaveAttribute('data-stage', '1')
      await selector.getByRole('button', { name: 'Learn', exact: true }).tap()
      await expect(report).toBeVisible()
      await expect(caption).toHaveText(selectedCaption)
      await card.screenshot({ path: `output/mobile-detail-polish/report-touch-${width}.png` })
    } finally {
      await context.close()
    }
  })
}
