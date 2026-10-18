import type { Invite } from '../data/invites'
import { archive } from '../data/event'

export default function PersonalNote({ invite }: { invite: Invite }) {
  return (
    <section
      className="personal-note section-space"
      aria-labelledby="note-title"
    >
      <div className="note-margin">
        <span className="meta">02 / Đôi lời</span>
        <span className="note-asterisk" aria-hidden="true">
          ✳
        </span>
      </div>
      <div className="note-content">
        <p className="sample-label">
          {invite.sample
            ? `Lời nhắn thử nghiệm · ${invite.relationshipLabel}`
            : 'Lời nhắn dành riêng cho bạn'}
        </p>
        <h2 id="note-title">Đôi lời gửi {invite.name},</h2>
        <p className="note-body">{invite.message}</p>
        <p className="note-signoff">
          Hẹn gặp ở một chương mới,
          <span className="signature">{archive.host}</span>
        </p>
      </div>
    </section>
  )
}
