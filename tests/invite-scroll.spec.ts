import { expect, test } from '@playwright/test'

test('one wheel step advances smoothly and momentum stays on the next section', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/invite/demo')
  const gallery = page.locator('.invite-page > .gallery')
  await expect(gallery).toBeAttached()
  await page.evaluate(() => document.fonts.ready)
  await page.mouse.move(1000, 600)
  const start = await page.evaluate(() => scrollY)
  await page.mouse.wheel(0, 100)
  await expect(page.locator('html')).toHaveClass(/invite-paging/)
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(start + 5)
  for (let i = 0; i < 4; i++) await page.mouse.wheel(0, 40)
  await expect(page.locator('html')).not.toHaveClass(/invite-paging/)
  await expect.poll(() => gallery.evaluate(el => Math.abs(el.getBoundingClientRect().top))).toBeLessThan(2)
  await page.waitForTimeout(200)
  await page.mouse.wheel(0, -100)
  await expect.poll(() => page.locator('.cover').evaluate(el => Math.abs(el.getBoundingClientRect().top))).toBeLessThan(2)
})

for (const [width, height] of [[320, 640], [390, 844], [768, 900], [1440, 900]]) {
test(`each section fits one screen at ${width}px and advances with one wheel step`, async ({ page }, testInfo) => {
  await page.setViewportSize({ width, height })
  await page.goto('/invite/demo')
  await page.locator('.invite-page').waitFor()
  await page.evaluate(() => document.fonts.ready)
  const sizes = await page.locator('.invite-page > *').evaluateAll(sections => sections.map(section => ({name: section.className, height: section.getBoundingClientRect().height, overflow: section.scrollHeight > section.clientHeight + 1})))
  expect(sizes.every(section => Math.abs(section.height - height) < 2 && !section.overflow), JSON.stringify(sizes)).toBe(true)
  const gallery = page.locator('.gallery')
  const slide = gallery.locator('[data-gallery-slide]').first()
  expect(await slide.evaluate(el => el.getBoundingClientRect().height)).toBeGreaterThan(height * 0.5)
  await expect(slide.locator('img')).toHaveCSS('object-fit', 'cover')
  if (width === 1440 || width === 320) {
    await gallery.evaluate(el => el.scrollIntoView({ behavior: 'instant' }))
    await slide.locator('img').evaluate(async (el) => { await (el as HTMLImageElement).decode() })
    await page.screenshot({ path: testInfo.outputPath('gallery.png') })
  }
  const rsvp = page.locator('.rsvp-preview')
  await rsvp.evaluate(el => el.scrollIntoView({ behavior: 'instant' }))
  await page.mouse.move(10, 300)
  await page.mouse.wheel(0, 100)
  await expect.poll(() => page.locator('.closing').evaluate(el => Math.abs(el.getBoundingClientRect().top))).toBeLessThan(2)
})
}

test('reduced motion uses native scrolling', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/invite/demo')
  await expect(page.locator('.invite-page')).toBeAttached()
  await page.mouse.move(10, 300)
  await page.mouse.wheel(0, 100)
  await expect(page.locator('html')).not.toHaveClass(/invite-paging/)
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollSnapType)).toBe('none')
})
