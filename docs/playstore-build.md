# Google Play(Play 스토어) 빌드 — Pi 제거판

Pi 앱 본진(`www.destiny-tarot.kr`, v3.5)과 **같은 코드**에서 Pi를 끄고
Google Play 인앱 결제 + AdMob 광고로 동작하는 빌드를 만든다.
Pi 빌드의 동작은 건드리지 않는다.

- 브랜치: `feat/playstore-no-pi`
- 작업 위치: `work-tmp/destiny-tarot-playstore`
- 기준 커밋: `main` (`f2041fb`)

## 1. 빌드

```bash
# .env.local (Vercel과 같은 값) + 아래 플랫폼 값
NEXT_PUBLIC_PLATFORM=playstore

npm run build   # = next build
```

> 메모리·스레드가 작은 검수 환경(4GB/스레드 256)에서는 아래처럼 낮춰 빌드한다.
> ```bash
> NODE_OPTIONS="--max-old-space-size=2048 --max-semi-space-size=32" \
> RAYON_NUM_THREADS=1 TOKIO_WORKER_THREADS=1 UV_THREADPOOL_SIZE=2 \
> NEXT_PUBLIC_PLATFORM=playstore npm run build
> ```

| 환경변수 | 값 | 설명 |
|---|---|---|
| `NEXT_PUBLIC_PLATFORM` | `playstore` | 이 값이 없거나 `pi`면 기존 Pi 빌드 그대로 |
| `NEXT_PUBLIC_PLAYSTORE_WEB_ORIGIN` | `https://www.destiny-tarot.kr` | 초대 링크·딥링크 기본 주소 |
| `NEXT_PUBLIC_ANDROID_PACKAGE_NAME` | `com.appworksstudio.destinytarot` | Play 결제 검증·딥링크에 쓰는 패키지 이름 |
| `NEXT_PUBLIC_ADMOB_<PLACEMENT>` | `ca-app-pub-…/…` | 자리별 AdMob 광고 단위 ID (없으면 Android 기본값) |
| `PLAY_BILLING_ENABLED` | `true` | 서버 영수증 확인 켜기 (Play Console 준비 후) |
| `GOOGLE_PLAY_SERVICE_ACCOUNT_JSON` | 서비스 계정 JSON | androidpublisher API 호출용 |
| `PLAY_BILLING_GRANT` | `on` | (아직 미구현) 확인 후 지급을 켜는 스위치 |

## 2. 플랫폼 스위치

`lib/platform.ts`

```ts
export const IS_PLAYSTORE = process.env.NEXT_PUBLIC_PLATFORM === 'playstore'
```

`NEXT_PUBLIC_` 값이라 클라이언트 번들에 인라인되고, 빌드 시 상수로 접힌다.
그래서 Play 빌드에서는 Pi SDK 로더·Pi 결제 모달이 **번들에서도 호출되지 않는다**.

## 3. Pi를 끈 지점 (Play 빌드)

| 영역 | 파일 | Play 빌드 동작 |
|---|---|---|
| Pi SDK 로드·`Pi.init`·`Pi.authenticate` | `lib/pi-client.ts` | 호출 없음 (`PiAuthProvider`가 즉시 `unauthenticated`) |
| 부팅 세션 조회 `/api/pi/auth` | `lib/pi-auth-context.tsx` | 요청 없음 |
| 서버 Pi 결제 API | `app/api/pi/*`, `app/api/profile/link-pi` | `503 PI_DISABLED` (`lib/pi-disabled-guard.ts`) |
| 헤더 로그인 캡슐 | `components/header.tsx` | `π @user` 대신 닉네임 칩 → `/user-profile` |
| 프리미엄 결제 | `app/premium/page.tsx` | Pi 결제 모달 대신 Google Play 결제 시트 |
| 포인트 충전 | `app/points-shop/page.tsx` | `PointsShopPlaystore` (Play 소모품 + 광고 보상) |
| 포인트 부족 모달 | `components/points-insufficient-modal.tsx` | "Google Play로 충전" → `/points-shop` |
| 후원(도네이션) | `app/support/page.tsx` | 결제 UI 숨김, 이메일 문의만 |
| 하단 탭 "후원" | `components/bottom-nav.tsx` | "충전"(포인트) 탭으로 교체 |
| 약관 7조·결제 안내·FAQ | `lib/i18n/playstore-i18n.ts` | Google Play 결제 문구로 덮어씀 (17개국어) |
| v3.5 팝업·이용방법·광고 협찬 안내 | `lib/i18n/playstore-i18n.ts` | Test-Pi 문구 → Google Play 문구 (17개국어) |
| 홈 읽을거리 FAQ | `lib/i18n/editorial/playstore.ts` | Pi 언급 답변만 Play 문구로 교체 |
| 개인정보처리방침 | `app/privacy/page.tsx` | 수집 항목·위탁사·광고(AdMob)·영문 요약 교체 |
| 파트너/제휴 문의 | `app/partner`, `app/business` | "Pi Network 관련" 항목 숨김 |
| 공지사항 안내문 | `app/announcements/page.tsx` | Pi 네트워크 → Google Play 정책 |
| 광고 협찬 등록 | `app/ad-sponsor/register/page.tsx` | 가격 "10/30 파이" → "무료" |
| 애드센스 스크립트 | `app/layout.tsx` | Play 빌드에서는 넣지 않음(앱은 AdMob) |
| 추천(초대) 링크 | `lib/referral-invite.ts` | `*.pinet.com` 대신 `www.destiny-tarot.kr/share` |
| 커뮤니티 운영자 확인 | `lib/use-master-access.ts` | Pi 세션 조회 생략 |
| 커뮤니티 신고·차단(UGC) 문구 | `lib/i18n/community-ugc-i18n.ts` (+`-new-langs.ts`) | 17개국어 |
| 커뮤니티 씨앗 글 | `lib/community-playstore-seed-posts.ts` | 17개국어 |

## 4. 로그인/프로필 (Pi 없이)

- 계정은 **기기 닉네임 + Supabase `profiles` 행**이다. `pi_uid`는 필수가 아니다.
- 기존 Pi 사용자의 `profiles.pi_uid`·포인트·프리미엄 행은 **건드리지 않는다**.
  Play 빌드는 `pi_uid`를 읽지도 쓰지도 않으므로 기존 사용자에게 영향이 없다.
- 닉네임만 저장하면 포인트/프리미엄이 기기 간에 이어진다(기존 `points-context`/`premium-context` 그대로).
- 커뮤니티 글쓰기·댓글·좋아요는 `/api/shared/*`(서비스 롤)라 Pi 없이 동작한다.
  단, **본인 글 삭제**는 현재 `Pi 세션` 기반(`/api/community/post-mutate`)이라
  Play 빌드에서는 삭제가 막힌다 → 아래 "남은 일".

## 5. Google Play 인앱 결제 (Billing)

카탈로그: `lib/play-billing.ts` (Play Console에 만들 상품 ID와 1:1)

| 상품 ID | 종류 | 내용 | 제안가(KRW/USD) |
|---|---|---|---|
| `premium_monthly` | 구독 | 프리미엄 1개월 | ₩4,900 / $3.99 |
| `premium_quarterly` | 구독 | 프리미엄 3개월 | ₩11,900 / $9.99 |
| `premium_yearly` | 구독 | 프리미엄 12개월 | ₩39,000 / $29.99 |
| `points_100` | 소모품 | 100P | ₩1,200 / $0.99 |
| `points_300` | 소모품 | 300P (+30P) | ₩3,300 / $2.99 |
| `points_600` | 소모품 | 600P (+90P) | ₩6,600 / $5.99 |
| `points_1200` | 소모품 | 1,200P (+300P) | ₩12,000 / $10.99 |

- 화면 표시가는 **Play Console이 정한 값(`getProducts`)이 우선**이고, 없을 때만 위 제안가를 보여 준다.
- 결제 흐름: `purchase()` → 서버 `POST /api/play/billing/verify` → `finishTransaction()` → 화면 갱신.
- 웹(브라우저)에서는 결제 다리가 없으므로 버튼이 잠기고 "Google Play 앱에서 열립니다"를 보여 준다.
  가짜 구매 성공은 만들지 않는다.
- 서버 확인(`app/api/play/billing/verify/route.ts`)은 **확인만** 하고 지급은 하지 않는다.
  Play Console 상품·서비스 계정이 준비되면 `GRANT HOOK` 자리에 지급을 붙이고 `PLAY_BILLING_GRANT=on`으로 켠다.

### Android 껍데기가 구현할 다리 (버전 1)

```js
window.PlayBillingBridge = {
  version: 1,
  getProducts(ids),   // → [{ productId, priceText, currencyCode, title? }]
  purchase(productId),// → { status: 'purchased'|'pending'|'cancelled'|'unavailable'|'failed',
                      //    purchaseToken?, orderId?, message? }
  finishTransaction({ productId, purchaseToken, consume }),
}
```

## 6. AdMob 광고

`lib/admob.ts` + `components/ad-slot.tsx`

```js
window.AdMobBridge = {
  version: 1,
  showBanner({ placement, adUnitId }),
  hideBanner(),
  showInterstitial({ placement, adUnitId }),        // → { shown, reason? }
  showRewarded({ placement, adUnitId }),            // → { status: 'rewarded'|'dismissed'|'unavailable'|'failed' }
}
```

- 배너 자리: `home_bottom`, `community_list`, `points_shop`
- 전면 광고: `tarot_result`, `saju_result` (세션당 1회)
- 보상형: `points_shop` (+20P)
- 다리가 없으면 배너 자리는 점선 "광고 영역" 표시, 보상형은 5초 미리보기 모달(웹 검수용).
- 광고 단위 ID는 `NEXT_PUBLIC_ADMOB_<PLACEMENT>` 로 넣는다.

## 7. 남은 일 (오빠/콘솔 작업)

1. **Google Play Console**: 앱 생성, 상품 7개 등록(위 표), 결제 프로필(merchant) 등록.
2. **AdMob**: 앱 등록, 광고 단위 6개 발급 → `NEXT_PUBLIC_ADMOB_*` 값 채우기.
3. **서비스 계정**: Google Cloud에서 androidpublisher 권한 서비스 계정 → JSON을
   `GOOGLE_PLAY_SERVICE_ACCOUNT_JSON`에 넣고 `PLAY_BILLING_ENABLED=true`.
4. **지급 훅**: `/api/play/billing/verify`의 `GRANT HOOK`에 포인트/프리미엄 지급 연결.
5. **본인 글 삭제**: Play 빌드용 삭제 토큰(`/api/shared/community/delete`) 흐름 연결.
6. **TWA/Capacitor 껍데기**: `startUrl`을 Play 빌드 배포 주소로, `PlayBillingBridge`·`AdMobBridge` 주입.
7. D-U-N-S·법인 계정은 기존 계획대로(무료 D&B 창구).

## 8. Android 껍데기 · `.aab` 빌드 (2026-12-18)

- 프로젝트: `repos/destiny-tarot-android/` (별도 저장소, Kotlin + Gradle, WebView 껍데기)
- 패키지: `com.appworksstudio.destinytarot` · 버전 `1.0.0 (1)` · minSdk 24 / targetSdk 35
- 껍데기가 주입하는 브리지: `window.PlayBillingBridge`(Billing Library 7.1.1), `window.AdMobBridge`(Mobile Ads SDK 23.6.0 + UMP 3.1.0)
- 웹 자산: `app/manifest.ts` → `/manifest.webmanifest`, `public/icons/icon-192.png` · `icon-512.png` · `icon-512-maskable.png`, `public/.well-known/assetlinks.json`
- `assetlinks.json`의 지문은 현재 업로드 키스토어(`upload-keystore.jks`)의 SHA-256 이다. 첫 `.aab` 업로드 후 Play 앱 서명 키 지문을 Play Console에서 확인해 함께 추가한다(WebView 껍데기라 필수는 아니지만 기록용).
- 출시 전 환경변수: `NEXT_PUBLIC_PLATFORM=playstore`, `NEXT_PUBLIC_ANDROID_PACKAGE_NAME=com.appworksstudio.destinytarot`, `NEXT_PUBLIC_ADMOB_<PLACEMENT>`(실제 광고 단위), `PLAY_BILLING_ENABLED=true` + `GOOGLE_PLAY_SERVICE_ACCOUNT_JSON`(지급 훅 구현 후).
