import { useEffect, useState, type FormEvent } from 'react'
import { getInvitation, updateInvitation, type InvitationLink, type InvitationProfile } from '../services/rsvp'
import './InvitationEditor.css'

export default function InvitationEditor({ link, accessToken, onUpdated }: {
  link: InvitationLink; accessToken: string; onUpdated: (profile: InvitationProfile) => void
}) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<InvitationProfile | null>(null)
  const [loading, setLoading] = useState(false)
  const [busy, setBusy] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (!open) return
    let cancelled = false
    getInvitation(link.guest_slug, link.access_token).then((profile) => {
      if (!profile) throw new Error('INVITATION_NOT_FOUND')
      if (!cancelled) setDraft(profile)
    }).catch(() => {
      if (!cancelled) setError('Chưa tải được lời mời. Bạn thử lại nhé.')
    }).finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [open, attempt, link.guest_slug, link.access_token])

  function load() {
    setDraft(null); setError(''); setNotice(''); setLoading(true)
    setAttempt((current) => current + 1)
    setOpen(true)
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!draft || busy) return
    setError(''); setNotice('')
    const name = draft.display_name.trim()
    const message = draft.invitation_message.trim()
    if (!name || !message) {
      setError('Bạn hãy nhập tên khách mời và lời nhắn riêng.')
      return
    }
    setBusy(true)
    try {
      const profile = await updateInvitation(accessToken, {
        slug: link.guest_slug, name, message, greeting: draft.greeting.trim() || `Hello ${name},`,
      })
      setDraft(profile)
      setNotice(`Đã lưu lời mời cho ${profile.display_name}.`)
      onUpdated(profile)
    } catch {
      setError('Chưa lưu được lời mời. Nội dung bạn nhập vẫn được giữ; hãy kiểm tra kết nối và thử lại.')
    } finally { setBusy(false) }
  }

  return <>
    <button className="button button-outline" type="button" aria-expanded={open}
      aria-controls={`invitation-editor-${link.guest_slug}`} onClick={load} disabled={open}>
      Sửa lời mời
    </button>
    {open && <form id={`invitation-editor-${link.guest_slug}`} className="invitation-editor"
      aria-label={`Sửa lời mời /${link.guest_slug}`} onSubmit={save}>
      <h4>Lời mời /{link.guest_slug}</h4>
      <p>Link đã gửi và phản hồi RSVP của khách được giữ nguyên.</p>
      {loading && <p role="status">Đang tải lời mời…</p>}
      {error && <p role="alert">{error}</p>}
      {notice && <p role="status">{notice}</p>}
      {draft && <fieldset disabled={busy}>
        <label>Tên khách mời
          <input value={draft.display_name} maxLength={100} required
            onChange={(event) => { setDraft({ ...draft, display_name: event.target.value }); setNotice('') }} />
        </label>
        <label>Lời chào (không bắt buộc)
          <input value={draft.greeting} maxLength={200} placeholder={`Hello ${draft.display_name},`}
            onChange={(event) => { setDraft({ ...draft, greeting: event.target.value }); setNotice('') }} />
        </label>
        <label>Lời nhắn riêng
          <textarea value={draft.invitation_message} maxLength={2000} rows={5} required
            onChange={(event) => { setDraft({ ...draft, invitation_message: event.target.value }); setNotice('') }} />
        </label>
        <button className="button button-solid" type="submit">{busy ? 'Đang lưu…' : 'Lưu thay đổi'}</button>
      </fieldset>}
      {!loading && !draft && <button className="button button-outline" type="button" onClick={load}>Thử tải lại</button>}
      <button className="button button-outline" type="button" disabled={busy} onClick={() => setOpen(false)}>
        {notice ? 'Đóng' : 'Hủy'}
      </button>
    </form>}
  </>
}
