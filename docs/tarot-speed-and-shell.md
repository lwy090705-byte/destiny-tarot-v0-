# 『운명과 타로』 속도 개선 + 8위 앱 초경량 셸 (2026-12-13)

작업 브랜치: `perf/tarot-speed` (격리 워크트리 `work-tmp/tarot-speed`, `main`에서 분기)
8위 앱 셸 소스: `work-tmp/tarot-shell` · 결과 zip: `downloads/destiny-tarot-v35-v21-shell.zip`

---

## 1. 본진(www.destiny-tarot.kr) — 첫 화면 JS 1,166KB → 739KB

측정은 같은 워크트리에서 변경 전(`git stash`로 되돌린 `main`)·후를 각각 `next build` →
로컬 `next start` → Playwright(390×844, 모바일 UA)로 했습니다. 스크립트 `work-tmp/tarot-speed/verify_speed.py`.

| 항목 | 변경 전 | 변경 후 |
|---|---|---|
| HTML이 직접 부르는 JS (첫 페인트를 막는 양) | 1,276KB gz (우리 스크립트 1,204KB + 애드센스 71KB) | **501KB gz (우리 스크립트 430KB, -64%)** |
| 첫 화면 전체 JS (자동으로 뜨는 '오늘의 운세' 섹션 포함) | 1,166KB gz | **739KB gz (-37%)** |
| 로컬 FCP (참고용, 로컬은 원래 빠름) | 496ms | **392~468ms** |
| 공지 팝업 | 새로고침마다 다시 뜸 | **버전당 1회** |
| `/api/shared/points` 반복 호출 | 1.3~3.2초 | **3~9ms**(10초 캐시) |

### 1-1. 무엇을 바꿨나

1. **12개 언어팩 지연 로드** — `lib/i18n.ts`, `lib/language-context.tsx`
   - 한국어만 정적 import하고, 나머지 11개는 그 언어를 고를 때 `import()`.
   - `loadLanguagePack(lang)`이 끝난 뒤에 언어를 적용하므로 문구가 비거나 키가 새지 않는다
     (로드 전 `resolveTranslation`은 한국어로 답한다).
   - 언어 선택 미리보기(`language-onboarding-modal`)·`date-selector`·`saju-result`도 같은 규칙으로 맞춤.
2. **홈 계산 섹션 7개 코드 스플리팅** — `components/home-client.tsx`
   - 사주·오늘의 운세·타로·궁합·MBTI·꿈해몽·행운번호를 `next/dynamic`으로. 누른 카테고리만 받는다.
   - 첫 화면은 헤더·카테고리·안내글만 받고, 기본 카테고리(오늘의 운세)는 하이드레이션 뒤에 따로 받는다.
3. **홈 안내글(애드센스용) 문구 분리** — `lib/i18n/editorial/home.ts`(신규), `lib/i18n/editorial/index.ts`
   - 전에는 홈·가이드·타로사전 × 12개국어 36개 파일을 한 번에 import했다.
   - 이제 홈은 `home/*`만, 한국어만 정적. 다른 언어는 선택 시 로드. 서버 HTML의 한국어 본문은 그대로라
     애드센스/SEO 요구(첫 HTML에 실제 본문)는 유지된다.
4. **v3.5 공지 팝업 1회** — `components/announcement-modal.tsx`
   - '다시 보지 않기'가 기본 체크이고, 닫으면 `announcementVersionSeen`에 버전을 저장한다.
   - 새 버전 공지를 올리면 다시 한 번 뜬다(기존 버전 키 방식 그대로).
5. **`/api/shared/points` 최적화** — `app/api/shared/points/route.ts`
   - SQL 함수 `get_shared_points_total`이 있으면 **요청 1회**로 끝난다(SQL: `supabase/shared_points_total.sql`).
   - 아직 없으면 자동 폴백: 정확히 같은 닉네임이면 프로필 조회를 건너뛰고 원장을 한 번에 읽는다.
   - 닉네임별 10초 신선 + 60초 stale-while-revalidate 메모리 캐시. 조회 실패 시 마지막 값을 그대로 준다(0P 덮어쓰기 방지).
   - 응답 모양은 그대로 `{ ok, nickname, exists, points, rows }`.
   - **실측 확인(읽기 전용)**: 파이조아 582P/192행, 대질주 1P/1행 — 운영 API와 같은 값.

### 1-2. 오빠가 한 번 해 줘야 하는 것 (선택)

`/api/shared/points`를 "요청 1회"로 만들려면 Supabase SQL Editor에서
`supabase/shared_points_total.sql`을 한 번 실행해 주세요. (이 프로젝트의 PostgREST는
집계 함수가 막혀 있어 `amount.sum()`으로는 불가능 — `PGRST123`.)
실행하지 않아도 라우트는 폴백으로 정상 동작합니다(캐시 효과는 그대로).

---

## 2. 8위 앱(destinytarot7161.pinet.com) — 초경량 셸

### 2-1. 왜 23~27초였나

App Studio가 이 앱을 v0 **프리뷰(개발형) 빌드**로 서비스합니다. 방문마다 문서 안에 2.8MB 인라인
스크립트, 스크립트 9.4MB, Tailwind를 브라우저에서 컴파일하는 `lightningcss` wasm 11MB,
`esm.v0.app` 모듈 22~23개, `bundle.json` 1.84MB를 받은 **뒤에야** 첫 화면이 그려졌습니다.

### 2-2. 셸의 구조

- 화면은 본진 `www.destiny-tarot.kr`에 그대로 있고, 8위 앱은 **그 화면을 여는 문**만 남긴다.
- `app/layout.tsx`: Tailwind·폰트·프로바이더·`globals.css` 없이 인라인 CSS만(딥 퍼플 + 금색).
- `app/page.tsx`: 서버에서 `?nick=`·`?lang=`을 읽어 링크에 싣고, 버튼은 `<a target="_top">`.
  **자바스크립트 없이도** 탭 한 번으로 최상위 창(파이 브라우저)이 본진으로 이동한다.
- 인라인 스크립트(~1KB): 링크 href 보정 + 최상위 문서로 열렸을 때 자동 이동(`window.top === window`).
- Pi 로그인·결제는 본진에서 이뤄진다(이 앱은 원래 상품 0개라 결제도 본진으로 넘기던 상태).
- `shell=1` 표식: 본진이 "지금 화면이 셸 앱"임을 알아 결제 후 '앱으로 돌아가기'를 앱 주소가 아니라
  **본진 홈(`/`)** 으로 보낸다(셸↔본진 왕복 꼬리표 방지). 뒤로가기 가드도 셸에서는 걸지 않는다.

### 2-3. 실측(로컬, 같은 조건)

| | v20(현재) | v21 셸 |
|---|---|---|
| 첫 HTML | 3.19MB(v0 프리뷰 기준) | **17.2KB** |
| 요청 수 | 77~81개 | **6개** |
| 로컬 FCP | (프리뷰 기준 22.9~26.8초) | **88ms** |
| 자동 이동 | – | 최상위 문서로 열리면 자동, iframe이면 탭 1회 |

PiNet 래퍼 흉내(다른 오리진 iframe)로 확인한 것:
- 사용자 제스처 없는 최상위 이동은 브라우저가 막는다 → 자동 이동은 불가, **탭 1회**가 필요하다.
- 탭하면 최상위 창이 `https://www.destiny-tarot.kr/?from=appstudio&shell=1&skipIntro=1&nick=…&lang=…`로 이동한다(확인됨).
- 최상위 이동이 막히는 환경(래퍼 sandbox 등)이면 1.5초 뒤 같은 iframe 안에서 본진을 연다(안전망).

### 2-4. App Studio 업로드 제약 준수

- zip은 **v20과 엔트리 485개(파일 446 + 디렉터리 39)·순서·ZipInfo 메타데이터가 100% 동일**하고 내용만 바뀌었다.
  (생성: `work-tmp/tarot-shell/make_shell_zip.py` — 기준 zip의 ZipInfo를 그대로 쓰고 바이트만 교체)
- **새 파일 0개**. 쓰지 않는 화면(`app/**/page.tsx` 17개, `app/api/referral/apply-code/route.ts`)은
  파일을 지우지 않고 내용만 비웠다(빈 페이지/410 응답).
- 크기 930,855 bytes (0.888MB, 1MB 미만), `testzip` 무결점.
- 이후에도 **이 zip을 기준으로** 고쳐야 한다(파일 추가·순서 변경 시 `Upload Unsuccessful!`).

### 2-5. 업로드 순서 (집 PC)

1. `downloads/destiny-tarot-v35-v21-shell.zip`을 집 PC 바탕화면으로 전송
   (크롬 원격 파일 전송은 **"업로드가 완료되었습니다" 확인 후** 전송 패널을 닫을 것 — 반쯤 복사되면 같은 오류가 난다).
2. Pi Desktop → App Studio → `Destiny & tarot`(Mainnet / Published / `destinytarot7161.pinet.com`)
   → Manage → **Upload App Code** → 위 zip 선택.
3. `Upload Successful!` 확인. Balance 1 Pi·`Delete App`은 건드리지 않는다.
4. 반영 후 실서버에서: 앱을 열면 금색 버튼 화면 → 탭 → 본진이 열리는지, 결제 화면에서
   '앱으로 돌아가기'가 본진 홈으로 가는지 확인.

---

## 3. 남은 위험 / 확인할 것

1. **탭 1회가 필요하다.** 브라우저 보안(제스처 없는 최상위 이동 금지) 때문이고, PiNet 래퍼 iframe에서 실측으로 확인했다.
   탭 없이 자동으로 열리게 하려면 본진을 iframe 안에 넣는 방법뿐인데, Pi 로그인·결제가 iframe에서 깨질 위험이 커서 택하지 않았다.
2. **앱 자체 화면이 사라진다.** 지난 v20까지 앱 안에 있던 커뮤니티·포인트·행운번호 화면은 이제 본진 화면을 쓴다.
   기기 로컬 포인트(`appstudio-db-v1`)는 더 이상 앱 화면에 나오지 않는다(본진 원장을 쓴다).
3. **App Studio가 셸도 프리뷰 빌드로 서비스하는지**는 업로드 뒤에만 확인할 수 있다.
   그래도 이번엔 Tailwind·wasm·esm.v0.app 의존 모듈이 없어 문서·스크립트가 크게 줄어든다(로컬 17KB/6요청).
4. 본진 쪽 `?nick=`은 결제 화면 복귀용으로만 쓰이고, 본진이 그 닉네임을 자동으로 계정에 저장하지는 않는다(기존과 같음).
