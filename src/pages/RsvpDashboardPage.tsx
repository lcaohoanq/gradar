import { Fragment, useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import InvitationManager from '../components/InvitationManager'
import StoryExportPanel from '../components/StoryExportPanel'
import {
  clearManualRsvp,
  getRsvpDashboard,
  rsvpConfigured,
  setManualRsvp,
  type DashboardRsvp,
  type RsvpStatus,
} from '../services/rsvp'

const statusLabels: Record<RsvpStatus, string> = {
  attending: 'Sẽ tham dự',
  declined: 'Không tham dự',
  maybe: 'Chưa chắc',
}

function formatTimestamp(value: string | null) {
  if (!value) return 'Chưa phản hồi'
  return new Intl.DateTimeFormat('vi-VN', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(new Date(value))
}

function ManualRsvpEditor({ row, accessToken, onSaved, onCancel }: {
  row: DashboardRsvp
  accessToken: string
  onSaved: () => Promise<void>
  onCancel: () => void
}) {
  const [status, setStatus] = useState<RsvpStatus>(row.status ?? 'attending')
  const [partySize, setPartySize] = useState(row.status === 'attending' ? row.partySize : 1)
  const [message, setMessage] = useState(row.source === 'manual' ? row.message : '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(false)

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setError(false)
    try {
      await setManualRsvp(accessToken, row.guestSlug, {
        status, partySize: status === 'attending' ? partySize : 1, message: message.trim(),
      })
      await onSaved()
      onCancel()
    } catch {
      setError(true)
    } finally {
      setSaving(false)
    }
  }

  async function clear() {
    setSaving(true)
    setError(false)
    try {
      await clearManualRsvp(accessToken, row.guestSlug)
      await onSaved()
      onCancel()
    } catch {
      setError(true)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="dashboard-manual-form" onSubmit={save}>
      <p>Ghi nhận phản hồi qua tin nhắn của {row.displayName}</p>
      <div className="dashboard-manual-fields">
        <label>Phản hồi
          <select value={status} onChange={(event) => setStatus(event.target.value as RsvpStatus)} disabled={saving}>
            <option value="attending">Sẽ tham dự</option>
            <option value="declined">Không tham dự</option>
            <option value="maybe">Chưa chắc</option>
          </select>
        </label>
        {status === 'attending' && <label>Số người
          <input type="number" min="1" max="100" required value={partySize}
            onChange={(event) => setPartySize(Number(event.target.value))} disabled={saving} />
        </label>}
      </div>
      <label>Ghi chú (nếu có)
        <textarea maxLength={500} value={message} onChange={(event) => setMessage(event.target.value)} disabled={saving}
          placeholder="Ví dụ: xác nhận qua Messenger" />
      </label>
      {error && <p className="dashboard-manual-error" role="alert">Chưa lưu được phản hồi. Vui lòng thử lại.</p>}
      <div className="dashboard-manual-actions">
        <button className="button button-solid" type="submit" disabled={saving || partySize < 1}>Lưu phản hồi</button>
        <button className="button button-outline" type="button" onClick={onCancel} disabled={saving}>Hủy</button>
        {row.source === 'manual' && <button className="button button-outline" type="button" onClick={clear} disabled={saving}>Xóa ghi nhận thủ công</button>}
      </div>
    </form>
  )
}

export default function RsvpDashboardPage() {
  const [searchParams] = useSearchParams()
  const accessToken = searchParams.get('key') ?? ''
  const canConnect = rsvpConfigured && Boolean(accessToken)
  const [rows, setRows] = useState<DashboardRsvp[]>([])
  const [loading, setLoading] = useState(canConnect)
  const [error, setError] = useState(false)
  const [editingSlug, setEditingSlug] = useState<string | null>(null)

  useEffect(() => {
    if (!canConnect) return
    let cancelled = false
    getRsvpDashboard(accessToken)
      .then((result) => {
        if (!cancelled) setRows(result)
      })
      .catch(() => {
        if (!cancelled) setError(true)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [accessToken, canConnect])

  const summary = useMemo(() => {
    const attending = rows.filter((row) => row.status === 'attending')
    return {
      invited: rows.length,
      responded: rows.filter((row) => row.status).length,
      attending: attending.length,
      people: attending.reduce((total, row) => total + row.partySize, 0),
      declined: rows.filter((row) => row.status === 'declined').length,
      maybe: rows.filter((row) => row.status === 'maybe').length,
      pending: rows.filter((row) => !row.status).length,
    }
  }, [rows])

  async function refreshDashboard() {
    if (!canConnect) return
    setLoading(true)
    setError(false)
    try {
      setRows(await getRsvpDashboard(accessToken))
    } catch {
      setError(true)
    } finally {
      setLoading(false)
    }
  }

  const unavailableMessage = !rsvpConfigured
    ? 'Bản dựng này chưa có cấu hình Supabase.'
    : 'Hãy mở đúng đường dẫn quản trị riêng có mã truy cập.'

  return (
    <section className="dashboard section-space" aria-labelledby="dashboard-title">
      <div className="dashboard-heading">
        <div>
          <p className="eyebrow">RSVP / Tổng hợp riêng tư</p>
          <h1 id="dashboard-title">
            Những lời
            <br />
            <em>hồi âm.</em>
          </h1>
          <p>
            Danh sách này chỉ dành cho Hoàng. Mỗi lần tải lại sẽ đọc dữ liệu mới
            nhất từ Supabase.
          </p>
        </div>
        {canConnect && (
          <button
            className="button button-outline"
            type="button"
            onClick={refreshDashboard}
            disabled={loading}
          >
            {loading ? 'Đang tải…' : 'Làm mới'}{' '}
            <span aria-hidden="true">↻</span>
          </button>
        )}
      </div>

      {!canConnect && <p className="dashboard-notice">{unavailableMessage}</p>}
      {error && (
        <p className="dashboard-notice" role="alert">
          Không thể mở dữ liệu RSVP. Mã quản trị có thể không hợp lệ hoặc kết
          nối đang gián đoạn.
        </p>
      )}

      {canConnect && !error && (
        <>
          <p><Link className="button button-outline" to={`/admin/photos?${new URLSearchParams({ key: accessToken })}`}>Quản trị ảnh</Link></p>
          <InvitationManager key={accessToken} accessToken={accessToken} onCreated={refreshDashboard}
            onUpdated={(profile) => setRows((current) => current.map((row) => row.guestSlug === profile.guest_slug
              ? { ...row, displayName: profile.display_name } : row))} />
          <div className="dashboard-summary" aria-label="Tóm tắt RSVP">
            <article>
              <span>Đã mời</span>
              <strong>{summary.invited}</strong>
            </article>
            <article>
              <span>Đã hồi âm</span>
              <strong>{summary.responded}</strong>
            </article>
            <article>
              <span>Sẽ tham dự</span>
              <strong>{summary.attending}</strong>
              <small>{summary.people} người</small>
            </article>
            <article>
              <span>Không tham dự</span>
              <strong>{summary.declined}</strong>
            </article>
            <article>
              <span>Chưa chắc</span>
              <strong>{summary.maybe}</strong>
            </article>
            <article>
              <span>Chưa trả lời</span>
              <strong>{summary.pending}</strong>
            </article>
          </div>

          <StoryExportPanel key={accessToken} guests={rows} disabled={loading} />
          <div className="dashboard-table-wrap" aria-busy={loading}>
            <table className="dashboard-table">
              <caption className="visually-hidden">
                Danh sách phản hồi theo từng khách
              </caption>
              <thead>
                <tr>
                  <th scope="col">Khách</th>
                  <th scope="col">Trạng thái</th>
                  <th scope="col">Số người</th>
                  <th scope="col">Lời nhắn</th>
                  <th scope="col">Cập nhật</th>
                  <th scope="col">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (<Fragment key={row.guestSlug}>
                  <tr>
                    <th scope="row">
                      {row.displayName}
                      <small>/{row.guestSlug}</small>
                    </th>
                    <td>
                      <span className={`dashboard-status ${row.status ?? 'pending'}`}>
                        {row.status ? statusLabels[row.status] : 'Chưa phản hồi'}
                      </span>
                      {row.source && <small className="dashboard-source">{row.source === 'manual' ? 'Qua tin nhắn' : 'Qua website'}</small>}
                    </td>
                    <td>{row.status === 'attending' ? row.partySize : '—'}</td>
                    <td className="dashboard-message">{row.message || '—'}</td>
                    <td>{formatTimestamp(row.updatedAt)}</td>
                    <td><button className="dashboard-edit-button" type="button"
                      onClick={() => setEditingSlug(editingSlug === row.guestSlug ? null : row.guestSlug)}>
                      {editingSlug === row.guestSlug ? 'Đóng' : 'Ghi nhận / sửa'}
                    </button></td>
                  </tr>
                  {editingSlug === row.guestSlug && <tr key={`${row.guestSlug}-editor`}><td colSpan={6}>
                    <ManualRsvpEditor key={row.guestSlug + row.updatedAt} row={row} accessToken={accessToken}
                      onSaved={async () => setRows(await getRsvpDashboard(accessToken))}
                      onCancel={() => setEditingSlug(null)} />
                  </td></tr>}
                </Fragment>))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  )
}
