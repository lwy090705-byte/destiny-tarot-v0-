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
    /** 얼굴 미인식 오류에서 카메라를 다시 여는 버튼 */
    retake: string
    /** 얼굴 미인식 원인 안내 — 너무 어두움 / 흔들림 / 얼굴이 작음 */
    tipDark: string
    tipBlur: string
    tipClose: string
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

/**
 * 🌟 결과 리포트 프리미엄 확장 문구(17개국어).
 * 기존 `FaceReadingCopy`(짧은 문구 — 공유 카드·헤더용)는 그대로 두고,
 * 결과 화면의 깊은 해석은 이 `rich` 묶음에서 가져온다.
 */
export interface FaceRichCopy {
  result: {
    samReadTitle: string
    fortuneTipLabel: string
    strengthLabel: string
    growthLabel: string
    workStyleLabel: string
    adviceTitle: string
  }
  /** 삼정 비율에 따른 초·중·말년 흐름 해석 (균형 포함 4가지) */
  samjeongRead: Record<'upper' | 'middle' | 'lower' | 'balanced', string>
  /** 세부 타입 10종 — 4~5문장 성향 + 강점·보완점·일 스타일 + 조언 + 실천 팁 3가지 */
  subtypes: Record<
    SubtypeKey,
    {
      reading: string
      strength: string
      growth: string
      workStyle: string
      advice: string
      tips: [string, string, string]
    }
  >
  /** 2027 정미년 운세 — 2~3문장 흐름 + 활용 포인트 */
  fortunes: Record<ElementKey, { wealth: string; wealthTip: string; love: string; loveTip: string; social: string; socialTip: string }>
  /** 사진 모드 측정값 5부위 × 3구간 관상 해석 ([낮음/좁음/짧음, 균형, 높음/넓음/김]) */
  measureRead: {
    faceRatio: [string, string, string]
    eyeGap: [string, string, string]
    eyeTilt: [string, string, string]
    nose: [string, string, string]
    jaw: [string, string, string]
  }
}

/** 결과 화면이 쓰는 전체 문구 — 기존 문구 + rich 확장 */
export type FaceReadingFullCopy = FaceReadingCopy & { rich: FaceRichCopy }

/** `{key}` 자리를 값으로 바꾼다. */
export function fillTemplate(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (m, k: string) =>
    Object.prototype.hasOwnProperty.call(vars, k) ? String(vars[k]) : m,
  )
}
