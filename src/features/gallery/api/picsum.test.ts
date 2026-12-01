import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fetchPicsumPhotos, getPicsumPhotoUrl, getPicsumPlaceholderUrl, PicsumError } from './picsum'

const image = (id: number) => ({
  id: String(id),
  author: `Author ${id}`,
  width: 3000,
  height: 2000,
  url: `https://example.com/${id}`,
  download_url: `https://picsum.photos/id/${id}/3000/2000`,
})

const page = (from: number, size: number) => Array.from({ length: size }, (_, i) => image(from + i))

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

const fetchMock = vi.fn<typeof fetch>()

const requestedPages = () =>
  fetchMock.mock.calls.map(([url]) => new URL(String(url)).searchParams.get('page'))

beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('fetchPicsumPhotos', () => {
  it('requests only the pages needed for the count', async () => {
    fetchMock.mockImplementation(async (url) => {
      const pageNumber = Number(new URL(String(url)).searchParams.get('page'))
      return jsonResponse(page((pageNumber - 1) * 100, 100))
    })

    const photos = await fetchPicsumPhotos(150)

    expect(requestedPages()).toEqual(['1', '2'])
    expect(photos).toHaveLength(150)
  })

  it('never requests more pages than the catalog has', async () => {
    fetchMock.mockImplementation(async () => jsonResponse(page(0, 100)))

    await fetchPicsumPhotos(5000)

    expect(fetchMock).toHaveBeenCalledTimes(10)
  })

  it('maps images to gallery photos', async () => {
    fetchMock.mockResolvedValue(jsonResponse([image(7)]))

    const [photo] = await fetchPicsumPhotos(1)

    expect(photo).toEqual({
      key: '7',
      alt: 'Photo by Author 7',
      width: 3000,
      height: 2000,
      source: { kind: 'picsum', id: '7' },
    })
  })

  it('repeats the catalog with unique keys when more photos are requested than exist', async () => {
    fetchMock.mockResolvedValue(jsonResponse(page(0, 3)))

    const photos = await fetchPicsumPhotos(7)

    expect(photos.map((photo) => photo.key)).toEqual(['0', '1', '2', '0-1', '1-1', '2-1', '0-2'])
    expect(new Set(photos.map((photo) => photo.key)).size).toBe(7)
  })

  it('drops malformed entries', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse([image(1), { id: 2, author: 'Bad' }, { ...image(3), width: 0 }, null]),
    )

    const photos = await fetchPicsumPhotos(1)

    expect(photos[0].key).toBe('1')
  })

  it('returns no photos for a count of zero without calling the API', async () => {
    expect(await fetchPicsumPhotos(0)).toEqual([])
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('fails with an http error when the API responds with an error status', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ message: 'nope' }, 503))

    await expect(fetchPicsumPhotos(10)).rejects.toMatchObject({ kind: 'http' })
  })

  it('fails with an invalid-response error when the body is not a list', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ images: [] }))

    await expect(fetchPicsumPhotos(10)).rejects.toMatchObject({ kind: 'invalid-response' })
  })

  it('fails with an empty error when no usable images come back', async () => {
    fetchMock.mockResolvedValue(jsonResponse([]))

    await expect(fetchPicsumPhotos(10)).rejects.toMatchObject({ kind: 'empty' })
  })

  it('fails with a timeout error when the request times out', async () => {
    fetchMock.mockRejectedValue(new DOMException('Timed out', 'TimeoutError'))

    await expect(fetchPicsumPhotos(10)).rejects.toMatchObject({ kind: 'timeout' })
  })

  it('fails with an offline error when the browser has no connection', async () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))

    const error = await fetchPicsumPhotos(10).catch((reason: unknown) => reason)

    expect(error).toBeInstanceOf(PicsumError)
    expect(error).toMatchObject({ kind: 'offline' })
  })

  it('lets an aborted request reject with the abort error', async () => {
    fetchMock.mockRejectedValue(new DOMException('Aborted', 'AbortError'))

    await expect(fetchPicsumPhotos(10, new AbortController().signal)).rejects.toMatchObject({
      name: 'AbortError',
    })
  })
})

describe('getPicsumPhotoUrl', () => {
  const original = { width: 3000, height: 2000 }

  it('requests the displayed width times the pixel ratio, rounded up to 100px steps', () => {
    expect(getPicsumPhotoUrl('10', original, 321, 2)).toBe('https://picsum.photos/id/10/700/467.webp')
  })

  it('keeps the original aspect ratio', () => {
    expect(getPicsumPhotoUrl('10', original, 600, 1)).toBe('https://picsum.photos/id/10/600/400.webp')
  })

  it('never requests more pixels than the original image has', () => {
    expect(getPicsumPhotoUrl('10', original, 2000, 2)).toBe('https://picsum.photos/id/10/3000/2000.webp')
  })
})

describe('getPicsumPlaceholderUrl', () => {
  it('requests a tiny version with the same aspect ratio', () => {
    expect(getPicsumPlaceholderUrl('10', { width: 3000, height: 2000 })).toBe(
      'https://picsum.photos/id/10/32/21.webp',
    )
  })
})
