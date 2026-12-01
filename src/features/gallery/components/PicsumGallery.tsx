import type { CarouselStats } from '@/components/InfiniteCarousel'
import type { PicsumError } from '../api/picsum'
import { usePicsumPhotos } from '../hooks/usePicsumPhotos'
import { CarouselSkeleton } from './CarouselSkeleton'
import { ErrorState } from './ErrorState'
import { PhotoCarousel } from './PhotoCarousel'

type Props = {
  count: number
  onStatsChange?: (stats: CarouselStats) => void
}

function getErrorMessage(error: PicsumError) {
  switch (error.kind) {
    case 'offline':
      return 'You seem to be offline. Check your connection and try again.'
    case 'timeout':
      return 'The photo service is taking too long to respond.'
    default:
      return 'Something went wrong while loading the photos.'
  }
}

export function PicsumGallery({ count, onStatsChange }: Props) {
  const { state, retry } = usePicsumPhotos(count)

  if (state.status === 'loading') return <CarouselSkeleton />

  if (state.status === 'error') {
    return (
      <ErrorState
        title="We couldn't load the photos"
        message={getErrorMessage(state.error)}
        onRetry={retry}
      />
    )
  }

  return (
    <PhotoCarousel photos={state.photos} aria-label="Photo gallery" onStatsChange={onStatsChange} />
  )
}
