/**
 * 추첨 번호 음성 안내 (Web Speech API).
 *
 * 실제 방송처럼 공이 하나씩 나올 때마다 번호를 또렷하게 읽어 줍니다.
 * 예) "7", "14", 보너스 공은 "보너스, 41" / "Bonus, 41".
 *
 * - 앱에서 고른 언어(12개국어)에 맞춰 `utterance.lang`을 정하고, 그 언어 음성을 우선 사용합니다.
 * - 해당 언어 음성이 기기에 없으면 en-US → 영어 음성 순으로 자연스럽게 폴백합니다.
 * - 음성 미지원 브라우저에서는 조용히 아무 것도 하지 않습니다(기존 효과음만 재생).
 * - 새 번호를 읽기 전에 이전 발화를 취소해, 빠르게 나오는 공에서도 목소리가 겹치지 않습니다.
 * - 추첨이 끝나거나 화면을 떠나면 `cancel()`로 대기 중인 발화까지 정리합니다.
 */

import type { Language } from '@/lib/i18n'

export interface LottoVoiceOptions {
  /** 앱에서 선택된 언어 */
  language: Language
  /** 그 언어의 "보너스" 단어 (예: 보너스 / Bonus / ボーナス) */
  bonusWord: string
}

export interface LottoVoice {
  /** 브라우저가 음성 합성을 지원하는지 */
  readonly supported: boolean
  /** 다음 공이 나왔을 때 그 값을 읽는다. */
  speak: (value: string, options?: { bonus?: boolean; group?: boolean }) => void
  /** 마무리 멘트처럼 문장을 그대로 읽는다 (예: 행운을 빕니다!) */
  speakText: (text: string) => void
  /** 대기 중인 발화를 모두 취소한다. */
  cancel: () => void
  /** 언어/보너스 단어가 바뀌었을 때 갱신한다. */
  configure: (options: LottoVoiceOptions) => void
  dispose: () => void
}

const EMPTY_VOICE: LottoVoice = {
  supported: false,
  speak: () => {},
  speakText: () => {},
  cancel: () => {},
  configure: () => {},
  dispose: () => {},
}

/** 앱 언어 → 음성 로케일 (지역 발음까지 맞춘다) */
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

/**
 * 원하는 로케일 → 같은 언어의 다른 지역 → en-US → 기타 영어 순으로 음성을 고른다.
 * (예: ko-KR 음성이 없으면 ko로 시작하는 음성, 그것도 없으면 en-US)
 */
function pickVoice(
  voices: SpeechSynthesisVoice[],
  locale: string
): SpeechSynthesisVoice | null {
  if (voices.length === 0) return null
  const normalized = locale.toLowerCase()
  const primary = normalized.split('-')[0]

  const exact = voices.find((voice) => voice.lang?.toLowerCase().replace('_', '-') === normalized)
  if (exact) return exact

  const sameLanguage = voices.find((voice) => voice.lang?.toLowerCase().startsWith(primary))
  if (sameLanguage) return sameLanguage

  const englishUs = voices.find((voice) => voice.lang?.toLowerCase().replace('_', '-') === 'en-us')
  if (englishUs) return englishUs

  const english = voices.find((voice) => voice.lang?.toLowerCase().startsWith('en'))
  return english ?? null
}

export function createLottoVoice(initial: LottoVoiceOptions): LottoVoice {
  if (typeof window === 'undefined') return EMPTY_VOICE
  const synth = window.speechSynthesis
  const Utterance = window.SpeechSynthesisUtterance
  if (!synth || typeof Utterance !== 'function') return EMPTY_VOICE

  let options = initial
  let voice: SpeechSynthesisVoice | null = null
  let resolvedLocale = speechLocaleFor(initial.language)
  let disposed = false

  const refreshVoice = () => {
    resolvedLocale = speechLocaleFor(options.language)
    try {
      voice = pickVoice(synth.getVoices(), resolvedLocale)
    } catch {
      voice = null
    }
  }
  refreshVoice()
  // 일부 브라우저는 음성 목록을 비동기로 채운다.
  try {
    synth.addEventListener?.('voiceschanged', refreshVoice)
  } catch {
    /* 구형 브라우저는 이벤트를 지원하지 않아도 무시 */
  }

  const cancel = () => {
    try {
      synth.cancel()
    } catch {
      /* 취소 실패는 추첨을 막지 않는다 */
    }
  }

  const configure = (next: LottoVoiceOptions) => {
    options = next
    refreshVoice()
  }

  const speak = (value: string, mode?: { bonus?: boolean; group?: boolean }) => {
    if (disposed) return
    const spokenNumber = spokenValue(value)
    if (!spokenNumber) return
    const text = mode?.bonus ? `${options.bonusWord}, ${spokenNumber}` : spokenNumber
    say(text, { pitch: 1.08, rate: 1.05 })
  }

  const say = (text: string, tone: { pitch: number; rate: number }) => {
    if (disposed) return
    try {
      // 빠르게 이어지는 공에서 목소리가 밀리지 않도록 이전 발화를 먼저 정리한다.
      cancel()
      if (!voice) refreshVoice()
      const utterance = new Utterance(text)
      utterance.lang = resolvedLocale
      if (voice) utterance.voice = voice
      utterance.volume = 1
      utterance.pitch = tone.pitch
      utterance.rate = tone.rate
      synth.speak(utterance)
    } catch {
      /* 음성 합성이 막힌 환경에서도 추첨 연출은 계속된다 */
    }
  }

  const speakText = (text: string) => {
    if (disposed) return
    const trimmed = text.trim()
    if (!trimmed) return
    // 마무리 멘트는 조금 더 힘차고 또렷하게
    say(trimmed, { pitch: 1.12, rate: 1.0 })
  }

  const dispose = () => {
    disposed = true
    cancel()
    try {
      synth.removeEventListener?.('voiceschanged', refreshVoice)
    } catch {
      /* 무시 */
    }
  }

  return { supported: true, speak, speakText, cancel, configure, dispose }
}
