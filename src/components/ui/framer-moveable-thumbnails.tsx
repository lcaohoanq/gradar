'use client'

import {
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import type { Dispatch, SetStateAction } from 'react'

const items = [
  {
    id: 1,
    url: '/fpt.jpg',
    title: 'MAXX PHAM',
  },
  {
    id: 2,
    url: '/IMG_1644.JPG',
    title: 'BOXIEN BAY',
  },
  {
    id: 3,
    url: '/IMG_1194.jpeg',
    title: 'AUSIZE MAM',
  },
  {
    id: 4,
    url: '/IMG_2389.JPEG',
    title: 'RECLKTIKA',
  },
  {
    id: 5,
    url: '/IMG_2455.JPG',
    title: 'SONYPOO',
  },
  {
    id: 6,
    url: '/IMG_3016.JPG',
    title: 'DONM FLY',
  },
  {
    id: 7,
    url: '/IMG_3163.JPG',
    title: 'Snowy Mountain Highway',
  },
  {
    id: 8,
    url:  '/IMG_3952.JPG',
    title: 'FOGGY FOLS',
  },
  {
    id: 9,
    url:  '/IMG_4104.JPEG',
    title: 'DIM DARKO',
  },
  {
    id: 10,
    url:  '/IMG_4857.JPG',
    title: 'BEALIVE',
  },
  {
    id: 11,
    url:  '/IMG_5015.JPG',
    title: 'DOMEDOM ROME',
  },
  {
    id: 12,
    url: 'https://cdn.21st.dev/assets/mirror/72/726cc39ff592b894a8371166c54a3218a71f9ef320a5d29905480eb5aad919fe.jpg',
    title: 'IKEIMON POVE',
  },
  {
    id: 13,
    url: 'https://cdn.21st.dev/assets/mirror/04/040e315414ec53eaa9cbd34cb87286eabc9bbeaa359af5e207a4f869d3f058f7.jpg',
    title: 'Wildflower Mountain Meadow',
  },
  {
    id: 14,
    url: 'https://cdn.21st.dev/assets/mirror/c6/c68ec12652dd244b6f56558cafe0258ede7091e4e90f7c950310a4dd9e1d0863.jpg',
    title: 'Mountain Valley Vista',
  },
  {
    id: 15,
    url: 'https://cdn.21st.dev/assets/mirror/1e/1ef7c67a36dda66b4ddb2a63efec1429ff24df9cd271ed636f0f20cd049d576f.jpg',
    title: 'Rugged Mountain Terrain',
  },
  {
    id: 16,
    url: 'https://cdn.21st.dev/assets/mirror/f4/f46e259858c10ad6c5a525513af156da6333f05c7e8bf81b9b41ea13586f805e.jpg',
    title: 'Mountain Wildflower Bloom',
  },
  {
    id: 17,
    url: 'https://cdn.21st.dev/assets/mirror/3d/3dff8b99f2c2ba06e55b2b0dbbbd57adcbbfb37b392c04424068fdbc3f6f3724.jpg',
    title: 'Mountain River Rapids',
  },
  {
    id: 18,
    url: 'https://cdn.21st.dev/assets/mirror/7c/7cb8bdab8b5e0e31d921c82286d748020ff94d8fe4f3abde673733a93d78a57a.jpg',
    title: 'Lush Mountain Valley',
  },
]

const FULL_ASPECT_RATIO = 16 / 9
const COLLAPSED_ASPECT_RATIO = 1 / 3
const MARGIN = 2
const GAP = 2

function FramerMoveableThumbnails() {
  const [index, setIndex] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const [isViewing, setIsViewing] = useState(false)
  const dialogRef = useRef<HTMLDialogElement | null>(null)
  const draggedRef = useRef(false)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const x = useMotionValue(0)

  useEffect(() => {
    if (!isViewing) return
    const dialog = dialogRef.current
    const previousOverflow = document.body.style.overflow
    dialog?.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      dialog?.close()
      document.body.style.overflow = previousOverflow
    }
  }, [isViewing])

  useEffect(() => {
    const container = containerRef.current
    if (isDragging || !container) return
    const updatePosition = () => {
      animate(x, -index * (container.offsetWidth || 1), {
        type: 'spring',
        stiffness: 300,
        damping: 30,
      })
    }
    updatePosition()
    const observer = new ResizeObserver(updatePosition)
    observer.observe(container)
    return () => observer.disconnect()
  }, [index, x, isDragging])

  return (
    <div className="w-full p-2 sm:p-4 lg:p-10" data-moveable-gallery>
      <div className="flex flex-col gap-3">
        <div className="relative overflow-hidden rounded-lg" ref={containerRef} data-gallery-stage>
          <motion.div
            data-gallery-track
            className="flex"
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.2}
            dragMomentum={false}
            onPointerDownCapture={() => { draggedRef.current = false }}
            onDragStart={() => {
              draggedRef.current = true
              setIsDragging(true)
            }}
            onDragEnd={(_, info) => {
              setIsDragging(false)
              const containerWidth = containerRef.current?.offsetWidth || 1
              const { x: offset } = info.offset
              const { x: velocity } = info.velocity
              let newIndex = index

              if (Math.abs(velocity) > 500) {
                newIndex = velocity > 0 ? index - 1 : index + 1
              } else if (Math.abs(offset) > containerWidth * 0.3) {
                newIndex = offset > 0 ? index - 1 : index + 1
              }

              setIndex(Math.max(0, Math.min(items.length - 1, newIndex)))
            }}
            style={{ x }}
          >
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                data-gallery-slide
                className="h-[400px] w-full shrink-0"
                aria-label={`Xem toàn bộ ảnh: ${item.title}`}
                tabIndex={items[index].id === item.id ? 0 : -1}
                onClick={() => {
                  if (!draggedRef.current) setIsViewing(true)
                }}
              >
                <img
                  src={item.url}
                  alt={item.title}
                  className="pointer-events-none h-full w-full select-none rounded-lg object-cover"
                  draggable={false}
                  loading={item.id === 1 ? 'eager' : 'lazy'}
                  style={{ height: '100%' }}
                />
              </button>
            ))}
          </motion.div>

          <motion.button
            type="button"
            aria-label="Ảnh trước"
            disabled={index === 0}
            onClick={() => setIndex((current) => Math.max(0, current - 1))}
            className={`absolute left-4 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full shadow-lg transition-transform ${
              index === 0
                ? 'cursor-not-allowed'
                : 'bg-white opacity-70 hover:scale-110 hover:opacity-100'
            }`}
            style={{ opacity: index === 0 ? 0.4 : undefined }}
          >
            <svg aria-hidden="true" className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </motion.button>

          <motion.button
            type="button"
            aria-label="Ảnh tiếp theo"
            disabled={index === items.length - 1}
            onClick={() => setIndex((current) => Math.min(items.length - 1, current + 1))}
            className={`absolute right-4 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full shadow-lg transition-transform ${
              index === items.length - 1
                ? 'cursor-not-allowed'
                : 'bg-white opacity-70 hover:scale-110 hover:opacity-100'
            }`}
            style={{ opacity: index === items.length - 1 ? 0.4 : undefined }}
          >
            <svg aria-hidden="true" className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </motion.button>
        </div>

        <Thumbnails index={index} setIndex={setIndex} />
      </div>
      <dialog
        ref={dialogRef}
        className="gallery-viewer"
        aria-label="Xem toàn bộ ảnh"
        onClose={() => setIsViewing(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) setIsViewing(false)
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft') {
            event.preventDefault()
            setIndex((current) => Math.max(0, current - 1))
          }
          if (event.key === 'ArrowRight') {
            event.preventDefault()
            setIndex((current) => Math.min(items.length - 1, current + 1))
          }
        }}
      >
        {isViewing && (
          <>
            <button type="button" className="gallery-viewer-close" aria-label="Đóng ảnh" onClick={() => setIsViewing(false)}>
              ×
            </button>
            <button type="button" className="gallery-viewer-prev" aria-label="Ảnh trước" disabled={index === 0} onClick={() => setIndex((current) => Math.max(0, current - 1))}>
              ‹
            </button>
            <img src={items[index].url} alt={items[index].title} />
            <button type="button" className="gallery-viewer-next" aria-label="Ảnh tiếp theo" disabled={index === items.length - 1} onClick={() => setIndex((current) => Math.min(items.length - 1, current + 1))}>
              ›
            </button>
            <p className="gallery-viewer-count">{index + 1} / {items.length}</p>
          </>
        )}
      </dialog>
    </div>
  )
}

function Thumbnails({
  index,
  setIndex,
}: {
  index: number
  setIndex: Dispatch<SetStateAction<number>>
}) {
  const x =
    index * 100 * (COLLAPSED_ASPECT_RATIO / FULL_ASPECT_RATIO) +
    MARGIN +
    index * GAP
  const xSpring = useSpring(x, { bounce: 0 })
  const xPercentage = useMotionTemplate`-${xSpring}%`

  useEffect(() => {
    xSpring.set(x)
  }, [x, xSpring])

  return (
    <div className="flex h-16 shrink-0 justify-center overflow-hidden" aria-label="Chọn ảnh">
      <motion.div
        style={{
          aspectRatio: FULL_ASPECT_RATIO,
          gap: `${GAP}%`,
          x: xPercentage,
        }}
        className="flex min-w-0"
      >
        {items.map((item, itemIndex) => (
          <motion.button
            type="button"
            aria-label={`Xem ảnh ${itemIndex + 1}: ${item.title}`}
            aria-current={itemIndex === index ? 'true' : undefined}
            key={item.id}
            onClick={() => setIndex(itemIndex)}
            initial={false}
            animate={itemIndex === index ? 'active' : 'inactive'}
            variants={{
              active: {
                aspectRatio: FULL_ASPECT_RATIO,
                marginLeft: `${MARGIN}%`,
                marginRight: `${MARGIN}%`,
              },
              inactive: {
                aspectRatio: COLLAPSED_ASPECT_RATIO,
                marginLeft: 0,
                marginRight: 0,
              },
            }}
            className="h-full shrink-0 overflow-hidden"
          >
            <img
              src={item.url}
              alt=""
              className="pointer-events-none h-full w-full select-none object-cover"
              loading="lazy"
              style={{ height: '100%' }}
            />
          </motion.button>
        ))}
      </motion.div>
    </div>
  )
}

export default FramerMoveableThumbnails
