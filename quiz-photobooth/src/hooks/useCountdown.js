import { useState, useEffect, useRef } from 'react'

/**
 * useCountdown
 * Counts down from `initialValue` to 0, calling `onExpire` when done.
 * Returns { value, reset, pause, resume }.
 */
export function useCountdown(initialValue, onExpire, { autoStart = true } = {}) {
  const [value, setValue] = useState(initialValue)
  const [active, setActive] = useState(autoStart)
  const expireRef = useRef(onExpire)
  expireRef.current = onExpire

  // Reset when initialValue changes
  useEffect(() => {
    setValue(initialValue)
    setActive(autoStart)
  }, [initialValue, autoStart])

  useEffect(() => {
    if (!active) return
    if (value <= 0) {
      setActive(false)
      expireRef.current?.()
      return
    }
    const id = setTimeout(() => setValue(v => v - 1), 1000)
    return () => clearTimeout(id)
  }, [value, active])

  const reset = (newVal) => {
    setValue(newVal ?? initialValue)
    setActive(true)
  }

  const pause  = () => setActive(false)
  const resume = () => setActive(true)

  return { value, reset, pause, resume }
}
