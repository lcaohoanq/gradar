import 'jsr:@supabase/functions-js/edge-runtime.d.ts'

type EmailJob = {
  job_id: string
  event: 'created' | 'updated'
  guest_slug: string
  display_name: string
  status: 'attending' | 'declined' | 'maybe'
  party_size: number
  message: string
  updated_at: string
  resend_api_key: string | null
  notification_to: string | null
  from_email: string | null
}

const statusLabels: Record<EmailJob['status'], string> = {
  attending: 'Sẽ tham dự',
  declined: 'Không tham dự',
  maybe: 'Chưa chắc',
}

function json(body: object, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;')
}

async function callDatabase<T>(functionName: string, body: object): Promise<T> {
  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!supabaseUrl || !serviceRoleKey) throw new Error('SUPABASE_ENV_MISSING')

  const response = await fetch(`${supabaseUrl}/rest/v1/rpc/${functionName}`, {
    method: 'POST',
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })
  if (!response.ok) throw new Error(`DATABASE_RPC_${response.status}`)
  const responseBody = await response.text()
  return (responseBody ? JSON.parse(responseBody) : undefined) as T
}

async function finishJob(jobId: string, delivered: boolean) {
  await callDatabase('finish_rsvp_email_job', {
    p_job_id: jobId,
    p_delivered: delivered,
  })
}

Deno.serve(async (request) => {
  if (request.method !== 'POST') return json({ error: 'method_not_allowed' }, 405)

  let jobId = ''
  try {
    const body = (await request.json()) as { jobId?: unknown }
    if (typeof body.jobId === 'string') jobId = body.jobId
  } catch {
    return json({ error: 'invalid_json' }, 400)
  }
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(jobId)) {
    return json({ error: 'invalid_job' }, 400)
  }

  let jobs: EmailJob[]
  try {
    jobs = await callDatabase<EmailJob[]>('claim_rsvp_email_job', {
      p_job_id: jobId,
    })
  } catch (error) {
    console.error('Could not claim RSVP email job', error)
    return json({ error: 'job_claim_failed' }, 500)
  }
  const job = jobs[0]
  if (!job) return json({ accepted: true })

  if (!job.resend_api_key || !job.notification_to || !job.from_email) {
    await finishJob(job.job_id, false)
    return json({ error: 'notification_not_configured' }, 503)
  }

  const status = statusLabels[job.status]
  const eventLabel = job.event === 'created' ? 'Phản hồi mới' : 'Cập nhật phản hồi'
  const message = job.message
    ? `<p><strong>Lời nhắn:</strong><br>${escapeHtml(job.message).replaceAll('\n', '<br>')}</p>`
    : '<p><strong>Lời nhắn:</strong> Không có</p>'

  const resendResponse = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${job.resend_api_key}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': `rsvp/${job.job_id}`,
    },
    body: JSON.stringify({
      from: job.from_email,
      to: [job.notification_to],
      subject: `${eventLabel}: ${job.display_name} — ${status}`,
      html: `
        <h1>${eventLabel}</h1>
        <p><strong>Khách:</strong> ${escapeHtml(job.display_name)}</p>
        <p><strong>Trạng thái:</strong> ${status}</p>
        <p><strong>Số người:</strong> ${job.status === 'attending' ? job.party_size : '—'}</p>
        ${message}
        <p><small>Mã khách: ${escapeHtml(job.guest_slug)} · ${escapeHtml(job.updated_at)}</small></p>
      `,
    }),
  })

  if (!resendResponse.ok) {
    console.error('Resend rejected RSVP notification', resendResponse.status)
    await finishJob(job.job_id, false)
    return json({ error: 'email_provider_failed' }, 502)
  }

  await finishJob(job.job_id, true)
  return json({ delivered: true })
})
