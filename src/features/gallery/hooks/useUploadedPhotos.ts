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
        alt: file.name,
        width,
        height,
        source: { kind: 'upload', url },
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
  const urlsRef = useRef<string[]>([])

  useEffect(() => {
    const urls = urlsRef.current
    return () => urls.forEach((url) => URL.revokeObjectURL(url))
  }, [])

  const add = async (files: Iterable<File>) => {
    const results = await Promise.allSettled(Array.from(files, readPhoto))
    const added = results.flatMap((result) => (result.status === 'fulfilled' ? [result.value] : []))

    urlsRef.current.push(...added.map(({ url }) => url))
    setPhotos((current) => [...current, ...added.map(({ photo }) => photo)])
    setRejected(results.length - added.length)
  }

  const clear = () => {
    urlsRef.current.forEach((url) => URL.revokeObjectURL(url))
    urlsRef.current.length = 0
    setPhotos([])
    setRejected(0)
  }

  return { photos, rejected, add, clear }
}
