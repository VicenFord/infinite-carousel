import type { CarouselStats } from '@/components/InfiniteCarousel'
import styles from './StatsPanel.module.css'

type Props = {
  stats: CarouselStats
}

const formatter = new Intl.NumberFormat('en-US')
const signedFormatter = new Intl.NumberFormat('en-US', { signDisplay: 'exceptZero' })

export function StatsPanel({ stats }: Props) {
  const entries = [
    { label: 'Photos', value: formatter.format(stats.total) },
    { label: 'Slides in the DOM', value: formatter.format(stats.rendered) },
    { label: 'Photo at the edge', value: formatter.format(stats.total ? stats.index + 1 : 0) },
    { label: 'Loops from start', value: signedFormatter.format(stats.lap) },
  ]

  return (
    <dl className={styles.root} aria-label="Carousel stats">
      {entries.map((entry) => (
        <div key={entry.label} className={styles.stat}>
          <dt className={styles.label}>{entry.label}</dt>
          <dd className={styles.value}>{entry.value}</dd>
        </div>
      ))}
    </dl>
  )
}
