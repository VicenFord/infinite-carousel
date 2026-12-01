import styles from './CarouselSkeleton.module.css'

const BLOCK_RATIOS = [0.75, 1.5, 1, 1.33, 0.66, 1.5]

type Props = {
  label: string
}

export function CarouselSkeleton({ label }: Props) {
  return (
    <div className={styles.root} role="status" aria-label={label}>
      {BLOCK_RATIOS.map((ratio, i) => (
        <div key={i} className={styles.block} style={{ aspectRatio: ratio }} />
      ))}
    </div>
  )
}
