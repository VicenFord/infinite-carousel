import { useState } from 'react'
import { getPicsumPhotoUrl } from '../api/picsum'
import type { GalleryPhoto } from '../types'
import styles from './PhotoImage.module.css'

type Props = {
  photo: GalleryPhoto
  displayWidth: number
  priority?: boolean
}

type Status = 'loading' | 'loaded' | 'error'

const MAX_PIXEL_RATIO = 2

function getSource(photo: GalleryPhoto, displayWidth: number) {
  if (photo.source.kind === 'upload') return photo.source.url

  const pixelRatio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO)
  return getPicsumPhotoUrl(photo.source.id, photo, displayWidth, pixelRatio)
}

export function PhotoImage({ photo, displayWidth, priority = false }: Props) {
  const [status, setStatus] = useState<Status>('loading')

  if (status === 'error') {
    return (
      <div className={styles.fallback} role="img" aria-label={`${photo.alt}, failed to load`}>
        <svg className={styles.fallbackIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M4 5h16v14H4zM4 15l4-4 4 4 3-3 5 5M3 3l18 18"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span>Image unavailable</span>
      </div>
    )
  }

  return (
    <img
      ref={(node) => {
        if (node?.complete && node.naturalWidth > 0) setStatus('loaded')
      }}
      className={styles.image}
      src={getSource(photo, displayWidth)}
      alt={photo.alt}
      width={photo.width}
      height={photo.height}
      decoding="async"
      fetchPriority={priority ? 'high' : 'auto'}
      draggable={false}
      data-loaded={status === 'loaded'}
      onLoad={() => setStatus('loaded')}
      onError={() => setStatus('error')}
    />
  )
}
