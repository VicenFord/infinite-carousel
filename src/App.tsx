import { Playground } from '@/features/playground'
import styles from './App.module.css'

function App() {
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>Scroll-driven · Virtualized · Endless</p>
        <h1 className={styles.title}>
          <span className={styles.accent}>Infinite</span> Carousel
        </h1>
        <p className={styles.lead}>
          Scroll, swipe, use your mouse wheel or the arrow keys. It loops in both directions and
          only renders what you can see.
        </p>
      </header>
      <Playground />
    </main>
  )
}

export default App
