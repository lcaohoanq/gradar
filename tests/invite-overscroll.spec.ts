import { expect, test } from '@playwright/test'

test('scrolling above the initial strip keeps the page at its starting position', async ({ page }) => {
  await page.goto('/invite/demo')
  await expect(page.locator('.cover-intro')).toBeVisible()
  await page.mouse.wheel(0, -500)
  await expect.poll(() => page.locator('.cover-intro').evaluate(el => Math.abs(el.getBoundingClientRect().top))).toBeLessThan(2)
  await expect(page.locator('.cover-intro')).toBeInViewport({ ratio: 1 })
})

test('reduced motion keeps invitation and link paused until the cover is reached', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/invite/demo')
  const link = page.locator('.cover-link')
  await expect(link).toHaveCSS('opacity', '0')
  await expect(link).toHaveAttribute('tabindex', '-1')
  await page.locator('.cover').evaluate(el => el.scrollIntoView({ behavior: 'instant' }))
  await expect(link).toHaveCSS('opacity', '1')
  await expect(link).not.toHaveAttribute('tabindex', '-1')
})
