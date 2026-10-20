import { expect, test } from '@playwright/test'

test('gallery titles enter in order from opposite sides and replay without horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 })
  await page.goto('/invite/demo')
  const gallery = page.locator('#gallery')
  const left = page.locator('.gallery-title > span')
  const right = page.locator('.gallery-title > em')
  for (let visit = 0; visit < 2; visit++) {
    await expect(left).toHaveCSS('opacity', '0')
    await expect(right).toHaveCSS('opacity', '0')
    await gallery.evaluate(el => el.scrollIntoView({ behavior: 'instant' }))
    await expect.poll(async () => {
      const positions = await page.locator('.gallery-title > *').evaluateAll(elements => elements.map(el => new DOMMatrixReadOnly(getComputedStyle(el).transform).m41))
      return positions[0] > -24 && positions[0] < 0 && positions[1] === 24
    }).toBe(true)
    await expect(right).toHaveCSS('opacity', '0')
    const overflow = await page.evaluate(() => ({
      width: innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      elements: Array.from(document.querySelectorAll('body *')).filter(el => el.getBoundingClientRect().right > innerWidth + 1).slice(0, 8).map(el => ({ className: el.className, right: el.getBoundingClientRect().right })),
    }))
    expect(overflow.scrollWidth, JSON.stringify(overflow)).toBeLessThanOrEqual(overflow.width)
    await expect(left).toHaveCSS('transform', 'none')
    await expect(left).toHaveCSS('opacity', '1')
    await expect.poll(() => right.evaluate(el => {
      const x = new DOMMatrixReadOnly(getComputedStyle(el).transform).m41
      return x > 0 && x < 24
    })).toBe(true)
    await expect(right).toHaveCSS('transform', 'none')
    await expect(right).toHaveCSS('opacity', '1')
    await page.locator('#home').evaluate(el => el.scrollIntoView({ behavior: 'instant' }))
  }
})

test('gallery titles stay still with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/invite/demo')
  await page.locator('#gallery').evaluate(el => el.scrollIntoView({ behavior: 'instant' }))
  for (const title of await page.locator('.gallery-title > *').all()) {
    await expect(title).toHaveCSS('opacity', '1')
    await expect(title).toHaveCSS('transform', 'none')
  }
})
