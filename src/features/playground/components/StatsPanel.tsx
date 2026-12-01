import type { CarouselStats } from '@/components/InfiniteCarousel'
import { useI18n } from '@/i18n'
import styles from './StatsPanel.module.css'

type Props = {
  stats: CarouselStats
}

export function StatsPanel({ stats }: Props) {
  const { t, formatNumber } = useI18n()

  const entries = [
    { label: t.stats.total, value: formatNumber(stats.total) },
    { label: t.stats.rendered, value: formatNumber(stats.rendered) },
    { label: t.stats.index, value: formatNumber(stats.total ? stats.index + 1 : 0) },
    { label: t.stats.loops, value: formatNumber(stats.lap, { signDisplay: 'exceptZero' }) },
  ]

  return (
    <dl className={styles.root} aria-label={t.stats.label}>
      {entries.map((entry) => (
        <div key={entry.label} className={styles.stat}>
          <dt className={styles.label}>{entry.label}</dt>
          <dd className={styles.value}>{entry.value}</dd>
        </div>
      ))}
    </dl>
  )
}
