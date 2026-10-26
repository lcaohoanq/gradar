import { expect, test } from '@playwright/test'

for (const width of [320, 390, 1440]) {
  test(`Vietnamese title uses the same local font for every glyph at ${width}px`, async ({ page, context }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.route(/https:\/\/fonts\.(googleapis|gstatic)\.com\//, route => route.abort())
    await page.goto('/invite/demo')
    const title = page.locator('#cover-title')
    await expect(title).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    const session = await context.newCDPSession(page)
    await session.send('DOM.enable')
    await session.send('CSS.enable')
    const { root } = await session.send('DOM.getDocument')
    for (const selector of ['#cover-title .cover-title-line > span', '#cover-title em']) {
      const { nodeId } = await session.send('DOM.querySelector', { nodeId: root.nodeId, selector })
      const { fonts } = await session.send('CSS.getPlatformFontsForNode', { nodeId })
      expect(fonts.length).toBeGreaterThan(0)
      for (const font of fonts) {
        expect(font.familyName).toBe('Source Serif 4')
        expect(font.isCustomFont).toBe(true)
      }
    }
    await expect(title.locator('em')).toHaveCSS('font-style', 'italic')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await title.screenshot({ path: `/tmp/gradar-title-${width}.png` })
  })
}
