import { useEffect } from 'react'
import { useQuiz }      from '../hooks/useQuiz'
import { useCountdown } from '../hooks/useCountdown'
import TimerRing        from '../components/TimerRing'
import OptionButton     from '../components/OptionButton'
import ScoreScreen      from './ScoreScreen'
import styles           from './QuizScreen.module.css'

export default function QuizScreen({ questions, settings, onFinish }) {
  const {
    idx,
    currentQuestion,
    selected,
    correctCount,
    wrongCount,
    phase,
    advance,
    selectOption,
    handleTimeout,
    goToPhotobooth,
  } = useQuiz(questions, settings, onFinish)

  // ── Question timer ───────────────────────────────────────────────
  const { value: timeLeft, reset: resetTimer, pause: pauseTimer } = useCountdown(
    settings.questionTimer ?? 5,
    () => {
      const result = handleTimeout()
      if (result) setTimeout(() => advance(result.newCorrect, result.newWrong), 1200)
    },
  )

  useEffect(() => {
    if (phase === 'question') resetTimer(settings.questionTimer ?? 5)
  }, [idx, phase])

  // ── Option click ─────────────────────────────────────────────────
  const handleSelect = (optIdx) => {
    if (phase !== 'question' || selected !== null) return
    pauseTimer()
    const result = selectOption(optIdx)
    if (result) setTimeout(() => advance(result.newCorrect, result.newWrong), 1200)
  }

  // ── Score screen → photobooth ─────────────────────────────────────
  if (phase === 'score') {
    return (
      <ScoreScreen
        score={correctCount}
        total={questions.length}
        minCorrect={settings.minCorrect}
        onContinue={goToPhotobooth}
      />
    )
  }

  // ── Option state ─────────────────────────────────────────────────
  const getOptionState = (optIdx) => {
    if (phase === 'feedback') {
      if (optIdx === currentQuestion.correct) return 'correct'
      if (optIdx === selected)                return 'wrong'
      return 'disabled'
    }
    return 'idle'
  }

  const progress = (idx / questions.length) * 100

  return (
    <div className={`screen fade-in ${styles.container}`}>
      <div className={styles.header}>
        <div className={styles.counter}>
          Q <span className={styles.current}>{idx + 1}</span>
          <span className={styles.slash}> / {questions.length}</span>
        </div>
        <TimerRing value={timeLeft} max={settings.questionTimer ?? 5} />
      </div>

      <div className={styles.progressBar}>
        <div className={styles.progressFill} style={{ width: `${progress}%` }} />
      </div>

      <p className={styles.question}>{currentQuestion.question}</p>

      <div className={styles.options}>
        {currentQuestion.options.map((opt, i) => (
          <OptionButton
            key={i} index={i} text={opt}
            state={getOptionState(i)}
            onClick={() => handleSelect(i)}
          />
        ))}
      </div>
    </div>
  )
}
