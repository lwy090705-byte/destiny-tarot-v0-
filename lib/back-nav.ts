"use client"

import { useCallback, useEffect, useRef } from "react"

/**
 * 폰의 뒤로가기(안드로이드 WebView 뒤로가기 · 브라우저 popstate)를
 * 앱 안의 '한 단계 뒤로'로 연결한다.
 *
 * 왜: 『운명과 타로』는 카테고리·프리미엄 기능·모달을 URL이 아니라
 * React 상태로 여닫기 때문에, 상태만 바꾸면 브라우저 히스토리에 아무것도
 * 쌓이지 않는다. 그 상태에서 폰의 뒤로가기를 누르면 WebView 의 canGoBack 이
 * false 라 앱 밖으로 나가 버린다.
 *
 * 방법: 화면·모달이 한 겹 열릴 때마다 같은 주소로 `history.pushState` 를 한 번
 * 쌓고, `popstate` 가 오면 도착한 히스토리 항목 위에 쌓인 겹들을 위에서부터
 * 닫아 준다. 화면 안의 `←`/닫기 버튼은 쌓인 겹 수만큼 `history.go(-n)` 으로
 * 같은 항목들을 되돌려, 앱 히스토리와 브라우저 히스토리가 항상 같은 모양을 유지한다.
 *
 * 맨 아래 항목(0번)은 화면의 기본 상태(홈). 홈에서 뒤로가기를 누르면 쌓인 겹이
 * 없으니 아무것도 하지 않고 브라우저/앱의 기본 종료 흐름에 맡긴다.
 *
 * 하위 라우트(`/community` · `/support` · `/points-shop` · `/premium` ·
 * `/share` · `/user-profile`)는 Next.js 라우터가 만드는 실제 히스토리 항목이다. 라우트를
 * 옮길 때는 겹을 먼저 접어(collapseBackLayers) 같은 주소로 쌓인 겹이 새 화면
 * 아래에 남지 않게 한다.
 */

export type BackHandle = { readonly hid: number }

type Entry = {
  /** history.state.__hjBack 에 들어가는 값. 0 은 홈(기본 항목) */
  hid: number
  /** 이 겹이 popstate 로 닫힐 때 해야 할 일 (화면 복귀·모달 닫기) */
  onPop: () => void
  live: boolean
}

const BASE_HID = 0

let stack: Entry[] = []
let seq = 1
let listening = false
/** 프로그램으로 닫은 겹만큼 모아서 한 번에 history.go(-n) 한다 */
let pendingSteps = 0
let syncScheduled = false
/** history.go 로 이동 중 — 도착(popstate) 전에 또 부르면 이중으로 나가 버리므로 막는다 */
let navigating = false
/** history.go 가 끝나기 전에 들어온 새 겹은 도착 후에 pushState 한다 */
let pushQueue: Array<{ entry: Entry; url: string }> = []
/** collapseBackLayers 뒤에 실행할 일(라우트 이동) */
let collapseCallbacks: Array<() => void> = []
let fallbackTimer: number | null = null
let recoverScheduled = false

/** 앱 라우터의 push — BackNavProvider 가 연결한다 */
let routerPush: ((href: string) => void) | null = null
/** back-nav 가 스스로 일으킨 히스토리 이동(겹 닫기·프로그램 뒤로가기) 횟수 */
let internalMoveStamp = 0

/** back-nav 가 일으킨 히스토리 이동 횟수 — AppStudioBackGuard 가 같은 문서 popstate 를 가려낼 때 쓴다. */
export function getBackNavInternalMoveStamp(): number {
  return internalMoveStamp
}

/**
 * 이 popstate 도착 항목이 앱 안의 겹을 하나 이상 닫게 되는지 미리 본다.
 * (back-nav 의 popstate 처리 전에 불러도 같은 답을 낸다)
 */
export function backNavPopWillCloseLayer(state: unknown): boolean {
  if (stack.length <= 1) return false
  const hid = stateHid(state)
  let idx = hid == null ? 0 : stack.findIndex((e) => e.hid === hid)
  if (idx < 0) idx = 0
  return stack.length - 1 > idx
}

function armFallback() {
  if (typeof window === "undefined") return
  if (fallbackTimer) window.clearTimeout(fallbackTimer)
  fallbackTimer = window.setTimeout(() => {
    fallbackTimer = null
    if (!navigating) return
    navigating = false
    recoverAfterMove()
  }, 400)
}

function disarmFallback() {
  if (fallbackTimer && typeof window !== "undefined") {
    window.clearTimeout(fallbackTimer)
    fallbackTimer = null
  }
}

function requestHistoryBack(steps: number) {
  pendingSteps += steps
  if (syncScheduled) return
  syncScheduled = true
  const flush = () => {
    const n = pendingSteps
    pendingSteps = 0
    syncScheduled = false
    if (n <= 0) return
    try {
      navigating = true
      internalMoveStamp += 1
      history.go(-n)
      armFallback()
    } catch {
      navigating = false
      recoverAfterMove()
    }
  }
  if (typeof queueMicrotask === "function") queueMicrotask(flush)
  else window.setTimeout(flush, 0)
}

function currentState(): Record<string, unknown> {
  if (typeof history === "undefined") return {}
  const state = history.state
  return state && typeof state === "object" ? { ...(state as Record<string, unknown>) } : {}
}

function stateHid(state: unknown): number | null {
  if (!state || typeof state !== "object") return null
  const hid = (state as Record<string, unknown>).__hjBack
  return typeof hid === "number" ? hid : null
}

function writeHistoryAt(hid: number, mode: "push" | "replace", url?: string) {
  const next = { ...currentState(), __hjBack: hid }
  try {
    const target = url ?? window.location.href
    if (mode === "push") history.pushState(next, "", target)
    else history.replaceState(next, "", target)
  } catch {
    /* 히스토리 API 를 막은 환경에서도 화면 상태는 그대로 동작한다 */
  }
}

function writeHistory(hid: number, mode: "push" | "replace") {
  writeHistoryAt(hid, mode)
}

function makeBase(): Entry {
  return { hid: BASE_HID, onPop: () => {}, live: true }
}

/** history.go 가 끝난 뒤로 미뤄 둔 겹을 이제 히스토리에 올린다 */
function flushPushQueue() {
  if (pushQueue.length === 0) return
  const queued = pushQueue
  pushQueue = []
  for (const item of queued) {
    if (!item.entry.live) continue
    stack.push(item.entry)
    writeHistoryAt(item.entry.hid, "push", item.url)
  }
}

/** 이동이 끝난 뒤(또는 실패했을 때) 할 후속 일을 처리한다 */
function recoverAfterMove() {
  flushPushQueue()
  if (collapseCallbacks.length > 0 && stack.length > 1 && !navigating) {
    // 첫 이동이 겹을 다 접지 못했으면 남은 겹만큼 한 번 더 되돌린다.
    navigating = true
    try {
      history.go(-(stack.length - 1))
      armFallback()
      return
    } catch {
      navigating = false
    }
  }
  if (collapseCallbacks.length === 0) return
  const cbs = collapseCallbacks
  collapseCallbacks = []
  for (const cb of cbs) {
    try {
      cb()
    } catch (err) {
      console.error("[back-nav] collapse callback failed", err)
    }
  }
}

function scheduleRecover() {
  if (recoverScheduled) return
  recoverScheduled = true
  setTimeout(() => {
    recoverScheduled = false
    recoverAfterMove()
  }, 0)
}

function onPopState(event: PopStateEvent) {
  navigating = false
  disarmFallback()
  if (stack.length > 0) {
    const hid = stateHid(event.state)
    // 앱이 만든 적 없는 항목이면 맨 아래(홈)로 본다.
    let idx = hid == null ? 0 : stack.findIndex((e) => e.hid === hid)
    if (idx < 0) idx = 0
    // 도착한 항목 위에 쌓인 겹을 위에서부터 닫는다.
    let closed = 0
    while (stack.length - 1 > idx) {
      const entry = stack.pop()!
      entry.live = false
      closed += 1
      try {
        entry.onPop()
      } catch (err) {
        console.error("[back-nav] pop handler failed", err)
      }
    }
    if (closed > 0) internalMoveStamp += 1
  }
  // 방금 닫힌 겹의 상태 변화로 추가된 겹(대기 중)을 이제 반영한다.
  flushPushQueue()
  scheduleRecover()
}

/**
 * 앱을 열 때 한 번 설치한다. 현재 히스토리 항목을 홈(0번)으로 표시하고
 * popstate 를 듣기 시작한다. 돌려주는 함수는 컴포넌트가 내려갈 때 정리용.
 */
export function installBackNav(): () => void {
  if (typeof window === "undefined") return () => {}
  stack = [makeBase()]
  seq = 1
  pendingSteps = 0
  syncScheduled = false
  navigating = false
  pushQueue = []
  collapseCallbacks = []
  disarmFallback()
  writeHistory(BASE_HID, "replace")
  if (!listening) {
    window.addEventListener("popstate", onPopState)
    listening = true
  }
  return () => {
    disarmFallback()
    if (listening) {
      window.removeEventListener("popstate", onPopState)
      listening = false
    }
    stack = []
    pushQueue = []
    collapseCallbacks = []
  }
}

/** 라우트가 바뀌었다 — 새 항목을 이 화면의 기본(0번)으로 표시하고 남은 겹을 버린다 */
export function syncRouteBase(): void {
  if (typeof window === "undefined") return
  for (const item of pushQueue) item.entry.live = false
  pushQueue = []
  collapseCallbacks = []
  stack = [makeBase()]
  seq = 1
  pendingSteps = 0
  syncScheduled = false
  navigating = false
  disarmFallback()
  writeHistory(BASE_HID, "replace")
}

/** 앱 라우터 push 연결 — BackNavProvider 가 등록한다 */
export function setBackNavRouter(push: ((href: string) => void) | null): void {
  routerPush = push
}

/**
 * 지금 히스토리 항목을 이 화면의 기본(0번)으로 표시한다(항목은 그대로).
 * 라우트 이동 밖에서 같은 문서 항목을 하나 더 쌓는 코드(AppStudioBackGuard)가
 * 새 항목을 기본으로 표시할 때 쓴다.
 */
export function markCurrentHistoryAsBase(): void {
  if (typeof window === "undefined") return
  writeHistory(BASE_HID, "replace")
}

/** 새 겹을 쌓는다 — 같은 주소로 히스토리 항목 하나가 생긴다. */
export function pushBackLayer(onPop: () => void): BackHandle {
  if (stack.length === 0) stack = [makeBase()]
  const entry: Entry = { hid: seq++, onPop, live: true }
  if (navigating || syncScheduled || pendingSteps > 0) {
    // history.go 도착 전 — 도착(popstate) 후에 pushState 한다.
    pushQueue.push({ entry, url: typeof window !== "undefined" ? window.location.href : "" })
  } else {
    stack.push(entry)
    writeHistory(entry.hid, "push")
  }
  return { hid: entry.hid }
}

/** 쌓인 겹의 콜백만 바꾼다(히스토리 항목은 그대로 — 모달 교체 등). */
export function updateBackLayer(handle: BackHandle, onPop: () => void): void {
  const entry = stack.find((e) => e.hid === handle.hid && e.live)
  if (entry) entry.onPop = onPop
}

/**
 * 화면 안의 버튼으로 겹을 닫는다. 이 겹(과 그 위의 겹)을 스택에서 떼고 onPop 을
 * 바로 불러 화면을 닫은 뒤, 쌓인 겹 수만큼 history.go(-n) 로 히스토리를 맞춘다.
 * (같은 틱에 여러 겹이 닫혀도 마이크로태스크에서 한 번에 모아 이동한다)
 */
export function closeBackLayer(handle: BackHandle): boolean {
  // 아직 히스토리에 올라가지 않은 대기 겹이면 그냥 버린다.
  const qIdx = pushQueue.findIndex((x) => x.entry.hid === handle.hid && x.entry.live)
  if (qIdx >= 0) {
    const [item] = pushQueue.splice(qIdx, 1)
    item.entry.live = false
    try {
      item.entry.onPop()
    } catch (err) {
      console.error("[back-nav] close handler failed", err)
    }
    return true
  }

  const idx = stack.findIndex((e) => e.hid === handle.hid && e.live)
  if (idx <= 0) return false

  // 이 겹과 그 위에 쌓인 겹을 스택에서 먼저 떼고, 각 겹의 onPop 을 바로 부른다.
  // (같은 시점에 여러 겹이 닫혀도 마이크로태스크에서 history.go(-n) 한 번으로 모인다)
  const removed = stack.splice(idx)
  for (let i = removed.length - 1; i >= 0; i--) {
    const entry = removed[i]
    entry.live = false
    try {
      entry.onPop()
    } catch (err) {
      console.error("[back-nav] close handler failed", err)
    }
  }
  requestHistoryBack(removed.length)
  return true
}

/**
 * 특정 겹(또는 null = 홈)이 보이는 항목까지 한 번에 되돌린다.
 * 그 위에 쌓인 겹들의 onPop 이 차례로 불린다.
 */
export function goBackToLayer(target: BackHandle | null): boolean {
  const idx = target == null ? 0 : stack.findIndex((e) => e.hid === target.hid && e.live)
  if (idx < 0) return false
  const delta = idx - (stack.length - 1)
  if (delta >= 0) return true
  if (navigating) return true
  navigating = true
  try {
    history.go(delta)
    armFallback()
    return true
  } catch {
    navigating = false
    return false
  }
}

/**
 * 쌓인 겹을 모두 접고(히스토리도 되돌리고) 선택한 일을 실행한다.
 * 라우트 이동(하단 탭·링크·`navigateApp`) 전에 같은 주소 겹이 새 화면 아래에
 * 남지 않게 한다.
 */
export function collapseBackLayers(onDone?: () => void): void {
  if (typeof window === "undefined") {
    onDone?.()
    return
  }
  const depth = stack.length - 1
  if (depth <= 0) {
    onDone?.()
    return
  }
  if (onDone) collapseCallbacks.push(onDone)
  if (navigating) return
  navigating = true
  try {
    history.go(-depth)
    armFallback()
  } catch {
    navigating = false
    scheduleRecover()
  }
}

/** 앱 안 라우트로 이동한다 — 겹이 열려 있으면 먼저 접고 이동한다. */
export function navigateApp(href: string): void {
  if (typeof window === "undefined") return
  const go = () => {
    if (routerPush) routerPush(href)
    else window.location.href = href
  }
  if (backNavDepth() === 0) {
    go()
    return
  }
  collapseBackLayers(go)
}

/** 히스토리 항목을 망가뜨리지 않고 주소만 바꾼다(초대 코드 쿼리 정리 등). */
export function replaceUrlPreservingState(url: string): void {
  if (typeof window === "undefined") return
  try {
    history.replaceState(currentState(), "", url)
  } catch {
    /* ignore */
  }
}

/** 컴포넌트가 내려갈 때 남아 있는 겹을 히스토리 조작 없이 스택에서만 뗀다. */
export function detachBackLayer(handle: BackHandle): void {
  const qIdx = pushQueue.findIndex((x) => x.entry.hid === handle.hid && x.entry.live)
  if (qIdx >= 0) {
    const [item] = pushQueue.splice(qIdx, 1)
    item.entry.live = false
    return
  }
  const idx = stack.findIndex((e) => e.hid === handle.hid && e.live)
  if (idx < 0) return
  const [entry] = stack.splice(idx, 1)
  entry.live = false
}

/** 지금 쌓인 겹 수(홈 = 0). 진단·검증용. */
export function backNavDepth(): number {
  return Math.max(0, stack.length - 1)
}

/**
 * 화면 안의 모달·하위 단계 하나를 히스토리에 연결하는 훅.
 *
 * - `active` 가 false→true 되면 히스토리 항목을 하나 쌓는다.
 * - 폰 뒤로가기(popstate)가 그 항목을 지우면 `onBack` 을 부른다.
 * - 돌려주는 함수를 화면 안의 닫기/뒤로 버튼에 달면 `history.go(-n)` 으로
 *   같은 항목을 되돌린다. (항목이 없으면 바로 onBack)
 * - 상태가 바깥 이유(타이머 등)로 닫히면 남은 항목을 조용히 되돌린다.
 * - 컴포넌트가 내려갈 때 겹이 남아 있으면 히스토리 항목까지 되돌려 정리한다.
 */
export function useBackLayer(active: boolean, onBack: () => void): () => void {
  const onBackRef = useRef(onBack)
  onBackRef.current = onBack
  const handleRef = useRef<BackHandle | null>(null)
  const activeRef = useRef(false)

  // 렌더할 때마다 active 와 겹 상태를 맞춘다.
  // (popstate 로 겹이 닫혔는데 onBack 이 흐름 안의 이전 단계로 돌아가 화면이
  //  아직 active 라면, 다시 렌더된 뒤 새 겹을 쌓아 다음 뒤로가기를 이어 준다.)
  useEffect(() => {
    if (active === activeRef.current) return
    if (active) {
      activeRef.current = true
      let handle: BackHandle
      handle = pushBackLayer(() => {
        if (handleRef.current && handleRef.current.hid === handle.hid) {
          handleRef.current = null
          activeRef.current = false
        }
        onBackRef.current()
      })
      handleRef.current = handle
    } else {
      activeRef.current = false
      const handle = handleRef.current
      handleRef.current = null
      if (handle) closeBackLayer(handle)
    }
  })

  // 언마운트: 겹이 남아 있으면 히스토리 항목까지 되돌려 정리한다.
  useEffect(
    () => () => {
      const handle = handleRef.current
      handleRef.current = null
      if (handle) {
        activeRef.current = false
        closeBackLayer(handle)
      }
    },
    [],
  )

  return useCallback(() => {
    const handle = handleRef.current
    if (handle && closeBackLayer(handle)) return
    handleRef.current = null
    activeRef.current = false
    onBackRef.current()
  }, [])
}
