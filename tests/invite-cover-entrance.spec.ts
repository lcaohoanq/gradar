import { expect, test } from '@playwright/test'

for (const width of [390, 1440]) {
  test(`opening settles and only plays once per session at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto('/invite/demo', { waitUntil: 'domcontentloaded' })
    const cover = page.locator('.cover')
    await expect(cover).toHaveAttribute('data-cover-entrance', 'complete')
    await expect(cover.locator('.invitation-copy p')).toHaveCSS('opacity', '1')
    await expect(cover.locator('.cover-rsvp')).toHaveCSS('opacity', '1')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)

    await page.reload({ waitUntil: 'domcontentloaded' })
    await expect(cover.locator('.cover-rsvp')).toBeVisible()
    await expect(cover).not.toHaveAttribute('data-cover-entrance')
    await expect(cover.locator('.cover-title-line > span')).toHaveCSS('transform', 'none')
  })
}

test('keyboard focus makes the complete invitation available immediately', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/invite/demo', { waitUntil: 'domcontentloaded' })
  const cover = page.locator('.cover')
  await expect(cover).toHaveAttribute('data-cover-entrance', 'playing')
  const rsvp = cover.getByRole('link', { name: 'Xác nhận tham dự' })
  await rsvp.focus()
  await expect(rsvp).toBeFocused()
  await expect(rsvp).toHaveCSS('opacity', '1')
  await expect(cover).toHaveAttribute('data-cover-entrance', 'complete')
  await expect(cover.locator('.invitation-copy p')).toHaveCSS('opacity', '1')
})

test('reduced motion shows the cover in its final state', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/invite/demo')
  const cover = page.locator('.cover')
  await expect(cover.locator('.cover-rsvp')).toBeVisible()
  await expect(cover).not.toHaveAttribute('data-cover-entrance')
  await expect(cover.locator('.cover-title-line > span')).toHaveCSS('transform', 'none')
  await expect(cover.locator('.photo-frame')).toHaveCSS('clip-path', 'none')
})

test('opening a section link skips the cover entrance', async ({ page }) => {
  await page.goto('/invite/demo#rsvp')
  await expect(page.locator('.cover-rsvp')).toBeVisible()
  await expect(page.locator('.cover')).not.toHaveAttribute('data-cover-entrance')
  await expect(page.locator('.cover-title-line > span')).toHaveCSS('transform', 'none')
})

test('a failed cover photo does not block the invitation', async ({ page }) => {
  await page.route('**/photos/graduation-fit.png', route => route.abort())
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/invite/demo', { waitUntil: 'domcontentloaded' })
  await expect(page.locator('.cover .photo-fallback')).toBeVisible()
  await expect(page.locator('.cover')).toHaveAttribute('data-cover-entrance', 'complete')
  await expect(page.locator('.cover-rsvp')).toHaveCSS('opacity', '1')
})
