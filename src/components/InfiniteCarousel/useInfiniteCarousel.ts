import { useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import {
  buildLayout,
  getAdjacentItems,
  getAnchor,
  getAnchorOffset,
  getLapCount,
  getRebasedScroll,
  getVisibleItems,
  type LoopAnchor,
  type LoopItem,
  type LoopLayout,
  type ScrollDirection,
} from './loop'

export type VisibleSlide = LoopItem & {
  logicalLap: number
}

type Viewport = {
  width: number
  height: number
}

type Frame = {
  slides: VisibleSlide[]
  lap: number
  index: number
  direction: ScrollDirection
}

type Options = {
  ratios: readonly number[]
  gap: number
  overscan: number
  prefetch: number
}

const SCROLL_END_FALLBACK_MS = 120
const LINE_HEIGHT_PX = 16
const MIN_DIRECTION_DELTA_PX = 1
const EMPTY_FRAME: Frame = { slides: [], lap: 0, index: 0, direction: 1 }

function isSameFrame(a: Frame, b: Frame) {
  if (
    a.lap !== b.lap ||
    a.index !== b.index ||
    a.direction !== b.direction ||
    a.slides.length !== b.slides.length
  ) {
    return false
  }

  return a.slides.every((slide, i) => {
    const other = b.slides[i]
    return (
      slide.itemIndex === other.itemIndex &&
      slide.logicalLap === other.logicalLap &&
      slide.x === other.x &&
      slide.width === other.width
    )
  })
}

function wheelDeltaToPixels(event: WheelEvent, pageWidth: number) {
  if (event.deltaMode === WheelEvent.DOM_DELTA_LINE) return event.deltaY * LINE_HEIGHT_PX
  if (event.deltaMode === WheelEvent.DOM_DELTA_PAGE) return event.deltaY * pageWidth
  return event.deltaY
}

export function useInfiniteCarousel({ ratios, gap, overscan, prefetch }: Options) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [viewport, setViewport] = useState<Viewport>({ width: 0, height: 0 })
  const [frame, setFrame] = useState<Frame>(EMPTY_FRAME)

  const layout = buildLayout(ratios, viewport.height, gap)
  const laps = getLapCount(layout.lapWidth, viewport.width)
  const trackWidth = laps * layout.lapWidth

  const layoutRef = useRef<LoopLayout>(layout)
  const anchorRef = useRef<LoopAnchor | null>(null)
  const lapShiftRef = useRef(0)
  const logicalLapRef = useRef(0)
  const lastScrollXRef = useRef(0)
  const directionRef = useRef<ScrollDirection>(1)

  useLayoutEffect(() => {
    layoutRef.current = layout
  })

  useLayoutEffect(() => {
    const element = containerRef.current
    if (!element) return

    const measure = () => {
      const width = element.clientWidth
      const height = element.clientHeight
      setViewport((current) =>
        current.width === width && current.height === height ? current : { width, height },
      )
    }

    measure()

    if (typeof ResizeObserver === 'undefined') return

    const observer = new ResizeObserver(measure)
    observer.observe(element)

    return () => observer.disconnect()
  }, [])

  const { lapWidth } = layout
  const itemCount = layout.widths.length
  const isReady = lapWidth > 0 && viewport.width > 0

  useLayoutEffect(() => {
    const element = containerRef.current
    if (!element || lapWidth <= 0 || viewport.width <= 0) return

    const middleLap = Math.floor(laps / 2)

    const publish = (scrollX: number) => {
      const current = layoutRef.current
      const lapShift = lapShiftRef.current
      const anchor = getAnchor(scrollX, current)
      anchorRef.current = anchor

      const delta = scrollX - lastScrollXRef.current
      if (Math.abs(delta) >= MIN_DIRECTION_DELTA_PX) directionRef.current = delta > 0 ? 1 : -1
      lastScrollXRef.current = scrollX

      const next: Frame = {
        slides: getVisibleItems(scrollX, viewport.width, current, overscan).map((item) => ({
          ...item,
          logicalLap: item.lap - lapShift,
        })),
        lap: Math.floor(scrollX / current.lapWidth) - lapShift,
        index: anchor?.itemIndex ?? 0,
        direction: directionRef.current,
      }

      logicalLapRef.current = next.lap

      setFrame((previous) => (isSameFrame(previous, next) ? previous : next))
    }

    const settle = () => {
      const scrollX = element.scrollLeft
      const rebased = getRebasedScroll(scrollX, lapWidth, laps)
      if (rebased === null) return

      lapShiftRef.current += Math.round((rebased - scrollX) / lapWidth)
      element.scrollLeft = rebased
      lastScrollXRef.current = element.scrollLeft
      flushSync(() => publish(element.scrollLeft))
    }

    lapShiftRef.current = middleLap - logicalLapRef.current
    const start = middleLap * lapWidth + getAnchorOffset(anchorRef.current, layoutRef.current)
    element.scrollLeft = start
    lastScrollXRef.current = element.scrollLeft
    publish(element.scrollLeft)

    let animationFrame = 0
    let fallbackTimer: ReturnType<typeof setTimeout> | undefined
    const supportsScrollEnd = 'onscrollend' in window

    const handleScroll = () => {
      if (animationFrame === 0) {
        animationFrame = requestAnimationFrame(() => {
          animationFrame = 0
          publish(element.scrollLeft)
        })
      }

      if (!supportsScrollEnd) {
        clearTimeout(fallbackTimer)
        fallbackTimer = setTimeout(settle, SCROLL_END_FALLBACK_MS)
      }
    }

    const handleWheel = (event: WheelEvent) => {
      if (event.ctrlKey) return
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return

      event.preventDefault()
      element.scrollLeft += wheelDeltaToPixels(event, viewport.width)
    }

    element.addEventListener('scroll', handleScroll, { passive: true })
    element.addEventListener('scrollend', settle)
    element.addEventListener('wheel', handleWheel, { passive: false })

    return () => {
      element.removeEventListener('scroll', handleScroll)
      element.removeEventListener('scrollend', settle)
      element.removeEventListener('wheel', handleWheel)
      cancelAnimationFrame(animationFrame)
      clearTimeout(fallbackTimer)
    }
  }, [lapWidth, itemCount, laps, viewport.width, overscan])

  const slides = isReady ? frame.slides : EMPTY_FRAME.slides
  const edge = frame.direction === 1 ? slides.at(-1) : slides.at(0)
  const upcoming = edge ? getAdjacentItems(edge, layout, prefetch, frame.direction) : []

  return {
    containerRef,
    trackWidth,
    height: viewport.height,
    slides,
    upcoming,
    lap: isReady ? frame.lap : 0,
    index: isReady ? frame.index : 0,
  }
}
