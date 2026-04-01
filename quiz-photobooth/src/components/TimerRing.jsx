import styles from './TimerRing.module.css'

const RADIUS = 20
const CIRC   = 2 * Math.PI * RADIUS

export default function TimerRing({ value, max }) {
  const pct    = value / max
  const offset = CIRC * (1 - pct)
  const danger = value <= 2

  return (
    <div className={styles.ring}>
      <svg width="52" height="52" viewBox="0 0 52 52">
        <circle
          className={styles.bg}
          cx="26" cy="26" r={RADIUS}
          fill="none" strokeWidth="3"
        />
        <circle
          className={`${styles.fg} ${danger ? styles.danger : ''}`}
          cx="26" cy="26" r={RADIUS}
          fill="none" strokeWidth="3"
          strokeDasharray={CIRC}
          strokeDashoffset={offset}
          style={{ transform: 'rotate(-90deg)', transformOrigin: '26px 26px' }}
        />
      </svg>
      <span className={`${styles.num} ${danger ? styles.danger : ''}`}>
        {value}
      </span>
    </div>
  )
}
