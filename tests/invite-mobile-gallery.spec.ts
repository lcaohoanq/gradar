import { expect, test } from '@playwright/test'
import { galleryUrls, keepGalleryOrder } from './helpers/gallery'

test('touch gallery uses horizontal swipes and leaves vertical scrolling to the page', async ({ browser }) => {
  const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } })
  const page = await context.newPage()
  await keepGalleryOrder(page)
  await page.goto('/invite/demo')
  const gallery = page.locator('#gallery')
  await gallery.evaluate(el => el.scrollIntoView({ behavior: 'instant' }))
  const active = gallery.locator('[data-gallery-card][data-active]')
  await expect(active).toHaveCSS('touch-action', 'pan-y pinch-zoom')
  await page.waitForTimeout(3300)
  await expect(active.locator('img')).toHaveAttribute('src', galleryUrls[0])
  await gallery.getByRole('button', { name: 'Ảnh tiếp theo' }).click()
  await expect(active.locator('img')).toHaveAttribute('src', galleryUrls[1])
  await gallery.getByRole('button', { name: 'Ảnh trước' }).click()
  await expect(active.locator('img')).toHaveAttribute('src', galleryUrls[0])
  const session = await context.newCDPSession(page)
  const frame = await active.boundingBox()
  const y = frame!.y + frame!.height / 2
  await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 310, y }] })
  for (const x of [260, 200, 140, 80]) {
    await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] })
  }
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await expect(active.locator('img')).toHaveAttribute('src', galleryUrls[1])
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await page.waitForTimeout(300)
  const before = await page.evaluate(() => scrollY)
  await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 190, y }] })
  for (const offset of [30, 65, 100, 150]) {
    await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 190, y: y - offset }] })
  }
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(before + 50)
  await expect(active.locator('img')).toHaveAttribute('src', galleryUrls[1])
  await expect(page.locator('html')).not.toHaveClass(/invite-paging/)
  await context.close()
})
