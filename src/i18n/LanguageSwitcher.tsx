import { SegmentedControl } from '@/components/SegmentedControl'
import { useI18n } from './useI18n'

export function LanguageSwitcher() {
  const { locale, setLocale, t } = useI18n()

  return (
    <SegmentedControl
      legend={t.language.legend}
      options={[
        { value: 'en', label: t.language.en },
        { value: 'es', label: t.language.es },
      ]}
      value={locale}
      onChange={setLocale}
      hideLegend
    />
  )
}
