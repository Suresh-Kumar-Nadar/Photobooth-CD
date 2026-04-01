import styles from './FrameOverlay.module.css'

export default function FrameOverlay() {
  return (
    <div className={styles.frame} aria-hidden="true">
      <span className={`${styles.corner} ${styles.tl}`} />
      <span className={`${styles.corner} ${styles.tr}`} />
      <span className={`${styles.corner} ${styles.bl}`} />
      <span className={`${styles.corner} ${styles.br}`} />
    </div>
  )
}
