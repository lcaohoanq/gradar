import { expect, test } from '@playwright/test'

test('scrolling above the invitation keeps the page at its starting position', async ({ page }) => {
  await page.goto('/invite/demo')
  await expect(page.locator('.cover')).toBeVisible()
  await page.mouse.wheel(0, -500)
  await expect.poll(() => page.locator('.cover').evaluate(el => Math.abs(el.getBoundingClientRect().top))).toBeLessThan(2)
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
})

test('reduced motion shows invitation actions immediately', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/invite/demo')
  await expect(page.getByRole('link', { name: 'Xác nhận tham dự' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Gửi Bạn Mẫu,' })).toBeVisible()
})
