import { useState, useCallback } from 'react'

/**
 * useQuiz — v2 (no retry)
 *
 * Quiz always completes all questions then goes straight to photobooth.
 * The caller receives the final correctCount and decides which frame to use.
 *
 * phase: 'question' | 'feedback' | 'score'
 */
export function useQuiz(questions, settings, onFinish) {
  const [idx,          setIdx]          = useState(0)
  const [selected,     setSelected]     = useState(null)
  const [correctCount, setCorrectCount] = useState(0)
  const [wrongCount,   setWrongCount]   = useState(0)
  const [phase,        setPhase]        = useState('question')

  /** Move to next question or end quiz — always ends, never retries. */
  const advance = useCallback((correct, wrong) => {
    const nextIdx  = idx + 1
    const quizOver = nextIdx >= questions.length

    if (quizOver) {
      setPhase('score')   // brief score flash before photobooth
    } else {
      setIdx(nextIdx)
      setSelected(null)
      setPhase('question')
    }
  }, [idx, questions.length])

  /** User picks an option. */
  const selectOption = useCallback((optIdx) => {
    if (phase !== 'question' || selected !== null) return
    setSelected(optIdx)
    const isCorrect  = optIdx === questions[idx].correct
    const newCorrect = isCorrect ? correctCount + 1 : correctCount
    const newWrong   = isCorrect ? wrongCount       : wrongCount + 1
    if (isCorrect) setCorrectCount(newCorrect)
    else           setWrongCount(newWrong)
    setPhase('feedback')
    return { newCorrect, newWrong }
  }, [phase, selected, idx, questions, correctCount, wrongCount])

  /** Timer expired — counts as wrong. */
  const handleTimeout = useCallback(() => {
    if (phase !== 'question') return
    const newWrong = wrongCount + 1
    setWrongCount(newWrong)
    setSelected(-1)
    setPhase('feedback')
    return { newCorrect: correctCount, newWrong }
  }, [phase, wrongCount, correctCount])

  /** Proceed to photobooth after score screen. */
  const goToPhotobooth = useCallback(() => {
    onFinish(correctCount)
  }, [correctCount, onFinish])

  return {
    idx,
    currentQuestion: questions[idx],
    selected,
    correctCount,
    wrongCount,
    phase,
    advance,
    selectOption,
    handleTimeout,
    goToPhotobooth,
  }
}
