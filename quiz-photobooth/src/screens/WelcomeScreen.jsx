import styles from './WelcomeScreen.module.css'

export default function WelcomeScreen({ onStart }) {
  return (
    <div className={`screen fade-in ${styles.container}`}>
      <div className={styles.logo}>QUIZ</div>
      <div className={styles.sub}>Photo · Booth · Edition</div>
      <div className={styles.emoji}>🎯</div>
      <button className={`btn-primary ${styles.startBtn}`} onClick={onStart}>
        TAP TO START
      </button>
      <p className={styles.hint}>Press <kbd>S</kbd> for settings</p>
    </div>
  )
}
