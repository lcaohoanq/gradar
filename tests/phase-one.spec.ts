import { galleryUrls, keepGalleryOrder } from './helpers/gallery'
import { expect, test } from '@playwright/test'

for (const width of [320, 390, 768, 1440]) {
  test(`invitation layout and images at ${width}px`, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/invite/demo')
    await expect(
      page.getByRole('heading', { name: 'The things we take with us.' }),
    ).toBeVisible()
    await page.locator('.site-footer').scrollIntoViewIfNeeded()
    for (const image of await page.locator('img').all()) {
      await image.scrollIntoViewIfNeeded()
      await image.evaluate(async (element) => {
        if (element instanceof HTMLImageElement) await element.decode()
      })
    }
    await expect(page.locator('[data-gallery-card][data-active]')).toHaveCount(1)
    await expect
      .poll(() =>
        page
          .locator('img')
          .evaluateAll((images) =>
            images.every(
              (image) =>
                image instanceof HTMLImageElement &&
                image.complete &&
                image.naturalWidth > 0,
            ),
          ),
      )
      .toBe(true)
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true)
    await expect(page.locator('img[alt=""]')).toHaveCount(0)
    await page.evaluate(async () => {
      await document.fonts.ready
    })
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    await page.screenshot({
      path: `docs/screenshots/invite-${width}.png`,
      fullPage: true,
    })
    expect(errors).toEqual([])
  })
}

test('direct routes and refresh resolve without exposing sample content on missing invitations', async ({
  page,
}) => {
  const cases = [
    ['/', 'The things we take with us.'],
    ['/invite/demo', 'The things we take with us.'],
    ['/invite/viet', 'The things we take with us.'],
    ['/invite/khiem', 'The things we take with us.'],
    ['/invite/unknown', 'Chưa tìm thấy lời mời.'],
    ['/invite', 'Chưa tìm thấy lời mời.'],
    ['/admin/rsvp', 'Những lời hồi âm.'],
    ['/missing-page', 'Có lẽ bạn đã rẽ sang một trang khác.'],
  ]
  for (const [path, heading] of cases) {
    const response = await page.goto(path)
    expect(response?.status()).toBe(200)
    await expect(
      page.getByRole('heading', { name: heading, exact: true }),
    ).toBeVisible()
    await page.reload()
    await expect(
      page.getByRole('heading', { name: heading, exact: true }),
    ).toBeVisible()
    if (!['/invite/demo', '/invite/viet', '/invite/khiem'].includes(path))
      await expect(page.getByText('Gửi Bạn Mẫu,')).toHaveCount(0)
  }
})

test('stacked gallery navigation loops through the photo collection', async ({ page }) => {
  await keepGalleryOrder(page)
  await page.goto('/invite/demo')
  const gallery = page.locator('#gallery')
  const active = gallery.locator('[data-gallery-card][data-active] img')
  await expect(active).toHaveAttribute('src', galleryUrls[0])
  await gallery.locator('[data-infinite-gallery]').focus()
  await page.keyboard.press('ArrowUp')
  await expect(active).toHaveAttribute('src', galleryUrls.at(-1)!)
  await page.keyboard.press('ArrowDown')
  await expect(active).toHaveAttribute('src', galleryUrls[0])
  await page.keyboard.press('ArrowDown')
  await expect(active).toHaveAttribute('src', galleryUrls[1])
})

test('Việt and Khiêm receive isolated personalized content', async ({
  page,
}) => {
  await page.goto('/invite/viet')
  await expect(
    page.getByRole('heading', { name: 'Gửi Việt,', exact: true }),
  ).toBeVisible()
  await expect(
    page.getByRole('heading', { name: 'Đôi lời gửi Việt,', exact: true }),
  ).toBeVisible()
  await expect(page.getByText('Việt ơi, mình luôn trân trọng')).toBeVisible()
  await expect(page.getByText('Gửi Khiêm,', { exact: true })).toHaveCount(0)
  await expect(page.getByText('Khiêm ơi, cảm ơn bạn')).toHaveCount(0)
  await page.reload()
  await expect(
    page.getByRole('heading', { name: 'Gửi Việt,', exact: true }),
  ).toBeVisible()

  await page.goto('/invite/khiem')
  await expect(
    page.getByRole('heading', { name: 'Gửi Khiêm,', exact: true }),
  ).toBeVisible()
  await expect(
    page.getByRole('heading', { name: 'Đôi lời gửi Khiêm,', exact: true }),
  ).toBeVisible()
  await expect(page.getByText('Khiêm ơi, cảm ơn bạn')).toBeVisible()
  await expect(page.getByText('Gửi Việt,', { exact: true })).toHaveCount(0)
  await expect(page.getByText('Việt ơi, mình luôn trân trọng')).toHaveCount(0)
  await page.reload()
  await expect(
    page.getByRole('heading', { name: 'Gửi Khiêm,', exact: true }),
  ).toBeVisible()
})

test('calendar and map work while RSVP stays disabled without requests or storage', async ({
  page,
}) => {
  const responseRequests: string[] = []
  page.on('request', (request) => {
    if (
      request.method() !== 'GET' ||
      ['fetch', 'xhr'].includes(request.resourceType())
    )
      responseRequests.push(request.url())
  })
  await page.goto('/invite/demo')
  const confirmedDetails = {
    'Tên buổi lễ': 'LỄ TỐT NGHIỆP FPTU HCM 2026',
    'Người tốt nghiệp': 'Lưu Cao Hoàng',
    'Trường / đơn vị tổ chức': 'Đại học FPT HCM',
    Ngày: '07/11/2026',
    'Giờ bắt đầu': '09h00',
    'Giờ kết thúc': '12h00',
    'Múi giờ': 'GMT+7',
    'Địa điểm': 'FPT University HCMC',
    'Địa chỉ': 'Lô E2a-7, Đường D1, Khu Công nghệ cao, Phường Tăng Nhơn Phú, TP. Hồ Chí Minh',
    'Hướng dẫn đến nơi / gửi xe': 'Chưa xác nhận',
    'Đi cùng người thân / bạn bè': 'Được phép',
    'Số khách tối đa': 'Không giới hạn',
    'Hạn hồi âm': 'Trước ngày 07/11/2026',
  }
  await expect(page.locator('.event-list dd')).toHaveCount(14)
  for (const [label, value] of Object.entries(confirmedDetails)) {
    const row = page
      .locator('.event-list > div')
      .filter({ has: page.getByText(label, { exact: true }) })
    await expect(row.locator('dd')).toHaveText(value)
  }
  for (const label of ['Trang phục & lưu ý']) {
    const row = page
      .locator('.event-list > div')
      .filter({ has: page.getByText(label, { exact: true }) })
    await expect(row.locator('dd')).toHaveText('Chưa xác nhận')
  }
  await expect(page.locator('.rsvp-deadline')).toHaveText(
    'Hạn hồi âm: trước ngày 07/11/2026.',
  )
  await expect(page.locator('.cover-event-summary')).toContainText(
    '07/11/2026 · 09h00–12h00 · GMT+7',
  )
  await expect(page.getByRole('radio')).toHaveCount(3)
  for (const radio of await page.getByRole('radio').all()) {
    await expect(radio).toBeDisabled()
    await expect(radio).not.toBeChecked()
  }
  await expect(page.getByRole('textbox')).toBeDisabled()
  await expect(page.getByRole('textbox')).toHaveAttribute('maxlength', '500')
  const googleCalendarLink = page.getByRole('link', {
    name: 'Thêm vào Google Calendar',
  })
  const googleCalendarHref = await googleCalendarLink.getAttribute('href')
  expect(googleCalendarHref).not.toBeNull()
  const googleCalendarUrl = new URL(googleCalendarHref!)
  expect(googleCalendarUrl.origin).toBe('https://calendar.google.com')
  expect(googleCalendarUrl.pathname).toBe('/calendar/render')
  expect(googleCalendarUrl.searchParams.get('action')).toBe('TEMPLATE')
  expect(googleCalendarUrl.searchParams.get('text')).toBe(
    'LỄ TỐT NGHIỆP FPTU HCM 2026',
  )
  expect(googleCalendarUrl.searchParams.get('dates')).toBe(
    '20261107T020000Z/20261107T050000Z',
  )
  expect(googleCalendarUrl.searchParams.get('location')).toBe(
    'FPT University HCMC, Lô E2a-7, Đường D1, Khu Công nghệ cao, Phường Tăng Nhơn Phú, TP. Hồ Chí Minh',
  )
  await expect(googleCalendarLink).toHaveAttribute('target', '_blank')
  await expect(googleCalendarLink).toHaveAttribute('rel', 'noreferrer')

  const directionsLink = page.getByRole('link', { name: 'Xem đường đi' })
  await expect(directionsLink).toHaveAttribute(
    'href',
    'https://maps.app.goo.gl/UUaQjGfEuRA5vrtf9',
  )
  await expect(directionsLink).toHaveAttribute('target', '_blank')
  await expect(directionsLink).toHaveAttribute('rel', 'noreferrer')
  await expect(
    page.getByRole('button', { name: 'Gửi lời hồi âm' }),
  ).toBeDisabled()
  await expect(page.getByText('RSVP · Chưa khả dụng')).toBeVisible()
  await expect(page.locator('#rsvp-help')).toHaveText(
    'Đây là lời mời minh họa nên phản hồi không được lưu.',
  )
  await expect(page.locator('#calendar-help')).toHaveText(
    'Mở sẵn sự kiện 09h00–12h00 GMT+7; bạn chỉ cần kiểm tra và bấm Lưu.',
  )
  await expect(page.locator('#directions-help')).toHaveText(
    'Mở địa điểm đã cung cấp trên Google Maps trong một tab mới.',
  )
  await expect(page.locator('.rsvp-policy')).toHaveText(
    'Bạn có thể đi cùng thêm người; hiện không giới hạn số lượng.',
  )
  await page
    .getByRole('button', { name: 'Gửi lời hồi âm' })
    .click({ force: true })
  expect(responseRequests).toEqual([])
  expect(
    await page.evaluate(() => ({
      local: localStorage.length,
      session: sessionStorage.length,
    })),
  ).toEqual({ local: 0, session: 0 })
})

test('a private guest link loads, submits and reloads its RSVP', async ({
  page,
}) => {
  let savedResponse: {
    status: string
    party_size: number
    message: string
    updated_at: string
  } | null = null

  await page.route(
    'https://tnzqawyybncszatyxfqc.supabase.co/rest/v1/rpc/**',
    async (route) => {
      const request = route.request()
      expect(request.method()).toBe('POST')
      expect(request.headers().apikey).toBe('test-publishable-key')
      const body = request.postDataJSON() as Record<string, unknown>
      expect(body.p_slug).toBe('viet')
      expect(body.p_access_token).toBe('private-test-key')

      if (request.url().endsWith('/get_guest_rsvp')) {
        await route.fulfill({ json: [savedResponse ?? emptyRsvpRow] })
        return
      }

      expect(body).toMatchObject({
        p_status: 'attending',
        p_party_size: 3,
        p_message: 'Hẹn gặp Hoàng tại buổi lễ!',
      })
      savedResponse = {
        status: 'attending',
        party_size: 3,
        message: 'Hẹn gặp Hoàng tại buổi lễ!',
        updated_at: '2026-10-17T00:00:00Z',
      }
      await route.fulfill({ json: [savedResponse] })
    },
  )

  await page.goto('/invite/viet?key=private-test-key')
  await expect(page.locator('#rsvp-help')).toHaveText(
    'Phản hồi được lưu riêng cho lời mời này và có thể cập nhật lại.',
  )
  await page.getByRole('radio', { name: /Mình sẽ đến/ }).check()
  await page.getByLabel('Tổng số người tham dự, tính cả bạn').fill('3')
  await page
    .getByRole('textbox', { name: /^Gửi Hoàng một lời nhắn/ })
    .fill('Hẹn gặp Hoàng tại buổi lễ!')
  await page.getByRole('button', { name: 'Gửi lời hồi âm' }).click()
  await expect(page.getByRole('status')).toHaveText(
    'Hoàng đã nhận được lời hồi âm của bạn. Cảm ơn bạn nhé!',
  )

  await page.reload()
  await expect(page.getByRole('radio', { name: /Mình sẽ đến/ })).toBeChecked()
  await expect(
    page.getByLabel('Tổng số người tham dự, tính cả bạn'),
  ).toHaveValue('3')
  await expect(page.getByRole('textbox', { name: /^Gửi Hoàng một lời nhắn/ })).toHaveValue(
    'Hẹn gặp Hoàng tại buổi lễ!',
  )
  expect(
    await page.evaluate(() => ({
      local: localStorage.length,
      session: sessionStorage.length,
    })),
  ).toEqual({ local: 0, session: 0 })
})

test('the private RSVP dashboard summarizes guests and refreshes', async ({
  page,
}) => {
  let requests = 0
  await page.route(
    'https://tnzqawyybncszatyxfqc.supabase.co/rest/v1/rpc/get_rsvp_dashboard',
    async (route) => {
      requests += 1
      expect(route.request().postDataJSON()).toEqual({
        p_access_token: 'private-admin-key',
      })
      await route.fulfill({
        json: [
          {
            guest_slug: 'viet',
            display_name: 'Việt',
            status: 'attending',
            party_size: 3,
            message: 'Hẹn gặp Hoàng tại buổi lễ!',
            responded_at: '2026-10-17T10:00:00Z',
            updated_at: '2026-10-17T10:30:00Z',
          },
          {
            guest_slug: 'khiem',
            display_name: 'Khiêm',
            status: null,
            party_size: null,
            message: null,
            responded_at: null,
            updated_at: null,
          },
        ],
      })
    },
  )

  await page.goto('/admin/rsvp?key=private-admin-key')
  await expect(
    page.getByRole('heading', { name: 'Những lời hồi âm.' }),
  ).toBeVisible()
  const summary = page.locator('.dashboard-summary')
  await expect(summary.getByText('Đã mời').locator('..')).toContainText('2')
  await expect(summary.getByText('Đã hồi âm').locator('..')).toContainText('1')
  const attendingSummary = summary.getByText('Sẽ tham dự').locator('..')
  await expect(attendingSummary.locator('strong')).toHaveText('1')
  await expect(attendingSummary.locator('small')).toHaveText('3 người')
  await expect(page.getByRole('row', { name: /Việt/ })).toContainText(
    'Hẹn gặp Hoàng tại buổi lễ!',
  )
  await expect(page.getByRole('row', { name: /Khiêm/ })).toContainText(
    'Chưa phản hồi',
  )
  await page.getByRole('button', { name: 'Làm mới' }).click()
  await expect.poll(() => requests).toBe(2)
})

const emptyRsvpRow = {
  status: null,
  party_size: null,
  message: null,
  updated_at: null,
}

test('keyboard skip link, visible focus, section navigation and SPA focus work', async ({
  page,
}) => {
  await page.goto('/invite/demo')
  expect(
    await page.evaluate(
      () => getComputedStyle(document.documentElement).scrollBehavior,
    ),
  ).toBe('smooth')
  await expect(
    page.getByRole('heading', { name: 'Gửi Bạn Mẫu,', exact: true }),
  ).toBeVisible()
  await page.keyboard.press('Tab')
  const skipLink = page.getByRole('link', { name: 'Đến nội dung chính' })
  await expect(skipLink).toBeFocused()
  expect(
    await skipLink.evaluate(
      (element) => getComputedStyle(element).outlineStyle,
    ),
  ).toBe('solid')
  await page.keyboard.press('Enter')
  await expect(page.locator('main')).toBeFocused()
  await page.keyboard.press('Tab')
  const eventLink = page.getByRole('link', { name: 'Xem thông tin buổi lễ' })
  await expect(eventLink).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/#event-details$/)
  await expect(
    page.getByRole('heading', { name: 'Save a little space for this.' }),
  ).toBeInViewport()
  await expect(page.locator('#event-details')).toBeFocused()
  await page
    .getByRole('link', { name: 'Trang chủ Graduation Archive của Hoàng' })
    .click()
  await expect(page).toHaveURL('/')
  await expect(page.locator('main')).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Mở lời mời mẫu' })).toBeFocused()
})

test('reduced motion disables smooth scrolling and images have stable failure fallbacks', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.route('**/photos/*.webp', (route) => route.abort())
  await page.goto('/invite/demo')
  await page.locator('.site-footer').scrollIntoViewIfNeeded()
  await expect(
    page.getByText('Ảnh mẫu chưa tải được', { exact: true }),
  ).toHaveCount(1)
  await expect(page.locator('.photo-fallback')).toHaveCount(1)
  expect(
    await page.evaluate(
      () => getComputedStyle(document.documentElement).scrollBehavior,
    ),
  ).toBe('auto')
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true)
})

test('route loading is announced while a real route chunk is pending', async ({
  page,
}) => {
  let releaseChunk: () => void = () => {}
  const pendingChunk = new Promise<void>((resolve) => {
    releaseChunk = resolve
  })
  await page.route('**/assets/InvitePage-*.js', async (route) => {
    await pendingChunk
    await route.continue()
  })
  await page.goto('/invite/demo', { waitUntil: 'domcontentloaded' })
  await expect(page.getByRole('status')).toContainText('Đang mở một trang mới…')
  await expect(page.getByRole('status')).toHaveAttribute('aria-busy', 'true')
  releaseChunk()
  await expect(
    page.getByRole('heading', { name: 'Gửi Bạn Mẫu,', exact: true }),
  ).toBeVisible()
  await expect(page.getByRole('status')).toHaveCount(0)
})

test('content remains readable if external fonts fail', async ({ page }) => {
  await page.route('https://fonts.googleapis.com/**', (route) => route.abort())
  await page.route('https://fonts.gstatic.com/**', (route) => route.abort())
  await page.setViewportSize({ width: 320, height: 800 })
  await page.goto('/invite/demo')
  await expect(
    page.getByRole('heading', { name: 'Gửi Bạn Mẫu,', exact: true }),
  ).toBeVisible()
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true)
})
