# 6. React Compiler instead of manual memoization

- Status: Accepted
- Date: 2026-12-01

## Context

A virtualized carousel re-renders whenever the visible range changes. Avoiding unnecessary work matters, but sprinkling `useMemo`, `useCallback` and `memo` by hand makes the code noisy and easy to get wrong.

## Decision

Enable the React Compiler through Babel and write plain components and hooks that follow the Rules of React. The compiler memoizes values and callbacks automatically.

## Consequences

- Cleaner components without manual memoization.
- The compiler does not replace architectural decisions. The scroll hot path does not go through React: scroll events are read in a `requestAnimationFrame`, and state is only updated when the set of visible slides actually changes.
- Effects that subscribe to the scroll container depend on primitive values (lap width, item count, viewport width), so they stay stable even when a consumer passes new function props on every render.
- Babel makes development builds slightly slower, which is not noticeable at this project's size.
