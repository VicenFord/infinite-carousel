import { getPicsumPhotoUrl, getPicsumPlaceholderUrl } from './api/picsum'
import type { GalleryPhoto } from './types'

const MAX_PIXEL_RATIO = 2
const MAX_TRACKED_PREFETCHES = 300

const prefetched = new Set<string>()

function getPixelRatio() {
  return Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO)
}

export function getPhotoUrl(photo: GalleryPhoto, displayWidth: number) {
  if (photo.source.kind === 'upload') return photo.source.url

  return getPicsumPhotoUrl(photo.source.id, photo, displayWidth, getPixelRatio())
}

export function getPlaceholderUrl(photo: GalleryPhoto) {
  if (photo.source.kind === 'upload') return null

  return getPicsumPlaceholderUrl(photo.source.id, photo)
}

export function prefetchPhoto(photo: GalleryPhoto, displayWidth: number) {
  if (photo.source.kind === 'upload') return

  const url = getPhotoUrl(photo, displayWidth)
  if (prefetched.has(url)) return

  prefetched.add(url)
  if (prefetched.size > MAX_TRACKED_PREFETCHES) {
    const [oldest] = prefetched
    prefetched.delete(oldest)
  }

  const image = new Image()
  image.decoding = 'async'
  image.fetchPriority = 'low'
  image.src = url
}
