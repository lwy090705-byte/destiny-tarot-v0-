# 공용 마스터 포인트 지급 API 인증 잠금 (P0)

`POST /api/shared/master/grant` 는 Pi App Studio 앱(`destinytarot7161.pinet.com`)이
호출하는 관리자용 포인트 지급 API다. 2026-12-11 이전에는 요청 본문의
`grantedBy` 닉네임만 `profiles`에서 마스터로 확인했기 때문에, **닉네임(“대질주”)만
알면 누구나 포인트를 지급할 수 있었다.** 닉네임은 자격 증명이 아니므로 제거했다.

## 지금의 인증

| 항목 | 내용 |
| --- | --- |
| 헤더 | `x-master-secret: <키>` 또는 `Authorization: Bearer <키>` |
| 키 원본 1순위 | Vercel 환경변수 `ADMIN_MASTER_SECRET` (별칭 `DESTINY_TAROT_MASTER_SECRET`) |
| 키 원본 2순위 | `lib/master-grant-key.ts` 의 SHA-256 지문 (환경변수가 비어 있을 때) |
| 키 보관 | 사용자 vault `DESTINY_TAROT_MASTER_SECRET` (소스·대화에 평문 없음) |
| 실패 응답 | 키 없음/불일치 `401 UNAUTHORIZED`, 키 미설정 `503 MASTER_SECRET_MISSING` |

- 비교는 SHA-256 지문끼리 `timingSafeEqual` 로 한다(길이·시간 차이 노출 없음).
- IP당 1분 10회 인증 실패 제한, 지급은 IP당 1분 20회 제한.
- `grantedBy` 는 이제 **권한이 아니라 기록용 라벨**이다(최대 40자).
- CORS 프리플라이트에 `X-Master-Secret`, `Authorization` 을 허용한다.

## 호출 예시

```bash
curl -X POST https://www.destiny-tarot.kr/api/shared/master/grant \
  -H 'Content-Type: application/json' \
  -H "x-master-secret: $DESTINY_TAROT_MASTER_SECRET" \
  -d '{"grantedBy":"대질주","targetNickname":"닉네임","amount":100,"reason":"이벤트 지급"}'
```

## UI 연결 상태

- **본진(v3.5, www.destiny-tarot.kr) `내 프로필` 마스터 패널**: `/api/operator/grant-points`
  를 쓴다. 검증된 Pi 세션 + 마스터 플래그만 통과하므로 이번 변경과 무관하게 그대로 동작한다.
- **8위 App Studio 앱(`destinytarot7161.pinet.com`) 마스터 패널**: 기존에는
  `/master/grant` 를 닉네임만으로 호출했다. v19 빌드에서 **마스터 키 입력란**을 두고
  `x-master-secret` 헤더로 보내도록 바꿨다(키는 sessionStorage 에만 보관).
  앱스튜디오 코드 업로드는 Pi Desktop 수동 업로드가 필요하다.

## 키 교체

1. `openssl rand -base64 48 | vault add-secret DESTINY_TAROT_MASTER_SECRET` 로 새 키 저장
   (또는 Vercel 에 `ADMIN_MASTER_SECRET` 설정 후 재배포 — 코드 수정 불필요).
2. 지문을 쓰는 경우: `printf '%s' "$DESTINY_TAROT_MASTER_SECRET" | sha256sum` 결과를
   `lib/master-grant-key.ts` 의 `MASTER_GRANT_KEY_SHA256` 에 반영.
3. 앱 마스터 패널에서 새 키를 한 번 입력.
