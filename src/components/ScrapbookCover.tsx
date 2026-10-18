import type { Invite } from '../data/invites'
import { photos } from '../data/photos'
import { archive, event, formatEventDate, formatEventTime } from '../data/event'
import SamplePhoto from './SamplePhoto'

export default function ScrapbookCover({ invite }: { invite: Invite }) {
  return (
    <section className="cover" aria-labelledby="cover-title">
      <div className="cover-copy">
        {/* <p className="eyebrow">
          <span className="small-cross" aria-hidden="true">
            ✳
          </span>{' '}
          A day to remember
        </p> */}
        <h1 id="cover-title" lang="en">
          The things
          <br />
          we take
          <br />
          <em>with us.</em>
        </h1>
        <div className="invitation-copy">
          <p className="sample-label">
            {invite.sample
              ? `Lời mời thử nghiệm · ${invite.relationshipLabel}`
              : 'Lời mời dành riêng cho bạn'}
          </p>
          <h2>{invite.greeting}</h2>
          <p>{invite.paragraph}</p>
          <p className="cover-event-summary">
            <span>
              {formatEventDate(event.date)} · {formatEventTime(event.startTime)}
              –{formatEventTime(event.endTime)} · {event.timezone}
            </span>
            <span>{event.venue}</span>
          </p>
          <a href="#event-details" className="text-link cover-link">
            Xem thông tin buổi lễ <span aria-hidden="true">↓</span>
          </a>
        </div>
      </div>
      <div className="cover-image">
        {/* <div className="cover-image-heading meta">
          <span>Hồ sơ hình ảnh / 01</span>
          <span>{archive.year}</span>
        </div> */}
        <SamplePhoto photo={photos[0]} number="01" priority />
        {/* <p className="image-disclaimer">
          Hình ảnh minh họa bố cục, không phải địa điểm buổi lễ.
        </p> */}
      </div>
      <div className="cover-bottom meta">
        <span>Một chương khép lại. Một hành trình mở ra.</span>
        <span aria-hidden="true">Cuộn để khám phá ↓</span>
      </div>
    </section>
  )
}
