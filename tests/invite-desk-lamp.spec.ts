import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.route('**/rest/v1/rpc/**', route => route.fulfill({
    json: [{ status: null, party_size: 1, message: '', updated_at: null }],
  }))
})

test('writing works immediately and the lamp is optional', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/invite/viet?key=lamp-test')
  const section = page.locator('#rsvp')
  const paper = page.locator('.typewriter-paper-input')
  const lamp = page.getByRole('button', { name: 'Đèn bàn', exact: true })
  await expect(paper).toBeEnabled()
  await section.evaluate(el => el.scrollIntoView({ behavior: 'instant' }))
  await expect(section).toHaveAttribute('data-lamp-phase', 'ready')
  await lamp.click()
  await expect(lamp).toHaveAttribute('aria-pressed', 'false')
  await expect(paper).toBeEnabled()
  await paper.fill('Hoàng ơi, chúc mừng tốt nghiệp!')
  await expect(lamp).toHaveAttribute('aria-pressed', 'true')
  await lamp.click()
  await expect(paper).toBeEnabled()
  await expect(paper).toHaveValue('Hoàng ơi, chúc mừng tốt nghiệp!')
  await expect(page.locator('#paper-message-help')).toContainText('tùy bạn')
})

for (const [width, height] of [[1024, 768], [1280, 720], [1440, 650], [1920, 1080]]) {
  test(`the lit desk and RSVP controls fit at ${width} × ${height}`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height })
    await page.goto('/invite/viet?key=lamp-test')
    const section = page.locator('#rsvp')
    await section.evaluate(el => el.scrollIntoView({ behavior: 'instant' }))
    await expect(section).toHaveAttribute('data-lamp-phase', 'ready')
    await expect(page.locator('.typewriter-paper-input')).toBeInViewport({ ratio: 0.99 })
    await expect(page.getByRole('button', { name: 'Đèn bàn', exact: true })).toBeInViewport({ ratio: 0.99 })
    await expect(page.getByRole('button', { name: 'Gửi lời xác nhận' })).toBeInViewport({ ratio: 0.99 })
    await expect(page.locator('#paper-message-help')).toBeInViewport({ ratio: 0.99 })
    expect(await section.evaluate(el => el.scrollHeight <= el.clientHeight + 1)).toBe(true)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await page.screenshot({ path: testInfo.outputPath('desk-layout.png') })
  })
}

test('the illuminated editor submits its message through the existing RSVP form', async ({ page }) => {
  let payload: Record<string, unknown> | undefined
  await page.route('**/rest/v1/rpc/submit_guest_rsvp', route => {
    payload = route.request().postDataJSON()
    return route.fulfill({ json: [{ status: 'attending', party_size: 1, message: payload!.p_message, updated_at: '2026-10-23T00:00:00Z' }] })
  })
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/invite/viet?key=lamp-test')
  await page.locator('#rsvp').evaluate(el => el.scrollIntoView({ behavior: 'instant' }))
  const paper = page.locator('.typewriter-paper-input')
  await expect(paper).toBeEnabled()
  await paper.fill('Hẹn gặp Hoàng ở buổi lễ!')
  await page.getByRole('radio', { name: 'Mình sẽ đến', exact: true }).check()
  await page.getByRole('button', { name: 'Gửi lời xác nhận' }).click()
  await expect(page.locator('#rsvp-result')).toContainText('Hoàng đã nhận được lời hồi âm')
  expect(payload).toMatchObject({ p_slug: 'viet', p_access_token: 'lamp-test', p_status: 'attending', p_message: 'Hẹn gặp Hoàng ở buổi lễ!' })
})

test('reduced motion skips the entrance and enables writing', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/invite/viet?key=lamp-test')
  const section = page.locator('#rsvp')
  await section.evaluate(el => el.scrollIntoView({ behavior: 'instant' }))
  await expect(page.locator('.typewriter-paper-input')).toBeEnabled()
  await expect(section).toHaveAttribute('data-lamp-phase', 'ready')
  await expect(page.locator('.typewriter-paper-input')).toBeEnabled()
  await expect(page.locator('.message-typewriter-drawing')).toHaveCSS('animation-name', 'none')
  await expect(page.locator('.typewriter-entrance')).toHaveCSS('animation-name', 'none')
  await expect(page.locator('.desk-lamp-entrance')).toHaveCSS('animation-name', 'none')
})

test('mobile keeps the native message field without a lamp gate', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/invite/viet?key=lamp-test')
  const section = page.locator('#rsvp')
  await section.evaluate(el => el.scrollIntoView({ behavior: 'instant' }))
  await expect(section).not.toHaveClass(/rsvp-lamp-section/)
  await expect(page.getByRole('button', { name: 'Đèn bàn', exact: true })).toBeHidden()
  const message = page.locator('#rsvp-message')
  await expect(message).toBeEnabled()
  await message.fill('Hẹn gặp Hoàng nhé!')
  await expect(page.locator('.typewriter-paper-input')).toHaveValue('Hẹn gặp Hoàng nhé!')
  await page.screenshot({ path: testInfo.outputPath('mobile-message.png') })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})
