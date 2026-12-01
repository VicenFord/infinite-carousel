import { Playground } from '@/features/playground'
import { LanguageSwitcher, useI18n } from '@/i18n'
import styles from './App.module.css'

function App() {
  const { t } = useI18n()

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div className={styles.topbar}>
          <p className={styles.eyebrow}>{t.header.eyebrow}</p>
          <LanguageSwitcher />
        </div>
        <h1 className={styles.title}>
          {t.header.titleBefore}
          <span className={styles.accent}>{t.header.titleAccent}</span>
          {t.header.titleAfter}
        </h1>
        <p className={styles.lead}>{t.header.lead}</p>
      </header>
      <Playground />
    </main>
  )
}

export default App
