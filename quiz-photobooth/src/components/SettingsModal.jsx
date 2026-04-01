import { useState } from 'react'
import styles from './SettingsModal.module.css'

const MAX_Q = 10

export default function SettingsModal({ settings, onSave, onClose }) {
  const [total,      setTotal]      = useState(settings.totalQuestions)
  const [min,        setMin]        = useState(settings.minCorrect)
  const [backendUrl, setBackendUrl] = useState(settings.backendUrl || 'http://localhost:8000')

  const clampTotal = (v) => Math.min(MAX_Q, Math.max(1, Number(v)))
  const clampMin   = (v) => Math.min(total,  Math.max(1, Number(v)))

  const handleSave = () => {
    const safeTotal = clampTotal(total)
    const safeMin   = Math.min(clampMin(min), safeTotal)
    onSave({
      ...settings,
      totalQuestions: safeTotal,
      minCorrect:     safeMin,
      backendUrl:     backendUrl.trim() || 'http://localhost:8000',
    })
    onClose()
  }

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <h2 className={styles.title}>⚙ SETTINGS</h2>

        <div className={styles.field}>
          <label className={styles.label}>Total Questions (1–{MAX_Q})</label>
          <input className={styles.input} type="number"
            min={1} max={MAX_Q} value={total}
            onChange={(e) => setTotal(clampTotal(e.target.value))} />
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Minimum Correct to Pass</label>
          <input className={styles.input} type="number"
            min={1} max={total} value={min}
            onChange={(e) => setMin(clampMin(e.target.value))} />
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Backend URL</label>
          <input className={styles.input} type="text"
            value={backendUrl}
            onChange={(e) => setBackendUrl(e.target.value)}
            placeholder="http://localhost:8000" />
        </div>

        <div className={styles.actions}>
          <button className="btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn-primary" style={{ flex: 1 }} onClick={handleSave}>Save</button>
        </div>
      </div>
    </div>
  )
}
