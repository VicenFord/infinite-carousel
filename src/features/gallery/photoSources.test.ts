import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getPlaceholderUrl, prefetchPhoto } from './photoSources'
import type { GalleryPhoto } from './types'

const created: Array<{ src: string; fetchPriority: string }> = []

class ImageStub {
  src = ''
  decoding = ''
  fetchPriority = ''

  constructor() {
    created.push(this)
  }
}

const picsumPhoto = (id: string): GalleryPhoto => ({
  key: id,
  width: 3000,
  height: 2000,
  source: { kind: 'picsum', id, author: `Author ${id}` },
})

const uploadedPhoto: GalleryPhoto = {
  key: 'upload-1',
  width: 800,
  height: 600,
  source: { kind: 'upload', url: 'blob:http://localhost/1', name: 'holiday.jpg' },
}

beforeEach(() => {
  created.length = 0
  vi.stubGlobal('Image', ImageStub)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('prefetchPhoto', () => {
  it('downloads the same sized image the slide will request, with low priority', () => {
    prefetchPhoto(picsumPhoto('prefetch-a'), 400)

    expect(created).toHaveLength(1)
    expect(created[0].src).toMatch(/\/id\/prefetch-a\/\d+\/\d+\.webp$/)
    expect(created[0].fetchPriority).toBe('low')
  })

  it('does not download the same image twice', () => {
    prefetchPhoto(picsumPhoto('prefetch-b'), 400)
    prefetchPhoto(picsumPhoto('prefetch-b'), 400)

    expect(created).toHaveLength(1)
  })

  it('skips uploaded photos because they are already local', () => {
    prefetchPhoto(uploadedPhoto, 400)

    expect(created).toHaveLength(0)
  })
})

describe('getPlaceholderUrl', () => {
  it('returns a tiny Picsum version for Picsum photos', () => {
    expect(getPlaceholderUrl(picsumPhoto('7'))).toBe('https://picsum.photos/id/7/32/21.webp')
  })

  it('returns nothing for uploaded photos', () => {
    expect(getPlaceholderUrl(uploadedPhoto)).toBeNull()
  })
})
