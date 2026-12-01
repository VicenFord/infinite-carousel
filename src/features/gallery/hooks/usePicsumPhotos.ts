import { useEffect, useState } from 'react'
import { fetchPicsumPhotos, PicsumError, toPicsumError } from '../api/picsum'
import type { GalleryPhoto } from '../types'

type Settled =
  | { status: 'success'; photos: GalleryPhoto[] }
  | { status: 'error'; error: PicsumError }

export type PicsumPhotosState = { status: 'loading' } | Settled

export function usePicsumPhotos(count: number) {
  const [attempt, setAttempt] = useState(0)
  const [settled, setSettled] = useState<{ request: string; value: Settled } | null>(null)
  const request = `${count}:${attempt}`

  useEffect(() => {
    const controller = new AbortController()

    fetchPicsumPhotos(count, controller.signal)
      .then((photos) => setSettled({ request, value: { status: 'success', photos } }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        setSettled({ request, value: { status: 'error', error: toPicsumError(error) } })
      })

    return () => controller.abort()
  }, [count, request])

  const state: PicsumPhotosState =
    settled?.request === request ? settled.value : { status: 'loading' }

  return { state, retry: () => setAttempt((current) => current + 1) }
}
