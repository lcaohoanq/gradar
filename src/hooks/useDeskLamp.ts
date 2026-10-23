import { useEffect, useRef, useState, useSyncExternalStore } from 'react'

const desktopQuery = '(min-width: 1001px) and (hover: hover) and (pointer: fine)'
const motionQuery = '(prefers-reduced-motion: reduce)'

function subscribeDesktop(notify: () => void) {
  const media = window.matchMedia(desktopQuery)
  media.addEventListener('change', notify)
  return () => media.removeEventListener('change', notify)
}

function subscribeMotion(notify: () => void) {
  const media = window.matchMedia(motionQuery)
  media.addEventListener('change', notify)
  return () => media.removeEventListener('change', notify)
}

type Phase = 'waiting' | 'dark' | 'ready' | 'off'

export default function useDeskLamp() {
  const section = useRef<HTMLElement>(null)
  const desktop = useSyncExternalStore(subscribeDesktop, () => window.matchMedia(desktopQuery).matches, () => false)
  const reducedMotion = useSyncExternalStore(subscribeMotion, () => window.matchMedia(motionQuery).matches, () => false)
  const [phase, setPhase] = useState<Phase>('waiting')
  const visited = useRef(false)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])

  function clearTimers() {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }

  useEffect(() => {
    const element = section.current
    const page = element?.closest<HTMLElement>('.invite-page')
    if (!element || !page) return
    const root = document.documentElement
    const previous = element.previousElementSibling
    const next = element.nextElementSibling
    let frame = 0

    if (desktop) {
      page.classList.add('has-desk-ambience')
      previous?.classList.add('desk-approach')
      next?.classList.add('desk-departure')
    }

    function update() {
      frame = 0
      const bounds = element!.getBoundingClientRect()
      const height = window.innerHeight
      // One shared background removes the seam between the light and dark pages.
      // The same envelope runs backwards when leaving either side of the desk.
      const entrance = Math.min(1, Math.max(0, 1 - bounds.top / height))
      const exit = Math.min(1, Math.max(0, bounds.bottom / height))
      const progress = Math.min(entrance, exit)
      const visible = bounds.top < height * 0.6 && bounds.bottom > height * 0.4
      const presence = reducedMotion ? (visible ? 1 : 0) : progress * progress * (3 - 2 * progress)

      if (desktop) {
        const cream = [247, 245, 240]
        const dusk = [146, 120, 94]
        const night = [11, 13, 14]
        const from = presence < 0.5 ? cream : dusk
        const to = presence < 0.5 ? dusk : night
        const amount = presence < 0.5 ? presence * 2 : (presence - 0.5) * 2
        const color = from.map((channel, index) => Math.round(channel + (to[index] - channel) * amount))
        page!.style.setProperty('--desk-ambient', `rgb(${color.join(' ')})`)
        page!.style.setProperty('--desk-presence', String(presence))
        page!.style.setProperty('--desk-shade', String(reducedMotion ? 0 : Math.sin(progress * Math.PI) * 0.35))
      }
      root.classList.toggle('desk-lamp-active', desktop && presence > 0.55)
      if (visited.current || !(desktop && !reducedMotion ? progress >= 0.96 : visible)) return
      visited.current = true
      if (!desktop || reducedMotion) setPhase('off')
      else {
        setPhase('dark')
        // Finish the entrance with the lamp off; only the switch turns it on.
        timers.current.push(setTimeout(() => setPhase('off'), 1250))
      }
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update)
    }

    const observer = new ResizeObserver(schedule)
    observer.observe(page)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    schedule()
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      root.classList.remove('desk-lamp-active')
      page.classList.remove('has-desk-ambience')
      previous?.classList.remove('desk-approach')
      next?.classList.remove('desk-departure')
      for (const property of ['--desk-ambient', '--desk-presence', '--desk-shade']) page.style.removeProperty(property)
    }
  }, [desktop, reducedMotion])

  useEffect(() => () => clearTimers(), [])

  const on = phase === 'ready'
  const canWrite = !desktop || on

  function toggle() {
    clearTimers()
    visited.current = true
    setPhase(on ? 'off' : 'ready')
  }

  return { section, desktop, phase, on, canWrite, toggle }
}
