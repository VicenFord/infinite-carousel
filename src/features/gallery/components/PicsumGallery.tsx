import type { CarouselStats } from '@/components/InfiniteCarousel'
import { useI18n, type Messages } from '@/i18n'
import type { PicsumError } from '../api/picsum'
import { usePicsumPhotos } from '../hooks/usePicsumPhotos'
import { CarouselSkeleton } from './CarouselSkeleton'
import { ErrorState } from './ErrorState'
import { PhotoCarousel } from './PhotoCarousel'

type Props = {
  count: number
  onStatsChange?: (stats: CarouselStats) => void
}

function getErrorMessage(error: PicsumError, t: Messages) {
  switch (error.kind) {
    case 'offline':
      return t.gallery.errorOffline
    case 'timeout':
      return t.gallery.errorTimeout
    default:
      return t.gallery.errorGeneric
  }
}

export function PicsumGallery({ count, onStatsChange }: Props) {
  const { t } = useI18n()
  const { state, retry } = usePicsumPhotos(count)

  if (state.status === 'loading') return <CarouselSkeleton label={t.gallery.loading} />

  if (state.status === 'error') {
    return (
      <ErrorState
        title={t.gallery.errorTitle}
        message={getErrorMessage(state.error, t)}
        retryLabel={t.gallery.retry}
        onRetry={retry}
      />
    )
  }

  return (
    <PhotoCarousel
      photos={state.photos}
      aria-label={t.gallery.picsumLabel}
      onStatsChange={onStatsChange}
    />
  )
}
