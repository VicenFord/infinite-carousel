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
          It loops in both directions and only renders what&rsquo;s on or near the screen.
        </p>
      </header>
      <Playground />
    </main>
  )
}

export default App
