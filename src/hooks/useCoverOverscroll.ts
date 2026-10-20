import { useEffect, type RefObject } from 'react'

export default function useCoverOverscroll(pageRef: RefObject<HTMLDivElement | null>, pageKey?: string) {
  useEffect(() => {
    const page = pageRef.current
    const cover = page?.querySelector<HTMLElement>('.cover')
    if (!page || !cover) return
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
    let distance = 0
    let frame = 0
    let releaseTimer = 0
    let touchStart: number | null = null

    function reset() {
      cancelAnimationFrame(frame)
      clearTimeout(releaseTimer)
      distance = 0
      cover!.classList.remove('cover-pulling')
      cover!.style.removeProperty('--cover-pull')
      document.documentElement.classList.remove('invite-overscrolling')
    }

    function paint(value: number) {
      distance = value
      document.documentElement.classList.add('invite-overscrolling')
      cover!.classList.add('cover-pulling')
      cover!.style.setProperty('--cover-pull', `${value}px`)
    }

    function release() {
      cancelAnimationFrame(frame)
      const from = distance
      const started = performance.now()
      function tick(now: number) {
        const progress = Math.min(1, (now - started) / 650)
        paint(from * (1 - progress) ** 3)
        if (progress < 1) frame = requestAnimationFrame(tick)
        else reset()
      }
      frame = requestAnimationFrame(tick)
    }

    function canPull(target: EventTarget | null) {
      return !reducedMotion.matches && page!.getBoundingClientRect().top >= -2
        && !document.documentElement.classList.contains('tst-section-transition')
        && !(target instanceof Element && target.closest('input, textarea, select, [contenteditable="true"]'))
    }

    function onWheel(event: WheelEvent) {
      if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
      if (event.deltaY >= 0) {
        if (distance) reset()
        return
      }
      if (!canPull(event.target)) return
      event.preventDefault()
      event.stopImmediatePropagation()
      cancelAnimationFrame(frame)
      clearTimeout(releaseTimer)
      const limit = Math.min(185, innerHeight * 0.23)
      const delta = Math.abs(event.deltaY) * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1)
      paint(Math.min(limit, distance + delta * 0.45 * (1 - distance / (limit * 1.2))))
      releaseTimer = window.setTimeout(release, 160)
    }

    function onTouchStart(event: TouchEvent) {
      reset()
      touchStart = event.touches.length === 1 && canPull(event.target) ? event.touches[0].clientY : null
    }

    function onTouchMove(event: TouchEvent) {
      if (touchStart === null || event.touches.length !== 1 || !canPull(event.target)) return
      const delta = event.touches[0].clientY - touchStart
      if (delta <= 0) { reset(); return }
      event.preventDefault()
      const limit = Math.min(185, innerHeight * 0.23)
      paint(limit * (1 - Math.exp(-delta / (limit * 2))))
    }

    function onTouchEnd() {
      touchStart = null
      if (distance) release()
    }

    function onScroll() { if (page!.getBoundingClientRect().top < -2) reset() }

    window.addEventListener('wheel', onWheel, { passive: false, capture: true })
    cover.addEventListener('touchstart', onTouchStart, { passive: true })
    cover.addEventListener('touchmove', onTouchMove, { passive: false })
    window.addEventListener('touchend', onTouchEnd)
    window.addEventListener('touchcancel', onTouchEnd)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('keydown', reset)
    reducedMotion.addEventListener('change', reset)
    return () => {
      reset()
      window.removeEventListener('wheel', onWheel, true)
      cover.removeEventListener('touchstart', onTouchStart)
      cover.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('touchend', onTouchEnd)
      window.removeEventListener('touchcancel', onTouchEnd)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('keydown', reset)
      reducedMotion.removeEventListener('change', reset)
    }
  }, [pageRef, pageKey])
}
