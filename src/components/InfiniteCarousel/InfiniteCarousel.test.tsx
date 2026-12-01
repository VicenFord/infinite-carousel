import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { InfiniteCarousel } from './InfiniteCarousel'
import type { SlideInfo } from './types'

type Item = {
  id: string
  ratio: number
}

const viewport = { width: 1200, height: 300 }
const observers: Array<() => void> = []

class ResizeObserverStub {
  private readonly callback: () => void

  constructor(callback: () => void) {
    this.callback = callback
    observers.push(callback)
  }

  observe() {}

  disconnect() {
    observers.splice(observers.indexOf(this.callback), 1)
  }
}

const makeItems = (count: number, ratio = 1): Item[] =>
  Array.from({ length: count }, (_, i) => ({ id: `item-${i}`, ratio }))

const renderCarousel = (items: Item[], emptyState?: string) => {
  const renderItem = vi.fn((item: Item, slide: SlideInfo) => (
    <span data-index={slide.index}>{item.id}</span>
  ))

  render(
    <InfiniteCarousel
      items={items}
      getKey={(item) => item.id}
      getAspectRatio={(item) => item.ratio}
      renderItem={renderItem}
      aria-label="Test carousel"
      emptyState={emptyState}
    />,
  )

  return { renderItem, carousel: screen.getByRole('region', { name: 'Test carousel' }) }
}

const getSlides = () => screen.queryAllByRole('group')

const slideAtLeftEdge = (carousel: HTMLElement) =>
  getSlides().find((slide) => {
    const x = Number(/translate3d\(([-\d.]+)px/.exec(slide.style.transform)?.[1])
    const width = Number.parseFloat(slide.style.inlineSize)
    return x <= carousel.scrollLeft && carousel.scrollLeft < x + width
  })

beforeEach(() => {
  viewport.width = 1200
  viewport.height = 300
  vi.stubGlobal('ResizeObserver', ResizeObserverStub)
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(() => viewport.width)
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockImplementation(() => viewport.height)
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  observers.length = 0
})

describe('InfiniteCarousel', () => {
  it('renders an empty state when there are no items', () => {
    const { carousel } = renderCarousel([], 'No photos yet')

    expect(carousel).toHaveTextContent('No photos yet')
    expect(getSlides()).toHaveLength(0)
    expect(carousel).not.toHaveAttribute('tabindex')
  })

  it('renders only the visible window when given 1000 items', () => {
    renderCarousel(makeItems(1000))

    const slides = getSlides()
    expect(slides.length).toBeGreaterThan(0)
    expect(slides.length).toBeLessThanOrEqual(9)
  })

  it('exposes carousel semantics through role, aria-roledescription and aria-label', () => {
    const { carousel } = renderCarousel(makeItems(12))

    expect(carousel).toHaveAttribute('aria-roledescription', 'carousel')
    getSlides().forEach((slide) => {
      expect(slide).toHaveAttribute('aria-roledescription', 'slide')
    })
  })

  it('labels each slide with its position, e.g. "3 of 12"', () => {
    renderCarousel(makeItems(12))

    const labels = getSlides().map((slide) => slide.getAttribute('aria-label'))
    expect(labels).toContain('1 of 12')
    labels.forEach((label) => expect(label).toMatch(/^\d+ of 12$/))
  })

  it('is focusable so keyboard users can scroll it with the arrow keys', () => {
    const { carousel } = renderCarousel(makeItems(12))

    expect(carousel).toHaveAttribute('tabindex', '0')
  })

  it('calls renderItem with the item and its slide size', () => {
    const items = makeItems(12, 1.5)
    const { renderItem } = renderCarousel(items)

    expect(renderItem).toHaveBeenCalledWith(items[0], { index: 0, width: 450, height: 300 })
  })

  it('maps vertical wheel movement to horizontal scroll', () => {
    const { carousel } = renderCarousel(makeItems(12))
    const before = carousel.scrollLeft

    const notPrevented = fireEvent.wheel(carousel, { deltaY: 120 })

    expect(notPrevented).toBe(false)
    expect(carousel.scrollLeft).toBe(before + 120)
  })

  it('leaves horizontal wheel movement to the browser', () => {
    const { carousel } = renderCarousel(makeItems(12))

    expect(fireEvent.wheel(carousel, { deltaX: 120, deltaY: 10 })).toBe(true)
  })

  it('recenters near an edge once scrolling ends, keeping the same item in view', async () => {
    const { carousel } = renderCarousel(makeItems(12))

    carousel.scrollLeft = 150
    fireEvent.scroll(carousel)
    await act(() => new Promise(requestAnimationFrame))
    const before = slideAtLeftEdge(carousel)?.getAttribute('aria-label')
    expect(before).toMatch(/of 12$/)

    fireEvent(carousel, new Event('scrollend'))

    expect(carousel.scrollLeft).toBeGreaterThan(150)
    expect(slideAtLeftEdge(carousel)?.getAttribute('aria-label')).toBe(before)
  })

  it('moves the slides in the same task as the recenter jump', async () => {
    const { carousel } = renderCarousel(makeItems(12))

    carousel.scrollLeft = 150
    fireEvent.scroll(carousel)
    await act(() => new Promise(requestAnimationFrame))
    const before = slideAtLeftEdge(carousel)?.getAttribute('aria-label')

    const actEnvironment = Reflect.get(globalThis, 'IS_REACT_ACT_ENVIRONMENT')
    Reflect.set(globalThis, 'IS_REACT_ACT_ENVIRONMENT', false)
    try {
      carousel.dispatchEvent(new Event('scrollend'))

      expect(carousel.scrollLeft).toBeGreaterThan(150)
      expect(slideAtLeftEdge(carousel)?.getAttribute('aria-label')).toBe(before)
    } finally {
      Reflect.set(globalThis, 'IS_REACT_ACT_ENVIRONMENT', actEnvironment)
      await act(() => Promise.resolve())
    }
  })

  it('keeps the same item in view after a resize', async () => {
    const { carousel } = renderCarousel(makeItems(12, 1.25))

    carousel.scrollLeft += 1900
    fireEvent.scroll(carousel)
    await act(() => new Promise(requestAnimationFrame))
    const before = slideAtLeftEdge(carousel)?.getAttribute('aria-label')
    expect(before).toMatch(/of 12$/)
    expect(before).not.toBe('1 of 12')

    viewport.width = 600
    viewport.height = 420
    act(() => observers.forEach((notify) => notify()))

    expect(slideAtLeftEdge(carousel)?.getAttribute('aria-label')).toBe(before)
  })
  it('counts loops from the starting point without jumping when it recenters', async () => {
    const onStatsChange = vi.fn()
    render(
      <InfiniteCarousel
        items={makeItems(4)}
        getKey={(item) => item.id}
        getAspectRatio={(item) => item.ratio}
        renderItem={(item) => item.id}
        aria-label="Stats carousel"
        onStatsChange={onStatsChange}
      />,
    )
    const carousel = screen.getByRole('region', { name: 'Stats carousel' })
    const scrollTo = async (left: number) => {
      carousel.scrollLeft = left
      fireEvent.scroll(carousel)
      await act(() => new Promise(requestAnimationFrame))
    }
    const currentLoop = () => onStatsChange.mock.lastCall?.[0].lap

    expect(currentLoop()).toBe(0)

    await scrollTo(carousel.scrollLeft - 10)
    expect(currentLoop()).toBe(-1)

    await scrollTo(5)
    const beforeRecenter = currentLoop()
    expect(beforeRecenter).toBeLessThan(-1)

    fireEvent(carousel, new Event('scrollend'))

    expect(carousel.scrollLeft).toBeGreaterThan(5)
    expect(currentLoop()).toBe(beforeRecenter)
  })
  it('asks to prefetch the items past the rendered window in the scroll direction', async () => {
    const onPrefetch = vi.fn()
    const items = makeItems(12)
    render(
      <InfiniteCarousel
        items={items}
        getKey={(item) => item.id}
        getAspectRatio={(item) => item.ratio}
        renderItem={(item) => item.id}
        aria-label="Prefetch carousel"
        onPrefetch={onPrefetch}
      />,
    )
    const carousel = screen.getByRole('region', { name: 'Prefetch carousel' })
    const renderedIndexes = () =>
      getSlides().map((slide) => Number.parseInt(slide.getAttribute('aria-label') ?? '', 10) - 1)
    const prefetchedIndexes = () => onPrefetch.mock.calls.slice(-3).map(([, slide]) => slide.index)
    const wrap = (index: number) => (index + items.length) % items.length

    const last = renderedIndexes().at(-1) ?? 0
    expect(prefetchedIndexes()).toEqual([wrap(last + 1), wrap(last + 2), wrap(last + 3)])
    expect(onPrefetch.mock.calls[0][1]).toMatchObject({ width: 300, height: 300 })

    carousel.scrollLeft -= 700
    fireEvent.scroll(carousel)
    await act(() => new Promise(requestAnimationFrame))

    const first = renderedIndexes()[0]
    expect(prefetchedIndexes()).toEqual([wrap(first - 1), wrap(first - 2), wrap(first - 3)])
  })
  it('uses translated messages for its accessible names', () => {
    render(
      <InfiniteCarousel
        items={makeItems(12)}
        getKey={(item) => item.id}
        getAspectRatio={(item) => item.ratio}
        renderItem={(item) => item.id}
        aria-label="Galería"
        messages={{
          carousel: 'carrusel',
          slide: 'diapositiva',
          slideLabel: (position, total) => `${position} de ${total}`,
        }}
      />,
    )

    const carousel = screen.getByRole('region', { name: 'Galería' })
    expect(carousel).toHaveAttribute('aria-roledescription', 'carrusel')
    expect(getSlides()[0]).toHaveAttribute('aria-roledescription', 'diapositiva')
    expect(getSlides().map((slide) => slide.getAttribute('aria-label'))).toContain('1 de 12')
  })
})
