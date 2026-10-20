import { useRef, useState } from 'react'
import { motion, useInView, useReducedMotion } from 'motion/react'
import type { Invite } from '../data/invites'

const characterInterval = 0.025
const characterDuration = 0.2
const characters = (text: string) => Array.from(text.normalize('NFC'))

function RevealingText({ text, delay, visible, reducedMotion }: {
  text: string
  delay: number
  visible: boolean
  reducedMotion: boolean
}) {
  if (reducedMotion) return <span style={{ visibility: visible ? 'visible' : 'hidden' }}>{text}</span>
  return <>
    <span className="visually-hidden">{text}</span>
    <span aria-hidden="true" className="cover-revealing-text">
      {characters(text).map((character, index) => (
        <motion.span
          key={index}
          initial={{ opacity: 0 }}
          animate={{ opacity: visible ? 1 : 0 }}
          transition={{ duration: characterDuration, delay: visible ? delay + index * characterInterval : 0 }}
        >{character}</motion.span>
      ))}
    </span>
  </>
}

export default function CoverInvitation({ invite, active }: { invite: Invite; active: boolean }) {
  const copyRef = useRef<HTMLDivElement>(null)
  const inView = useInView(copyRef, { amount: 0.5, once: true })
  const reducedMotion = Boolean(useReducedMotion())
  const [linkReady, setLinkReady] = useState(false)
  const messageDelay = 0.2 + characters(invite.greeting).length * characterInterval + characterDuration
  const linkDelay = messageDelay + characters(invite.message).length * characterInterval + characterDuration
  const visible = active && (inView || reducedMotion)
  const textProps = { visible, reducedMotion }

  return (
    <div className="invitation-copy" ref={copyRef}>
      <h2><RevealingText text={invite.greeting} delay={0.2} {...textProps} /></h2>
      <p><RevealingText text={invite.message} delay={messageDelay} {...textProps} /></p>
      <motion.a
        href="#event-details"
        className="text-link cover-link"
        initial={{ opacity: 0, y: reducedMotion ? 0 : 24 }}
        animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
        transition={reducedMotion ? { duration: 0 } : { duration: 0.9, delay: visible ? linkDelay : 0, ease: [0.22, 1, 0.36, 1] }}
        onAnimationComplete={() => { if (visible) setLinkReady(true) }}
        tabIndex={linkReady || (reducedMotion && active) ? undefined : -1}
        aria-hidden={!(linkReady || (reducedMotion && active))}
        style={{ pointerEvents: linkReady || (reducedMotion && active) ? 'auto' : 'none' }}
      >
        Xem thông tin buổi lễ <span aria-hidden="true">↓</span>
      </motion.a>
    </div>
  )
}
