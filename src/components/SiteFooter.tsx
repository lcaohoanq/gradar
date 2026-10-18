import { Link } from 'react-router-dom'
import { archive } from '../data/event'

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div>
        <Link className="footer-name" to="/">
          {archive.host}’s Graduation Archive
        </Link>
        <p>Made with gratitude · {archive.year}</p>
      </div>
      <p className="footer-status">
        RSVP / Bản xem trước
        <br />
        Chưa phát hành lời mời chính thức
      </p>
    </footer>
  )
}
