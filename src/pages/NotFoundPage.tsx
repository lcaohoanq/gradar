import { Link } from 'react-router-dom'

export default function NotFoundPage({
  invitation = false,
}: {
  invitation?: boolean
}) {
  return (
    <section className="route-state not-found-page">
      <p className="eyebrow">
        {invitation
          ? 'Đường dẫn lời mời chưa khả dụng'
          : '404 / Một trang chưa được viết'}
      </p>
      <h1>
        {invitation
          ? 'Chưa tìm thấy lời mời.'
          : 'Có lẽ bạn đã rẽ sang một trang khác.'}
      </h1>
      <p>
        {invitation
          ? 'Hãy kiểm tra lại đường dẫn hoặc liên hệ Hoàng để nhận đúng lời mời. Bản xem trước hiện chỉ có các đường dẫn thử nghiệm, chưa có danh sách khách thật.'
          : 'Trang này không có trong Graduation Archive. Bạn có thể quay về trang đầu để tiếp tục.'}
      </p>
      <div className="state-actions">
        <Link className="button button-solid" to="/">
          Về trang đầu <span aria-hidden="true">↗</span>
        </Link>
        <Link className="text-link" to="/invite/demo">
          Xem lời mời mẫu <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </section>
  )
}
