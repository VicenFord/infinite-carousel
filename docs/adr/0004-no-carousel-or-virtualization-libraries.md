# 4. No carousel or virtualization libraries

- Status: Accepted
- Date: 2026-12-01

## Context

Mature libraries exist for carousels (Embla, Swiper) and for virtualized lists (TanStack Virtual). The assessment, however, evaluates the problem itself: looping in both directions, rendering thousands of items efficiently and navigating only by scroll.

## Decision

Implement the loop, the virtualization and the scroll handling directly, with React as the only runtime dependency. Data fetching uses `fetch` with `AbortController`, a request timeout and a small runtime check of the API response instead of a data-fetching or validation library.

## Alternatives considered

- **Embla Carousel** supports looping but renders every slide, so 1000+ items would all live in the DOM.
- **TanStack Virtual** virtualizes horizontal lists with variable sizes but has no concept of looping. Combining both means solving the same position-mapping problem this project solves directly.

## Consequences

- The component is small and has no dependencies beyond React.
- The looping and windowing logic is fully owned, documented and tested.
- In a product team, adopting libraries would be reasonable. The choices and trade-offs are recorded in [alternative-stack.md](../alternative-stack.md).
