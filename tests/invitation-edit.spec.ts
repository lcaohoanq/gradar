import { test, expect, type Page } from '@playwright/test'

const rpc = 'https://tnzqawyybncszatyxfqc.supabase.co/rest/v1/rpc/'
const original = { guest_slug: 'duy-khiem', display_name: 'Duy Khiêm', greeting: 'Khiêm ơi,', invitation_message: 'Lời mời ban đầu.' }
const privateKey = 'existing-private-guest-key'
const rsvp = { status: 'attending', party_size: 1, message: 'Mình sẽ đến!', updated_at: '2026-10-25T03:00:00Z', responded_at: '2026-10-25T03:00:00Z' }

async function mockInvitations(page: Page) {
  let profile = { ...original }
  const state = { failLoad: false, failSave: false, saves: 0, loads: 0 }
  await page.route(`${rpc}*`, async route => {
    const method = route.request().url().split('/').pop()
    const body = route.request().postDataJSON()
    if (method === 'get_invitation_links') return route.fulfill({ json: [{ guest_slug: profile.guest_slug, access_token: privateKey }] })
    if (method === 'get_rsvp_dashboard') return route.fulfill({ json: [{ ...profile, ...rsvp }] })
    if (method === 'get_gallery_captions') return route.fulfill({ json: [] })
    if (method === 'get_invitation') {
      state.loads++
      expect(body).toEqual({ p_slug: original.guest_slug, p_access_token: privateKey })
      return route.fulfill(state.failLoad ? { status: 503, json: {} } : { json: [profile] })
    }
    if (method === 'update_invitation') {
      state.saves++
      expect(body.p_access_token).toBe('admin-test')
      expect(body.p_slug).toBe(original.guest_slug)
      expect(body.p_guest_token).toBeUndefined()
      if (state.failSave) return route.fulfill({ status: 503, json: {} })
      profile = { ...profile, display_name: body.p_display_name, greeting: body.p_greeting, invitation_message: body.p_message }
      return route.fulfill({ json: [profile] })
    }
    if (method === 'get_guest_rsvp') return route.fulfill({ json: [rsvp] })
    throw new Error(`Unexpected RPC: ${method}`)
  })
  return state
}

test('edit an existing invitation, retain its link and RSVP, and show the revised guest page', async ({ page }) => {
  const state = await mockInvitations(page)
  await page.goto('/admin/rsvp?key=admin-test')
  const url = await page.getByLabel('Link /duy-khiem').inputValue()
  await page.getByRole('button', { name: 'Sửa lời mời', exact: true }).click()
  const editor = page.getByRole('form', { name: 'Sửa lời mời /duy-khiem' })
  await expect(editor.getByLabel('Tên khách mời')).toHaveValue(original.display_name)
  await expect(editor.getByLabel('Lời chào')).toHaveValue(original.greeting)
  await expect(editor.getByLabel('Lời nhắn riêng')).toHaveValue(original.invitation_message)
  await editor.getByLabel('Tên khách mời').fill('Nguyễn Duy Khiêm')
  await editor.getByLabel('Lời chào').fill('Gửi Duy Khiêm,')
  const message = 'Mời Khiêm đến chung vui cùng mình.\nHẹn gặp bạn nhé! <b>🎓</b>'
  await editor.getByLabel('Lời nhắn riêng').fill(message)
  await editor.getByRole('button', { name: 'Lưu thay đổi' }).click()
  await expect(editor.getByRole('status')).toHaveText('Đã lưu lời mời cho Nguyễn Duy Khiêm.')
  expect(state.saves).toBe(1)
  await expect(page.getByLabel('Link /duy-khiem')).toHaveValue(url)
  const row = page.locator('.dashboard-table tbody tr').filter({ hasText: '/duy-khiem' })
  await expect(row).toContainText('Nguyễn Duy Khiêm')
  await expect(row).toContainText('Sẽ tham dự')
  await expect(row).toContainText(rsvp.message)
  await editor.getByRole('button', { name: 'Đóng', exact: true }).click()
  await page.reload()
  await page.getByRole('button', { name: 'Sửa lời mời', exact: true }).click()
  await expect(editor.getByLabel('Lời nhắn riêng')).toHaveValue(message)
  await page.goto(url)
  await expect(page.getByRole('heading', { name: 'Gửi Duy Khiêm,' })).toBeVisible()
  const note = page.getByText(message, { exact: true })
  await expect(note).toContainText('<b>🎓</b>')
  await expect(note.locator('b')).toHaveCount(0)
  await expect(page.getByRole('radio', { name: 'Mình sẽ đến' })).toBeChecked()
})

test('cancelling an edit does not save or replace the creation form draft', async ({ page }) => {
  const state = await mockInvitations(page)
  await page.goto('/admin/rsvp?key=admin-test')
  await page.getByLabel('Tên khách mời').fill('Khách mới đang nhập')
  await page.getByRole('button', { name: 'Sửa lời mời', exact: true }).click()
  const editor = page.getByRole('form', { name: 'Sửa lời mời /duy-khiem' })
  await editor.getByLabel('Lời nhắn riêng').fill('Bản nháp chưa lưu')
  await editor.getByRole('button', { name: 'Hủy', exact: true }).click()
  await expect(editor).toHaveCount(0)
  await expect(page.getByLabel('Tên khách mời')).toHaveValue('Khách mới đang nhập')
  await page.getByRole('button', { name: 'Sửa lời mời', exact: true }).click()
  await expect(editor.getByLabel('Lời nhắn riêng')).toHaveValue(original.invitation_message)
  expect(state.saves).toBe(0)
})

test('failed loads can retry; failed saves retain the draft and can retry', async ({ page }) => {
  const state = await mockInvitations(page)
  state.failLoad = true
  await page.goto('/admin/rsvp?key=admin-test')
  await page.getByRole('button', { name: 'Sửa lời mời', exact: true }).click()
  const editor = page.getByRole('form', { name: 'Sửa lời mời /duy-khiem' })
  await expect(editor.getByRole('alert')).toContainText('Chưa tải được lời mời')
  await expect(editor.getByRole('button', { name: 'Lưu thay đổi' })).toHaveCount(0)
  state.failLoad = false
  await editor.getByRole('button', { name: 'Thử tải lại' }).click()
  await expect(editor.getByLabel('Tên khách mời')).toHaveValue(original.display_name)
  state.failSave = true
  await editor.getByLabel('Lời nhắn riêng').fill('Nội dung cần giữ khi mạng lỗi.')
  await editor.getByRole('button', { name: 'Lưu thay đổi' }).click()
  await expect(editor.getByRole('alert')).toContainText('Chưa lưu được lời mời')
  await expect(editor.getByLabel('Lời nhắn riêng')).toHaveValue('Nội dung cần giữ khi mạng lỗi.')
  state.failSave = false
  await editor.getByRole('button', { name: 'Lưu thay đổi' }).click()
  await expect(editor.getByRole('status')).toContainText('Đã lưu lời mời')
  expect(state.saves).toBe(2)
})

test('blank wording is rejected and an optional greeting gets its default', async ({ page }) => {
  const state = await mockInvitations(page)
  await page.goto('/admin/rsvp?key=admin-test')
  await page.getByRole('button', { name: 'Sửa lời mời', exact: true }).click()
  const editor = page.getByRole('form', { name: 'Sửa lời mời /duy-khiem' })
  await editor.getByLabel('Tên khách mời').fill(' ')
  await editor.getByRole('button', { name: 'Lưu thay đổi' }).click()
  await expect(editor.getByRole('alert')).toContainText('Bạn hãy nhập tên khách mời')
  expect(state.saves).toBe(0)
  await editor.getByLabel('Tên khách mời').fill('Duy Khiêm')
  await editor.getByLabel('Lời chào').fill('')
  await editor.getByRole('button', { name: 'Lưu thay đổi' }).click()
  await expect(editor.getByRole('status')).toContainText('Đã lưu lời mời')
  await expect(editor.getByLabel('Lời chào')).toHaveValue('Hello Duy Khiêm,')
})

for (const width of [320, 390, 1440]) {
  test(`invitation editor fits ${width}px and supports keyboard cancellation`, async ({ page }) => {
    await mockInvitations(page)
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/admin/rsvp?key=admin-test')
    const button = page.getByRole('button', { name: 'Sửa lời mời', exact: true })
    await button.focus()
    await page.keyboard.press('Enter')
    const editor = page.getByRole('form', { name: 'Sửa lời mời /duy-khiem' })
    await expect(editor.getByLabel('Tên khách mời')).toHaveValue(original.display_name)
    const bounds = (await editor.boundingBox())!
    expect(bounds.x).toBeGreaterThanOrEqual(0)
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(width + 1)
    await editor.screenshot({ path: `/tmp/gradar-invitation-editor-${width}.png` })
    await editor.getByRole('button', { name: 'Hủy', exact: true }).focus()
    await page.keyboard.press('Enter')
    await expect(editor).toHaveCount(0)
    await expect(button).toBeEnabled()
  })
}
