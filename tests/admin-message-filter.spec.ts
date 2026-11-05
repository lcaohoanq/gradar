import { test, expect } from '@playwright/test'

test('admin filters messages without changing RSVP totals', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.route('https://tnzqawyybncszatyxfqc.supabase.co/rest/v1/rpc/*', (route) => route.fulfill({
    json: route.request().url().endsWith('get_rsvp_dashboard') ? [
      { guest_slug: 'an', display_name: 'An', status: 'attending', party_size: 1, message: 'Chúc mừng Hoàng!', updated_at: null, responded_at: null },
      { guest_slug: 'binh', display_name: 'Bình', status: null, party_size: null, message: null, updated_at: null, responded_at: null },
      { guest_slug: 'chi', display_name: 'Chi', status: 'declined', party_size: 1, message: '  \n ', updated_at: null, responded_at: null },
    ] : [],
  }))
  await page.goto('/admin/rsvp?key=admin-test')
  const table = page.getByRole('table')
  const filter = page.getByLabel('Lọc lời nhắn')
  await expect(table.getByRole('rowheader')).toHaveCount(1)
  await expect(table).toContainText('Chúc mừng Hoàng!')
  await expect(page.locator('.dashboard-message-filter').getByRole('status')).toHaveText('Hiển thị 1 / 3 khách')
  await filter.selectOption('without-message')
  await expect(table.getByRole('rowheader')).toHaveCount(2)
  await expect(table).toContainText('Bình')
  await expect(table).toContainText('Chi')
  await filter.selectOption('all')
  await expect(table.getByRole('rowheader')).toHaveCount(3)
  await expect(page.locator('.dashboard-summary article').first()).toContainText('3')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await filter.selectOption('with-message')
  await page.getByRole('button', { name: 'Làm mới' }).click()
  await expect(filter).toHaveValue('with-message')
  await expect(table.getByRole('rowheader')).toHaveCount(1)
})
