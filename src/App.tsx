import { PicsumGallery } from '@/features/gallery'
import styles from './App.module.css'

function App() {
  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Infinite Carousel</h1>
      <PicsumGallery count={100} />
    </main>
  )
}

export default App
