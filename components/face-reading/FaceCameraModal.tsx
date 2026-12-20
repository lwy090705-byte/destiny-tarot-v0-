'use client'

/**
 * 📸 AI 관상 — 앱 안 실시간 카메라 촬영 모달 (금빛 얼굴 가이드)
 * ─────────────────────────────────────────────────────────────────────────────
 * · `getUserMedia` 실시간 미리보기 위에 금빛 얼굴 타원 윤곽 + 눈 높이선 ·
 *   코 중심선 · 입술 기준선을 겹쳐 정면 촬영을 돕는다.
 * · 전면 카메라(`facingMode: 'user'`)는 미리보기를 좌우 반전해 보여 주고,
 *   촬영 캔버스도 같은 거울 방향으로 저장해 보이는 대로 찍히게 한다.
 * · 촬영 즉시 스트림(track.stop())을 해제하고 File 을 넘겨 기존 MediaPipe
 *   468 특징점 분석 파이프라인으로 그대로 이어 준다(사진 서버 전송 0).
 * · 권한 거부 · 장치 없음 · 사용 중 · 미지원(구형 WebView 등)이면 친절한
 *   안내 카드와 함께 기본 카메라(`capture="user"`) · 앨범 선택으로 전환한다.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { FaceReadingCopy } from '@/lib/i18n/face-reading'
import { IconAgain, IconCamera, IconClose, IconImage, IconLock } from './art'

export type FaceCameraCopy = FaceReadingCopy['camera']

interface FaceCameraModalProps {
  copy: FaceCameraCopy
  albumLabel: string
  retryLabel: string
  closeLabel: string
  textDir: 'ltr' | 'rtl'
  onClose: () => void
  onCapture: (file: File) => void
  onPickAlbum: () => void
  onUseNativeCamera: () => void
}

type CamError = 'denied' | 'nodevice' | 'busy' | 'unsupported'
type CamStatus = 'starting' | 'live' | 'error'
type Facing = 'user' | 'environment'

/** FaceArt 윤곽(300×380)을 390×844 가이드 좌표로 옮긴 얼굴형 타원(난형). */
const GUIDE_FACE_PATH =
  'M195 183.5 C260.3 183.5 293.6 232.8 296.5 302.4 C299.4 357.5 290.7 411.2 276.2 456.1 ' +
  'C261.7 502.5 232.7 551.8 195 560.5 C157.3 551.8 128.3 502.5 113.8 456.1 ' +
  'C99.3 411.2 90.6 357.5 93.5 302.4 C96.4 232.8 129.8 183.5 195 183.5 Z'

function CameraGuideSvg() {
  return (
    <div className="fr-cam-guide" aria-hidden="true">
      <svg viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice" focusable="false" aria-hidden="true">
        <defs>
          <linearGradient id="frCamGold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fff6d0" />
            <stop offset="35%" stopColor="#f7d774" />
            <stop offset="70%" stopColor="#d4af37" />
            <stop offset="100%" stopColor="#b8902f" />
          </linearGradient>
          <linearGradient id="frCamLine" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#ffe9a8" stopOpacity="0" />
            <stop offset="16%" stopColor="#ffe9a8" stopOpacity="0.9" />
            <stop offset="84%" stopColor="#ffe9a8" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#ffe9a8" stopOpacity="0" />
          </linearGradient>
          <filter id="frCamGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="4" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="frCamSoft" x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
          <mask id="frCamSpot" maskUnits="userSpaceOnUse" x="0" y="0" width="390" height="844">
            <rect x="0" y="0" width="390" height="844" fill="#fff" />
            <path d={GUIDE_FACE_PATH} fill="#000" filter="url(#frCamSoft)" />
          </mask>
        </defs>

        {/* 얼굴 바깥을 어둡게 덮는 반투명 마스크 */}
        <rect x="0" y="0" width="390" height="844" fill="#04081e" fillOpacity="0.6" mask="url(#frCamSpot)" />

        {/* 금빛 얼굴 윤곽(외곽선 + 안쪽 점선) */}
        <g filter="url(#frCamGlow)">
          <path d={GUIDE_FACE_PATH} fill="none" stroke="url(#frCamGold)" strokeWidth="2.6" strokeLinecap="round" />
        </g>
        <path
          d={GUIDE_FACE_PATH}
          fill="none"
          stroke="#fff3c4"
          strokeOpacity="0.5"
          strokeWidth="1"
          strokeDasharray="2 6"
          transform="translate(195 372) scale(0.955) translate(-195 -372)"
        />

        {/* 눈 높이선 + 양쪽 눈 위치 표식 */}
        <line x1="104" y1="335" x2="286" y2="335" stroke="url(#frCamLine)" strokeWidth="1.3" strokeDasharray="6 5" />
        <ellipse cx="158" cy="335" rx="21" ry="10" fill="none" stroke="#ffe9a8" strokeOpacity="0.85" strokeWidth="1.2" strokeDasharray="3 4" />
        <ellipse cx="232" cy="335" rx="21" ry="10" fill="none" stroke="#ffe9a8" strokeOpacity="0.85" strokeWidth="1.2" strokeDasharray="3 4" />
        <circle cx="158" cy="335" r="2" fill="#fff3c4" />
        <circle cx="232" cy="335" r="2" fill="#fff3c4" />

        {/* 코 중심선 + 코끝 기준 */}
        <line x1="195" y1="322" x2="195" y2="430" stroke="#ffe9a8" strokeOpacity="0.8" strokeWidth="1.2" strokeDasharray="4 5" />
        <path d="M188 425 L195 432 L202 425" fill="none" stroke="#ffe9a8" strokeOpacity="0.85" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />

        {/* 입술 기준선 */}
        <path d="M148 472 Q195 484 242 472" fill="none" stroke="url(#frCamLine)" strokeWidth="1.3" strokeDasharray="6 5" />
        <line x1="195" y1="458" x2="195" y2="472" stroke="#ffe9a8" strokeOpacity="0.55" strokeWidth="1" strokeDasharray="2 4" />

        {/* 뷰파인더 모서리 브래킷 */}
        <g stroke="#fbbf24" strokeWidth="2.4" strokeLinecap="round" fill="none" opacity="0.9">
          <path d="M72 208 V190 H90" />
          <path d="M318 208 V190 H300" />
          <path d="M72 548 V566 H90" />
          <path d="M318 548 V566 H300" />
        </g>

        {/* 이마 위 반짝임 */}
        <path d="M195 152 l4 9 l9 4 l-9 4 l-4 9 l-4 -9 l-9 -4 l9 -4 z" fill="#fbbf24" fillOpacity="0.85" />
      </svg>
    </div>
  )
}

function IconSwitchCamera({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4.5 9A2.5 2.5 0 0 1 7 6.5h1.6l1.1-1.7h4.6l1.1 1.7H17A2.5 2.5 0 0 1 19.5 9v7A2.5 2.5 0 0 1 17 18.5H7A2.5 2.5 0 0 1 4.5 16V9Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M9.1 12.7a3 3 0 0 1 5.2-1.9l1.1 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M15.4 9.8v2.1h-2.1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M14.9 13.3a3 3 0 0 1-5.2 1.9l-1.1-1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8.6 16.2V14h2.1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function IconCameraOff({ size = 27 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4.5 9A2.5 2.5 0 0 1 7 6.5h1.6l1.1-1.7h4.6l1.1 1.7H17A2.5 2.5 0 0 1 19.5 9v7A2.5 2.5 0 0 1 17 18.5H7A2.5 2.5 0 0 1 4.5 16V9Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="12" cy="12.5" r="3.1" stroke="currentColor" strokeWidth="1.5" />
      <path d="M4 4l16 16" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  )
}

export default function FaceCameraModal({
  copy,
  albumLabel,
  retryLabel,
  closeLabel,
  textDir,
  onClose,
  onCapture,
  onPickAlbum,
  onUseNativeCamera,
}: FaceCameraModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const reqIdRef = useRef(0)
  const mountedRef = useRef(false)

  const [facing, setFacing] = useState<Facing>('user')
  const [status, setStatus] = useState<CamStatus>('starting')
  const [error, setError] = useState<CamError | null>(null)

  const stopStream = useCallback(() => {
    const stream = streamRef.current
    streamRef.current = null
    if (stream) {
      stream.getTracks().forEach((t) => {
        try {
          t.stop()
        } catch {
          /* ignore */
        }
      })
    }
    const video = videoRef.current
    if (video) {
      try {
        video.pause()
      } catch {
        /* ignore */
      }
      try {
        video.srcObject = null
      } catch {
        /* ignore */
      }
    }
  }, [])

  const start = useCallback(
    async (nextFacing: Facing) => {
      const reqId = ++reqIdRef.current
      stopStream()
      setError(null)
      setStatus('starting')

      if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
        setError('unsupported')
        setStatus('error')
        return
      }
      if (typeof window !== 'undefined' && window.isSecureContext === false) {
        setError('unsupported')
        setStatus('error')
        return
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode: { ideal: nextFacing },
            width: { ideal: 1280 },
            height: { ideal: 960 },
          },
        })
        if (!mountedRef.current || reqIdRef.current !== reqId) {
          stream.getTracks().forEach((t) => {
            try {
              t.stop()
            } catch {
              /* ignore */
            }
          })
          return
        }
        streamRef.current = stream
        const video = videoRef.current
        if (video) {
          video.muted = true
          video.srcObject = stream
          try {
            await video.play()
          } catch {
            /* 자동재생이 잠시 막히면 다음 프레임에서 재생된다 */
          }
        }
        const track = stream.getVideoTracks()[0]
        if (track) {
          track.addEventListener('ended', () => {
            if (reqIdRef.current !== reqId || streamRef.current !== stream) return
            setError('busy')
            setStatus('error')
          })
        }
        if (!mountedRef.current || reqIdRef.current !== reqId) return
        setStatus('live')
      } catch (err) {
        if (!mountedRef.current || reqIdRef.current !== reqId) return
        const name =
          err && typeof err === 'object' && 'name' in err ? String((err as { name?: string }).name || '') : ''
        let kind: CamError = 'busy'
        if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') {
          kind = 'denied'
        } else if (
          name === 'NotFoundError' ||
          name === 'DevicesNotFoundError' ||
          name === 'OverconstrainedError' ||
          name === 'ConstraintNotSatisfiedError'
        ) {
          kind = 'nodevice'
        } else if (name === 'TypeError' || name === 'NotSupportedError') {
          kind = 'unsupported'
        }
        setError(kind)
        setStatus('error')
      }
    },
    [stopStream],
  )

  // 모달이 열려 있는 동안만 카메라를 켜고, 닫히면(언마운트) 스트림을 반드시 해제한다.
  useEffect(() => {
    mountedRef.current = true
    void start('user')
    return () => {
      mountedRef.current = false
      reqIdRef.current += 1
      stopStream()
    }
  }, [start, stopStream])

  const handleClose = useCallback(() => {
    reqIdRef.current += 1
    stopStream()
    onClose()
  }, [stopStream, onClose])

  // 배경 스크롤 잠금 + ESC 닫기
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [handleClose])

  const handleSwitch = useCallback(() => {
    if (status === 'starting') return
    const next: Facing = facing === 'user' ? 'environment' : 'user'
    setFacing(next)
    void start(next)
  }, [facing, status, start])

  const handleShutter = useCallback(() => {
    const video = videoRef.current
    if (status !== 'live' || !video || video.videoWidth === 0 || video.videoHeight === 0) return
    const w = video.videoWidth
    const h = video.videoHeight
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    if (facing === 'user') {
      // 미리보기(좌우 반전)와 같은 거울 방향으로 저장한다.
      ctx.translate(w, 0)
      ctx.scale(-1, 1)
    }
    ctx.drawImage(video, 0, 0, w, h)
    // 촬영 즉시 카메라 스트림을 깔끔히 해제하고 기존 분석 파이프라인으로 넘긴다.
    reqIdRef.current += 1
    stopStream()
    canvas.toBlob(
      (blob) => {
        try {
          canvas.width = 1
          canvas.height = 1
        } catch {
          /* ignore */
        }
        if (!blob) {
          setError('busy')
          setStatus('error')
          return
        }
        const file = new File([blob], `face-capture-${Date.now()}.jpg`, { type: 'image/jpeg' })
        onCapture(file)
      },
      'image/jpeg',
      0.92,
    )
  }, [status, facing, stopStream, onCapture])

  const errCopy = useMemo(() => {
    if (error === 'denied') return { title: copy.errDeniedTitle, body: copy.errDeniedBody }
    if (error === 'nodevice') return { title: copy.errNoDeviceTitle, body: copy.errNoDeviceBody }
    if (error === 'unsupported') return { title: copy.errUnsupportedTitle, body: copy.errUnsupportedBody }
    return { title: copy.errBusyTitle, body: copy.errBusyBody }
  }, [error, copy])

  return (
    <div className="fr-cam" role="dialog" aria-modal="true" aria-label={copy.title} dir={textDir}>
      <div className="fr-cam-stage">
        <video
          ref={videoRef}
          className={`fr-cam-video${facing === 'user' ? ' mirror' : ''}`}
          playsInline
          autoPlay
          muted
          aria-hidden="true"
        />

        {status !== 'error' && (
          <>
            <CameraGuideSvg />
            <div className="fr-cam-shade-top" aria-hidden="true" />
            <div className="fr-cam-shade-bottom" aria-hidden="true" />

            <div className="fr-cam-top">
              <div className="fr-cam-heading">
                <div className="fr-cam-title fr-gold-text">{copy.title}</div>
                <div className="fr-cam-sub">{copy.subtitle}</div>
              </div>
            </div>

            {status === 'starting' && (
              <div className="fr-cam-status" role="status" aria-live="polite">
                <div className="fr-cam-spinner" aria-hidden="true" />
                <div className="fr-cam-status-text">{copy.starting}</div>
              </div>
            )}

            <div className="fr-cam-bottom">
              <div className="fr-cam-privacy">
                <IconLock size={11} />
                <span>{copy.privacy}</span>
              </div>
              <div className="fr-cam-controls">
                <div className="fr-cam-side">
                  <button type="button" className="fr-cam-side-btn" onClick={onPickAlbum} aria-label={copy.album}>
                    <IconImage size={21} />
                  </button>
                  <span className="fr-cam-side-label">{copy.album}</span>
                </div>
                <div className="fr-cam-shutter-wrap">
                  <button
                    type="button"
                    className="fr-cam-shutter"
                    onClick={handleShutter}
                    disabled={status !== 'live'}
                    aria-label={copy.shutter}
                  >
                    <span className="fr-cam-shutter-inner">
                      <IconCamera size={24} />
                    </span>
                  </button>
                  <span className="fr-cam-side-label">{copy.shutter}</span>
                </div>
                <div className="fr-cam-side">
                  <button
                    type="button"
                    className="fr-cam-side-btn"
                    onClick={handleSwitch}
                    disabled={status === 'starting'}
                    aria-label={copy.switchCam}
                  >
                    <IconSwitchCamera size={22} />
                  </button>
                  <span className="fr-cam-side-label">{copy.switchCam}</span>
                </div>
              </div>
            </div>
          </>
        )}

        {status === 'error' && (
          <div className="fr-cam-error" role="alert">
            <div className="fr-cam-error-card">
              <div className="fr-cam-error-icon" aria-hidden="true">
                <IconCameraOff size={27} />
              </div>
              <div className="fr-cam-error-title">{errCopy.title}</div>
              <div className="fr-cam-error-body">{errCopy.body}</div>
              <div className="fr-cam-error-actions">
                <button type="button" className="fr-btn-gold" onClick={onUseNativeCamera}>
                  <IconCamera size={17} />
                  <span>{copy.nativeCam}</span>
                </button>
                <button type="button" className="fr-btn-glass" onClick={onPickAlbum}>
                  <IconImage size={17} />
                  <span>{albumLabel}</span>
                </button>
                {(error === 'denied' || error === 'busy') && (
                  <button type="button" className="fr-btn-glass" onClick={() => void start(facing)}>
                    <IconAgain size={16} />
                    <span>{retryLabel}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <button type="button" className="fr-cam-close" onClick={handleClose} aria-label={closeLabel}>
        <IconClose size={16} />
      </button>
    </div>
  )
}
