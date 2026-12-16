'use client'

/**
 * Pi 결제 한 번의 **단계별 경과 시간** 기록.
 *
 * 결제가 막혔을 때 사용자가 보는 오류 줄(`PI_AUTH_FAILED · [step=auth 45.0s] …`)만
 * 보고도 "어느 단계에서, 몇 초 만에, 무엇 때문에" 멈췄는지 알 수 있어야 한다.
 * 각 단계는 **끝난 시각**(버튼을 누른 순간부터의 초)으로 남고, 실패한 단계는
 * `fail()`이 그 단계 이름과 시각을 맨 앞에 붙인다.
 *
 * 예)
 *   [step=auth 45.0s] Pi sign-in timed out (45s 한도) · 경과 sdk-load 0.2s → init 0.0s
 *   → sdk 는 0.2초에 왔고 init 은 즉시 끝났는데 `Pi.authenticate`가 45초 동안
 *     아무 응답도 주지 않았다는 뜻이다.
 */
export type PiStepTrace = {
  /** 단계가 끝난 시각을 기록한다. */
  mark: (step: string) => void
  /** 실패한 단계 + 경과 시간 + 지나온 단계들을 한 줄 `detail`로 만든다. */
  fail: (step: string, message: string) => string
  /** 버튼을 누른 뒤 흐른 시간(초, 0.1초 단위). */
  elapsed: () => number
  /** 지금까지 지나온 단계들. */
  steps: () => string[]
}

function nowMs(): number {
  if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
    return performance.now()
  }
  return Date.now()
}

/** 초를 0.1초 단위 문자열로 (예: `0.2s`, `45.0s`). */
function seconds(ms: number): string {
  return `${(Math.round(ms / 100) / 10).toFixed(1)}s`
}

export function createPiStepTrace(): PiStepTrace {
  const start = nowMs()
  const marks: string[] = []
  const elapsed = () => Math.round((nowMs() - start) / 100) / 10

  return {
    mark(step: string) {
      marks.push(`${step} ${seconds(nowMs() - start)}`)
    },
    fail(step: string, message: string) {
      const head = `[step=${step} ${seconds(nowMs() - start)}] ${message}`
      return marks.length > 0 ? `${head} · 경과 ${marks.join(' → ')}` : head
    },
    elapsed,
    steps: () => [...marks],
  }
}
