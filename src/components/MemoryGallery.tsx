import { useRef } from 'react'
import { motion, useInView, useReducedMotion } from 'motion/react'
import FramerMoveableThumbnails from '@/components/ui/framer-moveable-thumbnails'

export default function MemoryGallery() {
  const sectionRef = useRef<HTMLElement>(null)
  const inView = useInView(sectionRef, { amount: 0.5 })
  const reducedMotion = useReducedMotion()
  const visible = inView || reducedMotion
  const transition = reducedMotion
    ? { duration: 0 }
    : { duration: inView ? 2.2 : 0.2, ease: [0.25, 0.1, 0.25, 1] as const }

  return (
    <section ref={sectionRef} id="gallery" className="gallery section-space" aria-labelledby="gallery-title">
      <h2 id="gallery-title" className="gallery-title">
        <motion.span
          initial={false}
          animate={visible ? { x: 0, opacity: 1 } : { x: -24, opacity: 0 }}
          transition={transition}
        >A few things</motion.span>{' '}
        <motion.em
          initial={false}
          animate={visible ? { x: 0, opacity: 1 } : { x: 24, opacity: 0 }}
          transition={{ ...transition, delay: inView && !reducedMotion ? 2.35 : 0 }}
        >worth keeping.</motion.em>
      </h2>
      <FramerMoveableThumbnails />
      {/* <p className="gallery-footnote meta">
        Ảnh minh họa · Kéo, vuốt hoặc chọn ảnh thu nhỏ để xem
      </p> */}
    </section>
  )
}
