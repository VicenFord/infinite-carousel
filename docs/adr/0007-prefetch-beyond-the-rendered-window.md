# 7. Prefetch beyond the rendered window

- Status: Accepted
- Date: 2026-12-01

## Context

On phones a single photo fills most of the screen, so only one slide is visible and the overscan covers just two slides on each side. A quick swipe reaches photos that have only started downloading, and every Picsum image also goes through a redirect to its CDN. The carousel felt slower on mobile than on desktop.

## Decision

Separate what is rendered from what is downloaded:

- The carousel tracks the scroll direction and reports the next `prefetch` items past the rendered window (3 by default) through an optional `onPrefetch` callback. Movements under one pixel are ignored, so rounding of the scroll position never flips the direction.
- The gallery prefetches those photos at the exact size their slide will request, with `fetchPriority = 'low'`, and remembers which URLs it already requested.
- While a photo loads, its slide shows a 32px version of the same photo, scaled up and blurred, instead of an empty box.
- `index.html` opens connections to the image service and its CDN early with `preconnect`, including a CORS connection for the list API.

## Alternatives considered

- **A larger overscan.** Simple, but it adds DOM nodes, which is exactly what virtualization avoids, and it downloads just as much in both directions.
- **A dominant color or BlurHash placeholder.** Needs extra data per image that Picsum does not provide.

## Consequences

- The DOM stays small, but the network stays ahead of the user: "virtualize the DOM, not the network".
- The carousel remains generic. It does not know about images, it only says which items are coming next.
- Prefetching costs a few extra downloads in the current direction, which is limited to a handful of images.
