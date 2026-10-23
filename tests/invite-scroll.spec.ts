import { expect, test } from '@playwright/test'

test('one wheel step advances smoothly and momentum stays on the next section', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/invite/demo')
  await page.locator('.cover').evaluate(el => el.scrollIntoView({ behavior: 'instant' }))
  const note = page.locator('.invite-page > .personal-note')
  await expect(note).toBeAttached()
  await page.evaluate(() => document.fonts.ready)
  await page.mouse.move(10, 600)
  const start = await page.evaluate(() => scrollY)
  await page.mouse.wheel(0, 100)
  await expect(page.locator('html')).toHaveClass(/invite-paging/)
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(start + 5)
  for (let i = 0; i < 4; i++) await page.mouse.wheel(0, 40)
  await expect(page.locator('html')).not.toHaveClass(/invite-paging/)
  await expect.poll(() => note.evaluate(el => Math.abs(el.getBoundingClientRect().top))).toBeLessThan(2)
  await page.waitForTimeout(200)
  await page.mouse.wheel(0, 100)
  await expect.poll(() => page.locator('.gallery').evaluate(el => Math.abs(el.getBoundingClientRect().top))).toBeLessThan(2)
  await page.waitForTimeout(200)
  await page.mouse.wheel(0, -100)
  await expect.poll(() => note.evaluate(el => Math.abs(el.getBoundingClientRect().top))).toBeLessThan(2)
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
  expect(sizes.every(section => Math.abs(section.height - (section.name === 'cover-intro' ? Math.min(160, height * 0.18) : height)) < 2 && !section.overflow), JSON.stringify(sizes)).toBe(true)
  const gallery = page.locator('.gallery')
  const slide = gallery.locator('[data-gallery-card][data-active]')
  const frame = await slide.boundingBox()
  const ratio = await slide.locator('img').evaluate(el => (el as HTMLImageElement).naturalWidth / (el as HTMLImageElement).naturalHeight)
  expect(frame!.width / frame!.height).toBeCloseTo(ratio, 1)
  await expect(slide.locator('img')).toHaveCSS('height', `${frame!.height}px`)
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

test('closing title, thank-you and signature slide up in order and replay when revisited', async ({ page }) => {
  await page.goto('/invite/demo')
  const closing = page.locator('.closing')
  const parts = closing.locator('.closing-content > *')
  const title = parts.nth(0)
  const note = parts.nth(1)
  const signature = parts.nth(2)
  for (const part of [title, note, signature]) await expect(part).toHaveCSS('opacity', '0')
  for (let visit = 0; visit < 2; visit++) {
    await closing.evaluate(el => el.scrollIntoView({ behavior: 'instant' }))
    await expect.poll(() => title.evaluate(el => {
      const style = getComputedStyle(el)
      const y = new DOMMatrixReadOnly(style.transform).m42
      return y > 0 && y < 60 && Number(style.opacity) > 0
    })).toBe(true)
    await expect(note).toHaveCSS('opacity', '0')
    await expect(signature).toHaveCSS('opacity', '0')
    await expect(title).toHaveCSS('transform', 'none')
    await expect(signature).toHaveCSS('opacity', '0')
    await expect(note).toHaveCSS('transform', 'none')
    await expect(signature).toHaveCSS('transform', 'none')
    for (const part of [title, note, signature]) await expect(part).toHaveCSS('opacity', '1')
    await page.locator('.rsvp-preview').evaluate(el => el.scrollIntoView({ behavior: 'instant' }))
    for (const part of [title, note, signature]) await expect(part).toHaveCSS('opacity', '0')
  }
})

test('closing content stays visible without animation for reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/invite/demo')
  const parts = page.locator('.closing-content > *')
  await page.locator('.closing').evaluate(el => el.scrollIntoView({ behavior: 'instant' }))
  for (const part of await parts.all()) {
    await expect(part).toHaveCSS('opacity', '1')
    await expect(part).toHaveCSS('transform', 'none')
  }
})

for (const width of [320, 1440]) {
  test(`cover navigation opens the matching section at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/invite/demo')
    await page.locator('.cover').evaluate(el => el.scrollIntoView({ behavior: 'instant' }))
    const navigation = page.getByRole('navigation', { name: 'Main navigation' })
    await expect(navigation).toBeVisible()
    for (const [label, target] of [['Gallery', '#gallery'], ['Info', '#event-details'], ['Message', '#rsvp'], ['Home', '#home']]) {
      await navigation.getByRole('link', { name: label, exact: true }).click()
      await expect.poll(() => page.locator(target).evaluate(el => Math.abs(el.getBoundingClientRect().top))).toBeLessThan(2)
      await expect(page).toHaveURL(new RegExp(`${target}$`))
      await expect(page.locator('html')).not.toHaveClass(/tst-section-transition/)
      await expect(navigation).toBeInViewport()
      await expect(navigation.getByRole('link', { name: label, exact: true })).toHaveAttribute('aria-current', 'page')
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  })
}

test('header navigation runs the tilt and slide animations and keeps the destination stable', async ({ page }) => {
  await page.goto('/invite/demo')
  await page.locator('.cover').evaluate(el => el.scrollIntoView({ behavior: 'instant' }))
  await page.getByRole('link', { name: 'Gallery', exact: true }).click()
  await expect(page.locator('html')).toHaveClass(/tst-section-transition/)
  await expect.poll(() => page.evaluate(() => document.getAnimations().filter(animation => animation instanceof CSSAnimation).map(animation => (animation as CSSAnimation).animationName))).toEqual(expect.arrayContaining(['page-out', 'page-in']))
  await page.mouse.wheel(0, 100)
  await expect(page.locator('html')).not.toHaveClass(/tst-section-transition/)
  await expect.poll(() => page.locator('#gallery').evaluate(el => Math.abs(el.getBoundingClientRect().top))).toBeLessThan(2)
})

for (const fallback of ['reduced motion', 'unsupported browser']) {
  test(`header links still work with ${fallback}`, async ({ page }) => {
    if (fallback === 'reduced motion') await page.emulateMedia({ reducedMotion: 'reduce' })
    else await page.addInitScript(() => { Reflect.deleteProperty(Document.prototype, 'startViewTransition') })
    await page.goto('/invite/demo')
    await page.locator('.cover').evaluate(el => el.scrollIntoView({ behavior: 'instant' }))
    await page.getByRole('link', { name: 'Info', exact: true }).click()
    await expect.poll(() => page.locator('#event-details').evaluate(el => Math.abs(el.getBoundingClientRect().top))).toBeLessThan(2)
    await expect(page.locator('html')).not.toHaveClass(/tst-section-transition/)
    await expect(page).toHaveURL(/#event-details$/)
  })
}
