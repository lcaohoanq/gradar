import { test, expect } from '@playwright/test'

const rpc = 'https://tnzqawyybncszatyxfqc.supabase.co/rest/v1/rpc/'
const guest = { guest_slug: 'nguyen-an', display_name: 'Nguyễn An', greeting: 'An ơi,', invitation_message: 'Hẹn gặp An tại lễ tốt nghiệp!' }

test('create a guest, recover and copy their link, open and submit RSVP', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  let created: { guest_slug: string; access_token: string } | null = null
  let response = { status: null as string | null, party_size: 1, message: '', updated_at: null as string | null }
  await page.route(`${rpc}*`, async (route) => {
    const method = route.request().url().split('/').pop()
    const body = route.request().postDataJSON()
    if (['create_invitation', 'get_rsvp_dashboard', 'get_invitation_links'].includes(method!)) expect(body.p_access_token).toBe('admin-test')
    if (method === 'create_invitation') {
      expect(body).toMatchObject({ p_slug: guest.guest_slug, p_display_name: guest.display_name, p_greeting: guest.greeting, p_message: guest.invitation_message })
      expect(body.p_guest_token).toMatch(/^[A-Za-z0-9_-]{43}$/)
      expect(body.p_guest_token).not.toBe('admin-test')
      created = { guest_slug: body.p_slug, access_token: body.p_guest_token }
      return route.fulfill({ json: [created] })
    }
    if (method === 'get_invitation_links') return route.fulfill({ json: created ? [created] : [] })
    if (method === 'get_rsvp_dashboard') return route.fulfill({ json: created ? [{ ...guest, ...response, responded_at: null }] : [] })
    expect(body.p_slug).toBe(guest.guest_slug)
    expect(body.p_access_token).toBe(created!.access_token)
    if (method === 'get_invitation') return route.fulfill({ json: [guest] })
    if (method === 'submit_guest_rsvp') response = { status: body.p_status, party_size: body.p_party_size, message: body.p_message, updated_at: '2026-10-19T00:00:00Z' }
    return route.fulfill({ json: [response] })
  })
  await page.goto('/admin/rsvp?key=admin-test')
  await page.getByLabel('Tên khách mời').fill(guest.display_name)
  await expect(page.getByLabel('Mã đường dẫn')).toHaveValue('nguyen-an')
  await page.getByLabel('Lời chào').fill(guest.greeting)
  await page.getByLabel('Lời nhắn riêng').fill(guest.invitation_message)
  await page.getByRole('button', { name: 'Tạo link', exact: true }).click()
  await expect(page.getByRole('status')).toContainText('Đã tạo lời mời')
  await expect(page.locator('.dashboard-summary').getByText('Đã mời').locator('..')).toContainText('1')
  const url = await page.getByLabel('Link /nguyen-an').inputValue()
  expect(url).not.toContain('admin-test')
  await page.reload()
  await expect(page.getByLabel('Link /nguyen-an')).toHaveValue(url)
  await page.getByRole('button', { name: 'Sao chép', exact: true }).click()
  await expect(page.getByRole('status')).toContainText('Đã sao chép')
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(url)
  await page.goto(url)
  await expect(page.getByRole('heading', { name: guest.greeting })).toBeVisible()
  await expect(page.getByText(guest.invitation_message)).toBeVisible()
  await page.getByRole('radio', { name: 'Mình sẽ đến' }).check()
  await page.getByLabel('Gửi Hoàng một lời nhắn').fill('Hẹn gặp Hoàng!')
  await page.getByRole('button', { name: 'Gửi lời xác nhận' }).click()
  await expect(page.locator('#rsvp-result')).toContainText('Hoàng đã nhận')
  await page.reload()
  await expect(page.getByRole('radio', { name: 'Mình sẽ đến' })).toBeChecked()
  await expect(page.getByLabel('Gửi Hoàng một lời nhắn')).toHaveValue('Hẹn gặp Hoàng!')
})

test('duplicate slug and network errors retain the form and retry token', async ({ page }) => {
  const tokens: string[] = []
  await page.route(`${rpc}*`, async (route) => {
    if (route.request().url().endsWith('create_invitation')) {
      tokens.push(route.request().postDataJSON().p_guest_token)
      return route.fulfill({ status: 409, json: { code: '23505' } })
    }
    return route.fulfill({ json: [] })
  })
  await page.goto('/admin/rsvp?key=admin-test')
  await page.getByLabel('Tên khách mời').fill('An')
  await page.getByRole('button', { name: 'Tạo link', exact: true }).click()
  await expect(page.getByRole('alert')).toContainText('Mã đường dẫn đã được dùng')
  await expect(page.getByLabel('Tên khách mời')).toHaveValue('An')
  await page.getByRole('button', { name: 'Tạo link', exact: true }).click()
  await expect.poll(() => tokens.length).toBe(2)
  expect(tokens[0]).toBe(tokens[1])
})

test('invalid private guest links do not expose the invitation, and loading can retry', async ({ page }) => {
  let requests = 0
  await page.route(`${rpc}get_invitation`, async (route) => {
    requests++
    return route.fulfill(requests === 1 ? { status: 503, json: {} } : { json: [] })
  })
  await page.goto('/invite/unknown-person?key=wrong')
  await expect(page.getByRole('alert')).toContainText('Chưa thể tải lời mời')
  await page.getByRole('button', { name: 'Thử lại' }).click()
  await expect(page.getByRole('button', { name: 'Thử lại' })).toHaveCount(0)
  await expect(page.locator('.invite-page')).toHaveCount(0)
  expect(requests).toBe(2)
})

test('guest management remains usable on narrow screens', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await page.route(`${rpc}*`, (route) => route.fulfill({ json: [] }))
  await page.goto('/admin/rsvp?key=admin-test')
  await expect(page.getByRole('heading', { name: 'Thêm khách mời' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})
