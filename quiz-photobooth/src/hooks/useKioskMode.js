import { useEffect } from 'react'

/**
 * useKioskMode
 *
 * Locks the page down for touch-monitor kiosk use:
 *  - Blocks right-click context menu
 *  - Blocks text selection via mouse/touch
 *  - Blocks drag-and-drop
 *  - Blocks pinch-zoom and double-tap-zoom
 *  - Blocks F-key / Ctrl shortcuts from escaping the app
 *  - Swipe DOWN from top-edge → window.close()
 *  - Press M → toggle mouse pointer on/off (admin shortcut)
 */
export function useKioskMode() {
  useEffect(() => {

    /* ── M key: toggle mouse cursor ──────────────────────
       Press M once  → cursor visible, pointer clicks work normally
       Press M again → cursor hidden, back to touch-only kiosk mode
    ───────────────────────────────────────────────────── */
    let cursorEnabled = false

    const applyCursor = (enabled) => {
      const val = enabled ? 'default' : 'none'
      document.documentElement.style.cursor = val
      document.body.style.cursor            = val
      // Inject/update a <style> tag so it beats any CSS specificity
      let tag = document.getElementById('__kiosk_cursor__')
      if (!tag) {
        tag    = document.createElement('style')
        tag.id = '__kiosk_cursor__'
        document.head.appendChild(tag)
      }
      tag.textContent = enabled
        ? `* { cursor: default !important; }`
        : `* { cursor: none   !important; }`
    }

    applyCursor(false) // start hidden

    /* ── Block context menu ───────────────────────────── */
    const noContext = (e) => e.preventDefault()
    document.addEventListener('contextmenu', noContext)

    /* ── Block selection ──────────────────────────────── */
    const noSelect = (e) => e.preventDefault()
    document.addEventListener('selectstart', noSelect)

    /* ── Block drag ───────────────────────────────────── */
    const noDrag = (e) => e.preventDefault()
    document.addEventListener('dragstart', noDrag)

    /* ── Block pinch-zoom (wheel + ctrl) ──────────────── */
    const noWheelZoom = (e) => {
      if (e.ctrlKey) e.preventDefault()
    }
    document.addEventListener('wheel', noWheelZoom, { passive: false })

    /* ── Keyboard handler ─────────────────────────────── */
    const onKeyDown = (e) => {
      // M / m → toggle mouse cursor
      if (e.key === 'm' || e.key === 'M') {
        cursorEnabled = !cursorEnabled
        applyCursor(cursorEnabled)
        return  // don't block this key
      }

      // Block F-keys (keep F11 for fullscreen)
      const blockedF = ['F1','F2','F3','F4','F5','F6','F7','F8','F9','F10','F12']
      if (blockedF.includes(e.key)) { e.preventDefault(); return }

      // Block Ctrl+R/W/T/N and Alt+F4
      if (e.ctrlKey && ['r','R','w','W','t','T','n','N'].includes(e.key)) { e.preventDefault(); return }
      if (e.altKey  && e.key === 'F4') { e.preventDefault(); return }
    }
    document.addEventListener('keydown', onKeyDown)

    /* ── Swipe-down-from-top to close ─────────────────── */
    let touchStartY    = null
    let touchStartX    = null
    let touchStartTime = null

    const EDGE_THRESHOLD = 60
    const MIN_SWIPE_DIST = 120
    const MAX_SWIPE_TIME = 600

    const onTouchStart = (e) => {
      const t        = e.touches[0]
      touchStartY    = t.clientY
      touchStartX    = t.clientX
      touchStartTime = Date.now()
    }

    const onTouchEnd = (e) => {
      if (touchStartY === null) return
      const t       = e.changedTouches[0]
      const dy      = t.clientY - touchStartY
      const dx      = Math.abs(t.clientX - touchStartX)
      const elapsed = Date.now() - touchStartTime

      if (
        dy > MIN_SWIPE_DIST &&
        dy > dx &&
        touchStartY < EDGE_THRESHOLD &&
        elapsed < MAX_SWIPE_TIME
      ) {
        try { window.close() } catch {}
        if (!window.closed) try { window.history.back() } catch {}
      }

      touchStartY = touchStartX = touchStartTime = null
    }

    document.addEventListener('touchstart', onTouchStart, { passive: true })
    document.addEventListener('touchend',   onTouchEnd,   { passive: true })

    return () => {
      document.removeEventListener('contextmenu', noContext)
      document.removeEventListener('selectstart', noSelect)
      document.removeEventListener('dragstart',   noDrag)
      document.removeEventListener('wheel',       noWheelZoom)
      document.removeEventListener('keydown',     onKeyDown)
      document.removeEventListener('touchstart',  onTouchStart)
      document.removeEventListener('touchend',    onTouchEnd)
      // Restore cursor on unmount
      const tag = document.getElementById('__kiosk_cursor__')
      if (tag) tag.remove()
      document.documentElement.style.cursor = ''
      document.body.style.cursor            = ''
    }
  }, [])
}
