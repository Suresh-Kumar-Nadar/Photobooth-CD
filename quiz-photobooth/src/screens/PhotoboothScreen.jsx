import { useState, useRef, useEffect, useCallback } from 'react'
import { useCountdown } from '../hooks/useCountdown'
import styles from './PhotoboothScreen.module.css'

const HOLE  = { x: 28, y: 33, w: 1023, h: 1595 }
const OUT_W = 1080
const OUT_H = 1920

function getFramePath(score, minCorrect) {
  return score > minCorrect ? '/assets/frame1.png' : '/assets/frame2.png'
}

/* ── Preload image ───────────────────────────────────────── */
function useImage(src) {
  const ref = useRef(null)
  useEffect(() => {
    if (!src) return
    ref.current = null
    const img   = new Image()
    img.src     = src
    img.onload  = () => { ref.current = img }
    img.onerror = () => { ref.current = null }
  }, [src])
  return ref
}

/* ── Camera hook ─────────────────────────────────────────── */
function useCamera(onReady) {
  const videoRef  = useRef(null)
  const canvasRef = useRef(null)
  const streamRef = useRef(null)
  const [status, setStatus] = useState('pending')

  useEffect(() => {
    let cancelled = false
    setStatus('pending')

    const init = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        })
        if (cancelled) { stream.getTracks().forEach(t => t.stop()); return }
        streamRef.current = stream

        let tries = 0
        while (!videoRef.current && tries++ < 30) await new Promise(r => setTimeout(r, 10))
        if (cancelled || !videoRef.current) return

        const v = videoRef.current
        v.srcObject = stream
        v.onloadedmetadata = () => {
          v.play()
            .then(() => {
              if (!cancelled) {
                setStatus('active')
                onReady?.(v.videoWidth, v.videoHeight)
              }
            })
            .catch(() => { if (!cancelled) setStatus('error') })
        }
      } catch { if (!cancelled) setStatus('error') }
    }

    init()
    return () => {
      cancelled = true
      streamRef.current?.getTracks().forEach(t => t.stop())
      streamRef.current = null
    }
  }, [])

  return { videoRef, canvasRef, status }
}

/* ── Canvas capture ──────────────────────────────────────── */
function capturePortrait(video, canvas, frameImg) {
  if (!video || !canvas) return null
  if (video.readyState < 2) return null

  const vw = video.videoWidth
  const vh = video.videoHeight
  if (!vw || !vh) return null

  canvas.width  = OUT_W
  canvas.height = OUT_H
  const ctx = canvas.getContext('2d')

  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, OUT_W, OUT_H)

  ctx.save()
  ctx.beginPath()
  ctx.rect(HOLE.x, HOLE.y, HOLE.w, HOLE.h)
  ctx.clip()

  const scale = Math.max(HOLE.w / vh, HOLE.h / vw)
  const dw    = vw * scale
  const dh    = vh * scale
  const cx    = HOLE.x + HOLE.w / 2
  const cy    = HOLE.y + HOLE.h / 2

  ctx.translate(cx, cy)
  ctx.rotate(Math.PI / 2)
  ctx.scale(1, -1)
  ctx.drawImage(video, -dw / 2, -dh / 2, dw, dh)
  ctx.restore()

  if (frameImg?.complete && frameImg.naturalWidth > 0)
    ctx.drawImage(frameImg, 0, 0, OUT_W, OUT_H)

  return canvas.toDataURL('image/jpeg', 0.92)
}

/* ── Upload photo to backend → get QR ───────────────────── */
async function uploadAndGetQR(dataUrl, backendUrl) {
  const res = await fetch(`${backendUrl}/upload-photo`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image: dataUrl, folder: 'photos' }),
  })
  if (!res.ok) {
    const err = await res.text()
    throw new Error(`Upload failed: ${err}`)
  }
  return res.json()   // { s3_url, qr_code, filename }
}

/* ── QR success screen ───────────────────────────────────── */
function QRScreen({ qrCode, onDone }) {
  const { value } = useCountdown(10, onDone)

  return (
    <div className={styles.qrScreen}>
      <h2 className={styles.qrTitle}>SCAN TO GET<br/>YOUR PHOTO!</h2>
      <div className={styles.qrWrapper}>
        <img src={qrCode} alt="QR code" className={styles.qrImage} />
      </div>
      <p className={styles.qrSub}>Scan the QR code with your phone</p>
      <div className={styles.qrCountdownRow}>
        <div className={styles.qrCountdownRing}>
          <svg viewBox="0 0 44 44" className={styles.qrSvg}>
            <circle cx="22" cy="22" r="18" fill="none" stroke="rgba(255,210,0,0.15)" strokeWidth="3"/>
            <circle
              cx="22" cy="22" r="18" fill="none"
              stroke="#ffd200" strokeWidth="3"
              strokeDasharray={`${(value / 10) * 113} 113`}
              strokeLinecap="round"
              transform="rotate(-90 22 22)"
            />
          </svg>
          <span className={styles.qrCountdownNum}>{value}</span>
        </div>
        <p className={styles.qrCountdownLabel}>Returning to start…</p>
      </div>
    </div>
  )
}

/* ── Camera view ─────────────────────────────────────────── */
function CameraView({ framePath, frameImgRef, backendUrl, onQRReady, onRetake, preview, uiPhase }) {
  const [videoStyle, setVideoStyle] = useState({
    position: 'absolute', top: '50%', left: '50%',
    width: '155.9%', height: '100%',
    objectFit: 'cover',
    transform: 'translate(-50%,-50%) rotate(90deg) scaleY(-1)',
    transformOrigin: 'center center',
    display: 'block',
  })

  const onCameraReady = useCallback((vw, vh) => {
    const scale        = Math.max(HOLE.w / vh, HOLE.h / vw)
    const drawW        = vw * scale
    const drawH        = vh * scale
    const cssWidthPct  = (drawW / HOLE.w) * 100
    const cssHeightPct = (drawH / HOLE.h) * 100
    setVideoStyle(s => ({
      ...s,
      width:  `${cssWidthPct.toFixed(2)}%`,
      height: `${cssHeightPct.toFixed(2)}%`,
    }))
  }, [])

  const [isCounting,   setIsCounting]   = useState(false)
  const [uploadStatus, setUploadStatus] = useState('idle') // idle | uploading | error
  const { videoRef, canvasRef, status } = useCamera(onCameraReady)

  const { value: countNum, reset: startCount } = useCountdown(5, () => {
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const dataUrl = capturePortrait(videoRef.current, canvasRef.current, frameImgRef.current)
      onQRReady({ dataUrl: dataUrl || '', qrCode: null }) // signal capture done, upload pending
      setIsCounting(false)
    }))
  }, { autoStart: false })

  const handleShutter = () => {
    if (status !== 'active') return
    setIsCounting(true)
    startCount(5)
  }

  const handlePrint = async () => {
    if (!preview || uploadStatus === 'uploading') return
    setUploadStatus('uploading')
    try {
      const result = await uploadAndGetQR(preview, backendUrl)
      onQRReady({ dataUrl: preview, qrCode: result.qr_code })
    } catch (e) {
      console.error(e)
      setUploadStatus('error')
    }
  }

  const videoHoleVisible = uiPhase === 'live' || isCounting

  return (
    <>
      <div className={styles.frameContainer}>
        {/* Video — always mounted */}
        <div
          className={styles.videoHole}
          style={{ visibility: videoHoleVisible ? 'visible' : 'hidden' }}
        >
          <video ref={videoRef} autoPlay playsInline muted style={videoStyle} />
          {status === 'pending' && (
            <div className={styles.statusBanner}><span>⏳</span><p>Starting camera…</p></div>
          )}
          {status === 'error' && (
            <div className={styles.statusBanner}>
              <span className={styles.camIcon}>📷</span>
              <p>Camera access denied.<br/>Allow permission &amp; refresh.</p>
            </div>
          )}
        </div>

        {/* Captured preview */}
        {preview && uiPhase === 'preview' && (
          <img src={preview} alt="Captured" className={styles.previewImg} />
        )}

        {/* Countdown */}
        {isCounting && (
          <div className={styles.countdownOverlay}>
            <span className={styles.countdownNum}>{countNum > 0 ? countNum : '📸'}</span>
          </div>
        )}

        {/* Frame on top of live video */}
        {uiPhase === 'live' && (
          <img src={framePath} alt="" aria-hidden="true" draggable="false"
            className={styles.overlayImg}
            onError={e => { e.currentTarget.style.display = 'none' }} />
        )}

        <canvas ref={canvasRef} className={styles.canvas} />
      </div>

      {/* Controls */}
      <div className={styles.controls}>
        {uiPhase === 'live' && (
          <button className={styles.captureBtn} onClick={handleShutter}
            disabled={status !== 'active' || isCounting} aria-label="Capture photo" />
        )}

        {uiPhase === 'preview' && (
          <>
            <div className={styles.actionRow}>
              <button
                className={`btn-primary ${styles.printBtn}`}
                onClick={handlePrint}
                disabled={uploadStatus === 'uploading'}
              >
                {uploadStatus === 'uploading' ? '⏳ Uploading…' : '📤 Submit & Get QR'}
              </button>
              <button className={`btn-ghost ${styles.retakeBtn}`} onClick={onRetake}>
                ↩ Retake
              </button>
            </div>
            {uploadStatus === 'error' && (
              <p className={styles.errorMsg}>⚠ Upload failed. Check backend connection.</p>
            )}
          </>
        )}

        {uiPhase === 'uploading' && (
          <div className={styles.printingSpinner}>
            <div className={styles.spinner} />
            <p>Uploading your photo…</p>
          </div>
        )}
      </div>
    </>
  )
}

/* ── Main screen ─────────────────────────────────────────── */
export default function PhotoboothScreen({ score, total, minCorrect, onDone, backendUrl = 'http://localhost:8000' }) {
  const framePath   = getFramePath(score, minCorrect)
  const frameImgRef = useImage(framePath)

  const [cameraKey, setCameraKey] = useState(0)
  const [preview,   setPreview]   = useState(null)
  const [qrCode,    setQrCode]    = useState(null)
  const [uiPhase,   setUiPhase]   = useState('live')  // live | preview | uploading | qr

  const passed = score > minCorrect

  const handleQRReady = async ({ dataUrl, qrCode: qr }) => {
    if (qr) {
      // Already have QR (upload done)
      setQrCode(qr)
      setUiPhase('qr')
    } else {
      // Capture done, show preview
      setPreview(dataUrl)
      setUiPhase('preview')
    }
  }

  return (
    <div className={`fade-in ${styles.screen}`}>
      <div className={styles.header}>
        <h1 className={styles.title}>PHOTOBOOTH</h1>
        <p className={styles.sub}>
          Score {score}/{total} ·{' '}
          <span className={passed ? styles.passed : styles.failed}>
            {passed ? '🏆 Excellent!' : '📸 Keep it up!'}
          </span>
        </p>
      </div>

      {uiPhase === 'qr' ? (
        <QRScreen qrCode={qrCode} onDone={onDone} />
      ) : (
        <CameraView
          key={cameraKey}
          preview={preview}
          uiPhase={uiPhase}
          framePath={framePath}
          frameImgRef={frameImgRef}
          backendUrl={backendUrl}
          onQRReady={handleQRReady}
          onRetake={() => {
            setPreview(null)
            setQrCode(null)
            setUiPhase('live')
            setCameraKey(k => k + 1)
          }}
        />
      )}
    </div>
  )
}
