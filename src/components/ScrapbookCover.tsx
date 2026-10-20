import type { Invite } from '../data/invites'
import { photos } from '../data/photos'
import SamplePhoto from './SamplePhoto'
import { TiltSlideTransitionNavbar } from './sora-ui/tilt-slide-transition'

export default function ScrapbookCover({ invite }: { invite: Invite }) {
  return (
    <section className="cover" id="home" aria-labelledby="cover-title">
      <header className="cover-header">
        <TiltSlideTransitionNavbar
          animateSections
          activePage="home"
          brandName="hoanglc"
          pageHrefs={{ home: '#home', gallery: '#gallery', info: '#event-details' }}
        />
      </header>
      <div className="cover-image">
        <SamplePhoto photo={photos[0]} number="01" priority />
      </div>
      <div className="cover-copy">
        {/* <p className="eyebrow">
          <span className="small-cross" aria-hidden="true">
            ✳
          </span>{' '}
          A day to remember
        </p> */}
        <h1 id="cover-title" lang="en">
          Release
          <br />
          hoanglc
          <br />
          <em>v1.0.0</em>
        </h1>
        <div className="invitation-copy">
          <p className="sample-label">
            {/* {invite.sample
              ? `Lời mời thử nghiệm · ${invite.relationshipLabel}`
              : 'Lời mời dành riêng cho bạn'} */}
          </p>
          <h2>{invite.greeting}</h2>
          <p>{invite.message}</p>
          {/* <p className="cover-event-summary">
            <span>
              {formatEventDate(event.date)} · {formatEventTime(event.startTime)}
              –{formatEventTime(event.endTime)} · {event.timezone}
            </span>
            <span>{event.venue}</span>
          </p> */}
          <a href="#event-details" className="text-link cover-link">
            Xem thông tin buổi lễ <span aria-hidden="true">↓</span>
          </a>
        </div>
      </div>
      {/* <div className="cover-bottom meta">
        <span>Một chương khép lại. Một hành trình mở ra.</span>
        <span aria-hidden="true">↓</span>
      </div> */}
    </section>
  )
}
