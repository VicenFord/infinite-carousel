# 3. Map vertical wheel movement to horizontal scroll

- Status: Accepted
- Date: 2026-12-01

## Context

Navigation must be triggered only by scrolling. Trackpads and touch screens scroll horizontally on their own, but most mouse wheels only produce vertical movement, which would leave desktop mouse users unable to move the carousel.

## Decision

While the pointer is over the carousel, a non-passive `wheel` listener turns mostly-vertical wheel events into horizontal scrolling and prevents the page from scrolling. Mostly-horizontal events (trackpads, tilt wheels) and pinch-zoom gestures (`ctrlKey`) are left to the browser. Line and page delta modes are converted to pixels.

React's `onWheel` is passive, so it cannot call `preventDefault()`. The listener is attached with `addEventListener(..., { passive: false })`.

## Alternatives considered

- **Leaving the wheel alone.** Mouse users could only scroll with the keyboard or by dragging a hidden scrollbar.
- **A vertical carousel.** Avoids the problem but does not fit a gallery of landscape and portrait photos on wide screens.

## Consequences

- Every common input can navigate the carousel.
- While the pointer is over the carousel, the wheel no longer scrolls the page. The carousel takes a bounded part of the viewport, so the page is still reachable around it.
