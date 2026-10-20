import { useRef, useState } from 'react'
import { useInView } from 'motion/react'
import { InfiniteScrollingImages } from '@/components/ui/infinite-scrolling-images'
import { galleryImages } from '@/components/ui/gallery-images'
import GalleryViewer from '@/components/ui/gallery-viewer'

const images = galleryImages.map(image => ({ src: image.url, alt: image.title }))

export default function MemoryGallery() {
  const [index, setIndex] = useState(0)
  const [isViewing, setIsViewing] = useState(false)
  const sectionRef = useRef<HTMLElement>(null)
  const inView = useInView(sectionRef, { amount: 0.5 })
  const closeViewer = () => {
    setIsViewing(false)
    requestAnimationFrame(() => {
      sectionRef.current?.querySelector<HTMLButtonElement>('[data-gallery-card][data-active]')?.focus({ preventScroll: true })
    })
  }

  return (
    <section ref={sectionRef} id="gallery" className="gallery section-space" aria-label="Ảnh kỷ niệm">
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
