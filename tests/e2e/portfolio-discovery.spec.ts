import { expect, test } from '@playwright/test'
import { projects as PROJECTS } from '../../src/content/projects'
import { site } from '../../src/config/site'

test('the projects shortcut reaches the section and every story stays available in the footer', async ({ page }) => {
  await page.goto('/projects')
  await expect(page).toHaveURL(/\/#projects$/)
  await expect(page.locator('#projects')).toBeInViewport()
  const links = page.locator('footer').getByRole('navigation', { name: 'Project stories' }).getByRole('link')
  await expect(links).toHaveCount(PROJECTS.length + 1)
  expect(await links.evaluateAll(items => items.map(item => item.getAttribute('href')))).toEqual(
    [...PROJECTS.map(project => '/projects/' + project.id), '/case-studies/data-alerts'],
  )
})

test('page metadata carries the site identity and correct authorship across routes', async ({ page }) => {
  await page.route('**/api/schedule/availability?*', route => route.fulfill({ json: { slots: {}, slotMinutes: 30 } }))
  for (const route of ['/', '/about', '/contact?intent=hiring', '/privacy']) {
    await page.goto(route)
    await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute('content', 'en_US')
    await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute('content', site.name + ' Portfolio')
    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href')
    const url = new URL(canonical!)
    expect(url.pathname).toBe(route.split('?')[0])
    expect(url.search).toBe('')
    if (site.exampleContent) {
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
      await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0)
    }
  }
})

test('each project has its own social card, accessible description and accurate publication status', async ({ page }) => {
  for (const project of PROJECTS) {
    const path = '/projects/' + project.id
    await page.goto(path)
    await expect(page.getByText(project.story.subtitle, { exact: true }).first()).toBeVisible()
    const alt = [project.title, project.story.subtitle, project.statusLabel].join(' · ')
    await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute('content', alt)
    await expect(page.locator('meta[name="twitter:image:alt"]')).toHaveAttribute('content', alt)
    const image = new URL((await page.locator('meta[property="og:image"]').getAttribute('content'))!)
    expect(image.pathname).toBe(path + '/opengraph-image')
    const response = await page.request.get(image.pathname)
    expect(response.status()).toBe(200)
    expect(response.headers()['content-type']).toMatch(/^image\/png/)
    const png = await response.body()
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630])
    if (site.exampleContent) {
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
      await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0)
    }
  }
  expect((await page.request.get('/projects/missing-story/opengraph-image')).status()).toBe(404)
})
