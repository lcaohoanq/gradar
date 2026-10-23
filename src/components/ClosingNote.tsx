import { useRef } from 'react'
import { motion, useInView, useReducedMotion } from 'motion/react'
import { invitationCopy } from '../data/copy'

export default function ClosingNote() {
  const sectionRef = useRef<HTMLDivElement>(null)
  const inView = useInView(sectionRef, { amount: 0.5 })
  const reducedMotion = useReducedMotion()
  const visible = inView || reducedMotion
  const reveal = (step: number) => ({
    initial: false as const,
    animate: visible ? { y: 0, opacity: 1 } : { y: 60, opacity: 0 },
    transition: reducedMotion
      ? { duration: 0 }
      : {
          duration: visible ? 1.1 : 0.25,
          delay: visible ? 0.15 + step * 1.25 : 0,
          ease: [0.22, 1, 0.36, 1] as const,
        },
  })

  return (
    <div className="closing section-space" id="closing" ref={sectionRef}>
      <div className="closing-content">
        <motion.p {...reveal(0)}>
          For all that was.
          <br />
          <em>And all that’s next.</em>
        </motion.p>
        <motion.p className="closing-note" {...reveal(1)}>{invitationCopy.thankYou}</motion.p>
        <motion.img
          {...reveal(2)}
          className="closing-signature"
          src="/signature.png"
          alt="Chữ ký Lưu Cao Hoàng"
          width={1536}
          height={1024}
          loading="lazy"
        />
      </div>
    </div>
  )
}
