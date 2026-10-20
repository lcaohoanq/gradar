import { useRef, useState } from 'react'
import { motion, useInView, useReducedMotion } from 'motion/react'
import { InfiniteScrollingImages } from '@/components/ui/infinite-scrolling-images'
import { galleryImages } from '@/components/ui/gallery-images'
import GalleryViewer from '@/components/ui/gallery-viewer'

const images = galleryImages.map(image => ({ src: image.url, alt: image.title }))

export default function MemoryGallery() {
  const [index, setIndex] = useState(0)
  const [isViewing, setIsViewing] = useState(false)
  const sectionRef = useRef<HTMLElement>(null)
  const inView = useInView(sectionRef, { amount: 0.5 })
  const reducedMotion = useReducedMotion()
  const visible = inView || reducedMotion
  const transition = reducedMotion
    ? { duration: 0 }
    : { duration: inView ? 2.2 : 0.2, ease: [0.25, 0.1, 0.25, 1] as const }

  const closeViewer = () => {
    setIsViewing(false)
    requestAnimationFrame(() => {
      sectionRef.current?.querySelector<HTMLButtonElement>('[data-gallery-card][data-active]')?.focus({ preventScroll: true })
    })
  }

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
      <InfiniteScrollingImages
        className="memory-gallery-stack"
        items={images}
        autoplay={inView && !isViewing}
        autoplayIntervalSeconds={3}
        index={index}
        onIndexChange={setIndex}
        onItemClick={() => setIsViewing(true)}
        interactionAxis="vertical"
        wheelOnCardsOnly
        minUpdateInterval={220}
        keyboardControls={!isViewing}
        renderBuffer={2}
        frameOffset="-8%"
        framesVisible={3}
        data-infinite-gallery
      />
      {/* <p className="memory-gallery-count" aria-live="polite" aria-atomic="true">{imageIndex + 1} / {images.length}</p> */}
      {/* <p className="memory-gallery-hint">Cuộn hoặc vuốt trên ảnh để đổi ảnh · Cuộn ngoài ảnh để tiếp tục</p> */}
      {isViewing && <GalleryViewer items={images} index={index} onIndexChange={setIndex} onClose={closeViewer} />}
    </section>
  )
}
