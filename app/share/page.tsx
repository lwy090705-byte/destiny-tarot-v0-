import type { Metadata } from 'next'
import { ShareInviteView } from './share-invite-view'
import { PUBLIC_SITE_ORIGIN, SHARE_OG_IMAGE, SITE_NAME } from '@/lib/seo'

const SHARE_PAGE_TITLE = '친구 초대 - 추천코드로 포인트 받기 | 운명과 타로'
const SHARE_PAGE_DESCRIPTION =
  '운명과 타로에서 친구를 초대하고 추천코드를 입력하면 포인트와 프리미엄 혜택을 받을 수 있어요. 타로 카드, 사주팔자, 궁합, 오늘의 운세·꿈해몽·MBTI를 한 곳에서 확인해 보세요.'

// 카카오톡·SNS 링크 미리보기: 하위 페이지가 openGraph 를 선언하면 layout.tsx 의
// openGraph.images 가 덮어써지므로, 이 페이지도 배너·트위터 카드를 직접 지정한다.
export const metadata: Metadata = {
  title: SHARE_PAGE_TITLE,
  description: SHARE_PAGE_DESCRIPTION,
  openGraph: {
    type: 'website',
    url: `${PUBLIC_SITE_ORIGIN}/share`,
    siteName: SITE_NAME,
    title: SHARE_PAGE_TITLE,
    description: SHARE_PAGE_DESCRIPTION,
    locale: 'ko_KR',
    images: [SHARE_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: SHARE_PAGE_TITLE,
    description: SHARE_PAGE_DESCRIPTION,
    images: [SHARE_OG_IMAGE],
  },
}

export default function SharePage() {
  return <ShareInviteView />
}
