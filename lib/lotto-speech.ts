/**
 * 추첨 번호 음성 안내 — 12개국어 내장 아나운서 클립 + 기기 TTS 폴백.
 *
 * 실제 방송처럼 공이 하나씩 나올 때마다 번호를 또렷하게 읽어 줍니다.
 * 예) "7", "14", 보너스 공은 "보너스, 41" / "Bonus, 41".
 *
 * - 앱 언어(12개국어)마다 `public/audio/lotto/{language}/` 에 미리 녹음해 둔
 *   가벼운 모노 MP3(0~70, bonus, group, group-1~5, good-luck)를 재생합니다.
 *   기기 TTS 음성이 한국어만 설치된 안드로이드 폰에서도 고른 언어 그대로 나옵니다.
 * - 클립을 받지 못했거나 재생이 막힌 경우에만 그 언어의 기기 TTS(Web Speech API)로 폴백합니다.
 *   한국어 TTS로 다른 언어를 대신 읽는 일은 없습니다.
 * - 새 번호를 읽을 때는 재생 중인 클립과 대기열을 즉시 비워 목소리가 겹치지 않고,
 *   마무리 멘트(`speakText`)는 읽던 번호가 끝난 뒤에 이어서 재생합니다.
 * - 추첨이 끝나거나 화면을 떠나면 `cancel()` / `dispose()` 로 `<audio>` 까지 멈춥니다.
 */

import type { Language } from '@/lib/i18n'

export interface LottoVoiceOptions {
  /** 앱에서 선택된 언어 */
  language: Language
  /** 그 언어의 "보너스" 단어 (예: 보너스 / Bonus / ボーナス) */
  bonusWord: string
}

export interface LottoVoice {
  /** 브라우저가 음성을 재생할 수 있는지 */
  readonly supported: boolean
  /** 다음 공이 나왔을 때 그 값을 읽는다. */
  speak: (value: string, options?: { bonus?: boolean; group?: boolean }) => void
  /** 마무리 멘트처럼 문장을 그대로 읽는다 (예: 행운을 빕니다!) */
  speakText: (text: string) => void
  /** 대기 중인 발화·재생을 모두 취소한다. */
  cancel: () => void
  /** 언어/보너스 단어가 바뀌었을 때 갱신한다. */
  configure: (options: LottoVoiceOptions) => void
  /** 추첨 전에 나올 번호 클립을 미리 받아 둔다(첫 공부터 지연 없이 재생). */
  prime: (values: string[]) => void
  dispose: () => void
}

const EMPTY_VOICE: LottoVoice = {
  supported: false,
  speak: () => {},
  speakText: () => {},
  cancel: () => {},
  configure: () => {},
  prime: () => {},
  dispose: () => {},
}

/** 앱 언어 → 음성 로케일 (TTS 폴백용, 지역 발음까지 맞춘다) */
const SPEECH_LOCALES: Record<Language, string> = {
  ko: 'ko-KR',
  en: 'en-US',
  ja: 'ja-JP',
  zh: 'zh-CN',
  es: 'es-ES',
  fr: 'fr-FR',
  de: 'de-DE',
  pt: 'pt-BR',
  hi: 'hi-IN',
  vi: 'vi-VN',
  th: 'th-TH',
  id: 'id-ID',
  tl: 'fil-PH',
  tr: 'tr-TR',
  ar: 'ar-SA',
  bn: 'bn-BD',
  ru: 'ru-RU',
}

/** 내장 클립이 준비된 언어 (앱 지원 12개국어 전부) */
const CLIP_LANGUAGES = new Set<Language>([
  'ko',
  'en',
  'ja',
  'zh',
  'es',
  'fr',
  'de',
  'pt',
  'hi',
  'vi',
  'th',
  'id',
])

/** 내장 클립이 있는 번호 범위 — 로또 1~45, 연금복권 0~9, 파워볼 1~69, 메가밀리언스 1~70 */
const MIN_CLIP_NUMBER = 0
const MAX_CLIP_NUMBER = 70
/** 연금복권 조 표기 클립(group-1 ~ group-5) 범위 */
const MAX_GROUP_CLIP = 5

const CLIP_BASE = '/audio/lotto'

/** speakText() 로 넘어온 "행운을 빕니다" 문장 → 내장 good-luck 클립 */
const GOOD_LUCK_TEXT: Record<Language, string> = {
  ko: '행운을 빕니다!',
  en: 'Good luck!',
  ja: '幸運を祈ります！',
  zh: '祝你好运！',
  es: '¡Mucha suerte!',
  fr: 'Bonne chance !',
  de: 'Viel Glück!',
  pt: 'Boa sorte!',
  hi: 'शुभकामनाएँ!',
  vi: 'Chúc may mắn!',
  th: 'ขอให้โชคดี!',
  id: 'Semoga beruntung!',
  tl: 'Good luck!',
  tr: 'Bol şans!',
  ar: 'حظًا سعيدًا!',
  bn: 'শুভকামনা!',
  ru: 'Удачи!',
}

export function speechLocaleFor(language: Language): string {
  return SPEECH_LOCALES[language] ?? 'en-US'
}

/** "07" → "7", "00" → "0" 처럼 한 자리 숫자를 자연스럽게 읽는다. */
function spokenValue(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed) return ''
  const digits = trimmed.replace(/[^\d]/g, '')
  if (!digits) return trimmed
  if (digits.length > 1 && digits.startsWith('0')) {
    return String(Number(digits))
  }
  return digits
}

/** 문장 비교용 — 공백·문장부호 차이는 무시한다. */
function normalizeSentence(text: string): string {
  return text.replace(/[\s!！.。,，~～]/g, '').toLowerCase()
}

function isClipNumber(value: string): boolean {
  if (!/^\d+$/.test(value)) return false
  const number = Number(value)
  return number >= MIN_CLIP_NUMBER && number <= MAX_CLIP_NUMBER
}

/** 번호/이름 → 내장 클립 URL */
function clipUrl(language: Language, name: string): string {
  return `${CLIP_BASE}/${language}/${name}.mp3`
}

/** 원하는 로케일의 기기 음성만 고른다(다른 언어 음성으로 대신 읽지 않는다). */
function pickVoice(
  voices: SpeechSynthesisVoice[],
  locale: string
): SpeechSynthesisVoice | null {
  if (voices.length === 0) return null
  const normalized = locale.toLowerCase().replace('_', '-')
  const primary = normalized.split('-')[0]
  const exact = voices.find(
    (voice) => voice.lang?.toLowerCase().replace('_', '-') === normalized
  )
  if (exact) return exact
  return voices.find((voice) => voice.lang?.toLowerCase().startsWith(primary)) ?? null
}

interface Clip {
  url: string
  text: string
}

export function createLottoVoice(initial: LottoVoiceOptions): LottoVoice {
  if (typeof window === 'undefined') return EMPTY_VOICE
  const synth = window.speechSynthesis
  const AudioCtor = typeof Audio !== 'undefined' ? Audio : null
  if (!AudioCtor && !synth) return EMPTY_VOICE

  let options = initial
  let disposed = false
  /** 재생 세대 — 취소/새 낭독 때마다 올려 이전 콜백을 무시한다. */
  let token = 0
  let currentAudio: HTMLAudioElement | null = null
  let queue: Clip[] = []

  /** 이미 받아 둔 클립은 같은 <audio>를 다시 써서 즉시 재생한다. */
  const audioCache = new Map<string, HTMLAudioElement>()
  const CACHE_LIMIT = 96

  const getAudio = (url: string): HTMLAudioElement | null => {
    if (!AudioCtor) return null
    const cached = audioCache.get(url)
    if (cached) {
      try {
        cached.currentTime = 0
      } catch {
        /* 아직 메타데이터가 없으면 그대로 재생 */
      }
      return cached
    }
    const audio = new AudioCtor(url)
    audio.preload = 'auto'
    audioCache.set(url, audio)
    if (audioCache.size > CACHE_LIMIT) {
      const oldest = audioCache.keys().next().value
      if (oldest && oldest !== url) audioCache.delete(oldest)
    }
    return audio
  }

  const releaseAudio = (audio: HTMLAudioElement) => {
    audio.onended = null
    audio.onplay = null
    audio.onerror = null
    try {
      audio.pause()
      audio.currentTime = 0
    } catch {
      /* 재생 전 정지는 무시 */
    }
  }

  /** 재생 중인 클립과 대기열을 즉시 멈춘다. */
  const stopClips = () => {
    token += 1
    queue = []
    const audio = currentAudio
    currentAudio = null
    if (audio) releaseAudio(audio)
  }

  const cancel = () => {
    stopClips()
    try {
      synth?.cancel()
    } catch {
      /* 취소 실패는 추첨을 막지 않는다 */
    }
  }

  /** 클립을 못 쓰는 환경 → 그 언어의 기기 TTS로 폴백 (한국어로 대신 읽지 않음) */
  const speakWithDevice = (text: string, tone: { pitch: number; rate: number }) => {
    if (!synth || typeof window.SpeechSynthesisUtterance !== 'function') return
    try {
      const locale = speechLocaleFor(options.language)
      const utterance = new window.SpeechSynthesisUtterance(text)
      utterance.lang = locale
      const voice = pickVoice(synth.getVoices(), locale)
      if (voice) utterance.voice = voice
      utterance.volume = 1
      utterance.pitch = tone.pitch
      utterance.rate = tone.rate
      synth.speak(utterance)
    } catch {
      /* 음성 합성이 막힌 환경에서도 추첨 연출은 계속된다 */
    }
  }

  /** 클립 재생이 실패하면 남은 문장을 기기 TTS로 읽고 대기열을 비운다. */
  const fallbackToDevice = (failed: Clip) => {
    const rest = [failed, ...queue]
    stopClips()
    rest.forEach((clip) => speakWithDevice(clip.text, { pitch: 1.08, rate: 1.05 }))
  }

  const playNext = (playToken: number) => {
    if (disposed || playToken !== token) return
    const clip = queue.shift()
    if (!clip) {
      currentAudio = null
      return
    }
    const audio = getAudio(clip.url)
    if (!audio) {
      fallbackToDevice(clip)
      return
    }
    currentAudio = audio
    let settled = false
    const finish = () => {
      if (settled) return
      settled = true
      releaseAudio(audio)
      playNext(playToken)
    }
    audio.onended = finish
    audio.onerror = () => {
      if (settled) return
      settled = true
      releaseAudio(audio)
      fallbackToDevice(clip)
    }
    try {
      const played = audio.play()
      if (played && typeof played.catch === 'function') {
        played.catch(() => {
          if (settled) return
          settled = true
          releaseAudio(audio)
          fallbackToDevice(clip)
        })
      }
    } catch {
      if (!settled) {
        settled = true
        fallbackToDevice(clip)
      }
    }
  }

  /** 클립 대기열 재생. replace=false면 읽던 소리가 끝난 뒤 이어서 재생한다. */
  const play = (clips: Clip[], { replace }: { replace: boolean }) => {
    if (clips.length === 0) return
    if (replace) {
      stopClips()
      queue = [...clips]
    } else {
      queue = [...queue, ...clips]
      // 이미 재생 중이면 끝난 뒤 이어서 나간다.
      if (currentAudio) return
      token += 1
    }
    playNext(token)
  }

  const configure = (next: LottoVoiceOptions) => {
    const languageChanged = next.language !== options.language
    options = next
    if (languageChanged) cancel()
  }

  const speak = (value: string, mode?: { bonus?: boolean; group?: boolean }) => {
    if (disposed) return
    const spokenNumber = spokenValue(value)
    if (!spokenNumber) return

    if (!CLIP_LANGUAGES.has(options.language)) {
      // 클립이 없는 언어는 기기 TTS
      const text = mode?.bonus ? `${options.bonusWord}, ${spokenNumber}` : spokenNumber
      stopClips()
      speakWithDevice(text, { pitch: 1.08, rate: 1.05 })
      return
    }

    const clips: Clip[] = []
    if (mode?.group) {
      const group = Number(spokenNumber)
      if (Number.isInteger(group) && group >= 1 && group <= MAX_GROUP_CLIP) {
        clips.push({ url: clipUrl(options.language, `group-${group}`), text: value })
      } else {
        clips.push({ url: clipUrl(options.language, 'group'), text: value })
        if (isClipNumber(spokenNumber)) {
          clips.push({ url: clipUrl(options.language, spokenNumber), text: spokenNumber })
        }
      }
    } else {
      if (mode?.bonus) {
        clips.push({ url: clipUrl(options.language, 'bonus'), text: options.bonusWord })
      }
      if (isClipNumber(spokenNumber)) {
        clips.push({ url: clipUrl(options.language, spokenNumber), text: spokenNumber })
      }
    }

    if (clips.length === 0) {
      const text = mode?.bonus ? `${options.bonusWord}, ${spokenNumber}` : spokenNumber
      stopClips()
      speakWithDevice(text, { pitch: 1.08, rate: 1.05 })
      return
    }
    play(clips, { replace: true })
  }

  const speakText = (text: string) => {
    if (disposed) return
    const trimmed = text.trim()
    if (!trimmed) return
    const language = options.language
    const goodLuck = GOOD_LUCK_TEXT[language]
    if (
      CLIP_LANGUAGES.has(language) &&
      goodLuck &&
      normalizeSentence(goodLuck) === normalizeSentence(trimmed)
    ) {
      // 읽던 번호가 있으면 그 뒤에 이어서 "행운을 빕니다!"
      play([{ url: clipUrl(language, 'good-luck'), text: trimmed }], { replace: false })
      return
    }
    stopClips()
    speakWithDevice(trimmed, { pitch: 1.12, rate: 1.0 })
  }

  const prime = (values: string[]) => {
    if (disposed || !CLIP_LANGUAGES.has(options.language)) return
    const names = new Set<string>()
    values.forEach((value) => {
      const spokenNumber = spokenValue(value)
      if (isClipNumber(spokenNumber)) names.add(spokenNumber)
    })
    names.add('bonus')
    names.add('good-luck')
    names.forEach((name) => {
      const audio = getAudio(clipUrl(options.language, name))
      if (!audio) return
      try {
        audio.load()
      } catch {
        /* 미리 받기 실패는 재생 때 다시 시도한다 */
      }
    })
  }

  const dispose = () => {
    disposed = true
    cancel()
    audioCache.forEach((audio) => releaseAudio(audio))
    audioCache.clear()
  }

  return { supported: true, speak, speakText, cancel, configure, prime, dispose }
}
