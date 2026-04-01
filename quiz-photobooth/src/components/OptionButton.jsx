import styles from './OptionButton.module.css'

const LETTERS = ['A', 'B', 'C', 'D']

export default function OptionButton({ index, text, state, onClick }) {
  // state: 'idle' | 'correct' | 'wrong' | 'disabled'
  return (
    <button
      className={`${styles.option} ${styles[state] ?? ''}`}
      onClick={onClick}
      disabled={state === 'correct' || state === 'wrong' || state === 'disabled'}
    >
      <span className={styles.letter}>{LETTERS[index]}</span>
      <span className={styles.text}>{text}</span>
    </button>
  )
}
