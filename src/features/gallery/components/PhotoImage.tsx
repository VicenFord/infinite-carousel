import { useState } from 'react'
import { useI18n } from '@/i18n'
import { getPhotoUrl, getPlaceholderUrl } from '../photoSources'
import type { GalleryPhoto } from '../types'
import styles from './PhotoImage.module.css'

type Props = {
  photo: GalleryPhoto
  displayWidth: number
  priority?: boolean
}

type Status = 'loading' | 'loaded' | 'error'

export function PhotoImage({ photo, displayWidth, priority = false }: Props) {
  const { t } = useI18n()
  const [status, setStatus] = useState<Status>('loading')
  const placeholder = getPlaceholderUrl(photo)
  const alt = photo.source.kind === 'picsum' ? t.gallery.photoBy(photo.source.author) : photo.source.name

  if (status === 'error') {
    return (
      <div className={styles.fallback} role="img" aria-label={t.gallery.failedToLoad(alt)}>
        <svg className={styles.fallbackIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M4 5h16v14H4zM4 15l4-4 4 4 3-3 5 5M3 3l18 18"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span>{t.gallery.unavailable}</span>
      </div>
    )
  }

  return (
    <div className={styles.frame}>
      {placeholder && status !== 'loaded' && (
        <img
          className={styles.placeholder}
          src={placeholder}
          alt=""
          aria-hidden="true"
          decoding="async"
          fetchPriority={priority ? 'high' : 'auto'}
          draggable={false}
        />
      )}
      <img
        ref={(node) => {
          if (node?.complete && node.naturalWidth > 0) setStatus('loaded')
        }}
        className={styles.image}
        src={getPhotoUrl(photo, displayWidth)}
        alt={alt}
        width={photo.width}
        height={photo.height}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
        draggable={false}
        data-loaded={status === 'loaded'}
        onLoad={() => setStatus('loaded')}
        onError={() => setStatus('error')}
      />
    </div>
  )
}
