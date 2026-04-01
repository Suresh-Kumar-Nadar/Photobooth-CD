import { useCountdown } from '../hooks/useCountdown'
import styles from './RetryScreen.module.css'

export default function RetryScreen({ onRestart }) {
  const { value } = useCountdown(5, onRestart)

  return (
    <div className={`screen fade-in ${styles.container}`}>
      <div className={styles.icon}>😞</div>
      <h1 className={styles.title}>TRY AGAIN</h1>
      <p className={styles.sub}>
        You didn&apos;t reach the minimum score.<br />
        Restarting in…
      </p>
      <div className="countdown-circle">{value}</div>
    </div>
  )
}
