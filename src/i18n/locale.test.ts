import { describe, expect, it } from 'vitest'
import { resolveInitialLocale } from './locale'

describe('resolveInitialLocale', () => {
  it('prefers a locale the user picked before', () => {
    expect(resolveInitialLocale('es', ['en-US'])).toBe('es')
  })

  it('falls back to the first supported browser language', () => {
    expect(resolveInitialLocale(null, ['es-AR', 'en-US'])).toBe('es')
    expect(resolveInitialLocale(null, ['fr-FR', 'en-GB'])).toBe('en')
  })

  it('ignores stored values that are not supported locales', () => {
    expect(resolveInitialLocale('pt', ['es-MX'])).toBe('es')
  })

  it('defaults to English when nothing matches', () => {
    expect(resolveInitialLocale(null, ['de-DE', 'ja'])).toBe('en')
    expect(resolveInitialLocale(null, [])).toBe('en')
  })
})
