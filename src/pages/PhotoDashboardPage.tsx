import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { galleryImages } from '../components/ui/gallery-images'
import { getGalleryCaptions, setGalleryCaption } from '../services/gallery'
import { getRsvpDashboard, rsvpConfigured } from '../services/rsvp'

function PhotoEditor({ image, initialCaption, accessToken }: {
  image: typeof galleryImages[number]; initialCaption: string; accessToken: string
}) {
  const [caption, setCaption] = useState(initialCaption)
  const [savedCaption, setSavedCaption] = useState(initialCaption)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState(false)
  const fileName = decodeURIComponent(image.file)

  return (
    <form className="photo-editor" onSubmit={async event => {
      event.preventDefault()
      setSaving(true)
      setMessage('')
      setError(false)
      try {
        const saved = await setGalleryCaption(accessToken, image.file, caption)
        setCaption(saved.caption)
        setSavedCaption(saved.caption)
        setMessage('Đã lưu caption.')
      } catch {
        setError(true)
        setMessage('Chưa lưu được. Kiểm tra kết nối, mã quản trị và thử lại.')
      } finally {
        setSaving(false)
      }
    }}>
      <img src={image.url} alt={image.title} loading="lazy" />
      <div className="photo-editor-fields">
        <p className="photo-file-name">{fileName}</p>
        <label htmlFor={`caption-${image.id}`}>Caption</label>
        <textarea id={`caption-${image.id}`} value={caption} maxLength={500} rows={4}
          disabled={saving} onChange={event => { setCaption(event.target.value); setMessage('') }} />
        <small>{caption.length}/500 · Để trống để bỏ caption.</small>
        <button className="button button-outline" type="submit" disabled={saving || caption === savedCaption}>
          {saving ? 'Đang lưu…' : 'Lưu caption'}
        </button>
        {message && <p role={error ? 'alert' : 'status'}>{message}</p>}
      </div>
    </form>
  )
}

function PhotoDashboard({ accessToken }: { accessToken: string }) {
  const [captions, setCaptions] = useState<Record<string, string> | null>(null)
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const canConnect = rsvpConfigured && Boolean(accessToken)

  useEffect(() => {
    if (!canConnect) return
    let cancelled = false
    Promise.all([getRsvpDashboard(accessToken), getGalleryCaptions()])
      .then(([, rows]) => {
        if (!cancelled) setCaptions(Object.fromEntries(rows.map(row => [row.file_path, row.caption])))
      })
      .catch(() => { if (!cancelled) setError(true) })
    return () => { cancelled = true }
  }, [accessToken, canConnect, attempt])

  return (
    <section className="dashboard section-space" aria-labelledby="photos-title">
      <div className="dashboard-heading">
        <div>
          <p className="eyebrow">Ảnh / Quản trị riêng tư</p>
          <h1 id="photos-title">Những tấm <em>hình.</em></h1>
          <p>Viết vài dòng cho từng kỷ niệm. Caption đã lưu sẽ hiện trên lời mời.</p>
        </div>
        {accessToken && <Link className="button button-outline" to={`/admin/rsvp?${new URLSearchParams({ key: accessToken })}`}>Về RSVP</Link>}
      </div>
      <p>Thêm hoặc xóa ảnh trong thư mục public/gallery rồi dựng lại website. Trang này quản lý caption của những ảnh hiện có.</p>
      {!canConnect ? <p className="dashboard-notice">{rsvpConfigured
        ? 'Hãy mở từ trang RSVP bằng đường dẫn quản trị riêng có mã truy cập.'
        : 'Bản dựng này chưa có cấu hình Supabase.'}</p>
        : error ? <div className="dashboard-notice" role="alert">
          <p>Chưa thể tải quản trị ảnh. Kiểm tra mã quản trị, kết nối và việc cập nhật cơ sở dữ liệu.</p>
          <button className="button button-outline" onClick={() => { setError(false); setAttempt(value => value + 1) }}>Thử lại</button>
        </div>
        : captions === null ? <p role="status">Đang tải ảnh và caption…</p>
        : <>
          <p>{galleryImages.length} ảnh kỷ niệm</p>
          <div className="photo-editor-grid">
            {[...galleryImages].sort((a, b) => a.file.localeCompare(b.file)).map(image => (
              <PhotoEditor key={image.file} image={image} initialCaption={captions[image.file] ?? ''} accessToken={accessToken} />
            ))}
          </div>
          {galleryImages.length === 0 && <p>Chưa có ảnh kỷ niệm.</p>}
        </>}
    </section>
  )
}

export default function PhotoDashboardPage() {
  const [params] = useSearchParams()
  const accessToken = params.get('key') ?? ''
  return <PhotoDashboard key={accessToken} accessToken={accessToken} />
}
