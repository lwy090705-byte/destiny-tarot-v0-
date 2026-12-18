import type { Metadata } from 'next'
import { ShareInviteView } from '../share-invite-view'
import { normalizeShareReferralCode } from '@/lib/referral-invite'
import { REFEREE_REWARD_POINTS } from '@/lib/referral-constants'
import { PUBLIC_SITE_ORIGIN, SHARE_OG_IMAGE, SITE_NAME } from '@/lib/seo'

type PageProps = {
  params: Promise<{ code: string }>
}

const SHARE_PAGE_TITLE = '친구 초대 - 추천코드로 포인트 받기 | 운명과 타로'
const SHARE_PAGE_DESCRIPTION =
  '운명과 타로에서 친구를 초대하고 추천코드를 입력하면 포인트와 프리미엄 혜택을 받을 수 있어요. 타로 카드, 사주팔자, 궁합, 오늘의 운세·꿈해몽·MBTI를 한 곳에서 확인해 보세요.'

function decodeSegment(raw: string): string {
  try {
    return decodeURIComponent(raw)
  } catch {
    // 잘못된 % 인코딩은 그대로 둔다(추천코드 형식 검사에서 걸러진다).
    return raw
  }
}

function buildShareMetadata(referralCode: string | null): Metadata {
  // 유효한 추천코드(영문 대문자·숫자 6자리)일 때만 초대 문구에 코드를 넣는다.
  // 그 밖의 임의 경로 값은 링크 미리보기에 싣지 않고 기본 초대 문구를 쓴다.
  const title = referralCode
    ? `친구 초대 - 추천코드 ${referralCode} | 운명과 타로`
    : SHARE_PAGE_TITLE
  const description = referralCode
    ? `추천코드 ${referralCode}를 입력하면 +${REFEREE_REWARD_POINTS}P를 드려요. 타로 카드, 사주팔자, 궁합, 오늘의 운세·꿈해몽·MBTI를 운명과 타로에서 확인해 보세요.`
    : SHARE_PAGE_DESCRIPTION

  return {
    title,
    description,
    openGraph: {
      type: 'website',
      url: referralCode
        ? `${PUBLIC_SITE_ORIGIN}/share/${referralCode}`
        : `${PUBLIC_SITE_ORIGIN}/share`,
      siteName: SITE_NAME,
      title,
      description,
      locale: 'ko_KR',
      images: [SHARE_OG_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [SHARE_OG_IMAGE],
    },
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { code } = await params
  const referralCode = normalizeShareReferralCode(decodeSegment(code))
  return buildShareMetadata(referralCode)
}

export default async function ShareWithCodePage({ params }: PageProps) {
  const { code } = await params
  const pathReferralSegment = decodeSegment(code)
  return <ShareInviteView pathReferralSegment={pathReferralSegment} />
}
