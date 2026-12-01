export type PhotoSource = { kind: 'picsum'; id: string } | { kind: 'upload'; url: string }

export type GalleryPhoto = {
  key: string
  alt: string
  width: number
  height: number
  source: PhotoSource
}
