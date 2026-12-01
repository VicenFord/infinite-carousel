export type PhotoSource =
  | { kind: 'picsum'; id: string; author: string }
  | { kind: 'upload'; url: string; name: string }

export type GalleryPhoto = {
  key: string
  width: number
  height: number
  source: PhotoSource
}
