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
}

interface Window {
  Pi?: PiSDK
}
