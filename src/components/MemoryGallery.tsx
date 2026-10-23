import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { useInView } from 'motion/react'
import { InfiniteScrollingImages } from '@/components/ui/infinite-scrolling-images'
import { galleryImages } from '@/components/ui/gallery-images'
import { getGalleryCaptions } from '@/services/gallery'
import { rsvpConfigured } from '@/services/rsvp'
import GalleryViewer from '@/components/ui/gallery-viewer'

const touchQuery = '(hover: none), (pointer: coarse), (max-width: 700px)'
function subscribeTouch(notify: () => void) {
  const media = window.matchMedia(touchQuery)
  media.addEventListener('change', notify)
  return () => media.removeEventListener('change', notify)
}

export default function MemoryGallery() {
  const touchLayout = useSyncExternalStore(subscribeTouch, () => window.matchMedia(touchQuery).matches, () => false)
  const [paused, setPaused] = useState(false)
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
          autoplay={inView && !isViewing && !touchLayout && !paused}
          autoplayIntervalSeconds={3}
          index={index}
          onIndexChange={setIndex}
          onItemClick={() => setIsViewing(true)}
          interactionAxis={touchLayout ? 'horizontal' : 'vertical'}
          wheelOnCardsOnly
          minUpdateInterval={220}
          keyboardControls={!isViewing}
          renderBuffer={2}
          frameOffset="-8%"
          framesVisible={3}
          data-infinite-gallery
        />
      ) : <p>Chưa có ảnh kỷ niệm.</p>}
      <p className="memory-gallery-caption" aria-hidden={!activeImage?.caption} tabIndex={activeImage?.caption ? 0 : undefined}>{activeImage?.caption ?? ''}</p>
      {images.length > 0 && <div className="memory-gallery-controls">
        <button type="button" aria-label="Ảnh trước" onClick={() => { setPaused(true); setIndex(index - 1) }}>←</button>
        <span className="memory-gallery-count" aria-live="off">{((index % images.length) + images.length) % images.length + 1} / {images.length}</span>
        <button type="button" aria-label="Ảnh tiếp theo" onClick={() => { setPaused(true); setIndex(index + 1) }}>→</button>
        {!touchLayout && <button className="gallery-autoplay" type="button" onClick={() => setPaused(!paused)}>{paused ? 'Tự chuyển ảnh' : 'Dừng tự chuyển'}</button>}
      </div>}
      {images.length > 0 && <p className="memory-gallery-help">{touchLayout ? 'Vuốt ngang để xem ảnh · Chạm ảnh để phóng to' : 'Cuộn trên ảnh để đổi ảnh · Bấm ảnh để phóng to'}</p>}
      {isViewing && <GalleryViewer items={images} index={index} onIndexChange={setIndex} onClose={closeViewer} />}
    </section>
  )
}
