export type LoopLayout = {
  widths: number[]
  offsets: number[]
  lapWidth: number
}

export type LoopItem = {
  lap: number
  itemIndex: number
  x: number
  width: number
}

export function buildLayout(ratios: readonly number[], height: number, gap: number): LoopLayout {
  const widths: number[] = []
  const offsets: number[] = []
  let cursor = 0

  for (const ratio of ratios) {
    const width = ratio * height
    offsets.push(cursor)
    widths.push(width)
    cursor += width + gap
  }

  return { widths, offsets, lapWidth: cursor }
}

export function findIndexAt(offsets: readonly number[], x: number): number {
  if (offsets.length === 0) return -1

  let low = 0
  let high = offsets.length - 1

  while (low < high) {
    const mid = Math.ceil((low + high) / 2)

    if (offsets[mid] <= x) {
      low = mid
    } else {
      high = mid - 1
    }
  }

  return low
}

function wrap(index: number, count: number) {
  return ((index % count) + count) % count
}

function itemAt(virtualIndex: number, layout: LoopLayout): LoopItem {
  const count = layout.widths.length
  const itemIndex = wrap(virtualIndex, count)
  const lap = Math.floor(virtualIndex / count)

  return {
    lap,
    itemIndex,
    x: lap * layout.lapWidth + layout.offsets[itemIndex],
    width: layout.widths[itemIndex],
  }
}

export function getVisibleItems(
  scrollX: number,
  viewportWidth: number,
  layout: LoopLayout,
  overscan: number,
): LoopItem[] {
  const count = layout.widths.length
  if (count === 0 || layout.lapWidth <= 0) return []

  const startLap = Math.floor(scrollX / layout.lapWidth)
  const offsetInLap = scrollX - startLap * layout.lapWidth
  let first = startLap * count + findIndexAt(layout.offsets, offsetInLap)

  const firstItem = itemAt(first, layout)
  if (firstItem.x + firstItem.width <= scrollX) {
    first += 1
  }

  const items: LoopItem[] = []

  for (let v = first - overscan; v < first; v++) {
    items.push(itemAt(v, layout))
  }

  const viewportEnd = scrollX + viewportWidth
  let next = first
  let item = itemAt(next, layout)

  while (item.x < viewportEnd) {
    items.push(item)
    next += 1
    item = itemAt(next, layout)
  }

  for (let v = next; v < next + overscan; v++) {
    items.push(itemAt(v, layout))
  }

  return items
}

export function getRebasedScroll(scrollX: number, lapWidth: number, totalLaps: number): number | null {
  if (lapWidth <= 0) return null

  const currentLap = Math.floor(scrollX / lapWidth)
  const margin = Math.max(1, Math.floor(totalLaps / 4))
  const isInSafeZone = currentLap >= margin && currentLap < totalLaps - margin

  if (isInSafeZone) return null

  const middleLap = Math.floor(totalLaps / 2)
  const offsetInLap = scrollX - currentLap * lapWidth

  return middleLap * lapWidth + offsetInLap
}
