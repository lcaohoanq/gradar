import { useEffect, useRef } from 'react'
import type { InfiniteScrollingImagesItem } from './infinite-scrolling-images'

interface GalleryViewerProps {
  items: InfiniteScrollingImagesItem[]
  index: number
  onIndexChange: (index: number) => void
  onClose: () => void
}

export default function GalleryViewer({ items, index, onIndexChange, onClose }: GalleryViewerProps) {
  const lastWheelRef = useRef(0)
  const touchStartRef = useRef({ x: 0, y: 0 })
  const dialogRef = useRef<HTMLDialogElement>(null)
  const imageIndex = ((index % items.length) + items.length) % items.length

  useEffect(() => {
    const dialog = dialogRef.current
    const previousOverflow = document.body.style.overflow
    dialog?.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      dialog?.close()
      document.body.style.overflow = previousOverflow
    }
  }, [])

  return (
    <dialog
      ref={dialogRef}
      className="gallery-viewer"
      aria-label="Xem toàn bộ ảnh"
      onClose={onClose}
      onWheel={event => {
        event.stopPropagation()
        if (event.ctrlKey || Math.max(Math.abs(event.deltaX), Math.abs(event.deltaY)) < 8) return
        const now = Date.now()
        if (now - lastWheelRef.current < 220) return
        lastWheelRef.current = now
        const delta = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX
        onIndexChange(index + Math.sign(delta))
      }}
      onTouchStart={event => {
        const touch = event.touches[0]
        if (touch) touchStartRef.current = { x: touch.clientX, y: touch.clientY }
      }}
      onTouchEnd={event => {
        const touch = event.changedTouches[0]
        if (!touch) return
        const dx = touchStartRef.current.x - touch.clientX
        const dy = touchStartRef.current.y - touch.clientY
        const delta = Math.abs(dx) > Math.abs(dy) ? dx : dy
        if (Math.abs(delta) < 40) return
        event.preventDefault()
        onIndexChange(index + Math.sign(delta))
      }}
      onClick={event => { if (event.target === event.currentTarget) onClose() }}
      onKeyDown={event => {
        if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
          event.preventDefault()
          event.stopPropagation()
          onIndexChange(index + (event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1))
        }
      }}
    >
      <button type="button" className="gallery-viewer-close" aria-label="Đóng ảnh" onClick={onClose}>×</button>
      <figure className="gallery-viewer-figure">
        <img src={items[imageIndex].src} alt={items[imageIndex].alt ?? ''} style={{ touchAction: 'pinch-zoom' }} />
        {items[imageIndex].caption && <figcaption>{items[imageIndex].caption}</figcaption>}
      </figure>
      <p className="gallery-viewer-count">{imageIndex + 1} / {items.length}</p>
      <p className="gallery-viewer-rotate-hint">Xoay ngang để xem rõ hơn</p>
    </dialog>
  )
}
