import { expect, test } from '@playwright/test'
import { galleryUrls, keepGalleryOrder } from './helpers/gallery'

test('post actions work and caption scrolling does not advance photos', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 1440, height: 900 })
  await keepGalleryOrder(page)
  await page.route('**/rest/v1/rpc/get_gallery_captions', route => route.fulfill({ json: [{
    file_path: galleryUrls[0].slice('/gallery/'.length), caption: 'Một ngày cùng những người bạn. '.repeat(16),
  }] }))
  await page.goto('/invite/demo')
  await page.locator('#gallery').evaluate(el => el.scrollIntoView({ behavior: 'instant' }))
  await page.locator('[data-gallery-card][data-active]').click()
  const viewer = page.getByRole('dialog', { name: 'Xem toàn bộ ảnh' })
  await expect(viewer.locator('.gallery-post-header strong')).toHaveText('lcaohoanq')
  await expect(viewer.locator('.gallery-post-caption-row strong')).toHaveText('lcaohoanq')
  const like = viewer.getByRole('button', { name: 'Thích ảnh', exact: true })
  await like.click()
  await expect(like).toHaveAttribute('aria-pressed', 'true')
  await expect(viewer.locator('.gallery-post-like-status')).toHaveText('Bạn đã thích ảnh này')
  await viewer.getByRole('button', { name: 'Ảnh tiếp theo', exact: true }).click()
  await expect(like).toHaveAttribute('aria-pressed', 'false')
  await viewer.getByRole('button', { name: 'Ảnh trước', exact: true }).click()
  await expect(like).toHaveAttribute('aria-pressed', 'true')
  await viewer.locator('.gallery-post-story').dispatchEvent('wheel', { deltaY: 100 })
  await expect(viewer.locator('img')).toHaveAttribute('src', galleryUrls[0])
  await expect(viewer.getByRole('link', { name: 'Tải ảnh về máy' })).toHaveAttribute('href', galleryUrls[0])
  await viewer.getByRole('button', { name: 'Viết lời nhắn cho Hoàng', exact: true }).click()
  await expect(viewer).toHaveCount(0)
  await expect.poll(() => page.locator('#rsvp').evaluate(el => Math.abs(el.getBoundingClientRect().top))).toBeLessThan(2)
})
