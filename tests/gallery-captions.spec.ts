import { expect, test } from '@playwright/test'
import { galleryUrls, keepGalleryOrder } from './helpers/gallery'

const rpc = '**/rest/v1/rpc/'
const file = galleryUrls[0].slice('/gallery/'.length)

test('admin saves, reloads, and clears a caption; gallery follows the same file', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await keepGalleryOrder(page)
  let caption = ''
  await page.route(`${rpc}*`, async route => {
    const method = route.request().url().split('/').pop()
    if (method === 'get_rsvp_dashboard') return route.fulfill({ json: [] })
    if (method === 'set_gallery_caption') {
      expect(route.request().postDataJSON()).toEqual({
        p_access_token: 'admin-test', p_file_path: file, p_caption: caption ? '' : 'Ngày tốt nghiệp ❤️\n<script>kỷ niệm</script>',
      })
      caption = route.request().postDataJSON().p_caption
      return route.fulfill({ json: [{ file_path: file, caption }] })
    }
    return route.fulfill({ json: caption ? [{ file_path: file, caption }] : [] })
  })
  await page.goto('/admin/rsvp?key=admin-test')
  await page.getByRole('link', { name: 'Quản trị ảnh' }).click()
  await expect(page).toHaveURL(/\/admin\/photos\?key=admin-test/)
  const editor = page.locator('.photo-editor').first()
  await expect(editor.locator('img')).toHaveAttribute('src', galleryUrls[0])
  await editor.getByLabel('Caption', { exact: true }).fill('Ngày tốt nghiệp ❤️\n<script>kỷ niệm</script>')
  await editor.getByRole('button', { name: 'Lưu caption' }).click()
  await expect(editor.getByRole('status')).toHaveText('Đã lưu caption.')
  await page.reload()
  await expect(editor.getByLabel('Caption', { exact: true })).toHaveValue(caption)
  await page.goto('/invite/demo')
  const gallery = page.locator('#gallery')
  await gallery.scrollIntoViewIfNeeded()
  await expect(gallery.locator('.memory-gallery-caption')).toHaveText(caption)
  await gallery.locator('[data-gallery-card][data-active]').click()
  const viewer = page.getByRole('dialog')
  await expect(viewer.locator('img')).toHaveAttribute('src', galleryUrls[0])
  await expect(viewer.locator('figcaption')).toHaveText(caption)
  await expect(viewer.locator('script')).toHaveCount(0)
  await viewer.screenshot({ path: '/tmp/gradar-caption-viewer.png' })
  await page.keyboard.press('ArrowRight')
  await expect(viewer.locator('figcaption')).toHaveCount(0)
  await page.keyboard.press('ArrowLeft')
  await expect(viewer.locator('figcaption')).toHaveText(caption)
  await page.goto('/admin/photos?key=admin-test')
  await editor.getByLabel('Caption', { exact: true }).fill('')
  await editor.getByRole('button', { name: 'Lưu caption' }).click()
  await expect(editor.getByRole('status')).toBeVisible()
  await page.reload()
  await expect(editor.getByLabel('Caption', { exact: true })).toHaveValue('')
})

test('failed saves retain drafts and fit mobile screens', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await page.route(`${rpc}*`, route => route.fulfill(route.request().url().endsWith('set_gallery_caption')
    ? { status: 403, json: {} } : { json: [] }))
  await page.goto('/admin/photos?key=admin-test')
  const editor = page.locator('.photo-editor').first()
  await editor.getByLabel('Caption', { exact: true }).fill('Những người bạn của mình')
  await editor.getByRole('button', { name: 'Lưu caption' }).click()
  await expect(editor.getByRole('alert')).toContainText('Chưa lưu được')
  await expect(editor.getByLabel('Caption', { exact: true })).toHaveValue('Những người bạn của mình')
  await expect(editor.getByRole('button', { name: 'Lưu caption' })).toBeEnabled()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.screenshot({ path: '/tmp/gradar-caption-admin-mobile.png' })
})

test('missing and invalid admin keys do not open the editor; public gallery survives caption failures', async ({ page }) => {
  await page.route(`${rpc}*`, route => route.fulfill({ status: 403, json: {} }))
  await page.goto('/admin/photos')
  await expect(page.getByText('Hãy mở từ trang RSVP', { exact: false })).toBeVisible()
  await expect(page.locator('.photo-editor')).toHaveCount(0)
  await page.goto('/admin/photos?key=wrong')
  await expect(page.getByRole('alert')).toContainText('Chưa thể tải quản trị ảnh')
  await expect(page.locator('.photo-editor')).toHaveCount(0)
  await page.goto('/invite/demo')
  await expect(page.locator('#gallery [data-gallery-card][data-active] img')).toHaveAttribute('src', /gallery/)
})
