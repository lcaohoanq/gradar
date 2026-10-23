import { expect, test } from '@playwright/test'

for (const reducedMotion of ['reduce', 'no-preference'] as const) {
  test(`invitation text and actions are available without waiting with ${reducedMotion}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion })
    await page.goto('/invite/khiem')
    await expect(page.getByRole('heading', { name: 'Hello Khiêm,' })).toBeVisible()
    await expect(page.locator('.invitation-copy p')).not.toBeEmpty()
    await expect(page.getByRole('link', { name: 'Xác nhận tham dự' })).toBeVisible()
    await expect(page.locator('.cover-revealing-text')).toHaveCount(0)
  })
}
