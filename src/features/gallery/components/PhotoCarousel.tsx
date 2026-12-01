import type { ReactNode } from 'react'
import { InfiniteCarousel, type CarouselStats } from '@/components/InfiniteCarousel'
import { useI18n } from '@/i18n'
import { prefetchPhoto } from '../photoSources'
import type { GalleryPhoto } from '../types'
import { PhotoImage } from './PhotoImage'

type Props = {
  photos: readonly GalleryPhoto[]
  'aria-label': string
  emptyState?: ReactNode
  onStatsChange?: (stats: CarouselStats) => void
}

const PRIORITY_COUNT = 3

export function PhotoCarousel({ photos, ...props }: Props) {
  const { t } = useI18n()

  return (
    <InfiniteCarousel
      items={photos}
      getKey={(photo) => photo.key}
      getAspectRatio={(photo) => photo.width / photo.height}
      renderItem={(photo, slide) => (
        <PhotoImage
          photo={photo}
          displayWidth={slide.width}
          priority={slide.index < PRIORITY_COUNT}
        />
      )}
      onPrefetch={(photo, slide) => prefetchPhoto(photo, slide.width)}
      messages={t.carousel}
      {...props}
    />
  )
}
