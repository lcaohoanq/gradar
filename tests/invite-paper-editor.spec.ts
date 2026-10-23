import { expect, test } from '@playwright/test'

const message = 'Chúc mừng Hoàng! Hẹn gặp tại buổi lễ 🎉'

test.beforeEach(async ({ page }) => {
  await page.route('**/rest/v1/rpc/**', route => route.fulfill({ json: [{ status: null, party_size: 1, message: '', updated_at: null }] }))
})

test('desktop paper accepts edits and preserves the message across mobile and tablet layouts', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/invite/viet?key=paper-test')
  const paper = page.getByRole('textbox', { name: 'Gửi Hoàng một lời nhắn trên giấy', exact: true })
  const mobile = page.locator('#rsvp-message')
  await page.locator('.rsvp-preview').evaluate(el => el.scrollIntoView({ behavior: 'instant' }))
  await page.getByRole('button', { name: 'Đèn bàn', exact: true }).click()
  await expect(paper).toBeEnabled()
  await expect(mobile).toBeHidden()
  await paper.click()
  await expect(paper).toBeFocused()
  await paper.fill(message)
  await expect(page.locator('[data-part="typewriter-lines"]')).toHaveText(message)
  await page.keyboard.press('End')
  await page.keyboard.type('!')
  await expect(paper).toHaveValue(message + '!')
  await expect(page.locator('.message-typewriter')).toHaveClass(/is-typing/)
  await page.locator('.rsvp-preview').screenshot({ path: testInfo.outputPath('desktop-paper.png') })
  for (const width of [390, 768, 1000]) {
    await page.setViewportSize({ width, height: 900 })
    await expect(paper).toBeHidden()
    await expect(mobile).toBeVisible()
    await expect(mobile).toHaveValue(message + '!')
  }
  await mobile.fill('Lời nhắn sửa trên tablet')
  await page.setViewportSize({ width: 1440, height: 900 })
  await expect(paper).toBeVisible()
  await expect(paper).toHaveValue('Lời nhắn sửa trên tablet')
  await expect(mobile).toBeHidden()
})

test('large touch tablet keeps the native form textarea', async ({ browser }) => {
  const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 1200, height: 900 } })
  const page = await context.newPage()
  await page.route('**/rest/v1/rpc/**', route => route.fulfill({ json: [{ status: null, party_size: 1, message: '', updated_at: null }] }))
  await page.goto('/invite/viet?key=tablet-test')
  await expect(page.locator('.typewriter-paper-input')).toBeHidden()
  await expect(page.locator('#rsvp-message')).toBeEnabled()
  await expect(page.locator('#rsvp-message')).toBeVisible()
  await page.locator('#rsvp-message').fill(message)
  await expect(page.locator('[data-part="typewriter-lines"]')).toHaveText(message)
  await context.close()
})
