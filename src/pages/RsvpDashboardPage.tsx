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
  const [message, setMessage] = useState(row.source === 'manual' ? row.message : '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(false)

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setError(false)
    try {
      await setManualRsvp(accessToken, row.guestSlug, {
        status, partySize: 1, message: message.trim(),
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
      </div>
      <label>Ghi chú (nếu có)
        <textarea maxLength={500} value={message} onChange={(event) => setMessage(event.target.value)} disabled={saving}
          placeholder="Ví dụ: xác nhận qua Messenger" />
      </label>
      {error && <p className="dashboard-manual-error" role="alert">Chưa lưu được phản hồi. Vui lòng thử lại.</p>}
      <div className="dashboard-manual-actions">
        <button className="button button-solid" type="submit" disabled={saving}>Lưu phản hồi</button>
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
  const [messageFilter, setMessageFilter] = useState<'with-message' | 'without-message' | 'all'>('with-message')
  const [statusFilter, setStatusFilter] = useState<RsvpStatus | 'pending' | 'all'>('all')
  const filteredRows = rows.filter((row) => (
    messageFilter === 'all'
    || (messageFilter === 'with-message' ? Boolean(row.message.trim()) : !row.message.trim())
  ) && (statusFilter === 'all' || (row.status ?? 'pending') === statusFilter))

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
      people: attending.length,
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
          <div className="dashboard-message-filter">
            <label htmlFor="dashboard-message-filter">Lọc lời nhắn</label>
            <select id="dashboard-message-filter" value={messageFilter}
              onChange={(event) => {
                setMessageFilter(event.target.value as typeof messageFilter)
                setEditingSlug(null)
              }}>
              <option value="with-message">Có lời nhắn</option>
              <option value="without-message">Chưa có lời nhắn</option>
              <option value="all">Tất cả</option>
            </select>
            <label htmlFor="dashboard-status-filter">Lọc trạng thái</label>
            <select id="dashboard-status-filter" value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value as typeof statusFilter)
                setEditingSlug(null)
              }}>
              <option value="all">Tất cả</option>
              <option value="attending">Sẽ tham dự</option>
              <option value="declined">Không tham dự</option>
              <option value="maybe">Chưa chắc</option>
              <option value="pending">Chưa phản hồi</option>
            </select>
            <p role="status">{loading ? 'Đang tải…' : `Hiển thị ${filteredRows.length} / ${rows.length} khách`}</p>
          </div>
          <div className="dashboard-table-wrap" aria-busy={loading}>
            <table className="dashboard-table" role="table">
              <caption className="visually-hidden">
                Danh sách phản hồi theo từng khách
              </caption>
              <thead>
                <tr>
                  <th scope="col">Khách</th>
                  <th scope="col">Trạng thái</th>
                  <th scope="col">Lời nhắn</th>
                  <th scope="col">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filteredRows.map((row) => (<Fragment key={row.guestSlug}>
                  <tr>
                    <th scope="row">
                      <div className="dashboard-guest-heading">
                        <span>{row.displayName}</span>
                        {row.updatedAt && <time dateTime={row.updatedAt}
                          title={`Cập nhật: ${formatTimestamp(row.updatedAt)}`}
                          aria-label={`Cập nhật: ${formatTimestamp(row.updatedAt)}`}>
                          {formatTimestamp(row.updatedAt)}
                        </time>}
                      </div>
                    </th>
                    <td data-label="Trạng thái">
                      <span className={`dashboard-status ${row.status ?? 'pending'}`}>
                        {row.status ? statusLabels[row.status] : 'Chưa phản hồi'}
                      </span>
                      {row.source && <small className="dashboard-source">{row.source === 'manual' ? 'Qua tin nhắn' : 'Qua website'}</small>}
                    </td>
                    <td data-label="Lời nhắn" className="dashboard-message">{row.message || '—'}</td>
                    <td className="dashboard-row-actions"><button className="dashboard-edit-button" type="button"
                      aria-label={editingSlug === row.guestSlug ? 'Đóng' : 'Ghi nhận / sửa'}
                      title={editingSlug === row.guestSlug ? 'Đóng' : 'Ghi nhận / sửa'}
                      aria-expanded={editingSlug === row.guestSlug}
                      onClick={() => setEditingSlug(editingSlug === row.guestSlug ? null : row.guestSlug)}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                        strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        {editingSlug === row.guestSlug
                          ? <path d="m6 6 12 12M6 18 18 6" />
                          : <><path d="m16 3 5 5-12 12-6 1 1-6Z" /><path d="m14 5 5 5" /></>}
                      </svg>
                    </button></td>
                  </tr>
                  {editingSlug === row.guestSlug && <tr className="dashboard-editor-row" key={`${row.guestSlug}-editor`}><td colSpan={4}>
                    <ManualRsvpEditor key={row.guestSlug + row.updatedAt} row={row} accessToken={accessToken}
                      onSaved={async () => setRows(await getRsvpDashboard(accessToken))}
                      onCancel={() => setEditingSlug(null)} />
                  </td></tr>}
                </Fragment>))}
              </tbody>
            </table>
            {!loading && filteredRows.length === 0 && (
              <p className="dashboard-filter-empty">Không có khách phù hợp với bộ lọc này.</p>
            )}
          </div>
        </>
      )}
    </section>
  )
}
