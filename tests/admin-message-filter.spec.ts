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

test('admin combines status and message filters and keeps them on refresh', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.route('https://tnzqawyybncszatyxfqc.supabase.co/rest/v1/rpc/*', (route) => route.fulfill({
    json: route.request().url().endsWith('get_rsvp_dashboard') ? [
      { guest_slug: 'an', display_name: 'An', status: 'attending', message: 'Chúc mừng!', updated_at: null, responded_at: null },
      { guest_slug: 'binh', display_name: 'Bình', status: null, message: null, updated_at: null, responded_at: null },
      { guest_slug: 'chi', display_name: 'Chi', status: 'declined', message: '', updated_at: null, responded_at: null },
      { guest_slug: 'dung', display_name: 'Dung', status: 'maybe', message: 'Để mình xem nhé', updated_at: null, responded_at: null },
    ] : [],
  }))
  await page.goto('/admin/rsvp?key=admin-test')
  const table = page.getByRole('table')
  const statusFilter = page.getByLabel('Lọc trạng thái')
  const messageFilter = page.getByLabel('Lọc lời nhắn')
  const summary = page.locator('.dashboard-summary')
  await expect(table.getByRole('rowheader')).toHaveCount(2)
  const originalSummary = await summary.textContent()
  await statusFilter.selectOption('attending')
  await expect(table.getByRole('rowheader')).toHaveText(['An'])
  await page.getByRole('button', { name: 'Ghi nhận / sửa', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Lưu phản hồi' })).toBeVisible()
  await statusFilter.selectOption('declined')
  await expect(page.getByRole('button', { name: 'Lưu phản hồi' })).toHaveCount(0)
  await expect(table.getByRole('rowheader')).toHaveCount(0)
  await expect(page.getByText('Không có khách phù hợp với bộ lọc này.')).toBeVisible()
  await messageFilter.selectOption('all')
  await expect(table.getByRole('rowheader')).toHaveText(['Chi'])
  await statusFilter.selectOption('maybe')
  await expect(table.getByRole('rowheader')).toHaveText(['Dung'])
  await statusFilter.selectOption('pending')
  await expect(table.getByRole('rowheader')).toHaveText(['Bình'])
  await expect(page.locator('.dashboard-message-filter').getByRole('status')).toHaveText('Hiển thị 1 / 4 khách')
  await page.getByRole('button', { name: 'Làm mới' }).click()
  await expect(statusFilter).toHaveValue('pending')
  await expect(messageFilter).toHaveValue('all')
  await expect(table.getByRole('rowheader')).toHaveText(['Bình'])
  await statusFilter.selectOption('all')
  await expect(table.getByRole('rowheader')).toHaveCount(4)
  await expect(summary).toHaveText(originalSummary ?? '')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})
