import { useEffect, useRef, useState } from 'react'
import type { GalleryPhoto } from '../types'

function readDimensions(url: string) {
  const image = new Image()
  image.src = url

  return image.decode().then(() => ({ width: image.naturalWidth, height: image.naturalHeight }))
}

async function readPhoto(file: File): Promise<{ photo: GalleryPhoto; url: string }> {
  if (!file.type.startsWith('image/')) {
    throw new Error(`${file.name} is not an image`)
  }

  const url = URL.createObjectURL(file)

  try {
    const { width, height } = await readDimensions(url)

    return {
      url,
      photo: {
        key: `upload-${crypto.randomUUID()}`,
        width,
        height,
        source: { kind: 'upload', url, name: file.name },
      },
    }
  } catch (error) {
    URL.revokeObjectURL(url)
    throw error
  }
}

export function useUploadedPhotos() {
  const [photos, setPhotos] = useState<GalleryPhoto[]>([])
  const [rejected, setRejected] = useState(0)
  const [pending, setPending] = useState(0)
  const urlsRef = useRef<string[]>([])
  const generationRef = useRef(0)

  useEffect(() => {
    const urls = urlsRef.current
    return () => urls.forEach((url) => URL.revokeObjectURL(url))
  }, [])

  const add = async (files: Iterable<File>) => {
    const batch = Array.from(files)
    if (batch.length === 0) return

    const generation = generationRef.current
    setPending((current) => current + batch.length)

    const results = await Promise.allSettled(batch.map(readPhoto))
    const added = results.flatMap((result) => (result.status === 'fulfilled' ? [result.value] : []))

    setPending((current) => current - batch.length)

    if (generation !== generationRef.current) {
      added.forEach(({ url }) => URL.revokeObjectURL(url))
      return
    }

    urlsRef.current.push(...added.map(({ url }) => url))
    setPhotos((current) => [...current, ...added.map(({ photo }) => photo)])
    setRejected(results.length - added.length)
  }

  const clear = () => {
    generationRef.current += 1
    urlsRef.current.forEach((url) => URL.revokeObjectURL(url))
    urlsRef.current.length = 0
    setPhotos([])
    setRejected(0)
  }

  return { photos, rejected, pending, add, clear }
}
