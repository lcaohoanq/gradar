export type RsvpStatus = 'attending' | 'declined' | 'maybe'

export type RsvpResponse = {
  status: RsvpStatus | null
  partySize: number
  message: string
  updatedAt: string | null
}

type RsvpRow = {
  status: RsvpStatus | null
  party_size: number | null
  message: string | null
  updated_at: string | null
}

type DashboardRow = RsvpRow & {
  guest_slug: string
  display_name: string
  responded_at: string | null
}

export type DashboardRsvp = RsvpResponse & {
  guestSlug: string
  displayName: string
  respondedAt: string | null
}

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.replace(/\/$/, '')
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const rsvpConfigured = Boolean(supabaseUrl && supabaseKey)

async function callRsvpRpc<T>(
  functionName:
    | 'get_guest_rsvp'
    | 'submit_guest_rsvp'
    | 'get_rsvp_dashboard',
  body: Record<string, string | number>,
): Promise<T> {
  if (!supabaseUrl || !supabaseKey) {
    throw new Error('RSVP_CONFIGURATION_MISSING')
  }

  const response = await fetch(`${supabaseUrl}/rest/v1/rpc/${functionName}`, {
    method: 'POST',
    headers: {
      apikey: supabaseKey,
      Authorization: `Bearer ${supabaseKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })

  if (!response.ok) throw new Error('RSVP_REQUEST_FAILED')
  return (await response.json()) as T
}

function mapRsvpRow(row: RsvpRow | undefined): RsvpResponse | null {
  if (!row) return null

  return {
    status: row.status,
    partySize: row.party_size ?? 1,
    message: row.message ?? '',
    updatedAt: row.updated_at,
  }
}

export function getRsvp(slug: string, accessToken: string) {
  return callRsvpRpc<RsvpRow[]>('get_guest_rsvp', {
    p_slug: slug,
    p_access_token: accessToken,
  }).then((rows) => mapRsvpRow(rows[0]))
}

export function submitRsvp(
  slug: string,
  accessToken: string,
  values: Pick<RsvpResponse, 'status' | 'partySize' | 'message'>,
) {
  if (!values.status) throw new Error('RSVP_STATUS_REQUIRED')
  return callRsvpRpc<RsvpRow[]>('submit_guest_rsvp', {
    p_slug: slug,
    p_access_token: accessToken,
    p_status: values.status,
    p_party_size: values.partySize,
    p_message: values.message,
  }).then((rows) => mapRsvpRow(rows[0]))
}

export function getRsvpDashboard(accessToken: string) {
  return callRsvpRpc<DashboardRow[]>('get_rsvp_dashboard', {
    p_access_token: accessToken,
  }).then((rows) =>
    rows.map((row) => ({
      guestSlug: row.guest_slug,
      displayName: row.display_name,
      status: row.status,
      partySize: row.party_size ?? 1,
      message: row.message ?? '',
      respondedAt: row.responded_at,
      updatedAt: row.updated_at,
    })),
  )
}
