import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { createPortal } from 'react-dom'
import { archive } from '@/data/event'
import type { InfiniteScrollingImagesItem } from './infinite-scrolling-images'

interface GalleryViewerProps {
  items: InfiniteScrollingImagesItem[]
  index: number
  onIndexChange: (index: number) => void
  onClose: () => void
}

type PostIconName = 'heart' | 'comment' | 'share' | 'bookmark' | 'smile' | 'more' | 'close' | 'left' | 'right'
function PostIcon({ name }: { name: PostIconName }) {
  const paths: Record<PostIconName, string> = {
    heart: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z',
    comment: 'M21 11.5a9 9 0 1 1-4.1-7.6A9 9 0 0 1 21 11.5Zm-1.2 4.4L21 22l-6.1-1.4',
    share: 'm22 2-8 20-4-9-9-4L22 2ZM10 13 22 2',
    bookmark: 'M5 3h14v19l-7-5-7 5V3Z',
    smile: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM8 14.5c2 2.6 6 2.6 8 0M8.5 8.5h.01m7 0h.01',
    more: 'M4 12h.01M12 12h.01M20 12h.01',
    close: 'm5 5 14 14M19 5 5 19',
    left: 'm14 5-7 7 7 7',
    right: 'm10 5 7 7-7 7',
  }
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={name === 'more' ? 4 : 1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>
}

export default function GalleryViewer({ items, index, onIndexChange, onClose }: GalleryViewerProps) {
  const lastWheelRef = useRef(0)
  const touchOnMedia = useRef(false)
  const touchStartRef = useRef({ x: 0, y: 0 })
  const dialogRef = useRef<HTMLDialogElement>(null)
  const dismissed = useRef(false)
  const afterClose = useRef<(() => void) | null>(null)
  const [likedPhotos, setLikedPhotos] = useState<Set<string>>(() => new Set())
  const [shareStatus, setShareStatus] = useState('')
  const [closing, setClosing] = useState(false)
  const reducedMotion = useReducedMotion()
  const imageIndex = ((index % items.length) + items.length) % items.length
  const duration = reducedMotion ? 0 : closing ? 0.22 : 0.32
  const requestClose = () => setClosing(true)
  const finishClose = () => {
    if (dismissed.current) return
    dismissed.current = true
    // Release the modal focus trap before returning focus to the gallery.
    dialogRef.current?.close()
    onClose()
    if (afterClose.current) requestAnimationFrame(afterClose.current)
  }
  const writeMessage = () => {
    afterClose.current = () => {
      const section = document.getElementById('rsvp')
      section?.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth' })
      const inputs = section?.querySelectorAll<HTMLTextAreaElement>('textarea')
      const input = Array.from(inputs ?? []).find(node => node.getClientRects().length > 0)
      input?.focus({ preventScroll: true })
    }
    requestClose()
  }
  const photo = items[imageIndex]
  const liked = likedPhotos.has(photo.src)
  const toggleLike = () => setLikedPhotos(previous => {
    const next = new Set(previous)
    if (next.has(photo.src)) next.delete(photo.src)
    else next.add(photo.src)
    return next
  })
  const copyPhotoLink = async () => {
    try {
      await navigator.clipboard.writeText(new URL(photo.src, window.location.origin).href)
      setShareStatus('Đã sao chép liên kết ảnh.')
    } catch { setShareStatus('Chưa sao chép được. Bạn có thể mở ảnh gốc để sao chép liên kết.') }
  }

  useEffect(() => {
    const dialog = dialogRef.current
    const previousOverflow = document.body.style.overflow
    if (dialog && !dialog.open) dialog.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      // React removes the dialog on unmount. Closing it here queues a close
      // event during StrictMode's effect replay and dismisses the reopened viewer.
      document.body.style.overflow = previousOverflow
    }
  }, [])

  return createPortal(
    <motion.dialog
      ref={dialogRef}
      className="gallery-viewer"
      aria-label="Xem toàn bộ ảnh"
      data-state={closing ? 'closing' : 'open'}
      initial={{ opacity: reducedMotion ? 1 : 0 }}
      animate={{ opacity: closing ? 0 : 1 }}
      transition={{ duration, ease: [0.22, 1, 0.36, 1] }}
      onAnimationComplete={() => { if (closing) finishClose() }}
      onCancel={event => { event.preventDefault(); requestClose() }}
      onClose={finishClose}
      onWheel={event => {
        event.stopPropagation()
        if (closing || (event.target instanceof Element && event.target.closest('.gallery-viewer-sidebar'))) return
        if (event.ctrlKey || Math.max(Math.abs(event.deltaX), Math.abs(event.deltaY)) < 8) return
        const now = Date.now()
        if (now - lastWheelRef.current < 220) return
        lastWheelRef.current = now
        const delta = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX
        onIndexChange(index + Math.sign(delta))
      }}
      onTouchStart={event => {
        touchOnMedia.current = event.touches.length === 1 && event.target instanceof Element && Boolean(event.target.closest('[data-viewer-media]'))
        const touch = event.touches[0]
        if (touch) touchStartRef.current = { x: touch.clientX, y: touch.clientY }
      }}
      onTouchEnd={event => {
        if (closing || !touchOnMedia.current) return
        touchOnMedia.current = false
        const touch = event.changedTouches[0]
        if (!touch) return
        const dx = touchStartRef.current.x - touch.clientX
        const dy = touchStartRef.current.y - touch.clientY
        const delta = Math.abs(dx) > Math.abs(dy) ? dx : dy
        if (Math.abs(delta) < 40) return
        event.preventDefault()
        onIndexChange(index + Math.sign(delta))
      }}
      onClick={event => {
        if (event.target instanceof Element && !event.target.closest('.gallery-viewer-post, button')) requestClose()
      }}
      onKeyDown={event => {
        if (event.target instanceof Element && event.target.closest('.gallery-post-story') && ['ArrowUp', 'ArrowDown'].includes(event.key)) return
        if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
          event.preventDefault()
          event.stopPropagation()
          if (closing) return
          onIndexChange(index + (event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1))
        }
      }}
    >
      <button type="button" className="gallery-viewer-close" aria-label="Đóng ảnh" onClick={requestClose}><PostIcon name="close" /></button>
      {items.length > 1 && <>
        <button type="button" className="gallery-post-prev" aria-label="Ảnh trước" onClick={() => { if (!closing) onIndexChange(index - 1) }}><PostIcon name="left" /></button>
        <button type="button" className="gallery-post-next" aria-label="Ảnh tiếp theo" onClick={() => { if (!closing) onIndexChange(index + 1) }}><PostIcon name="right" /></button>
      </>}
      <motion.figure className="gallery-viewer-figure gallery-viewer-post"
        initial={{ scale: reducedMotion ? 1 : 0.96, y: reducedMotion ? 0 : 12 }}
        animate={{ scale: closing && !reducedMotion ? 0.97 : 1, y: closing && !reducedMotion ? 8 : 0 }}
        transition={{ duration, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="gallery-viewer-media" data-viewer-media>
          <img src={items[imageIndex].src} alt={items[imageIndex].alt ?? ''} style={{ touchAction: 'pinch-zoom' }} />
          <div className="gallery-post-dots" aria-hidden="true">
            {Array.from({ length: Math.min(items.length, 7) }, (_, dot) => {
              const start = Math.max(0, Math.min(imageIndex - 3, items.length - 7))
              return <span key={dot} data-current={start + dot === imageIndex} />
            })}
          </div>
          <p className="gallery-viewer-rotate-hint">Xoay ngang để xem rõ hơn</p>
        </div>
        <div className="gallery-viewer-sidebar">
          <header className="gallery-post-header">
            <span className="gallery-post-avatar" role="img" aria-label={`Ảnh đại diện ${archive.fullName}`} />
            <div className="gallery-post-author"><strong>lcaohoanq</strong><span>{archive.fullName}</span></div>
            <a className="gallery-post-more" href={photo.src} target="_blank" rel="noreferrer" aria-label="Mở ảnh gốc"><PostIcon name="more" /></a>
          </header>
          <div className="gallery-post-story" tabIndex={0} aria-label="Chú thích ảnh">
            {photo.caption && <div className="gallery-post-caption-row">
              <span className="gallery-post-avatar" aria-hidden="true" />
              <div><strong>lcaohoanq</strong> <figcaption>{photo.caption}</figcaption></div>
            </div>}
          </div>
          <footer className="gallery-post-footer">
            <div className="gallery-post-actions">
              <button type="button" className={liked ? 'is-liked' : ''} aria-label="Thích ảnh" aria-pressed={liked} onClick={toggleLike}><PostIcon name="heart" /></button>
              <button type="button" aria-label="Viết lời nhắn cho Hoàng" onClick={writeMessage}><PostIcon name="comment" /></button>
              <button type="button" aria-label="Sao chép liên kết ảnh" onClick={copyPhotoLink}><PostIcon name="share" /></button>
              <a href={photo.src} download className="gallery-post-save" aria-label="Tải ảnh về máy"><PostIcon name="bookmark" /></a>
            </div>
            <div className="gallery-post-meta">
              <p className="gallery-post-like-status" aria-hidden={!liked}>{liked ? 'Bạn đã thích ảnh này' : ''}</p>
              <p className="gallery-viewer-count">Ảnh {imageIndex + 1} / {items.length}</p>
              {shareStatus && <p role="status">{shareStatus}</p>}
            </div>
            <button type="button" className="gallery-post-compose" onClick={writeMessage}>
              <PostIcon name="smile" /><span>Gửi Hoàng một lời nhắn…</span><strong>Viết</strong>
            </button>
          </footer>
        </div>
      </motion.figure>
    </motion.dialog>, document.body,
  )
}
