import { Link, useLocation } from 'react-router-dom'
import { archive } from '../data/event'

export default function ArchiveHeader() {
  const { pathname } = useLocation()
  return (
    <header className="archive-header">
      <Link
        className="brand"
        to="/"
        aria-label="Trang chủ Graduation Archive của Hoàng"
      >
        <span className="brand-mark" aria-hidden="true">
          h.
        </span>
        <span>
          <span className="brand-name">{archive.host}’s</span>
          <span className="brand-caption">Graduation Archive</span>
        </span>
      </Link>
      <div className="header-right">
        <span className="meta class-label">Class of {archive.year}</span>
        {pathname.startsWith('/invite/') ? (
          <a className="text-link header-link" href="#event-details">
            Thông tin buổi lễ <span aria-hidden="true">↗</span>
          </a>
        ) : (
          <Link className="text-link header-link" to="/invite/demo">
            Xem bản mẫu <span aria-hidden="true">↗</span>
          </Link>
        )}
      </div>
    </header>
  )
}
