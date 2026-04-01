import { useState, useEffect } from 'react'

import ALL_QUESTIONS    from './data/questions.json'
import DEFAULT_SETTINGS from './data/settings.json'

import WelcomeScreen    from './screens/WelcomeScreen'
import QuizScreen       from './screens/QuizScreen'
import PhotoboothScreen from './screens/PhotoboothScreen'
import SettingsModal    from './components/SettingsModal'
import { useKioskMode } from './hooks/useKioskMode'

import styles from './App.module.css'

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5)
}

const PHASE = { WELCOME: 'welcome', QUIZ: 'quiz', PHOTO: 'photo' }

export default function App() {
  useKioskMode()

  const [phase,        setPhase]        = useState(PHASE.WELCOME)
  const [settings,     setSettings]     = useState(DEFAULT_SETTINGS)
  const [questions,    setQuestions]    = useState([])
  const [finalScore,   setFinalScore]   = useState(0)
  const [showSettings, setShowSettings] = useState(false)

  // 🔥 Runtime backend URL (from env.js)
  const backendUrl =
    window?.ENV?.VITE_BACKEND_URL || "http://localhost:8000"

  // S key opens settings
  useEffect(() => {
    const onKey = (e) => {
      if ((e.key === 's' || e.key === 'S') && phase !== PHASE.PHOTO)
        setShowSettings(v => !v)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [phase])

  const handleStart = () => {
    const picked = shuffle(ALL_QUESTIONS).slice(
      0, Math.min(settings.totalQuestions, ALL_QUESTIONS.length),
    )
    setQuestions(picked)
    setPhase(PHASE.QUIZ)
  }

  const handleQuizFinish = (score) => {
    setFinalScore(score)
    setPhase(PHASE.PHOTO)
  }

  return (
    <div className={styles.app}>
      {/* Settings button — invisible */}
      {phase !== PHASE.PHOTO && (
        <button
          className={styles.settingsBtn}
          onClick={() => setShowSettings(true)}
          aria-label="Open settings"
          tabIndex={-1}
        >⚙</button>
      )}

      {phase === PHASE.WELCOME && <WelcomeScreen onStart={handleStart} />}

      {phase === PHASE.QUIZ && (
        <QuizScreen
          questions={questions}
          settings={settings}
          onFinish={handleQuizFinish}
        />
      )}

      {phase === PHASE.PHOTO && (
        <PhotoboothScreen
          score={finalScore}
          total={questions.length}
          minCorrect={settings.minCorrect}
          backendUrl={backendUrl}   // 🔥 FROM env.js
          onDone={() => setPhase(PHASE.WELCOME)}
        />
      )}

      {showSettings && (
        <SettingsModal
          settings={settings}
          onSave={setSettings}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  )
}