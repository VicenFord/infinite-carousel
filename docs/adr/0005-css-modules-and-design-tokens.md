# 5. CSS Modules and design tokens

- Status: Accepted
- Date: 2026-12-01

## Context

The carousel is meant to be reusable. Its styles must not leak into the host application, must not be affected by the host's styles, and should be themable without forcing a styling toolchain on consumers.

## Decision

- Component styles use **CSS Modules**, built into Vite, so class names are scoped to each component.
- Global **design tokens** live in `src/styles/tokens.css` as CSS custom properties in two tiers: primitives (`--color-gold-500`) and semantic aliases (`--surface-page`, `--text-accent`, `--focus-ring`). Components only use semantic tokens.
- The carousel exposes its own theming API as custom properties (`--carousel-height`, `--carousel-radius`, `--carousel-placeholder`, `--carousel-focus-ring`), read with fallbacks so any ancestor can override them.
- Values computed at runtime (each slide's width and position) are the only inline styles.
- Fonts are self-hosted through Fontsource instead of a third-party font service.

## Alternatives considered

- **Tailwind CSS.** Fast for application screens, but a reusable component styled with it requires consumers to run Tailwind, and runtime positions cannot be expressed as classes anyway.
- **CSS-in-JS (styled-components, Emotion).** Adds runtime cost and a dependency.
- **Global CSS with BEM naming.** Works, but relies on discipline instead of guarantees.

## Consequences

- No runtime styling cost and no styling dependency.
- Reduced motion is handled once in the tokens by setting animation durations to zero.
