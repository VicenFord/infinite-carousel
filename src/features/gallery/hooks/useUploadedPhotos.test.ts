import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useUploadedPhotos } from './useUploadedPhotos'

const decodes: Array<() => void> = []
const revoked: string[] = []
let created = 0

class ImageStub {
  src = ''
  naturalWidth = 1200
  naturalHeight = 800

  decode() {
    return new Promise<void>((resolve) => decodes.push(resolve))
  }
}

const image = (name: string) => new File(['x'], name, { type: 'image/jpeg' })
const text = (name: string) => new File(['x'], name, { type: 'text/plain' })

const finishDecoding = async () => {
  await act(async () => {
    decodes.splice(0).forEach((resolve) => resolve())
  })
}

beforeEach(() => {
  decodes.length = 0
  revoked.length = 0
  created = 0
  vi.stubGlobal('Image', ImageStub)
  vi.stubGlobal('URL', {
    ...URL,
    createObjectURL: () => `blob:photo-${++created}`,
    revokeObjectURL: (url: string) => revoked.push(url),
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('useUploadedPhotos', () => {
  it('counts the files being read and adds them once they are decoded', async () => {
    const { result } = renderHook(() => useUploadedPhotos())

    let adding: Promise<void> = Promise.resolve()
    act(() => {
      adding = result.current.add([image('a.jpg'), image('b.jpg')])
    })

    expect(result.current.pending).toBe(2)
    expect(result.current.photos).toHaveLength(0)

    await finishDecoding()
    await act(() => adding)

    expect(result.current.pending).toBe(0)
    expect(result.current.photos).toHaveLength(2)
    expect(result.current.photos[0]).toMatchObject({
      width: 1200,
      height: 800,
      source: { kind: 'upload', name: 'a.jpg' },
    })
  })

  it('skips files that are not images and reports how many were skipped', async () => {
    const { result } = renderHook(() => useUploadedPhotos())

    let adding: Promise<void> = Promise.resolve()
    act(() => {
      adding = result.current.add([image('a.jpg'), text('notes.txt')])
    })
    await finishDecoding()
    await act(() => adding)

    expect(result.current.photos).toHaveLength(1)
    expect(result.current.rejected).toBe(1)
  })

  it('discards photos still being read when the gallery is cleared', async () => {
    const { result } = renderHook(() => useUploadedPhotos())

    let adding: Promise<void> = Promise.resolve()
    act(() => {
      adding = result.current.add([image('late.jpg')])
    })
    act(() => result.current.clear())

    await finishDecoding()
    await act(() => adding)

    expect(result.current.photos).toHaveLength(0)
    expect(result.current.pending).toBe(0)
    expect(revoked).toContain('blob:photo-1')
  })
})
