import { readdirSync } from 'node:fs'
import path from 'node:path'
import type { Page } from '@playwright/test'

export const galleryUrls = readdirSync('public/gallery', { recursive: true, withFileTypes: true })
  .filter(entry => entry.isFile() && /\.(avif|gif|jpe?g|png|webp)$/i.test(entry.name))
  .map(entry => path.relative('public/gallery', path.join(entry.parentPath, entry.name)))
  .map(file => `/gallery/${file.split(path.sep).map(encodeURIComponent).join('/').replace(/%2C/gi, ',')}`)
  .sort()

// Existing gesture tests need a stable order; shuffle behavior has its own test.
export async function keepGalleryOrder(page: Page) {
  await page.addInitScript(() => { Math.random = () => 0.999999 })
}
