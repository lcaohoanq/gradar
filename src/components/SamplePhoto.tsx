import { useState } from 'react'
import type { SamplePhoto as Photo } from '../data/photos'

export default function SamplePhoto({
  photo,
  number,
  priority = false,
}: {
  photo: Photo
  number: string
  priority?: boolean
}) {
  const [failed, setFailed] = useState(false)
  return (
    <figure className={`sample-photo photo-${photo.id}`}>
      <div className="photo-frame">
        {failed ? (
          <div className="photo-fallback" role="img" aria-label={photo.alt}>
            <span aria-hidden="true">▧</span>
            <span>Ảnh mẫu chưa tải được</span>
            <small>{photo.caption}</small>
          </div>
        ) : (
          <img
            src={photo.src}
            width={photo.width}
            height={photo.height}
            alt={photo.alt}
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : 'auto'}
            decoding="async"
            onError={() => setFailed(true)}
          />
        )}
        {/* <span className="photo-sample-tag">Ảnh mẫu · Unsplash</span> */}
      </div>
      {/* <figcaption>
        <span className="photo-number">{number}</span>
        <span>
          <span className="photo-caption">{photo.caption}</span>
          <a href={photo.source} className="photo-credit">
            Ảnh mẫu: {photo.photographer} <span aria-hidden="true">↗</span>
          </a>
        </span>
      </figcaption> */}
    </figure>
  )
}
