import { act, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { I18nProvider } from './I18nProvider'
import { useI18n } from './useI18n'

function Probe() {
  const { t, setLocale, formatNumber } = useI18n()

  return (
    <>
      <p>{t.gallery.retry}</p>
      <p>{formatNumber(5000)}</p>
      <button type="button" onClick={() => setLocale('es')}>
        switch
      </button>
    </>
  )
}

afterEach(() => {
  localStorage.clear()
  document.documentElement.lang = ''
})

describe('I18nProvider', () => {
  it('renders the messages and number format of the active locale', () => {
    render(
      <I18nProvider initialLocale="es">
        <Probe />
      </I18nProvider>,
    )

    expect(screen.getByText('Reintentar')).toBeInTheDocument()
    expect(screen.getByText('5.000')).toBeInTheDocument()
    expect(document.documentElement.lang).toBe('es-AR')
  })

  it('switches the locale, updates the document language and remembers the choice', () => {
    render(
      <I18nProvider initialLocale="en">
        <Probe />
      </I18nProvider>,
    )
    expect(screen.getByText('Try again')).toBeInTheDocument()
    expect(screen.getByText('5,000')).toBeInTheDocument()

    act(() => screen.getByRole('button', { name: 'switch' }).click())

    expect(screen.getByText('Reintentar')).toBeInTheDocument()
    expect(document.documentElement.lang).toBe('es-AR')
    expect(localStorage.getItem('locale')).toBe('es')
  })

  it('fails loudly when used outside the provider', () => {
    expect(() => render(<Probe />)).toThrow('useI18n must be used inside an I18nProvider')
  })
})
