import { describe, expect, it } from 'vitest'
import {
  buildLayout,
  findIndexAt,
  getAdjacentItems,
  getAnchor,
  getAnchorOffset,
  getLapCount,
  getRebasedScroll,
  getVisibleItems,
} from './loop'

const uniform = (count: number, ratio = 1) => Array.from({ length: count }, () => ratio)

const seededRatios = (count: number, seed: number) => {
  let state = seed
  const next = () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  return Array.from({ length: count }, () => 0.5 + next() * 1.5)
}

const linearFindIndexAt = (offsets: readonly number[], x: number) => {
  let index = offsets.length > 0 ? 0 : -1
  for (let i = 0; i < offsets.length; i++) {
    if (offsets[i] <= x) index = i
  }
  return index
}

describe('buildLayout', () => {
  it('derives each width from its aspect ratio and the height', () => {
    expect(buildLayout([1, 1.5, 0.5], 200, 0).widths).toEqual([200, 300, 100])
  })

  it('places each item after the previous one plus the gap', () => {
    expect(buildLayout([1, 1.5, 0.5], 200, 10).offsets).toEqual([0, 210, 520])
  })

  it('includes a trailing gap in the lap width so consecutive laps tile seamlessly', () => {
    const layout = buildLayout([1, 1.5, 0.5], 200, 10)
    expect(layout.lapWidth).toBe(630)
    expect(layout.lapWidth).toBe(layout.offsets[2] + layout.widths[2] + 10)
  })

  it('handles a single item', () => {
    expect(buildLayout([2], 100, 8)).toEqual({ widths: [200], offsets: [0], lapWidth: 208 })
  })

  it('returns an empty layout when there are no items', () => {
    expect(buildLayout([], 200, 10)).toEqual({ widths: [], offsets: [], lapWidth: 0 })
  })

  it('scales to thousands of items', () => {
    const layout = buildLayout(uniform(1000), 300, 12)
    expect(layout.widths).toHaveLength(1000)
    expect(layout.offsets[999]).toBe(999 * 312)
    expect(layout.lapWidth).toBe(1000 * 312)
  })
})

describe('findIndexAt', () => {
  const offsets = [0, 210, 520]

  it('finds the item that starts exactly at x', () => {
    expect(findIndexAt(offsets, 0)).toBe(0)
    expect(findIndexAt(offsets, 210)).toBe(1)
    expect(findIndexAt(offsets, 520)).toBe(2)
  })

  it('finds the item whose span contains x', () => {
    expect(findIndexAt(offsets, 100)).toBe(0)
    expect(findIndexAt(offsets, 300)).toBe(1)
  })

  it('assigns the gap that follows an item to that item', () => {
    expect(findIndexAt(offsets, 205)).toBe(0)
  })

  it('clamps x beyond the last offset to the last item', () => {
    expect(findIndexAt(offsets, 10_000)).toBe(2)
  })

  it('clamps negative x to the first item', () => {
    expect(findIndexAt(offsets, -50)).toBe(0)
  })

  it('returns -1 when there are no items', () => {
    expect(findIndexAt([], 0)).toBe(-1)
  })

  it('matches a linear scan across thousands of items with mixed widths', () => {
    const { offsets: big, lapWidth } = buildLayout(seededRatios(5000, 42), 180, 6)
    for (let x = 0; x < lapWidth; x += lapWidth / 997) {
      expect(findIndexAt(big, x)).toBe(linearFindIndexAt(big, x))
    }
  })
})

describe('getVisibleItems', () => {
  const tenSquares = buildLayout(uniform(10), 100, 0)

  it('returns the items inside the viewport with their absolute position', () => {
    expect(getVisibleItems(0, 300, tenSquares, 0)).toEqual([
      { lap: 0, itemIndex: 0, x: 0, width: 100 },
      { lap: 0, itemIndex: 1, x: 100, width: 100 },
      { lap: 0, itemIndex: 2, x: 200, width: 100 },
    ])
  })

  it('includes items that are only partially visible', () => {
    const items = getVisibleItems(50, 300, tenSquares, 0)
    expect(items.map((item) => item.itemIndex)).toEqual([0, 1, 2, 3])
  })

  it('treats the viewport end and each item end as exclusive', () => {
    const items = getVisibleItems(100, 200, tenSquares, 0)
    expect(items.map((item) => item.itemIndex)).toEqual([1, 2])
  })

  it('skips an item whose only overlap with the viewport is its trailing gap', () => {
    const gapped = buildLayout(uniform(3), 100, 20)
    const items = getVisibleItems(105, 100, gapped, 0)
    expect(items).toEqual([{ lap: 0, itemIndex: 1, x: 120, width: 100 }])
  })

  it('wraps from the last item of one lap to the first item of the next', () => {
    expect(getVisibleItems(900, 300, tenSquares, 0)).toEqual([
      { lap: 0, itemIndex: 9, x: 900, width: 100 },
      { lap: 1, itemIndex: 0, x: 1000, width: 100 },
      { lap: 1, itemIndex: 1, x: 1100, width: 100 },
    ])
  })

  it('adds overscan items on both sides, across lap boundaries', () => {
    const items = getVisibleItems(1000, 200, tenSquares, 2)
    expect(items.map((item) => [item.lap, item.itemIndex])).toEqual([
      [0, 8],
      [0, 9],
      [1, 0],
      [1, 1],
      [1, 2],
      [1, 3],
    ])
  })

  it('maps overscan before the first lap to the last item of lap -1', () => {
    expect(getVisibleItems(0, 100, tenSquares, 1)).toEqual([
      { lap: -1, itemIndex: 9, x: -100, width: 100 },
      { lap: 0, itemIndex: 0, x: 0, width: 100 },
      { lap: 0, itemIndex: 1, x: 100, width: 100 },
    ])
  })

  it('repeats items when a whole lap is narrower than the viewport', () => {
    const threeSquares = buildLayout(uniform(3), 100, 0)
    const items = getVisibleItems(0, 1000, threeSquares, 0)
    expect(items.map((item) => item.itemIndex)).toEqual([0, 1, 2, 0, 1, 2, 0, 1, 2, 0])
    expect(items.map((item) => item.lap)).toEqual([0, 0, 0, 1, 1, 1, 2, 2, 2, 3])
  })

  it('repeats a single item to fill the viewport', () => {
    const single = buildLayout([1], 100, 0)
    const items = getVisibleItems(0, 250, single, 0)
    expect(items.map((item) => [item.lap, item.x])).toEqual([
      [0, 0],
      [1, 100],
      [2, 200],
    ])
  })

  it('returns a window whose size depends on the viewport, not on the item count', () => {
    const dozen = buildLayout(uniform(12), 300, 0)
    const thousand = buildLayout(uniform(1000), 300, 0)
    expect(getVisibleItems(1_500, 1200, dozen, 2)).toHaveLength(8)
    expect(getVisibleItems(150_000, 1200, thousand, 2)).toHaveLength(8)
  })

  it('returns nothing for an empty layout', () => {
    expect(getVisibleItems(0, 1000, buildLayout([], 100, 0), 2)).toEqual([])
  })
})

describe('getRebasedScroll', () => {
  const lapWidth = 1000
  const totalLaps = 20

  it('returns null while the scroll position is within the central laps', () => {
    expect(getRebasedScroll(10_250, lapWidth, totalLaps)).toBeNull()
    expect(getRebasedScroll(5_000, lapWidth, totalLaps)).toBeNull()
    expect(getRebasedScroll(14_999, lapWidth, totalLaps)).toBeNull()
  })

  it('moves a position near the start to the same offset in the middle lap', () => {
    expect(getRebasedScroll(3_250, lapWidth, totalLaps)).toBe(10_250)
    expect(getRebasedScroll(0, lapWidth, totalLaps)).toBe(10_000)
  })

  it('moves a position near the end to the same offset in the middle lap', () => {
    expect(getRebasedScroll(18_400, lapWidth, totalLaps)).toBe(10_400)
  })

  it('keeps at least one lap of margin on each side when there are very few laps', () => {
    expect(getRebasedScroll(500, lapWidth, 3)).toBe(1_500)
    expect(getRebasedScroll(1_500, lapWidth, 3)).toBeNull()
    expect(getRebasedScroll(2_500, lapWidth, 3)).toBe(1_500)
  })

  it('returns null for an empty layout', () => {
    expect(getRebasedScroll(500, 0, totalLaps)).toBeNull()
  })

  it('never changes which items are on screen or where they appear', () => {
    const layout = buildLayout(seededRatios(50, 7), 240, 12)
    const laps = 20
    const viewport = 1280
    const positions = [0, layout.lapWidth * 2.37, layout.lapWidth * 17.81, layout.lapWidth * 19.5]

    for (const scrollX of positions) {
      const rebased = getRebasedScroll(scrollX, layout.lapWidth, laps)
      expect(rebased).not.toBeNull()
      if (rebased === null) continue

      const before = getVisibleItems(scrollX, viewport, layout, 0)
      const after = getVisibleItems(rebased, viewport, layout, 0)

      expect(after.map((item) => item.itemIndex)).toEqual(before.map((item) => item.itemIndex))
      after.forEach((item, i) => {
        expect(item.x - rebased).toBeCloseTo(before[i].x - scrollX, 6)
      })
    }
  })
})

describe('getLapCount', () => {
  it('returns 0 for an empty layout', () => {
    expect(getLapCount(0, 1200)).toBe(0)
  })

  it('adds enough laps to cover many viewports when a lap is short', () => {
    expect(getLapCount(1000, 400)).toBe(24)
  })

  it('never goes below three laps when a lap is long', () => {
    expect(getLapCount(300_000, 1400)).toBe(3)
  })

  it('stays under the browser scroll width limit', () => {
    const laps = getLapCount(1000, 200_000)
    expect(laps * 1000).toBeLessThanOrEqual(8_000_000)
    expect(laps).toBe(8000)
  })
})

describe('getAnchor', () => {
  const layout = buildLayout([1, 2, 1], 100, 20)

  it('returns the item at the left edge and how far into it the edge is', () => {
    expect(getAnchor(175, layout)).toEqual({ itemIndex: 1, progress: 0.25 })
  })

  it('counts the trailing gap as part of the item span', () => {
    expect(getAnchor(110, layout)).toEqual({ itemIndex: 0, progress: 110 / 120 })
  })

  it('ignores which lap the position is in', () => {
    expect(getAnchor(170 + layout.lapWidth * 7, layout)).toEqual(getAnchor(170, layout))
  })

  it('returns null for an empty layout', () => {
    expect(getAnchor(100, buildLayout([], 100, 0))).toBeNull()
  })
})

describe('getAnchorOffset', () => {
  it('turns an anchor back into the same offset on the same layout', () => {
    const layout = buildLayout(seededRatios(20, 3), 180, 10)
    const anchor = getAnchor(1234.5, layout)
    expect(getAnchorOffset(anchor, layout)).toBeCloseTo(1234.5, 6)
  })

  it('keeps the same item at the left edge when the height changes', () => {
    const ratios = seededRatios(20, 11)
    const small = buildLayout(ratios, 200, 12)
    const large = buildLayout(ratios, 320, 12)
    const anchor = getAnchor(small.offsets[6] + 40, small)
    const offset = getAnchorOffset(anchor, large)
    expect(findIndexAt(large.offsets, offset)).toBe(6)
    expect(getAnchor(offset, large)?.progress).toBeCloseTo(anchor?.progress ?? -1, 6)
  })

  it('falls back to the start without an anchor', () => {
    expect(getAnchorOffset(null, buildLayout([1], 100, 0))).toBe(0)
  })

  it('falls back to the start when the anchored item no longer exists', () => {
    const anchor = { itemIndex: 9, progress: 0.5 }
    expect(getAnchorOffset(anchor, buildLayout([1, 1], 100, 0))).toBe(0)
  })
})

describe('getAdjacentItems', () => {
  const layout = buildLayout(uniform(5), 100, 0)

  it('returns the items after the edge when scrolling forward, across laps', () => {
    const edge = { lap: 2, itemIndex: 3, x: 1300, width: 100 }
    expect(getAdjacentItems(edge, layout, 3, 1).map((item) => [item.lap, item.itemIndex])).toEqual([
      [2, 4],
      [3, 0],
      [3, 1],
    ])
  })

  it('returns the items before the edge when scrolling backward, across laps', () => {
    const edge = { lap: 0, itemIndex: 1, x: 100, width: 100 }
    expect(getAdjacentItems(edge, layout, 3, -1).map((item) => [item.lap, item.itemIndex])).toEqual([
      [0, 0],
      [-1, 4],
      [-1, 3],
    ])
  })

  it('returns nothing when the count is zero or the layout is empty', () => {
    const edge = { lap: 0, itemIndex: 0, x: 0, width: 100 }
    expect(getAdjacentItems(edge, layout, 0, 1)).toEqual([])
    expect(getAdjacentItems(edge, buildLayout([], 100, 0), 3, 1)).toEqual([])
  })
})
