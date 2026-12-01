import type { GalleryPhoto } from '../types'

export type PicsumImage = {
  id: string
  author: string
  width: number
  height: number
}

export type PicsumErrorKind = 'offline' | 'timeout' | 'network' | 'http' | 'invalid-response' | 'empty'

export class PicsumError extends Error {
  readonly kind: PicsumErrorKind

  constructor(kind: PicsumErrorKind, message: string) {
    super(message)
    this.name = 'PicsumError'
    this.kind = kind
  }
}

const LIST_URL = 'https://picsum.photos/v2/list'
const IMAGE_URL = 'https://picsum.photos/id'
const PAGE_SIZE = 100
const MAX_PAGES = 10
const REQUEST_TIMEOUT_MS = 10_000
const SIZE_STEP = 100
const PLACEHOLDER_WIDTH = 32

const isPositiveNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value > 0

function isPicsumImage(value: unknown): value is PicsumImage {
  if (typeof value !== 'object' || value === null) return false

  const candidate = value as Record<string, unknown>
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.author === 'string' &&
    isPositiveNumber(candidate.width) &&
    isPositiveNumber(candidate.height)
  )
}

function isAbortError(error: unknown) {
  return error instanceof DOMException && error.name === 'AbortError'
}

export function toPicsumError(error: unknown): PicsumError {
  if (error instanceof PicsumError) return error

  if (error instanceof DOMException && error.name === 'TimeoutError') {
    return new PicsumError('timeout', 'Picsum took too long to respond')
  }

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return new PicsumError('offline', 'The browser is offline')
  }

  return new PicsumError('network', 'Could not reach Picsum')
}

export async function fetchPicsumPage(page: number, signal?: AbortSignal): Promise<PicsumImage[]> {
  let response: Response

  try {
    response = await fetch(`${LIST_URL}?page=${page}&limit=${PAGE_SIZE}`, { signal })
  } catch (error) {
    if (isAbortError(error)) throw error
    throw toPicsumError(error)
  }

  if (!response.ok) {
    throw new PicsumError('http', `Picsum responded with status ${response.status}`)
  }

  const body: unknown = await response.json().catch(() => null)

  if (!Array.isArray(body)) {
    throw new PicsumError('invalid-response', 'Picsum returned an unexpected response')
  }

  return body
    .filter(isPicsumImage)
    .map(({ id, author, width, height }) => ({ id, author, width, height }))
}

function toGalleryPhoto(image: PicsumImage, cycle: number): GalleryPhoto {
  return {
    key: cycle === 0 ? image.id : `${image.id}-${cycle}`,
    alt: `Photo by ${image.author}`,
    width: image.width,
    height: image.height,
    source: { kind: 'picsum', id: image.id },
  }
}

export async function fetchPicsumPhotos(count: number, signal?: AbortSignal): Promise<GalleryPhoto[]> {
  if (count <= 0) return []

  const timeout = AbortSignal.timeout(REQUEST_TIMEOUT_MS)
  const requestSignal = signal ? AbortSignal.any([signal, timeout]) : timeout
  const pageCount = Math.min(Math.ceil(count / PAGE_SIZE), MAX_PAGES)

  const pages = await Promise.all(
    Array.from({ length: pageCount }, (_, i) => fetchPicsumPage(i + 1, requestSignal)),
  )
  const catalog = pages.flat()

  if (catalog.length === 0) {
    throw new PicsumError('empty', 'Picsum returned no images')
  }

  return Array.from({ length: count }, (_, i) =>
    toGalleryPhoto(catalog[i % catalog.length], Math.floor(i / catalog.length)),
  )
}

export function getPicsumPhotoUrl(
  id: string,
  original: { width: number; height: number },
  displayWidth: number,
  pixelRatio: number,
) {
  const target = Math.ceil((displayWidth * pixelRatio) / SIZE_STEP) * SIZE_STEP
  const width = Math.max(SIZE_STEP, Math.min(target, original.width))
  const height = Math.round((width * original.height) / original.width)

  return `${IMAGE_URL}/${id}/${width}/${height}.webp`
}

export function getPicsumPlaceholderUrl(id: string, original: { width: number; height: number }) {
  const height = Math.max(1, Math.round((PLACEHOLDER_WIDTH * original.height) / original.width))

  return `${IMAGE_URL}/${id}/${PLACEHOLDER_WIDTH}/${height}.webp`
}
