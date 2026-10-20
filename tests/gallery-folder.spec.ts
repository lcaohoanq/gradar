import { expect, test } from '@playwright/test'
import { galleryUrls } from './helpers/gallery'

test('folder photos load once per cycle and reshuffle on reload', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const readCycle = async () => {
    const gallery = page.locator('#gallery')
    await gallery.evaluate(el => el.scrollIntoView({ behavior: 'instant' }))
    await gallery.locator('[data-infinite-gallery]').focus()
    const active = gallery.locator('[data-gallery-card][data-active] img')
    const urls: string[] = []
    for (let i = 0; i < galleryUrls.length; i++) {
      await active.evaluate(image => (image as HTMLImageElement).decode())
      urls.push((await active.getAttribute('src'))!)
      await page.keyboard.press('ArrowDown')
    }
    expect([...urls].sort()).toEqual(galleryUrls)
    await expect(active).toHaveAttribute('src', urls[0])
    await gallery.locator('[data-gallery-card][data-active]').click()
    const viewer = page.getByRole('dialog', { name: 'Xem toàn bộ ảnh' })
    await expect(viewer.locator('img')).toHaveAttribute('src', urls[0])
    await page.keyboard.press('ArrowRight')
    await expect(viewer.locator('img')).toHaveAttribute('src', urls[1])
    await page.keyboard.press('Escape')
    await expect(active).toHaveAttribute('src', urls[1])
    return urls
  }

  await page.goto('/invite/demo')
  const first = await readCycle()
  await page.reload()
  expect(await readCycle()).not.toEqual(first)
})
