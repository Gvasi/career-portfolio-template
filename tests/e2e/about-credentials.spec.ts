import { expect, test } from '@playwright/test'

// Desktop credentials carousel (sections/about/CredentialsVault). The phone
// wallet is covered by mobile-detail-polish.spec.ts.
const CREDENTIALS = [
  { id: 'data-analytics-certificate', title: 'Data Analytics Certificate', status: 'Sample' },
  { id: 'project-management-certificate', title: 'Project Management Certificate', status: 'Sample' },
  { id: 'business-degree', title: 'Bachelor of Business Administration', status: 'Sample' },
]

test('about credentials carousel shows every record, steps with the controls and opens the index', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/about')

  const section = page.locator('[data-credentials-section]')
  await section.scrollIntoViewIfNeeded()
  await expect(section.getByRole('heading', { name: 'Education & credentials.' })).toBeVisible()

  const showcase = section.getByRole('group', { name: 'Qualifications' })
  await expect(showcase).toHaveAttribute('data-count', String(CREDENTIALS.length))
  for (const credential of CREDENTIALS) {
    const card = showcase.locator(`[data-credential-card="${credential.id}"]`).first()
    await expect(card.locator('[data-credential-title]')).toHaveText(credential.title)
    await expect(card).toContainText(credential.status)
  }
  const selectedTitle = () => showcase.locator('[data-credential-card][data-selected="true"] [data-credential-title]').first()
  await expect(selectedTitle()).toHaveText(CREDENTIALS[0].title)
  await expect(section.locator('[data-credential-details][data-active="true"]')).toContainText(CREDENTIALS[0].title)

  await section.getByRole('button', { name: 'Next certificate' }).click()
  await expect(selectedTitle()).toHaveText(CREDENTIALS[1].title)
  await expect(section.locator('[data-credential-details][data-active="true"]')).toContainText(CREDENTIALS[1].title)
  await expect(section.getByRole('status')).toHaveText(CREDENTIALS[1].title + ' selected')

  await section.getByRole('button', { name: /^All certificates\s*\d+/ }).click()
  const index = section.locator('[aria-label="All certificates"]')
  await expect(index.getByRole('button')).toHaveCount(CREDENTIALS.length)
  await index.getByRole('button', { name: 'Choose certificate: ' + CREDENTIALS[2].title }).click()
  await expect(selectedTitle()).toHaveText(CREDENTIALS[2].title)
  await expect(index).toHaveCount(0)
  await expect(section.locator('[data-credential-details][data-active="true"]')).toContainText('Fictional credential')
  await expect(section.getByRole('link', { name: /Verify credential/ })).toHaveCount(0)

  // Keys are ignored while the carousel is still travelling, by design; wait for it to settle.
  await expect(showcase).toHaveAttribute('data-moving', 'false')
  // Selection changes before the carousel finishes its transition.
  await expect(section.getByRole('button', { name: 'Next certificate' })).toBeEnabled()
  await showcase.focus()
  await page.keyboard.press('ArrowLeft')
  await expect(selectedTitle()).toHaveText(CREDENTIALS[1].title)
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
})

for (const width of [375, 1280]) {
  test('About keeps its reading order, heading style and certificate focus at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height: 812 })
    await page.goto('/about')
    const notes = page.locator('#what-moves-me')
    await expect(notes).toBeVisible()
    expect((await notes.boundingBox())!.y).toBeLessThan(2 * 812)
    expect((await notes.boundingBox())!.y).toBeLessThan((await page.locator('#career-journey').boundingBox())!.y)
    const section = page.locator('#credentials')
    await section.scrollIntoViewIfNeeded()
    const headings = page.locator('#notes-heading, #journey-title, #credentials h2, #about-signoff h2')
    const fonts = await headings.evaluateAll(nodes => nodes.map(node => {
      const style = getComputedStyle(node)
      return [style.fontFamily, style.fontWeight].join(' ')
    }))
    expect(fonts).toHaveLength(4)
    expect(new Set(fonts).size).toBe(1)
    expect(fonts[0]).toContain('400')
    const showcase = section.getByRole('group', { name: 'Qualifications' })
    const next = section.getByRole('button', { name: 'Next certificate' })
    const previous = section.getByRole('button', { name: 'Previous certificate' })
    const status = section.getByRole('status')
    await expect(showcase).toHaveAttribute('data-moving', 'false')
    await next.focus()
    const first = await status.innerText()
    for (const key of ['Enter', 'Space', 'Enter']) {
      const before = await status.innerText()
      await page.keyboard.press(key)
      await expect(status).not.toHaveText(before)
      await expect(next).toBeFocused()
      await expect(showcase).toHaveAttribute('data-moving', 'false')
      await expect(next).toBeFocused()
    }
    await expect(status).toHaveText(first)
    await previous.press('Enter')
    await expect(status).not.toHaveText(first)
    await expect(showcase).toHaveAttribute('data-moving', 'false')
    await expect(previous).toBeFocused()
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  })
}
