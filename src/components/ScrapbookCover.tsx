import type { Invite } from '../data/invites'
import { photos } from '../data/photos'
import SamplePhoto from './SamplePhoto'
import { TiltSlideTransitionNavbar } from './sora-ui/tilt-slide-transition'
import CoverInvitation from './CoverInvitation'

export default function ScrapbookCover({ invite }: { invite: Invite }) {
  return (
    <section className="cover" id="home" aria-labelledby="cover-title">
      <div className="cover-overscroll" aria-hidden="true">
        <span>Cuộn xuống<br />để khám phá<br />lời mời</span>
      </div>
      <header className="cover-header">
        <TiltSlideTransitionNavbar
          animateSections
          activePage="home"
          brandName=""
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
        <CoverInvitation invite={invite} />
      </div>
      {/* <div className="cover-bottom meta">
        <span>Một chương khép lại. Một hành trình mở ra.</span>
        <span aria-hidden="true">↓</span>
      </div> */}
    </section>
  )
}
