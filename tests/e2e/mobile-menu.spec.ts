import { site } from '../../src/config/site'
import { expect, test } from '@playwright/test'

// The phone navigation dialog (layout/Header/MobileMenu) at a phone viewport in
// Chromium. Focus containment and Escape handling are covered by the release
// matrix evidence; this spec keeps the links themselves under test.

test('mobile menu lists Home, Projects and About, links to contact, and Home works from a subpage', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/about', { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: /open menu/i }).click()

  const menu = page.getByRole('dialog', { name: 'Navigation menu' })
  await expect(menu).toBeVisible()
  if (site.exampleContent) {
    await expect(menu.locator('a[href*="your-handle"]')).toHaveCount(0)
  } else {
    const profiles = menu.getByRole('navigation', { name: 'Professional profiles' })
    await expect(profiles.getByRole('link')).toHaveText(['LinkedIn', 'GitHub'])
    await expect(profiles.getByRole('link').first()).toHaveAttribute('href', /^https:\/\/www\.linkedin\.com\//)
    await expect(profiles.getByRole('link').last()).toHaveAttribute('href', /^https:\/\/github\.com\//)
  }

  const visibleNavLabels = await menu.locator('nav[aria-label="Main navigation"] a').evaluateAll(links =>
    links.filter(link => { const rect = link.getBoundingClientRect(); return rect.width > 0 && rect.height > 0 }).map(link => link.textContent?.trim()))
  expect(visibleNavLabels).toEqual(['Home', 'Projects', 'About'])
  await expect(menu.getByRole('link', { name: 'About' })).toHaveAttribute('aria-current', 'page')
  await expect(menu.getByRole('link', { name: 'Let’s connect' })).toHaveAttribute('href', '/contact')
  await expect(menu.getByRole('link', { name: 'Home', exact: true })).toHaveAttribute('href', '/')
  await expect(menu.getByRole('link', { name: /Let’s connect/ })).toHaveCount(1)

  await menu.getByRole('link', { name: 'Home', exact: true }).click()
  await expect(page).toHaveURL(/\/$/)
  await expect(menu).toBeHidden()
})
