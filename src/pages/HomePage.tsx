import { Link } from 'react-router-dom'
import { archive } from '../data/event'

export default function HomePage() {
  return (
    <section className="route-state home-page">
      <p className="eyebrow">Một cuốn lưu trữ nhỏ · {archive.year}</p>
      <h1 lang="en">
        The things
        <br />
        we take <em>with us.</em>
      </h1>
      <p>
        Graduation Archive của {archive.host} — một chỗ dành cho lời mời, những
        tấm ảnh và những điều muốn giữ lại.
      </p>
      <p className="home-help">
        Nếu bạn được mời, hãy mở đường dẫn riêng mà Hoàng gửi để xem lời mời và
        gửi RSVP. Bản mẫu bên dưới chỉ dùng để xem trước thiết kế.
      </p>
      <Link className="button button-solid" to="/invite/demo">
        Mở lời mời mẫu <span aria-hidden="true">↗</span>
      </Link>
      <span className="meta home-edition">Bản xem trước / RSVP đang thử nghiệm</span>
    </section>
  )
}
