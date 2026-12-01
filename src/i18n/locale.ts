export const LOCALES = ['en', 'es'] as const

export type Locale = (typeof LOCALES)[number]

export const LOCALE_TAGS: Record<Locale, string> = {
  en: 'en-US',
  es: 'es-AR',
}

export const DEFAULT_LOCALE: Locale = 'en'

export const isLocale = (value: unknown): value is Locale =>
  typeof value === 'string' && (LOCALES as readonly string[]).includes(value)

export function resolveInitialLocale(stored: string | null, preferred: readonly string[]): Locale {
  if (isLocale(stored)) return stored

  for (const language of preferred) {
    const base = language.toLowerCase().split('-')[0]
    if (isLocale(base)) return base
  }

  return DEFAULT_LOCALE
}
