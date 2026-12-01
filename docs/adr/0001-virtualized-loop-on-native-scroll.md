# 1. Virtualized loop on top of native scroll

- Status: Accepted
- Date: 2026-12-01

## Context

The carousel has to loop in both directions, be navigated only by scrolling and stay smooth with a dozen items as well as with thousands. Scrolling has to feel native on every input: trackpads, touch with momentum, mouse wheels and the keyboard.

## Decision

Keep a real, native scroll container and give it a scroll space made of several identical copies ("laps") of the content. The user starts in the middle lap. Only the slides that intersect the viewport, plus a small overscan, are mounted, each one absolutely positioned with `transform`. When scrolling ends (`scrollend`) near either edge, the scroll position jumps by a whole number of laps to the equivalent spot in the middle lap. Because every lap is identical, the jump is invisible.

All of the math lives in pure functions in `loop.ts`: prefix sums for the layout, a binary search to find the item at a position, modular arithmetic to map an infinite virtual index to a real item, and the recentering rule.

## Alternatives considered

- **Cloning items at both ends and jumping `scrollLeft` while scrolling.** The most common approach. It renders every item, and jumping in the middle of a momentum scroll cuts the momentum off or makes the content stutter on iOS.
- **Driving the position with `transform` from wheel, touch and pointer events.** It loops trivially, but it throws away native scrolling: momentum, overscroll, keyboard scrolling and assistive technology all have to be rebuilt by hand.

## Consequences

- Native momentum, keyboard scrolling and accessibility come for free.
- The DOM holds a constant number of slides (around 7 on desktop), whatever the item count.
- Recentering only happens once scrolling stops, so it never interrupts a fling. The number of laps is chosen so that a hard fling cannot reach the edge first.
- React keys stay stable across recentering (a logical lap counter is shifted along with the scroll position), so images are not remounted.
- Browsers cap the scrollable width at a few tens of millions of pixels, so the lap count is limited to keep the track under 8,000,000px.
