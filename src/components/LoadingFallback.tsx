export default function LoadingFallback() {
  return (
    <div
      className="route-state loading-state"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <span className="meta">Graduation Archive</span>
      <p className="state-heading">Đang mở một trang mới…</p>
      <p>Nội dung bản xem trước đang được tải.</p>
      <span className="loading-line" aria-hidden="true" />
    </div>
  )
}
