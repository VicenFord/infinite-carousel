import { useEffect, useState, type ReactNode } from 'react'
import { I18nContext } from './context'
import { LOCALE_TAGS, resolveInitialLocale, type Locale } from './locale'
import { en } from './messages/en'
import { es } from './messages/es'

const STORAGE_KEY = 'locale'
const dictionaries = { en, es }

function readStoredLocale() {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

function storeLocale(locale: Locale) {
  try {
    localStorage.setItem(STORAGE_KEY, locale)
  } catch {
    return
  }
}

type Props = {
  children: ReactNode
  initialLocale?: Locale
}

export function I18nProvider({ children, initialLocale }: Props) {
  const [locale, setLocaleState] = useState<Locale>(
    () => initialLocale ?? resolveInitialLocale(readStoredLocale(), navigator.languages ?? []),
  )

  useEffect(() => {
    document.documentElement.lang = LOCALE_TAGS[locale]
  }, [locale])

  const setLocale = (next: Locale) => {
    storeLocale(next)
    setLocaleState(next)
  }

  const tag = LOCALE_TAGS[locale]
  const formatNumber = (value: number, options?: Intl.NumberFormatOptions) =>
    new Intl.NumberFormat(tag, options).format(value)

  return (
    <I18nContext value={{ locale, setLocale, t: dictionaries[locale], formatNumber }}>
      {children}
    </I18nContext>
  )
}
