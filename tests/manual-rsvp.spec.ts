import { test, expect } from '@playwright/test'

test('admin records a message reply and can remove it from the totals', async ({ page }) => {
  const rpc = 'https://tnzqawyybncszatyxfqc.supabase.co/rest/v1/rpc/'
  let manual: { status: string; party_size: number; message: string } | null = null
  await page.route(`${rpc}*`, async (route) => {
    const functionName = route.request().url().split('/').pop()
    const body = route.request().postDataJSON()
    if (functionName === 'get_rsvp_dashboard') {
      return route.fulfill({ json: [{ guest_slug: 'an', display_name: 'An',
        status: manual?.status ?? null, party_size: manual?.party_size ?? null,
        message: manual?.message ?? null, source: manual ? 'manual' : null,
        responded_at: manual ? '2026-10-29T08:00:00Z' : null,
        updated_at: manual ? '2026-10-29T08:00:00Z' : null }] })
    }
    if (functionName === 'set_manual_rsvp') {
      expect(body).toMatchObject({ p_access_token: 'admin-test', p_slug: 'an', p_party_size: 1 })
      manual = { status: body.p_status, party_size: body.p_party_size, message: body.p_message }
      return route.fulfill({ status: 204, body: '' })
    }
    if (functionName === 'clear_manual_rsvp') {
      expect(body).toMatchObject({ p_access_token: 'admin-test', p_slug: 'an' })
      manual = null
      return route.fulfill({ status: 204, body: '' })
    }
    return route.fulfill({ json: [] })
  })

  await page.goto('/admin/rsvp?key=admin-test')
  await page.getByLabel('Lọc lời nhắn').selectOption('all')
  const summary = page.locator('.dashboard-summary')
  await expect(summary.getByText('Chưa trả lời').locator('..')).toContainText('1')
  await page.getByRole('button', { name: 'Ghi nhận / sửa' }).click()
  await expect(page.getByLabel('Số người')).toHaveCount(0)
  await page.getByLabel('Ghi chú (nếu có)').fill('An nhắn qua Messenger')
  await page.getByRole('button', { name: 'Lưu phản hồi' }).click()
  await expect(summary.getByText('Sẽ tham dự').locator('..')).toContainText('1 người')
  await expect(page.getByText('Qua tin nhắn')).toBeVisible()
  await page.getByRole('button', { name: 'Ghi nhận / sửa' }).click()
  await page.getByRole('button', { name: 'Xóa ghi nhận thủ công' }).click()
  await expect(summary.getByText('Chưa trả lời').locator('..')).toContainText('1')
  await expect(page.getByText('Qua tin nhắn')).toHaveCount(0)
})
