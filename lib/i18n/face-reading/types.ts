import type {
  ElementKey,
  SubtypeKey,
  FaceShapeKey,
  EyeKey,
  NoseKey,
  JawKey,
} from '@/lib/face-reading'

/**
 * 🔮 AI 관상 (Face Reading) — 17개국어 문구 타입.
 *
 * Record<Language, FaceReadingCopy> 로 묶기 때문에 언어 하나라도 키가 빠지거나
 * 빈 문자열이면 `tsc --noEmit` 에서 바로 걸린다(영어 fallback·하드코딩 한글 0).
 * `{el}`, `{score}`, `{n}`, `{hanja}` 는 UI에서 값으로 치환한다.
 */
export interface FaceReadingCopy {
  meta: {
    back: string
    share: string
  }
  entry: {
    title: string
    subtitle: string
    heroEyebrow: string
    heroTitle1: string
    heroTitle2: string
    heroSub: string
    chipFast: string
    chipPoints: string
    privacy1: string
    privacy2: string
    privacy3: string
    camBtn: string
    pickBtn: string
    actionNote: string
    manualBtn: string
    manualNote: string
    sectionTitle: string
    cardFaceT: string
    cardFaceD: string
    cardElemT: string
    cardElemD: string
    cardBalanceT: string
    cardBalanceD: string
    cardFortuneT: string
    cardFortuneD: string
    disclaimer: string
  }
  scanning: {
    barTitle: string
    headTitle: string
    headSub: string
    hudLeft: string
    hudRight: string
    beamTag: string
    pgTitle: string
    pgCount: string
    stepFace: string
    stepElem: string
    stepSam: string
    privacy1: string
    privacy2: string
    cancel: string
    stageLoad: string
    stageFind: string
    stageMeasure: string
    errCdnTitle: string
    errCdnBody: string
    errNoFaceTitle: string
    errNoFaceBody: string
    errImageTitle: string
    errImageBody: string
    toManual: string
    retry: string
    otherPhoto: string
  }
  manual: {
    barTitle: string
    headTitle: string
    headSub: string
    groupFace: string
    groupEyes: string
    groupNose: string
    groupJaw: string
    face: Record<FaceShapeKey, string>
    eyes: Record<EyeKey, string>
    nose: Record<NoseKey, string>
    jaw: Record<JawKey, string>
    submit: string
    privacy: string
    needAll: string
  }
  result: {
    barTitle: string
    eyebrow: string
    typeTag: string
    balanceTitle: string
    balanceBest: string
    samTitle: string
    samBadge: string
    upper: string
    middle: string
    lower: string
    upperSub: string
    middleSub: string
    lowerSub: string
    fortuneTitle: string
    fortuneSub: string
    wealth: string
    love: string
    social: string
    readingTitle: string
    adviceTitle: string
    pointsUnit: string
    measureTitle: string
    mFaceRatio: string
    mEyeGap: string
    mEyeTilt: string
    mNose: string
    mJaw: string
    sourcePhoto: string
    sourceManual: string
    entertainment: string
    againBtn: string
    shareBtn: string
    homeBtn: string
    footnote: string
  }
  elements: Record<ElementKey, { title: string; short: string }>
  subtypes: Record<
    SubtypeKey,
    {
      name: string
      tagline: string
      chips: [string, string, string]
      reading: string
      advice: string
    }
  >
  fortunes: Record<ElementKey, { wealth: string; love: string; social: string }>
  camera: {
    title: string
    subtitle: string
    shutter: string
    switchCam: string
    album: string
    starting: string
    privacy: string
    errDeniedTitle: string
    errDeniedBody: string
    errNoDeviceTitle: string
    errNoDeviceBody: string
    errBusyTitle: string
    errBusyBody: string
    errUnsupportedTitle: string
    errUnsupportedBody: string
    nativeCam: string
  }
  share: {
    modalTitle: string
    preparing: string
    savePng: string
    openPage: string
    copyLink: string
    shareNative: string
    close: string
    copied: string
    uploadError: string
    saveHint: string
    cardTitle: string
    cardFooter: string
    errorBuild: string
  }
}

/** `{key}` 자리를 값으로 바꾼다. */
export function fillTemplate(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (m, k: string) =>
    Object.prototype.hasOwnProperty.call(vars, k) ? String(vars[k]) : m,
  )
}
