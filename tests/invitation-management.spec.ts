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
    if (method === 'get_gallery_captions') return route.fulfill({ json: [] })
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
  expect(new URL(url).origin).toBe('https://lch-graduation.vercel.app')
  expect(new URL(url).pathname).toBe('/invite/nguyen-an')
  expect(url).not.toContain('admin-test')
  await page.reload()
  await expect(page.getByLabel('Link /nguyen-an')).toHaveValue(url)
  await page.getByRole('button', { name: 'Sao chép', exact: true }).click()
  await expect(page.getByRole('status')).toContainText('Đã sao chép')
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(url)
  await page.goto(`/invite/nguyen-an${new URL(url).search}`)
  await expect(page.getByRole('heading', { name: guest.greeting })).toBeVisible()
  await expect(page.getByText(guest.invitation_message, { exact: true })).toBeVisible()
  await page.getByRole('radio', { name: 'Mình sẽ đến' }).check()
  const message = 'Chúc mừng Hoàng!\n<script> & một lời hẹn ❤️'
  await page.getByRole('button', { name: 'Đèn bàn', exact: true }).click()
  await page.getByLabel('Gửi Hoàng một lời nhắn trên giấy', { exact: true }).fill(message)
  const paper = page.locator('[data-part="typewriter-lines"]')
  await expect(paper).toContainText('Chúc mừng Hoàng!')
  await expect(paper).toContainText('<script> & một lời hẹn ❤️')
  await expect(paper.locator('script')).toHaveCount(0)
  await expect(page.locator('.rsvp-intro .message-typewriter')).toBeVisible()
  const editor = page.getByLabel('Gửi Hoàng một lời nhắn trên giấy', { exact: true })
  await editor.evaluate((element: HTMLTextAreaElement) => element.setSelectionRange(element.value.length, element.value.length))
  // Clicking an illustrated key edits the same field that the RSVP saves.
  await page.locator('[data-key="q"]').click()
  await expect(editor).toHaveValue(message + 'q')
  await page.locator('[data-key="Backspace"]').click()
  await expect(editor).toHaveValue(message)
  await page.getByRole('group', { name: 'Máy đánh chữ:' }).click({ position: { x: 10, y: 10 } })
  await expect(editor).toBeFocused()
  await page.getByRole('button', { name: 'Gửi lời xác nhận' }).click()
  await expect(page.locator('#rsvp-result')).toContainText('Hoàng đã nhận')
  await page.reload()
  await expect(page.getByRole('radio', { name: 'Mình sẽ đến' })).toBeChecked()
  await expect(page.getByLabel('Gửi Hoàng một lời nhắn trên giấy', { exact: true })).toHaveValue(message)
  await expect(paper).toContainText('Chúc mừng Hoàng!')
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

test('typewriter animates physical and illustrated keys and rings at the margin', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.addInitScript(() => {
    const click = AudioContext.prototype.createBufferSource
    AudioContext.prototype.createBufferSource = function () {
      document.documentElement.dataset.audioClicks = String(Number(document.documentElement.dataset.audioClicks ?? 0) + 1)
      return click.call(this)
    }
    const bell = AudioContext.prototype.createOscillator
    AudioContext.prototype.createOscillator = function () {
      document.documentElement.dataset.audioBells = String(Number(document.documentElement.dataset.audioBells ?? 0) + 1)
      return bell.call(this)
    }
  })
  await page.route(`${rpc}*`, route => route.fulfill({ json: route.request().url().endsWith('get_invitation')
    ? [guest] : [{ status: null, party_size: 1, message: '', updated_at: null }] }))
  await page.goto('/invite/nguyen-an?key=test-typewriter')
  await page.locator('#rsvp').evaluate(el => el.scrollIntoView({ behavior: 'instant' }))
  await page.getByRole('button', { name: 'Đèn bàn', exact: true }).click()
  const machine = page.locator('.message-typewriter')
  const editor = page.getByLabel('Gửi Hoàng một lời nhắn trên giấy', { exact: true })
  await expect(editor).toBeEnabled()
  await machine.evaluate(element => {
    new MutationObserver(records => {
      for (const record of records) {
        const target = record.target as Element
        if (target.classList.contains('lit')) {
          element.setAttribute('data-flashes', `${element.getAttribute('data-flashes') ?? ''}|${target.getAttribute('data-key') ?? target.getAttribute('data-part')}`)
        }
      }
    }).observe(element, { subtree: true, attributes: true, attributeFilter: ['class'] })
  })
  await editor.focus()
  await page.keyboard.type('q')
  await expect(machine).toHaveAttribute('data-flashes', /\|q/)
  await expect(machine.locator('.tw-strike')).toHaveText('q')
  await expect(machine).toHaveClass(/is-typing/)
  await expect(page.locator('html')).toHaveAttribute('data-audio-clicks', '1')
  await editor.fill('a'.repeat(28))
  await expect(machine.locator('.bell')).toHaveClass(/hot/)
  await expect(page.locator('html')).toHaveAttribute('data-audio-bells', '2')
  await page.keyboard.press('Enter')
  await expect(machine).toHaveAttribute('data-flashes', /typewriter-lever/)
  await expect(machine.locator('[data-part="typewriter-feed"]')).toHaveAttribute('style', /-7.5px/)
  await page.locator('[data-key="q"]').click()
  await expect(editor).toHaveValue('a'.repeat(28) + '\nq')
  await expect(editor).toBeFocused()
  for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    if (width <= 700) {
      await expect(machine).toBeHidden()
      await expect(page.locator('#rsvp-message')).toBeVisible()
    } else {
      await expect(machine).toBeVisible()
      await machine.screenshot({ path: `/tmp/gradar-typewriter-effects-${width}.png` })
    }
  }
  expect(await machine.evaluate(element => getComputedStyle(element).getPropertyValue('--typewriter-glow').trim())).toBe('#ff7a1a')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  // The machine and submit button fit one desktop page.
  for (const [width, height] of [[1366, 768], [1536, 864], [1920, 900], [1920, 1080]]) {
    await page.setViewportSize({ width, height })
    const section = page.locator('.rsvp-preview')
    const bounds = (await section.boundingBox())!
    expect(bounds.height).toBeLessThanOrEqual(height + 1)
    for (const control of [machine, page.getByRole('button', { name: 'Gửi lời xác nhận' })]) {
      const box = (await control.boundingBox())!
      expect(box.y).toBeGreaterThanOrEqual(bounds.y)
      expect(box.y + box.height).toBeLessThanOrEqual(bounds.y + height + 1)
    }
    await page.locator('.rsvp-preview').screenshot({ path: `/tmp/gradar-rsvp-fit-${width}-${height}.png` })
  }
  await expect(machine).not.toHaveClass(/is-typing/, { timeout: 3000 })
  await expect(machine.locator('.lit')).toHaveCount(0)
  expect(errors).toEqual([])
})

test('Vietnamese IME composition from the machine preserves accents and the saved RSVP', async ({ page }) => {
  let savedMessage = ''
  await page.route(`${rpc}*`, async route => {
    if (route.request().url().endsWith('get_invitation')) return route.fulfill({ json: [guest] })
    if (route.request().url().endsWith('submit_guest_rsvp')) savedMessage = route.request().postDataJSON().p_message
    return route.fulfill({ json: [{ status: savedMessage ? 'attending' : null, party_size: 1, message: savedMessage, updated_at: null }] })
  })
  await page.goto('/invite/nguyen-an?key=test-vietnamese')
  await page.getByRole('radio', { name: 'Mình sẽ đến' }).check()
  await page.getByRole('button', { name: 'Đèn bàn', exact: true }).click()
  const machine = page.getByRole('group', { name: 'Máy đánh chữ:' })
  await machine.click({ position: { x: 10, y: 10 } })
  const editor = page.getByLabel('Gửi Hoàng một lời nhắn trên giấy', { exact: true })
  await expect(editor).toBeFocused()
  const client = await page.context().newCDPSession(page)
  for (const syllable of ['Chu', 'Chú', 'Chúc']) {
    await client.send('Input.imeSetComposition', { text: syllable, selectionStart: syllable.length, selectionEnd: syllable.length })
    await expect(editor).toHaveValue(syllable)
  }
  await client.send('Input.insertText', { text: 'Chúc' })
  await client.send('Input.insertText', { text: ' ' })
  for (const syllable of ['mu', 'mư', 'mừ', 'mừng']) {
    await client.send('Input.imeSetComposition', { text: syllable, selectionStart: syllable.length, selectionEnd: syllable.length })
    await expect(editor).toHaveValue('Chúc ' + syllable)
  }
  await client.send('Input.insertText', { text: 'mừng' })
  await client.send('Input.insertText', { text: ' Hoàng! Đỗ rồi 🎉' })
  const message = 'Chúc mừng Hoàng! Đỗ rồi 🎉'
  await expect(editor).toHaveValue(message)
  await expect(page.locator('[data-part="typewriter-lines"]')).toHaveText(message)
  await page.getByRole('button', { name: 'Gửi lời xác nhận' }).click()
  await expect(page.locator('#rsvp-result')).toContainText('Hoàng đã nhận')
  expect(savedMessage).toBe(message)
  await page.reload()
  await expect(editor).toHaveValue(message)
  await expect(page.locator('[data-part="typewriter-lines"]')).toHaveText(message)
})

test('clicking the illustrated keys composes Vietnamese Telex and saves the actual accented text', async ({ page }) => {
  let savedMessage = ''
  await page.route(`${rpc}*`, async route => {
    if (route.request().url().endsWith('get_invitation')) return route.fulfill({ json: [guest] })
    if (route.request().url().endsWith('submit_guest_rsvp')) savedMessage = route.request().postDataJSON().p_message
    return route.fulfill({ json: [{ status: savedMessage ? 'attending' : null, party_size: 1, message: savedMessage, updated_at: null }] })
  })
  await page.goto('/invite/nguyen-an?key=test-virtual-telex')
  await page.locator('#rsvp').evaluate(el => el.scrollIntoView({ behavior: 'instant' }))
  await page.getByRole('button', { name: 'Đèn bàn', exact: true }).click()
  const machine = page.getByRole('group', { name: 'Máy đánh chữ:' })
  await expect(machine).toHaveAttribute('aria-disabled', 'false')
  const editor = page.getByLabel('Gửi Hoàng một lời nhắn trên giấy', { exact: true })
  async function clickKeys(raw: string) {
    for (const key of raw) await page.locator(`[data-key="${key}"]`).click()
  }
  // Every letter and tone below is entered by clicking an SVG key, with no OS IME.
  await clickKeys('chucs muwngf hoangf, tieengs vieetj quys ddoox.')
  const message = 'chúc mừng hoàng, tiếng việt quý đỗ.'
  await expect(editor).toHaveValue(message)
  const paper = page.locator('[data-part="typewriter-lines"]')
  await expect(paper).toContainText('chúc mừng hoàng, tiếng việt quý đỗ')
  await page.locator('[data-key="Backspace"]').click()
  await clickKeys('.')
  await expect(editor).toHaveValue(message)
  // Editing an existing word resets the engine to the current caret position.
  await editor.evaluate((element: HTMLTextAreaElement) => element.setSelectionRange(0, 4))
  await clickKeys('quys')
  await expect(editor).toHaveValue('quý' + message.slice(4))
  await editor.fill(message)
  await page.getByRole('radio', { name: 'Mình sẽ đến' }).check()
  await page.getByRole('button', { name: 'Gửi lời xác nhận' }).click()
  await expect(page.locator('#rsvp-result')).toContainText('Hoàng đã nhận')
  expect(savedMessage).toBe(message)
  await page.reload()
  await expect(editor).toHaveValue(message)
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
