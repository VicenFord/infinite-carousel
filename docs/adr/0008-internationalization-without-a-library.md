# 8. Internationalization without a library

- Status: Accepted
- Date: 2026-12-01

## Context

The product is expected to launch in Argentina as well as in North America, so the demo needs Spanish next to English. The reusable carousel also had English accessible names hardcoded ("carousel", "slide", "3 of 12"), which an app in another language could not translate.

## Decision

- Keep messages in typed dictionaries, one file per locale. English is the source of truth and Spanish is typed with the same `Messages` type, so a missing key is a type error and the build fails.
- Messages that need values are plain functions, such as `photoBy(author)` or `skipped(count)`. Plurals use `Intl.PluralRules` and numbers use `Intl.NumberFormat` with the locale tag (`en-US`, `es-AR`).
- An `I18nProvider` exposes the locale, a setter, the dictionary and a number formatter through context. The initial locale comes from a stored choice or the browser languages and falls back to English. The choice is stored in `localStorage` and mirrored to `<html lang>`.
- The carousel does not depend on the app's i18n. It accepts a `messages` prop for its accessible names and defaults to English.
- Data does not hold translated text: the Picsum client stores the photo's author, and the UI builds the alternative text in the active language.
- Spanish copy uses the Rioplatense voice ("Agregá", "tenés"), matching the target market.

## Alternatives considered

- **i18next or FormatJS (react-intl).** Mature and the right choice for a product with many screens, translators and ICU message syntax. For about 30 messages they would add more setup than content.
- **Translating inside the carousel.** It would tie a reusable component to one app's translation system.

## Consequences

- No runtime dependency and full type safety for translations.
- Adding a language means one dictionary and one entry in the locale list.
- When the number of messages, languages or translators grows, the dictionaries can move to FormatJS or i18next without touching the carousel.
