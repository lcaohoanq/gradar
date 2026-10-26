import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import type { RefObject } from 'react'

const sessionKey = 'gradar:cover-entrance-seen'

/** One short opening per session; the invitation stays usable throughout. */
export default function useCoverEntrance(coverRef: RefObject<HTMLElement | null>, slug: string) {
  useGSAP(() => {
    const cover = coverRef.current
    if (!cover) return

    let seen = false
    try { seen = sessionStorage.getItem(sessionKey) === '1' } catch { /* Storage is optional. */ }
    if (seen || (location.hash && location.hash !== '#home') || cover.getBoundingClientRect().top < -24) return

    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const select = gsap.utils.selector(cover)
      cover.dataset.coverEntrance = 'playing'

      function remember() {
        cover!.dataset.coverEntrance = 'complete'
        try { sessionStorage.setItem(sessionKey, '1') } catch { /* Storage is optional. */ }
        removeListeners()
      }

      const timeline = gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: remember })
        .fromTo(select('.photo-frame'),
          { clipPath: 'inset(0 100% 0 0)' },
          { clipPath: 'inset(0 0% 0 0)', duration: 1 }, 0)
        .fromTo(select('.photo-frame img'),
          { scale: 1.065 }, { scale: 1, duration: 1.6 }, 0)
        .fromTo(select('.cover-title-line > *'),
          { yPercent: 110, opacity: 0 },
          { yPercent: 0, opacity: 1, stagger: 0.13, duration: 0.85 }, 0.16)
        .fromTo(select('.invitation-copy > *'),
          { y: 14, opacity: 0 },
          { y: 0, opacity: 1, stagger: 0.1, duration: 0.65 }, 0.52)
        .fromTo(select('.cover-event-details'),
          { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.65 }, 0.76)
        .fromTo(select('.cover-rsvp'),
          { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55 }, 0.96)

      // Finish immediately for a reader who starts navigating or using the page.
      function finish() { timeline.progress(1).pause() }
      function removeListeners() {
        window.removeEventListener('wheel', finish)
        window.removeEventListener('touchstart', finish)
        window.removeEventListener('pointerdown', finish)
        window.removeEventListener('keydown', finish)
        window.removeEventListener('scroll', finish)
        cover!.removeEventListener('focusin', finish)
      }
      window.addEventListener('wheel', finish, { passive: true })
      window.addEventListener('touchstart', finish, { passive: true })
      window.addEventListener('pointerdown', finish, { passive: true })
      window.addEventListener('keydown', finish)
      window.addEventListener('scroll', finish, { passive: true })
      cover.addEventListener('focusin', finish)

      return () => {
        removeListeners()
        delete cover.dataset.coverEntrance
      }
    })

    return () => media.revert()
  }, { scope: coverRef, dependencies: [slug], revertOnUpdate: true })
}
