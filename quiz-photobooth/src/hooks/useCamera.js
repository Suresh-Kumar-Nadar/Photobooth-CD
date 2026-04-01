import { useState, useEffect, useRef, useCallback } from 'react'

/**
 * useCamera
 *
 * KEY FIXES:
 * 1. <video> stays mounted in DOM at all times — videoRef is never null.
 * 2. srcObject assigned after element exists; play() called inside onloadedmetadata.
 * 3. capturePhoto() mirrors the frame to match CSS mirror, then composites overlay.
 *
 * status: 'pending' | 'active' | 'error'
 */
export function useCamera() {
  const videoRef  = useRef(null)
  const canvasRef = useRef(null)
  const streamRef = useRef(null)

  const [status, setStatus] = useState('pending')

  useEffect(() => {
    let cancelled = false

    const init = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        })

        if (cancelled) { stream.getTracks().forEach(t => t.stop()); return }

        streamRef.current = stream

        // Wait up to 200 ms for the <video> ref to be attached
        let tries = 0
        while (!videoRef.current && tries++ < 20) {
          await new Promise(r => setTimeout(r, 10))
        }
        if (cancelled || !videoRef.current) return

        const v = videoRef.current
        v.srcObject = stream

        v.onloadedmetadata = () => {
          v.play()
            .then(() => { if (!cancelled) setStatus('active') })
            .catch(() => { if (!cancelled) setStatus('error') })
        }

      } catch {
        if (!cancelled) setStatus('error')
      }
    }

    init()
    return () => {
      cancelled = true
      streamRef.current?.getTracks().forEach(t => t.stop())
    }
  }, [])

  /**
   * Capture current video frame → JPEG data-URL.
   * overlayImg: optional HTMLImageElement to composite on top.
   */
  const capturePhoto = useCallback((overlayImg = null) => {
    const video  = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas) return null

    const w = video.videoWidth  || 640
    const h = video.videoHeight || 480
    canvas.width  = w
    canvas.height = h

    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, w, h)

    // Mirror horizontally to match the CSS scaleX(-1) on the preview
    ctx.save()
    ctx.translate(w, 0)
    ctx.scale(-1, 1)
    ctx.drawImage(video, 0, 0, w, h)
    ctx.restore()

    // Composite overlay (transparent PNG) stretched to full frame
    if (overlayImg?.complete && overlayImg.naturalWidth > 0) {
      ctx.drawImage(overlayImg, 0, 0, w, h)
    }

    return canvas.toDataURL('image/jpeg', 0.92)
  }, [])

  return { videoRef, canvasRef, status, capturePhoto }
}
