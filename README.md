# Infinite Carousel

An infinite, scroll-driven image carousel built with React 19 and TypeScript. It loops in both directions, adapts to images of any size and aspect ratio, works on mobile and desktop, and renders the same handful of slides whether it holds 12 photos or 5,000.

**Live demo:** https://infinite-pic-carousel.vercel.app

## Features

- **Endless in both directions.** Scroll past the last photo to reach the first one, or scroll back from the first one to reach the last.
- **Scroll is the only navigation.** Trackpads, touch with native momentum, mouse wheels and the arrow keys all work. There are no arrows or buttons.
- **Any size, any aspect ratio.** Slides share a responsive height and take their width from each image's aspect ratio, known before the image downloads, so nothing jumps while loading.
- **Constant DOM size.** Only visible slides plus a small overscan are mounted: about 7 slides on desktop for 12, 1,000 or 5,000 photos.
- **Right-sized images.** Each photo is requested at its displayed width times the device pixel ratio, rounded to 100px steps for better cache reuse.
- **Fast on small screens.** The next few photos in the scroll direction are prefetched with low priority without adding DOM nodes, a tiny blurred placeholder shows while each photo loads, and connections to the image service are opened early with `preconnect`.
- **Loading, empty and error states.** A skeleton while photos load (from Picsum or from your device), an empty state when there is nothing to show, and an error state with retry that tells offline and timeout errors apart.
- **Reusable.** The carousel is generic over its items and knows nothing about Picsum or images.
- **English and Spanish.** The demo detects the browser language, can be switched at any time and remembers the choice. Numbers are formatted per locale, and the carousel's accessible names are translatable.
- **Playground.** Switch between 12, 100, 1,000 and 5,000 Picsum photos, add your own photos of any size, and show live stats of how many slides are in the DOM.

## Getting started

Requires Node.js 22 and pnpm (enabled through Corepack).

```bash
corepack enable pnpm
pnpm install
pnpm dev
```

| Script | What it does |
|---|---|
| `pnpm dev` | Starts the development server |
| `pnpm build` | Type-checks and builds for production |
| `pnpm preview` | Serves the production build |
| `pnpm lint` | Lints with Oxlint |
| `pnpm test` | Runs unit and component tests in watch mode |
| `pnpm test:run` | Runs unit and component tests once |
| `pnpm test:e2e` | Runs end-to-end tests in Chromium and mobile WebKit |

The first end-to-end run needs the browsers: `pnpm exec playwright install chromium webkit`.

## Using the component

```tsx
import { InfiniteCarousel } from '@/components/InfiniteCarousel'

<InfiniteCarousel
  items={photos}
  getKey={(photo) => photo.id}
  getAspectRatio={(photo) => photo.width / photo.height}
  renderItem={(photo, slide) => <Photo photo={photo} width={slide.width} />}
  aria-label="Photo gallery"
/>
```

| Prop | Type | Description |
|---|---|---|
| `items` | `readonly T[]` | The items to show, of any type |
| `getKey` | `(item: T) => string` | A stable identity for each item |
| `getAspectRatio` | `(item: T) => number` | Width divided by height, used to compute the layout |
| `renderItem` | `(item: T, slide: SlideInfo) => ReactNode` | What to render inside a slide. `slide` holds the item index and the slide's width and height in pixels |
| `aria-label` | `string` | Accessible name of the carousel |
| `gap` | `number` | Space between slides in pixels. Defaults to `12` |
| `overscan` | `number` | Extra slides rendered on each side. Defaults to `2` |
| `prefetch` | `number` | How many items past the rendered window are passed to `onPrefetch`. Defaults to `3` |
| `onPrefetch` | `(item: T, slide: SlideInfo) => void` | Called for the upcoming items in the scroll direction, so their content can be loaded before they are mounted |
| `emptyState` | `ReactNode` | Shown when there are no items |
| `messages` | `Partial<CarouselMessages>` | Translations for the accessible names: `carousel`, `slide` and `slideLabel(position, total)`. Defaults to English |
| `className` | `string` | Extra class for the scroll container |
| `onStatsChange` | `(stats: CarouselStats) => void` | Reports total items, mounted slides, the item at the left edge and how many full loops away from the starting point the user is |

### Theming

The carousel reads these custom properties, so any ancestor can override them:

| Property | Default |
|---|---|
| `--carousel-height` | `clamp(220px, 55vh, 520px)` |
| `--carousel-radius` | `var(--radius-md, 14px)` |
| `--carousel-placeholder` | `var(--surface-sunken, #1b1b1b)` |
| `--carousel-focus-ring` | `var(--focus-ring, #f8df7a)` |

## How it works

```
scroll space = N identical laps of the content
| lap 0 | lap 1 | ... | lap N/2 (start here) | ... | lap N-1 |
                        [   viewport   ]

only slides that touch the viewport (+ overscan) are mounted
item = virtualIndex mod itemCount      x = lap × lapWidth + offset[item]
when scrolling ends near an edge: scrollLeft ± k × lapWidth   (invisible: laps are identical)
```

The code is split in layers, and each layer only knows about the one below it:

```
features/playground   demo UI: controls, uploads, stats
features/gallery      Picsum client, loading and error states, image rendering
i18n                  typed dictionaries, locale detection, language switcher
components/InfiniteCarousel
  InfiniteCarousel    renders the visible slides with carousel semantics
  useInfiniteCarousel measures the viewport, listens to scroll, recenters, maps the wheel
  loop.ts             pure math: layout, lookup, visible window, recentering, anchors
```

- **Layout.** `buildLayout` turns aspect ratios into widths and offsets with a prefix sum.
- **Lookup.** `findIndexAt` finds the item at a position with a binary search, in O(log n).
- **Visible window.** `getVisibleItems` walks an infinite virtual index from the left edge to the right edge. It does O(log n + k) work, where k is the number of visible slides.
- **Recentering.** On `scrollend` (with a timer fallback where unsupported), `getRebasedScroll` moves the position back to the middle lap when it gets close to either end.
- **Rendering.** Scroll events are read in a `requestAnimationFrame`, and React state only changes when the set of visible slides changes.
- **Resizing.** Before a new layout is applied, the item at the left edge and how far into it the edge is are stored, then restored on the new layout.

## Internationalization

The demo ships in English and Spanish (Argentina) without an i18n library:

- Messages live in typed dictionaries (`src/i18n/messages`). The Spanish dictionary has the same type as the English one, so a missing translation fails the build.
- Plurals use `Intl.PluralRules` and numbers use `Intl.NumberFormat`, so 5,000 becomes 5.000 in Spanish.
- The initial language comes from a previous choice or the browser languages, falls back to English, is stored in `localStorage` and is reflected in `<html lang>`.
- The carousel itself stays independent of the app's i18n: it receives its accessible names through the `messages` prop.

Adding a language means adding one dictionary and one entry in `src/i18n/locale.ts`.

## Accessibility

- The scroll container is a `region` with `aria-roledescription="carousel"` and a required accessible name.
- Each slide is a `group` with `aria-roledescription="slide"` and a label such as "3 of 12".
- The carousel is focusable, so keyboard users can scroll it with the arrow keys.
- Photos have alt text, and failed images render an accessible fallback.
- Animations respect `prefers-reduced-motion`.
- There is no autoplay: the user is always in control.

## Testing

- **Unit tests** (Vitest) cover the loop math, including edge cases such as a single item, gaps, negative laps, lists narrower than the screen and recentering without changing what is on screen.
- **Component tests** (Testing Library on jsdom) cover the visible window size, semantics, the wheel mapping, recentering and resizing.
- **API tests** cover pagination, catalog repetition, malformed responses and error kinds.
- **End-to-end tests** (Playwright, desktop Chromium and iPhone WebKit) run against the production build with the Picsum API mocked: looping both ways, DOM size with 5,000 photos, wheel and keyboard input, resizing, error recovery and uploads.
- **CI** runs lint, type checks, the build and both test suites on every push.

## Architecture decisions

1. [Virtualized loop on top of native scroll](docs/adr/0001-virtualized-loop-on-native-scroll.md)
2. [Compute the layout from image metadata](docs/adr/0002-layout-from-image-metadata.md)
3. [Map vertical wheel movement to horizontal scroll](docs/adr/0003-vertical-wheel-to-horizontal-scroll.md)
4. [No carousel or virtualization libraries](docs/adr/0004-no-carousel-or-virtualization-libraries.md)
5. [CSS Modules and design tokens](docs/adr/0005-css-modules-and-design-tokens.md)
6. [React Compiler instead of manual memoization](docs/adr/0006-react-compiler.md)
7. [Prefetch beyond the rendered window](docs/adr/0007-prefetch-beyond-the-rendered-window.md)
8. [Internationalization without a library](docs/adr/0008-internationalization-without-a-library.md)

What I would use in a product team instead is described in [docs/alternative-stack.md](docs/alternative-stack.md).

## Known limitations

- Picsum has 993 unique photos. Larger counts repeat them with unique keys.
- While the pointer is over the carousel, the mouse wheel scrolls the carousel instead of the page.
- Right-to-left layouts are not supported yet.
- Lists so long that three laps exceed 8,000,000px (roughly 25,000 average-width photos) would exceed the scroll width limit of some browsers.

## What I would do next

- Optional scroll snapping that does not conflict with recentering.
- An imperative `scrollToIndex` exposed through a ref.
- Right-to-left support.
- Visual regression tests and publishing the component as a package.
