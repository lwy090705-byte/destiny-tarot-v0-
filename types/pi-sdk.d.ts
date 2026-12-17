/** Pi Platform foundation SDK (https://sdk.minepi.com/pi-sdk.js) */
interface PiAuthUser {
  uid: string
  username?: string
}

interface PiAuthResult {
  accessToken: string
  user: PiAuthUser
}

type PiScope = 'username' | 'payments' | 'wallet_address'

interface PiInitOptions {
  version: string
  sandbox?: boolean
}

interface PiPaymentStatus {
  developer_approved?: boolean
  transaction_verified?: boolean
  developer_completed?: boolean
  cancelled?: boolean
  user_cancelled?: boolean
}

interface PiPaymentTransaction {
  txid: string
  verified?: boolean
  _link?: string
}

/** PaymentDTO passed to onIncompletePaymentFound / onError. */
interface PiIncompletePayment {
  identifier: string
  user_uid?: string
  amount?: number
  memo?: string
  metadata?: Record<string, unknown> | string | null
  from_address?: string
  to_address?: string
  direction?: 'user_to_app' | 'app_to_user'
  created_at?: string
  network?: 'Pi Network' | 'Pi Testnet' | string
  status?: PiPaymentStatus
  transaction?: PiPaymentTransaction | null
}

interface PiPaymentData {
  amount: number
  memo: string
  metadata: Record<string, unknown>
}

interface PiPaymentCallbacks {
  onReadyForServerApproval: (paymentId: string) => void
  onReadyForServerCompletion: (paymentId: string, txid: string) => void
  onCancel: (paymentId: string) => void
  onError: (error: Error, payment?: PiIncompletePayment) => void
}

interface PiSDK {
  init(options: PiInitOptions): Promise<void>
  authenticate(
    scopes: PiScope[],
    onIncompletePaymentFound: (payment: PiIncompletePayment) => void
  ): Promise<PiAuthResult>
  createPayment(paymentData: PiPaymentData, callbacks: PiPaymentCallbacks): void
  /** Pi Browser 빌드별 네이티브 기능 목록(`ad_network` 포함 여부로 광고 지원을 판단). */
  nativeFeaturesList?(): Promise<PiNativeFeature[]>
  /** Pi Developer Ad Network — 광고 모듈(구버전 Pi Browser 에는 없을 수 있다). */
  Ads?: PiAdsSDK
}

/** `Pi.nativeFeaturesList()` 원소. 광고는 `ad_network` 가 있어야 한다. */
type PiNativeFeature = 'inline_media' | 'request_permission' | 'ad_network'

type PiAdType = 'interstitial' | 'rewarded'

/** `isAdReady` — 공식 문서는 `{ type, ready }`, 일부 빌드는 boolean 을 돌려준다. */
interface PiAdsReadyResponse {
  type: PiAdType
  ready: boolean
}

/** `requestAd` — 결과 문자열은 `AD_LOADED | AD_FAILED_TO_LOAD | AD_NOT_AVAILABLE`. */
interface PiAdsRequestResponse {
  type: PiAdType
  result: 'AD_LOADED' | 'AD_FAILED_TO_LOAD' | 'AD_NOT_AVAILABLE' | string
}

/** `showAd` — rewarded 는 `AD_REWARDED` 일 때만 보상 대상이고 `adId` 가 함께 온다. */
interface PiAdsShowResponse {
  type: PiAdType
  result:
    | 'AD_REWARDED'
    | 'AD_CLOSED'
    | 'AD_DISPLAY_ERROR'
    | 'AD_NETWORK_ERROR'
    | 'AD_NOT_AVAILABLE'
    | 'ADS_NOT_SUPPORTED'
    | 'USER_UNAUTHENTICATED'
    | string
  adId?: string
}

interface PiAdsSDK {
  isAdReady(type: PiAdType): Promise<PiAdsReadyResponse | boolean>
  requestAd(type: PiAdType): Promise<PiAdsRequestResponse | string>
  showAd(type: PiAdType): Promise<PiAdsShowResponse>
}

interface Window {
  Pi?: PiSDK
}
