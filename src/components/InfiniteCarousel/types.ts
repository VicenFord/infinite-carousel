import type { ReactNode } from 'react'

export type SlideInfo = {
  index: number
  width: number
  height: number
}

export type CarouselStats = {
  total: number
  rendered: number
  lap: number
  index: number
}

export type CarouselMessages = {
  carousel: string
  slide: string
  slideLabel: (position: number, total: number) => string
}

export type InfiniteCarouselProps<T> = {
  items: readonly T[]
  getKey: (item: T) => string
  getAspectRatio: (item: T) => number
  renderItem: (item: T, slide: SlideInfo) => ReactNode
  'aria-label': string
  gap?: number
  overscan?: number
  prefetch?: number
  onPrefetch?: (item: T, slide: SlideInfo) => void
  emptyState?: ReactNode
  messages?: Partial<CarouselMessages>
  className?: string
  onStatsChange?: (stats: CarouselStats) => void
}
