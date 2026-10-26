import { useEffect, useRef, useState } from 'react'
import type { Invite } from '../data/invites'
import { photos } from '../data/photos'
import SamplePhoto from './SamplePhoto'
import { TiltSlideTransitionNavbar } from './sora-ui/tilt-slide-transition'
import CoverInvitation from './CoverInvitation'
import EventDetails from './EventDetails'
import useCoverEntrance from '../hooks/useCoverEntrance'

export default function ScrapbookCover({ invite }: { invite: Invite }) {
  const coverRef = useRef<HTMLElement>(null)
  const [onCover, setOnCover] = useState(true)
  useCoverEntrance(coverRef, invite.slug)
  useEffect(() => {
    function checkEntry() {
      const bounds = coverRef.current?.getBoundingClientRect()
      setOnCover(Boolean(bounds && bounds.bottom > innerHeight * 0.6))
    }
    checkEntry()
    window.addEventListener('scroll', checkEntry, { passive: true })
    window.addEventListener('resize', checkEntry)
    return () => {
      window.removeEventListener('scroll', checkEntry)
      window.removeEventListener('resize', checkEntry)
    }
  }, [])

  return (
    <section ref={coverRef} className="cover" id="home" aria-labelledby="cover-title">
      <header className="cover-header" data-on-cover={onCover}>
        <TiltSlideTransitionNavbar
          animateSections
          activePage="home"
          brandName=""
          navItems={[
            { id: 'home', label: 'Lời mời' },
            { id: 'gallery', label: 'Kỷ niệm' },
            { id: 'message', label: 'Hồi âm' },
            { id: 'closing', label: 'Lời nhắn gửi' },
          ]}
          pageHrefs={{ home: '#home', gallery: '#gallery', message: '#rsvp', closing: '#closing' }}
        />
      </header>
      <div className="cover-image">
        <SamplePhoto photo={photos[0]} number="01" priority />
      </div>
      <div className="cover-copy">
        {/* <p className="eyebrow">Một ngày đáng nhớ · {archive.year}</p> */}
        <h1 id="cover-title">
          <span className="cover-title-line"><span>Hẹn bạn ở</span></span>
          <span className="cover-title-line"><em>lễ tốt nghiệp.</em></span>
        </h1>
        {/* <p className="cover-host">{archive.fullName} · {event.organizer}</p> */}
        <CoverInvitation invite={invite} />
        <EventDetails />
        <a className="button button-solid cover-rsvp" href="#rsvp">Xác nhận tham dự <span aria-hidden="true">↓</span></a>
      </div>
    </section>
  )
}
