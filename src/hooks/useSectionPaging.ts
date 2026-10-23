import { useEffect, useRef } from 'react'

export default function useSectionPaging(pageKey: string | undefined) {
  const pageRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const page = pageRef.current
    if (!page) return

    const root = document.documentElement
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let animating = false
    let consumed = false
    let lastWheel = 0
    let delta = 0

    function stop() {
      cancelAnimationFrame(frame)
      animating = false
      root.classList.remove('invite-paging')
    }

    function onWheel(event: WheelEvent) {
      if (root.classList.contains('tst-section-transition') && !event.ctrlKey) {
        event.preventDefault()
        return
      }
      if (event.ctrlKey || reducedMotion.matches || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
      if (event.target instanceof Element) {
        if (event.target.closest('input, textarea, select, [contenteditable="true"]')) return
        // Leave independently scrollable controls to the browser.
        for (let node = event.target; node !== page && node.parentElement; node = node.parentElement) {
          if (/(auto|scroll)/.test(getComputedStyle(node).overflowY) && node.scrollHeight > node.clientHeight) return
        }
      }

      // A zoomed layout, expanded form or short viewport must remain readable.
      const visibleSection = Array.from(page!.children).find(section => {
        const bounds = section.getBoundingClientRect()
        return bounds.top <= 2 && bounds.bottom > 2
      })
      if (visibleSection && visibleSection.getBoundingClientRect().height > innerHeight + 2) return

      const now = performance.now()
      if (!animating && now - lastWheel > 180) {
        consumed = false
        delta = 0
      }
      lastWheel = now
      event.preventDefault()
      if (animating || consumed) return

      delta += event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1)
      if (Math.abs(delta) < 24) return

      const sections = Array.from(page!.children)
      const start = window.scrollY
      const tops = sections.flatMap(section => {
        const top = section.getBoundingClientRect().top + start
        return section.classList.contains('cover-intro')
          ? [top, top + section.getBoundingClientRect().height / 2]
          : [top]
      })
      let index = 0
      for (let i = 0; i < tops.length; i++) {
        if (tops[i] <= start + 2) index = i
      }
      const direction = Math.sign(delta)
      let target = tops[index + direction] ?? (direction < 0 ? 0 : start)
      target = Math.max(0, Math.min(target, root.scrollHeight - innerHeight))
      consumed = true
      if (Math.abs(target - start) < 1) return

      animating = true
      root.classList.add('invite-paging')
      const desktopDesk = window.matchMedia('(min-width: 1001px) and (hover: hover) and (pointer: fine)').matches
        && sections.some(section => {
          if (section.id !== 'rsvp') return false
          const top = section.getBoundingClientRect().top + start
          return Math.abs(start - top) < 2 || Math.abs(target - top) < 2
        })
      const duration = desktopDesk ? 850 : 650
      const started = performance.now()
      function tick(time: number) {
        const progress = Math.min(1, (time - started) / duration)
        const eased = progress < 0.5
          ? 4 * progress ** 3
          : 1 - (-2 * progress + 2) ** 3 / 2
        window.scrollTo({ top: start + (target - start) * eased, behavior: 'instant' })
        if (progress < 1) frame = requestAnimationFrame(tick)
        else stop()
      }
      frame = requestAnimationFrame(tick)
    }

    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('keydown', stop)
    window.addEventListener('pointerdown', stop)
    reducedMotion.addEventListener('change', stop)
    return () => {
      stop()
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', stop)
      window.removeEventListener('pointerdown', stop)
      reducedMotion.removeEventListener('change', stop)
    }
  }, [pageKey])

  return pageRef
}
