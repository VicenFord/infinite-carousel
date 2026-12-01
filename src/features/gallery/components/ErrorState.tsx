import styles from './ErrorState.module.css'

type Props = {
  title: string
  message: string
  retryLabel: string
  onRetry: () => void
}

export function ErrorState({ title, message, retryLabel, onRetry }: Props) {
  return (
    <div className={styles.root} role="alert">
      <h2 className={styles.title}>{title}</h2>
      <p className={styles.message}>{message}</p>
      <button type="button" className={styles.button} onClick={onRetry}>
        {retryLabel}
      </button>
    </div>
  )
}
