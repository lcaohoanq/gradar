import { expect, test } from '@playwright/test'
import { galleryUrls, keepGalleryOrder } from './helpers/gallery'

for (const width of [1440, 390]) {
  for (const dismiss of ['button', 'escape', 'backdrop']) {
    test(`viewer fades in and finishes its exit before closing via ${dismiss} at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.emulateMedia({ reducedMotion: 'no-preference' })
      await keepGalleryOrder(page)
      await page.route('**/rest/v1/rpc/get_gallery_captions', route => route.fulfill({ json: [{ file_path: galleryUrls[0].slice('/gallery/'.length), caption: 'Một kỷ niệm cùng những người bạn.' }] }))
      await page.goto('/invite/demo')
      const gallery = page.locator('#gallery')
      await gallery.evaluate(el => el.scrollIntoView({ behavior: 'instant' }))
      const active = gallery.locator('[data-gallery-card][data-active]')
      await active.click()
      const viewer = page.getByRole('dialog', { name: 'Xem toàn bộ ảnh' })
      await expect(viewer).toBeVisible()
      await expect(viewer).toHaveCSS('opacity', '1')
      await expect(viewer.locator('figure')).toHaveCSS('transform', 'none')
      await viewer.locator('img').click()
      await viewer.locator('.gallery-post-header').click()
      await expect(viewer).toHaveAttribute('data-state', 'open')
      expect(await viewer.evaluate(el => getComputedStyle(el, '::backdrop').backdropFilter)).toBe('blur(20px)')
      if (dismiss === 'button') await page.screenshot({ path: `/tmp/gradar-post-${width}.png` })
      const beforeScroll = await page.evaluate(() => scrollY)
      if (dismiss === 'button') await viewer.getByRole('button', { name: 'Đóng ảnh' }).click()
      else if (dismiss === 'escape') await page.keyboard.press('Escape')
      else await viewer.click({ position: { x: 4, y: 100 } })
      await expect(viewer).toHaveAttribute('data-state', 'closing')
      expect(await viewer.evaluate(el => (el as HTMLDialogElement).open)).toBe(true)
      await expect.poll(() => viewer.evaluate(el => Number(getComputedStyle(el).opacity))).toBeLessThan(1)
      await expect(viewer).toHaveCount(0)
      await expect(active).toBeFocused()
      expect(await page.evaluate(() => scrollY)).toBe(beforeScroll)
      // Reopening also exercises StrictMode effect replay on the dev server.
      await active.press('Enter')
      await expect(viewer).toHaveCSS('opacity', '1')
      await page.keyboard.press('Escape')
      await expect(viewer).toHaveCount(0)
    })
  }
}
