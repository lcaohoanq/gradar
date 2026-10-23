import { expect, test } from '@playwright/test'
import { galleryUrls, keepGalleryOrder } from './helpers/gallery'

for (const [width, height] of [[1440, 900], [390, 844], [844, 390]]) {
  test(`gallery keeps its layout with mixed captions and opens the viewer at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await keepGalleryOrder(page)
    await page.route('**/rest/v1/rpc/get_gallery_captions', route => route.fulfill({ json: [
      { file_path: galleryUrls[0].slice('/gallery/'.length), caption: 'Một ngày đáng nhớ' },
      { file_path: galleryUrls[2].slice('/gallery/'.length), caption: 'Một kỷ niệm thật dài. '.repeat(22) },
    ] }))
    await page.goto('/invite/demo')
    await page.evaluate(() => document.fonts.ready)
    const gallery = page.locator('#gallery')
    await gallery.evaluate(el => el.scrollIntoView({ behavior: 'instant' }))
    const caption = gallery.locator('.memory-gallery-caption')
    await expect(caption).toHaveText('Một ngày đáng nhớ')
    const geometry = () => gallery.evaluate(el => {
      const rect = (selector: string) => {
        const bounds = el.querySelector(selector)!.getBoundingClientRect()
        return { y: bounds.y, height: bounds.height }
      }
      return { stack: rect('.memory-gallery-stack'), caption: rect('.memory-gallery-caption'), controls: rect('.memory-gallery-controls') }
    })
    const initial = await geometry()
    for (const expected of ['', 'Một kỷ niệm thật dài. '.repeat(22).trim()]) {
      await gallery.getByRole('button', { name: 'Ảnh tiếp theo' }).click()
      await expect(caption).toHaveText(expected)
      expect(await geometry()).toEqual(initial)
    }
    const beforeScroll = await page.evaluate(() => scrollY)
    await gallery.locator('[data-gallery-card][data-active]').click()
    const viewer = page.getByRole('dialog', { name: 'Xem toàn bộ ảnh' })
    await expect(viewer).toBeVisible()
    await expect(viewer.locator('img')).toHaveAttribute('src', galleryUrls[2])
    const post = viewer.locator('.gallery-viewer-post')
    const initialPost = await post.boundingBox()
    await expect(viewer.locator('.gallery-post-header')).toContainText('Lưu Cao Hoàng')
    await viewer.getByRole('button', { name: 'Ảnh tiếp theo' }).click()
    await expect(viewer.locator('img')).toHaveAttribute('src', galleryUrls[3])
    expect(await post.boundingBox()).toEqual(initialPost)
    expect(await page.evaluate(() => scrollY)).toBe(beforeScroll)
    await page.keyboard.press('Escape')
    await expect(viewer).toHaveCount(0)
    await expect(gallery.locator('[data-gallery-card][data-active]')).toBeFocused()
    expect(await geometry()).toEqual(initial)
    // Opening again catches stale close events from the previous dialog instance.
    await gallery.locator('[data-gallery-card][data-active]').press('Enter')
    await expect(viewer).toBeVisible()
    await viewer.getByRole('button', { name: 'Đóng ảnh' }).click()
    await expect(viewer).toHaveCount(0)
  })
}
