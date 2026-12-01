# Alternative stack: building it with libraries

This project implements the carousel without UI, styling, carousel or virtualization libraries on purpose.

In a product team, with deadlines and many components and screens to build, I would lean on verified libraries. This page records what I would pick and why.

## The stack

| Concern | Choice | Why I would use it |
|---|---|---|
| Styling | [Tailwind CSS v4](https://tailwindcss.com) | Fast iteration for app screens. Design tokens live in CSS through `@theme`, so they stay compatible with the tokens in this repo. |
| UI components | [shadcn/ui](https://ui.shadcn.com) | The code is copied into the repo and owned by the team, built on accessible headless primitives and themed with Tailwind tokens. |
| Carousel | [Embla Carousel](https://www.embla-carousel.com) | Small, headless, supports `loop: true`, native-feeling drag and wheel plugins. |
| Virtualization | [TanStack Virtual](https://tanstack.com/virtual) | Headless, supports horizontal lists and variable sizes. |
| Data fetching | [TanStack Query](https://tanstack.com/query) | Caching, request deduplication, retries, cancellation and `useInfiniteQuery` for paginated APIs. |
| Validation | [Zod](https://zod.dev) | Parses API responses at the boundary, so bad data fails loudly and types come from the schema. |
| Images | An image CDN such as Vercel Image Optimization, Cloudinary or imgix | Automatic AVIF/WebP, resizing per device and edge caching. |
| Animation | [Motion](https://motion.dev) | Gesture and layout animations with reduced-motion support. |
| Component workshop | [Storybook](https://storybook.js.org) | Documents the design system and enables visual regression tests. |

## When I would switch

- The carousel needs drag, snapping, autoplay, thumbnails or other features with many edge cases: adopt Embla and keep the virtualization layer.
- The app grows to many screens and a shared component library: adopt Tailwind and shadcn/ui, mapping the existing tokens into `@theme`.
- More endpoints, mutations or real-time data: adopt TanStack Query and Zod at the API boundary.
