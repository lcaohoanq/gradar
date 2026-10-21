import { useEffect, useRef, useState } from 'react'
import { useInView } from 'motion/react'
import { InfiniteScrollingImages } from '@/components/ui/infinite-scrolling-images'
import { galleryImages } from '@/components/ui/gallery-images'
import { getGalleryCaptions } from '@/services/gallery'
import { rsvpConfigured } from '@/services/rsvp'
import GalleryViewer from '@/components/ui/gallery-viewer'

export default function MemoryGallery() {
  const [captions, setCaptions] = useState<Record<string, string>>({})
  useEffect(() => {
    if (!rsvpConfigured) return
    let cancelled = false
    getGalleryCaptions().then(rows => {
      if (!cancelled) setCaptions(Object.fromEntries(rows.map(row => [row.file_path, row.caption])))
    }).catch(() => { /* Photos remain available if captions cannot load. */ })
    return () => { cancelled = true }
  }, [])
  const images = galleryImages.map(image => ({
    src: image.url, alt: image.title, caption: captions[image.file] ?? '',
  }))
  const [index, setIndex] = useState(0)
  const activeImage = images[((index % images.length) + images.length) % images.length]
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
      {images.length > 0 ? (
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
      ) : <p>Chưa có ảnh kỷ niệm.</p>}
      {activeImage?.caption && <p className="memory-gallery-caption">{activeImage.caption}</p>}
      {isViewing && <GalleryViewer items={images} index={index} onIndexChange={setIndex} onClose={closeViewer} />}
    </section>
  )
}
