import { InfiniteCarousel } from '@/components/InfiniteCarousel'
import styles from './App.module.css'

type Placeholder = {
  id: string
  ratio: number
  hue: number
}

const RATIOS = [0.75, 1, 1.5, 0.66, 1.33, 1.78]

const placeholders: Placeholder[] = Array.from({ length: 24 }, (_, i) => ({
  id: `placeholder-${i}`,
  ratio: RATIOS[i % RATIOS.length],
  hue: (i * 37) % 360,
}))

function App() {
  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Infinite Carousel</h1>
      <InfiniteCarousel
        items={placeholders}
        getKey={(placeholder) => placeholder.id}
        getAspectRatio={(placeholder) => placeholder.ratio}
        renderItem={(placeholder, { index }) => (
          <div
            className={styles.placeholder}
            style={{ background: `hsl(${placeholder.hue} 55% 40%)` }}
          >
            {index + 1}
          </div>
        )}
        aria-label="Placeholder carousel"
      />
    </main>
  )
}

export default App
