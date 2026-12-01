import { createContext } from 'react'
import type { Locale } from './locale'
import type { Messages } from './messages/en'

export type I18nContextValue = {
  locale: Locale
  setLocale: (locale: Locale) => void
  t: Messages
  formatNumber: (value: number, options?: Intl.NumberFormatOptions) => string
}

export const I18nContext = createContext<I18nContextValue | null>(null)
