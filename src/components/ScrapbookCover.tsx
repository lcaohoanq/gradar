import { useEffect, useRef, useState } from 'react'
import type { Invite } from '../data/invites'
import { photos } from '../data/photos'
import SamplePhoto from './SamplePhoto'
import { TiltSlideTransitionNavbar } from './sora-ui/tilt-slide-transition'
import CoverInvitation from './CoverInvitation'

export default function ScrapbookCover({ invite }: { invite: Invite }) {
  const coverRef = useRef<HTMLElement>(null)
  const [entered, setEntered] = useState(false)
  const [onCover, setOnCover] = useState(true)
  useEffect(() => {
    function checkEntry() {
      const bounds = coverRef.current?.getBoundingClientRect()
      setEntered(Boolean(bounds && bounds.top <= 2))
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
    <>
    <section className="cover-intro" aria-label="Cuộn xuống để khám phá lời mời">
      <div className="cover-intro-hint" aria-hidden="true">
        <span>Cuộn xuống<br />để khám phá<br />lời mời</span>
      </div>
      <div className="cover-intro-midpoint" aria-hidden="true" />
    </section>
    <section ref={coverRef} className="cover" id="home" aria-labelledby="cover-title">
      <header className="cover-header" data-entered={entered} data-on-cover={onCover}>
        <TiltSlideTransitionNavbar
          animateSections
          activePage="home"
          brandName=""
          navItems={[
            { id: 'home', label: 'Home' },
            { id: 'gallery', label: 'Gallery' },
            { id: 'info', label: 'Info' },
            { id: 'message', label: 'Message' },
          ]}
          pageHrefs={{ home: '#home', gallery: '#gallery', info: '#event-details', message: '#rsvp' }}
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
        <CoverInvitation invite={invite} active={entered} />
      </div>
      {/* <div className="cover-bottom meta">
        <span>Một chương khép lại. Một hành trình mở ra.</span>
        <span aria-hidden="true">↓</span>
      </div> */}
    </section>
    </>
  )
}
