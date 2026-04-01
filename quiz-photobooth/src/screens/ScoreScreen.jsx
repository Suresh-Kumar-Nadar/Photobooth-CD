import { useCountdown } from '../hooks/useCountdown'
import styles from './ScoreScreen.module.css'

export default function ScoreScreen({ score, total, minCorrect, onContinue }) {
  const { value } = useCountdown(5, onContinue)

  const passed = score >= minCorrect

  return (
    <div className={`screen fade-in ${styles.container}`}>
      <p className={styles.label}>YOUR SCORE</p>
      <div className={styles.scoreBig}>{score}</div>
      <p className={styles.outOf}>out of {total} questions</p>

      <p className={styles.sub}>
        {passed
          ? '🎉 Great job! Heading to photobooth…'
          : '📸 Heading to photobooth…'}
      </p>

      <div className="countdown-circle">{value}</div>
    </div>
  )
}
