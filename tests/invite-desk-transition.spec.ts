import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.route('**/rest/v1/rpc/**', route => route.fulfill({
    json: [{ status: null, party_size: 1, message: '', updated_at: null }],
  }))
  await page.setViewportSize({ width: 1440, height: 900 })
})

test('the background passes through warm dusk in both scroll directions without a section seam', async ({ page }, testInfo) => {
  await page.goto('/invite/viet?key=lamp-test')
  await page.evaluate(() => document.fonts.ready)
  const section = page.locator('#rsvp')
  const top = await section.evaluate(el => el.getBoundingClientRect().top + scrollY)
  await page.locator('html').evaluate(el => el.classList.add('invite-paging'))
  const pageRoot = page.locator('.invite-page')
  const colors: string[] = []
  for (const progress of [0, 0.25, 0.5, 0.75, 1, 0.75, 0.5, 0.25, 0]) {
    await page.evaluate(({ top, progress }) => scrollTo({ top: top - innerHeight * (1 - progress), behavior: 'instant' }), { top, progress })
    const expected = progress * progress * (3 - 2 * progress)
    await expect.poll(() => pageRoot.evaluate(el => Number((el as HTMLElement).style.getPropertyValue('--desk-presence')))).toBeCloseTo(expected, 3)
    colors.push(await pageRoot.evaluate(el => getComputedStyle(el).backgroundColor))
    await expect(section).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
    if (progress === 0.5) await page.screenshot({ path: testInfo.outputPath(`dusk-${colors.length}.png`) })
    if (colors.length < 5) await expect(section).toHaveAttribute('data-lamp-phase', 'waiting')
  }
  expect(colors[0]).toBe('rgb(247, 245, 240)')
  expect(colors[2]).toBe('rgb(146, 120, 94)')
  expect(colors[4]).toBe('rgb(11, 13, 14)')
  expect(colors.slice(5)).toEqual(colors.slice(0, 4).reverse())
  await expect(page.locator('html')).not.toHaveClass(/desk-lamp-active/)
  expect(await page.locator('#event-details').evaluate(el => Math.abs(el.getBoundingClientRect().top))).toBeLessThan(2)
})

test('wheel paging fades into the desk, then restores the light page and keeps the message', async ({ page }) => {
  await page.goto('/invite/viet?key=lamp-test')
  await page.evaluate(() => document.fonts.ready)
  const section = page.locator('#rsvp')
  const details = page.locator('#event-details')
  await details.evaluate(el => el.scrollIntoView({ behavior: 'instant' }))
  await page.mouse.move(10, 400)
  await page.mouse.wheel(0, 100)
  await expect(page.locator('html')).toHaveClass(/invite-paging/)
  await expect.poll(() => page.locator('.invite-page').evaluate(el => {
    const presence = Number((el as HTMLElement).style.getPropertyValue('--desk-presence'))
    return presence > 0.05 && presence < 0.95
  })).toBe(true)
  await expect(section).toHaveAttribute('data-lamp-phase', 'waiting')
  await expect.poll(() => section.evaluate(el => Math.abs(el.getBoundingClientRect().top))).toBeLessThan(2)
  await expect(section).toHaveAttribute('data-lamp-phase', 'off')
  await page.getByRole('button', { name: 'Đèn bàn', exact: true }).click()
  await expect(section).toHaveAttribute('data-lamp-phase', 'ready')
  await page.locator('.typewriter-paper-input').fill('Một lời nhắn còn ở đây.')
  await page.mouse.move(10, 400)
  await page.mouse.wheel(0, -100)
  await expect.poll(() => details.evaluate(el => Math.abs(el.getBoundingClientRect().top))).toBeLessThan(2)
  await expect(page.locator('.invite-page')).toHaveCSS('background-color', 'rgb(247, 245, 240)')
  await expect(details.locator('.event-content')).toHaveCSS('opacity', '1')
  await page.waitForTimeout(200)
  await page.mouse.wheel(0, 100)
  await expect.poll(() => section.evaluate(el => Math.abs(el.getBoundingClientRect().top))).toBeLessThan(2)
  await expect(section).toHaveAttribute('data-lamp-phase', 'ready')
  await expect(page.locator('.typewriter-paper-input')).toHaveValue('Một lời nhắn còn ở đây.')
})

test('leaving towards the closing page also restores the cream background', async ({ page }) => {
  await page.goto('/invite/viet?key=lamp-test')
  await page.locator('#rsvp').evaluate(el => el.scrollIntoView({ behavior: 'instant' }))
  await expect(page.locator('#rsvp')).toHaveAttribute('data-lamp-phase', 'off')
  await page.mouse.move(10, 400)
  await page.mouse.wheel(0, 100)
  await expect.poll(() => page.locator('.closing').evaluate(el => Math.abs(el.getBoundingClientRect().top))).toBeLessThan(2)
  await expect(page.locator('.invite-page')).toHaveCSS('background-color', 'rgb(247, 245, 240)')
  await expect(page.locator('html')).not.toHaveClass(/desk-lamp-active/)
})

test('reduced motion skips the dusk fade and keeps neighbouring content untransformed', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/invite/viet?key=lamp-test')
  await page.locator('#rsvp').evaluate(el => el.scrollIntoView({ behavior: 'instant' }))
  await expect(page.locator('#rsvp')).toHaveAttribute('data-lamp-phase', 'off')
  await expect(page.locator('.typewriter-paper-input')).toBeDisabled()
  await expect(page.locator('#event-details .event-content')).toHaveCSS('transform', 'none')
  await expect(page.locator('.invite-page')).toHaveCSS('background-color', 'rgb(11, 13, 14)')
})
