import type { Metadata } from 'next'
import FaceReadingApp from '@/components/face-reading/FaceReadingApp'

/**
 * 🔮 AI 관상 (얼굴형 · 오행상) — 미리보기(테스트) 라우트
 *
 * · 진입 → (사진 분석 | 사진 없이 직접 고르기) → 결과 카드
 * · 사진은 기기 안에서만 분석(MediaPipe Face Landmarker, 서버 전송 0)
 * · 결과는 참고용 오락 콘텐츠 — 과학적·의학적 진단이 아니다.
 * 이 기능은 아직 정식 오픈 전 테스트 버전이므로 검색엔진 색인을 막아 둔다.
 */
export const metadata: Metadata = {
  title: 'AI 관상 — 얼굴형·오행상 테스트 | 운명과 타로',
  description:
    '정면 사진 한 장 또는 얼굴 특징 선택으로 얼굴형과 오행상(목·화·토·금·수), 삼정 균형, 재물·연애·대인 운세 지수를 읽어 보는 무료 오락 콘텐츠입니다. 사진은 서버로 전송되지 않고 기기 안에서만 분석됩니다.',
  alternates: { canonical: '/face-reading' },
  robots: { index: false, follow: false },
}

export default function FaceReadingPage() {
  return <FaceReadingApp />
}
