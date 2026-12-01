import { expect, test } from '@playwright/test'
import { leftEdgeLabel, mockPicsum } from './fixtures.ts'

const GALLERY = 'Photo gallery'

test.describe('infinite carousel', () => {
  test('shows a skeleton while photos load, then the gallery', async ({ page }) => {
    await mockPicsum(page, { delayMs: 800 })
    await page.goto('/')

    await expect(page.getByRole('status', { name: 'Loading photos' })).toBeVisible()
    await expect(page.getByRole('region', { name: GALLERY })).toBeVisible()
    await expect(page.getByRole('status', { name: 'Loading photos' })).toBeHidden()
  })

  test('loops backwards from the first photo to the last one', async ({ page }) => {
    await mockPicsum(page)
    await page.goto('/')
    await page.getByText('12', { exact: true }).click()
    const carousel = page.getByRole('region', { name: GALLERY })

    await expect.poll(() => leftEdgeLabel(page, GALLERY)).toBe('1 of 12')
    await carousel.evaluate((element) => element.scrollBy({ left: -40 }))

    await expect.poll(() => leftEdgeLabel(page, GALLERY)).toBe('12 of 12')
  })

  test('loops forward from the last photo back to the first one', async ({ page }) => {
    await mockPicsum(page)
    await page.goto('/')
    await page.getByText('12', { exact: true }).click()
    const carousel = page.getByRole('region', { name: GALLERY })
    await expect.poll(() => leftEdgeLabel(page, GALLERY)).toBe('1 of 12')

    const seen: string[] = []
    for (let step = 0; step < 200 && !seen.includes('12 of 12'); step++) {
      await carousel.evaluate((element) => element.scrollBy({ left: 150 }))
      const label = await leftEdgeLabel(page, GALLERY)
      if (label && seen.at(-1) !== label) seen.push(label)
    }

    await expect
      .poll(async () => {
        await carousel.evaluate((element) => element.scrollBy({ left: 150 }))
        return leftEdgeLabel(page, GALLERY)
      })
      .toBe('1 of 12')
    expect(seen).toContain('12 of 12')
  })

  test('keeps only a handful of slides in the DOM with thousands of photos', async ({ page }) => {
    await mockPicsum(page)
    await page.goto('/')
    await page.getByText('5,000', { exact: true }).click()
    const carousel = page.getByRole('region', { name: GALLERY })
    await expect(carousel).toBeVisible()

    await carousel.evaluate((element) => element.scrollBy({ left: 400_000 }))

    await expect.poll(() => page.locator('[aria-roledescription="slide"]').count()).toBeLessThan(20)
    await expect.poll(() => leftEdgeLabel(page, GALLERY)).toMatch(/ of 5000$/)
  })

  test('turns vertical mouse wheel movement into horizontal scrolling', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Mouse wheels are a desktop input')
    await mockPicsum(page)
    await page.goto('/')
    const carousel = page.getByRole('region', { name: GALLERY })
    await carousel.hover()
    const before = await carousel.evaluate((element) => element.scrollLeft)
    const pageScrollBefore = await page.evaluate(() => window.scrollY)

    await page.mouse.wheel(0, 600)

    await expect.poll(() => carousel.evaluate((element) => element.scrollLeft)).toBeGreaterThan(before)
    expect(await page.evaluate(() => window.scrollY)).toBe(pageScrollBefore)
  })

  test('scrolls with the arrow keys once focused', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Hardware keyboards are a desktop input')
    await mockPicsum(page)
    await page.goto('/')
    const carousel = page.getByRole('region', { name: GALLERY })
    const before = await carousel.evaluate((element) => element.scrollLeft)

    await carousel.focus()
    await page.keyboard.press('ArrowRight')

    await expect.poll(() => carousel.evaluate((element) => element.scrollLeft)).toBeGreaterThan(before)
  })

  test('keeps the same photo in view when the screen size changes', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Covered by the desktop project')
    await mockPicsum(page)
    await page.goto('/')
    const carousel = page.getByRole('region', { name: GALLERY })
    await carousel.evaluate((element) => element.scrollBy({ left: 2500 }))
    await expect.poll(() => leftEdgeLabel(page, GALLERY)).not.toBe('1 of 100')
    const before = await leftEdgeLabel(page, GALLERY)

    await page.setViewportSize({ width: 700, height: 900 })

    await expect.poll(() => leftEdgeLabel(page, GALLERY)).toBe(before)
  })

  test('shows an error and recovers when retrying', async ({ page }) => {
    await mockPicsum(page, { status: 503 })
    await page.goto('/')

    await expect(page.getByRole('alert')).toContainText("We couldn't load the photos")

    await page.unrouteAll()
    await mockPicsum(page)
    await page.getByRole('button', { name: 'Try again' }).click()

    await expect(page.getByRole('region', { name: GALLERY })).toBeVisible()
  })

  test('accepts uploaded photos of any size and skips files that are not images', async ({ page }) => {
    await mockPicsum(page)
    await page.goto('/')
    await page.getByText('Your photos', { exact: true }).click()
    const carousel = page.getByRole('region', { name: 'Your photos' })
    await expect(carousel).toContainText('Add a few photos')

    const png = (width: number, height: number) =>
      page.evaluate(
        async ([w, h]) => {
          const canvas = new OffscreenCanvas(w, h)
          const context = canvas.getContext('2d')
          if (context) context.fillRect(0, 0, w, h)
          const blob = await canvas.convertToBlob({ type: 'image/png' })
          return Array.from(new Uint8Array(await blob.arrayBuffer()))
        },
        [width, height],
      )

    await page.locator('input[type="file"]').setInputFiles([
      { name: 'tall.png', mimeType: 'image/png', buffer: Buffer.from(await png(300, 600)) },
      { name: 'wide.png', mimeType: 'image/png', buffer: Buffer.from(await png(900, 300)) },
      { name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('not an image') },
    ])

    await expect(page.getByRole('status').filter({ hasText: 'skipped' })).toBeVisible()
    await expect(carousel.locator('[aria-roledescription="slide"]').first()).toBeVisible()
    const widths = await carousel
      .locator('[aria-roledescription="slide"]')
      .evaluateAll((slides) => [...new Set(slides.map((slide) => Math.round(slide.getBoundingClientRect().width)))])
    expect(widths.length).toBe(2)
  })
  test('switches to Spanish and remembers the choice', async ({ page }) => {
    await mockPicsum(page)
    await page.goto('/')

    await page.getByText('ES', { exact: true }).click()

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Carrusel infinito')
    await expect(page.locator('html')).toHaveAttribute('lang', 'es-AR')
    await expect(page.getByText('5.000', { exact: true })).toBeVisible()
    const carousel = page.getByRole('region', { name: 'Galería de fotos' })
    await expect(carousel).toHaveAttribute('aria-roledescription', 'carrusel')
    await expect(carousel.locator('[aria-label="1 de 100"]')).toBeAttached()

    await page.reload()

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Carrusel infinito')
  })
})
