import type { Page } from '@playwright/test'

const RATIOS: Array<[number, number]> = [
  [3000, 2000],
  [2000, 3000],
  [4000, 4000],
  [5000, 2500],
  [2400, 3200],
]

const TINY_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
)

export const CATALOG_SIZE = 993

const picsumImage = (id: number) => {
  const [width, height] = RATIOS[id % RATIOS.length]
  return { id: String(id), author: `Author ${id}`, width, height }
}

type MockOptions = {
  status?: number
  delayMs?: number
}

export async function mockPicsum(page: Page, { status = 200, delayMs = 0 }: MockOptions = {}) {
  await page.route('**/picsum.photos/v2/list**', async (route) => {
    if (delayMs > 0) await new Promise((resolve) => setTimeout(resolve, delayMs))
    if (status !== 200) return route.fulfill({ status, body: 'Service unavailable' })

    const url = new URL(route.request().url())
    const pageNumber = Number(url.searchParams.get('page') ?? 1)
    const limit = Number(url.searchParams.get('limit') ?? 30)
    const start = (pageNumber - 1) * limit
    const end = Math.min(start + limit, CATALOG_SIZE)
    const images = Array.from({ length: Math.max(0, end - start) }, (_, i) => picsumImage(start + i))

    return route.fulfill({ json: images })
  })

  await page.route('**/picsum.photos/id/**', (route) =>
    route.fulfill({ body: TINY_PNG, contentType: 'image/png' }),
  )
}

export async function leftEdgeLabel(page: Page, name: string) {
  return page.getByRole('region', { name }).evaluate((carousel) => {
    const edge = carousel.getBoundingClientRect().left + 1
    const slide = [...carousel.querySelectorAll('[aria-roledescription="slide"]')].find((node) => {
      const box = node.getBoundingClientRect()
      return box.left <= edge && edge < box.right
    })
    return slide?.getAttribute('aria-label') ?? null
  })
}
