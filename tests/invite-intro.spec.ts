import { expect, test } from '@playwright/test'

for (const [width, height] of [[320, 640], [390, 844], [768, 900], [1440, 900]]) {
  test(`invitation essentials are grouped in the opening section at ${width}px`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height })
    await page.goto('/invite/khiem')
    const cover = page.locator('.cover')
    await expect(cover.getByRole('heading', { level: 1 })).toHaveText('Hẹn bạn ởlễ tốt nghiệp.')
    await expect(cover.getByText('Lưu Cao Hoàng · Đại học FPT HCM')).toBeVisible()
    await expect(cover.locator('#event-details')).toContainText('07/11/2026 · 09h00–12h00')
    await expect(cover.locator('#event-details')).toContainText('FPT University HCMC')
    await expect(cover.getByRole('link', { name: 'Thêm vào lịch' })).toHaveAttribute('href', /calendar.google.com/)
    await expect(cover.getByRole('link', { name: 'Xem đường đi' })).toHaveAttribute('href', /maps.app.goo.gl/)
    await expect(page.locator('.personal-note, .cover-intro, .invite-page > .event-details')).toHaveCount(0)
    await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeInViewport()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await cover.screenshot({ path: testInfo.outputPath('opening.png') })
    await cover.getByRole('link', { name: 'Xác nhận tham dự' }).click()
    await expect(page).toHaveURL(/#rsvp$/)
    await expect(page.getByRole('button', { name: 'Gửi lời xác nhận' })).toBeInViewport()
  })
}
