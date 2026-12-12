import { expect, test } from '@playwright/test'
import { study } from '../../src/app/case-studies/data-alerts/story'

for (const width of [320, 820, 1280]) {
  test('the data alert distinguishes a missing feed from a real zero at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height: 812 })
    await page.emulateMedia({ reducedMotion: width === 320 ? 'reduce' : 'no-preference' })
    await page.goto('/')
    await page.getByRole('button', { name: 'Decline', exact: true }).click()
    await page.locator('#how-i-work').getByRole('link', { name: 'BI case study', exact: true }).click()
    await expect(page).toHaveURL(new RegExp(study.path + '$'))
    await expect(page.getByRole('heading', { level: 1, name: study.title })).toBeVisible()
    await expect(page.getByText('42 of 48 readings')).toBeVisible()
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(study.path + '$'))
    const report = page.getByRole('table')
    const result = page.locator('main [role="status"]')
    // Equal totals in South must have equal bar lengths on both sides.
    const bars = report.getByRole('row', { name: /South/ }).locator('td [data-gap] > span')
    await expect(bars).toHaveCount(2)
    const widths = await bars.evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect().width))
    expect(widths[0]).toBeGreaterThan(0)
    expect(Math.abs(widths[0] - widths[1])).toBeLessThan(1)
    await expect(report.getByRole('row', { name: /West/ })).toHaveText('West539Missing')
    await expect(result).toContainText('−37.4%')
    await expect(result).toContainText('+0.1%')
    await expect(result).toContainText('Check the feed first.')
    const missing = page.getByRole('radio', { name: 'Missing' })
    await expect(missing).toBeChecked()
    await missing.press('ArrowRight')
    await expect(page.getByRole('radio', { name: 'Zeroes' })).toBeChecked()
    await expect(report.getByRole('row', { name: /West/ })).toHaveText('West5390')
    await expect(result).toContainText('Same 4 zones')
    await expect(result).toContainText(study.decisions.zero.title)
    await page.getByRole('radio', { name: 'Late data' }).check()
    await expect(page.getByText('48 of 48 readings')).toBeVisible()
    await expect(report.getByRole('row', { name: /West/ })).toHaveText('West539466')
    await expect(result).toContainText('−5.0%')
    await expect(result).toContainText('Clear the alert.')
    await expect(page.locator('main a[href="/contact?intent=project"]')).toBeVisible()
    await page.locator('main summary').click()
    await expect(page.locator('main pre')).toContainText('COUNT(sessions)')
    await page.evaluate(() => document.fonts.ready)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
    if (width === 320) {
      expect(await page.locator('main [data-variant]').evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0)
    }
  })
}

test('the SQL, data and share image work without a session', async ({ request }) => {
  for (const [file, expected] of [['check.sql', 'text/plain'], ['readings.csv', 'text/csv']]) {
    const response = await request.get(study.path + '/' + file)
    expect(response.status()).toBe(200)
    expect(response.headers()['content-type']).toContain(expected)
    expect(response.headers()['content-disposition']).toContain('attachment')
    expect(response.headers()['x-robots-tag']).toBe('noindex')
    const body = await response.text()
    if (file === 'check.sql') expect(body).toContain('WITH readings')
    else expect(body.trim().split(/\r?\n/)).toHaveLength(145)
  }
  const image = await request.get(study.path + '/opengraph-image')
  expect(image.status()).toBe(200)
  expect(image.headers()['content-type']).toContain('image/png')
})
