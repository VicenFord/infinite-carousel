import { useEffect } from 'react'
import styles from './InfiniteCarousel.module.css'
import type { CarouselMessages, InfiniteCarouselProps } from './types'
import { useInfiniteCarousel } from './useInfiniteCarousel'

const DEFAULT_GAP = 12
const DEFAULT_OVERSCAN = 2
const DEFAULT_PREFETCH = 3

const DEFAULT_MESSAGES: CarouselMessages = {
  carousel: 'carousel',
  slide: 'slide',
  slideLabel: (position, total) => `${position} of ${total}`,
}

export function InfiniteCarousel<T>({
  items,
  getKey,
  getAspectRatio,
  renderItem,
  'aria-label': ariaLabel,
  gap = DEFAULT_GAP,
  overscan = DEFAULT_OVERSCAN,
  prefetch = DEFAULT_PREFETCH,
  onPrefetch,
  emptyState = 'Nothing to show yet.',
  messages,
  className,
  onStatsChange,
}: InfiniteCarouselProps<T>) {
  const ratios = items.map(getAspectRatio)
  const { containerRef, trackWidth, height, slides, upcoming, lap, index } = useInfiniteCarousel({
    ratios,
    gap,
    overscan,
    prefetch: onPrefetch ? prefetch : 0,
  })

  const visibleSlides = slides.filter((slide) => slide.itemIndex < items.length)
  const total = items.length
  const rendered = visibleSlides.length

  useEffect(() => {
    onStatsChange?.({ total, rendered, lap, index })
  }, [onStatsChange, total, rendered, lap, index])

  useEffect(() => {
    if (!onPrefetch) return

    for (const slide of upcoming) {
      if (slide.itemIndex < items.length) {
        onPrefetch(items[slide.itemIndex], { index: slide.itemIndex, width: slide.width, height })
      }
    }
  }, [onPrefetch, upcoming, items, height])

  const text = { ...DEFAULT_MESSAGES, ...messages }
  const isEmpty = items.length === 0
  const rootClassName = className ? `${styles.root} ${className}` : styles.root

  return (
    <div
      ref={containerRef}
      className={rootClassName}
      role="region"
      aria-roledescription={text.carousel}
      aria-label={ariaLabel}
      tabIndex={isEmpty ? undefined : 0}
    >
      {isEmpty ? (
        <div className={styles.empty}>{emptyState}</div>
      ) : (
        <div className={styles.track} style={{ inlineSize: trackWidth }}>
          {visibleSlides.map((slide) => {
            const item = items[slide.itemIndex]

            return (
              <div
                key={`${slide.logicalLap}:${getKey(item)}`}
                className={styles.slide}
                role="group"
                aria-roledescription={text.slide}
                aria-label={text.slideLabel(slide.itemIndex + 1, total)}
                style={{
                  inlineSize: slide.width,
                  transform: `translate3d(${slide.x}px, 0, 0)`,
                }}
              >
                {renderItem(item, { index: slide.itemIndex, width: slide.width, height })}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
