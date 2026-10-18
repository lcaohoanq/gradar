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
    url: 'https://cdn.21st.dev/assets/mirror/9f/9ff0e940308d62089e45cc7e886701c469b9d8bdefe1083ea4961f3afc5d8071.jpg',
    title: 'MAXX PHAM',
  },
  {
    id: 2,
    url: 'https://cdn.21st.dev/assets/mirror/a9/a95655f582827d22bb12101d1880394c78249f9057d12d043d7b3c1354c83025.jpg',
    title: 'BOXIEN BAY',
  },
  {
    id: 3,
    url: 'https://cdn.21st.dev/assets/mirror/41/418af4c54ec899f6e14404033548eff30e17ac34f8a6ecd0fa386736664ab098.jpg',
    title: 'AUSIZE MAM',
  },
  {
    id: 4,
    url: 'https://cdn.21st.dev/assets/mirror/c7/c7f20f2629a31f8eed6f2f899ee64dbb41877d38685fffe5ac32bf84c8d3e16a.jpg',
    title: 'RECLKTIKA',
  },
  {
    id: 5,
    url: 'https://cdn.21st.dev/assets/mirror/ed/ed52b4b14c1c72d64906e26b87ca6fe17c05ffcbc6f1acbde34e2b20eac0bb08.jpg',
    title: 'SONYPOO',
  },
  {
    id: 6,
    url: 'https://cdn.21st.dev/assets/mirror/dd/dda80b9931d1000fe04a9d10825b26f793520ced11ae723cc58eefdc06737f8b.jpg',
    title: 'DONM FLY',
  },
  {
    id: 7,
    url: 'https://cdn.21st.dev/assets/mirror/f7/f79f112518837fe538dc1b1efc0a3ff279a775fc4d718055b6b336025ffcaf6e.jpg',
    title: 'Snowy Mountain Highway',
  },
  {
    id: 8,
    url: 'https://cdn.21st.dev/assets/mirror/5a/5adc94c01293cf73c8d91501c9ccc9adaff4dd7a89b147a18c8cb6c506015249.jpg',
    title: 'FOGGY FOLS',
  },
  {
    id: 9,
    url: 'https://cdn.21st.dev/assets/mirror/05/05522fb6175f73d7dd288876f80520ea7cb93c38eded959ab917c5597250062d.jpg',
    title: 'DIM DARKO',
  },
  {
    id: 10,
    url: 'https://cdn.21st.dev/assets/mirror/a4/a4f9f554055ad10c60c9eac9ec758197f508bb28cd2ad67b424afd5c3367683d.jpg',
    title: 'BEALIVE',
  },
  {
    id: 11,
    url: 'https://cdn.21st.dev/assets/mirror/2d/2d2435801e1ceba95249f348f8338c7686f0e39f0d13232d2c2edcb2ef3aa1ca.jpg',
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
  const containerRef = useRef<HTMLDivElement | null>(null)
  const x = useMotionValue(0)

  useEffect(() => {
    if (!isDragging && containerRef.current) {
      const containerWidth = containerRef.current.offsetWidth || 1
      animate(x, -index * containerWidth, {
        type: 'spring',
        stiffness: 300,
        damping: 30,
      })
    }
  }, [index, x, isDragging])

  return (
    <div className="w-full p-2 sm:p-4 lg:p-10" data-moveable-gallery>
      <div className="flex flex-col gap-3">
        <div className="relative overflow-hidden rounded-lg" ref={containerRef}>
          <motion.div
            className="flex"
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.2}
            dragMomentum={false}
            onDragStart={() => setIsDragging(true)}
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
              <div key={item.id} className="h-[400px] w-full shrink-0">
                <img
                  src={item.url}
                  alt={item.title}
                  className="pointer-events-none h-full w-full select-none rounded-lg object-cover"
                  draggable={false}
                  loading={item.id === 1 ? 'eager' : 'lazy'}
                  style={{ height: '100%' }}
                />
              </div>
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
    <div className="flex h-16 justify-center overflow-hidden" aria-label="Chọn ảnh">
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
