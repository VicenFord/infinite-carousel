# 2. Compute the layout from image metadata

- Status: Accepted
- Date: 2026-12-01

## Context

Images have different sizes and aspect ratios. Measuring each slide in the DOM would force layout reads during scrolling and cause content to jump while images load.

## Decision

Every slide has the same height, defined in CSS (`--carousel-height`, responsive through `clamp`). The hook measures that height once per resize with a `ResizeObserver`, and each slide's width is `height × aspect ratio`. The aspect ratio comes from the item itself through `getAspectRatio`: Picsum's list endpoint already returns each image's width and height, and uploaded files are decoded once to read their dimensions.

## Alternatives considered

- **Measuring rendered slides.** Requires rendering before knowing positions and reading layout on every change.
- **A fixed slide width with `object-fit`.** Simpler, but crops every image that does not match the chosen ratio.

## Consequences

- The whole layout is known before a single image is downloaded, so there is no layout shift.
- Positions are pure math, which makes them easy to unit test.
- When the viewport changes, the carousel stores which item sits at the left edge and how far into it, then restores that anchor on the new layout, so the user keeps seeing the same photo after rotating a phone.
