/**
 * 복권 추첨 효과음 합성기.
 *
 * 외부 오디오 파일 없이 Web Audio API(오실레이터 + 게인 엔벨로프)만으로 소리를 만듭니다.
 * 브라우저가 자동재생을 막거나 AudioContext를 지원하지 않아도 조용히 무시되어
 * UI에는 아무런 오류가 남지 않습니다.
 */

interface BlipOptions {
  type: OscillatorType
  frequency: number
  endFrequency?: number
  start: number
  duration: number
  peak: number
  attack?: number
}

export interface LottoSoundEngine {
  /** 사용자 클릭 직후 호출해 AudioContext를 깨웁니다. */
  unlock: () => void
  /** 유리볼 추첨기 회전/섞임 소리 (durationMs 동안) */
  spin: (durationMs: number) => void
  /** n번째 공이 나올 때의 톡/팅 팝 소리 (index가 커질수록 음이 올라갑니다) */
  pop: (index: number) => void
  /** 마지막 공 뒤의 짧은 축하 화음 */
  fanfare: () => void
  /** 컨텍스트 정리 */
  dispose: () => void
}

/** 팝 소리에 쓸 음계(도레미파솔라시도) — 뒤로 갈수록 높아져 기대감을 만듭니다. */
const POP_SCALE = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5]

/** 구슬이 부딪히는 딸랑 소리에 쓸 높은 음들 */
const RATTLE_NOTES = [1568, 1760, 2093, 2349, 1319, 2637]

function getAudioContextCtor(): typeof AudioContext | undefined {
  if (typeof window === 'undefined') return undefined
  const withWebkit = window as Window & { webkitAudioContext?: typeof AudioContext }
  return window.AudioContext ?? withWebkit.webkitAudioContext
}

export function createLottoSoundEngine(): LottoSoundEngine {
  let ctx: AudioContext | null = null
  let master: GainNode | null = null
  let closed = false

  const ensure = (): AudioContext | null => {
    if (closed) return null
    try {
      if (!ctx) {
        const Ctor = getAudioContextCtor()
        if (!Ctor) return null
        ctx = new Ctor()
        master = ctx.createGain()
        master.gain.value = 0.7
        master.connect(ctx.destination)
      }
      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => undefined)
      }
      return ctx
    } catch {
      return null
    }
  }

  const blip = (audio: AudioContext, destination: AudioNode, options: BlipOptions) => {
    const { type, frequency, endFrequency, start, duration, peak, attack = 0.006 } = options
    const osc = audio.createOscillator()
    const gain = audio.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(frequency, start)
    if (endFrequency !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), start + duration)
    }
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), start + attack)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
    osc.connect(gain)
    gain.connect(destination)
    osc.start(start)
    osc.stop(start + duration + 0.03)
  }

  const unlock = () => {
    ensure()
  }

  const spin = (durationMs: number) => {
    const audio = ensure()
    if (!audio || !master) return
    try {
      const start = audio.currentTime + 0.02
      const seconds = Math.max(0.25, durationMs / 1000)

      // 1) 낮게 웅~ 울리는 회전음 + 살짝 떨리는 LFO
      const hum = audio.createOscillator()
      const humGain = audio.createGain()
      const lfo = audio.createOscillator()
      const lfoGain = audio.createGain()

      hum.type = 'sine'
      hum.frequency.setValueAtTime(118, start)
      hum.frequency.linearRampToValueAtTime(168, start + seconds * 0.7)
      hum.frequency.linearRampToValueAtTime(136, start + seconds)

      humGain.gain.setValueAtTime(0.0001, start)
      humGain.gain.exponentialRampToValueAtTime(0.05, start + 0.12)
      humGain.gain.setValueAtTime(0.05, start + Math.max(0.14, seconds * 0.8))
      humGain.gain.exponentialRampToValueAtTime(0.0001, start + seconds)

      lfo.type = 'sine'
      lfo.frequency.value = 12
      lfoGain.gain.value = 0.022
      lfo.connect(lfoGain)
      lfoGain.connect(humGain.gain)

      hum.connect(humGain)
      humGain.connect(master)
      hum.start(start)
      lfo.start(start)
      hum.stop(start + seconds + 0.05)
      lfo.stop(start + seconds + 0.05)

      // 2) 구슬이 부딪히는 딸랑딸랑 리듬
      let t = start + 0.08
      let index = 0
      while (t < start + seconds - 0.05) {
        const note = RATTLE_NOTES[index % RATTLE_NOTES.length]
        blip(audio, master, {
          type: 'triangle',
          frequency: note,
          start: t,
          duration: 0.07,
          peak: 0.028,
          attack: 0.004,
        })
        t += 0.085 + (index % 3) * 0.028
        index += 1
      }
    } catch {
      /* 오디오 실패는 무시 */
    }
  }

  const pop = (index: number) => {
    const audio = ensure()
    if (!audio || !master) return
    try {
      const start = audio.currentTime + 0.005
      const note = POP_SCALE[Math.min(Math.max(0, index), POP_SCALE.length - 1)]
      // 살짝 높은 음에서 떨어지는 사인 = 톡 튀는 느낌
      blip(audio, master, {
        type: 'sine',
        frequency: note * 1.7,
        endFrequency: note,
        start,
        duration: 0.17,
        peak: 0.11,
        attack: 0.005,
      })
      // 맑은 배음 = 팅!
      blip(audio, master, {
        type: 'triangle',
        frequency: note * 2,
        start,
        duration: 0.1,
        peak: 0.035,
        attack: 0.004,
      })
      // 아주 짧은 클릭 = 톡!
      blip(audio, master, {
        type: 'square',
        frequency: note * 4,
        endFrequency: note * 1.5,
        start,
        duration: 0.028,
        peak: 0.018,
        attack: 0.002,
      })
    } catch {
      /* 오디오 실패는 무시 */
    }
  }

  const fanfare = () => {
    const audio = ensure()
    if (!audio || !master) return
    const out = master
    try {
      const start = audio.currentTime + 0.02
      // 짜잔~ 올라가는 아르페지오
      const arpeggio = [523.25, 659.25, 783.99, 1046.5]
      arpeggio.forEach((note, i) => {
        blip(audio, out, {
          type: 'triangle',
          frequency: note,
          start: start + i * 0.085,
          duration: 0.32,
          peak: 0.085,
          attack: 0.008,
        })
      })
      // 마지막에 은은하게 남는 화음
      const chordStart = start + 0.36
      ;[523.25, 659.25, 783.99, 1046.5].forEach((note) => {
        blip(audio, out, {
          type: 'sine',
          frequency: note,
          start: chordStart,
          duration: 0.85,
          peak: 0.05,
          attack: 0.03,
        })
      })
    } catch {
      /* 오디오 실패는 무시 */
    }
  }

  const dispose = () => {
    closed = true
    const audio = ctx
    ctx = null
    master = null
    if (audio) {
      try {
        void audio.close().catch(() => undefined)
      } catch {
        /* 이미 닫힌 컨텍스트는 무시 */
      }
    }
  }

  return { unlock, spin, pop, fanfare, dispose }
}
