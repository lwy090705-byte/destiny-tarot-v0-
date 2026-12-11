import type { DreamEntry, DreamPolarity, DreamTheme } from './dream-types'

/** /dreams 공개 사전에서 쓰는 한국어 안내 문구. */

export const DREAM_THEME_META: Record<
  DreamTheme,
  { label: string; slug: string; description: string; guide: string }
> = {
  animal: {
    label: '동물',
    slug: 'animal',
    description: '동물·곤충·상상의 짐승이 나오는 꿈',
    guide:
      '동물은 본능과 감정, 사람 사이의 관계를 상징합니다. 동물의 크기와 태도, 다가오는지 도망치는지에 따라 해석이 달라지며, 같은 동물이라도 집 안에서 만나는지 야외에서 만나는지에 따라 기운이 다르게 읽힙니다.',
  },
  wealth: {
    label: '재물',
    slug: 'wealth',
    description: '돈·보석·복권·물건이 나오는 꿈',
    guide:
      '재물이 나오는 꿈은 실제 돈의 흐름뿐 아니라 자신의 가치와 안전감을 비추기도 합니다. 돈을 얻는 장면은 기회가 가까워졌다는 신호로, 돈을 잃는 장면은 지출 구조를 점검하라는 신호로 읽습니다.',
  },
  nature: {
    label: '자연',
    slug: 'nature',
    description: '물·불·하늘·날씨가 나오는 꿈',
    guide:
      '자연 현상은 감정의 크기와 흐름을 그대로 보여 줍니다. 맑은 물과 고요한 하늘은 안정을, 폭우와 불은 억눌린 감정과 변화의 압력을 뜻합니다. 날씨가 변하는 장면은 상황이 전환되는 시점을 알려 줍니다.',
  },
  people: {
    label: '사람',
    slug: 'people',
    description: '가족·연인·지인·낯선 사람이 나오는 꿈',
    guide:
      '사람이 나오는 꿈은 그 사람 자체보다 그 사람이 내게 어떤 감정을 일으키는지를 봅니다. 이미 떠난 사람이나 만난 적 없는 사람이 나온다면, 그 인물이 상징하는 내면의 목소리일 수 있습니다.',
  },
  situation: {
    label: '상황',
    slug: 'situation',
    description: '시험·이사·사고·싸움 같은 사건의 꿈',
    guide:
      '사건이 중심인 꿈은 현실에서 겪는 압박과 선택을 반영합니다. 쫓기거나 떨어지는 꿈은 통제감의 상실을, 시험이나 발표를 앞둔 꿈은 평가에 대한 긴장을 보여 줍니다. 결말보다 꿈속에서 느낀 감정이 핵심입니다.',
  },
  place: {
    label: '장소',
    slug: 'place',
    description: '집·학교·바다·산·길이 나오는 꿈',
    guide:
      '장소는 현재의 생활 기반과 심리적 안전감을 나타냅니다. 익숙한 집은 나의 중심을, 낯선 길은 아직 정해지지 않은 선택지를 뜻합니다. 문이나 계단이 나오면 다음 단계로 넘어가는 전환점으로 읽습니다.',
  },
}

export const DREAM_POLARITY_META: Record<
  DreamPolarity,
  { label: string; tone: 'lucky' | 'caution' | 'warning' | 'psych'; heading: string; read: string; caution: string }
> = {
  lucky: {
    label: '길몽',
    tone: 'lucky',
    heading: '길몽 포인트',
    read:
      '길몽으로 분류되는 꿈입니다. 기다리던 일이 풀리거나 뜻밖의 도움이 들어오는 흐름으로 읽습니다. 꿈에서 느낀 편안함과 설렘이 클수록 현실에서도 마음의 여유가 생기고 있다는 신호입니다.',
    caution:
      '다만 좋은 기운에 들떠 충동 지출이나 무리한 약속을 늘리면 흐름이 흐려질 수 있습니다. 기회를 붙잡는 일은 결국 작은 실행에서 시작됩니다.',
  },
  ominous: {
    label: '흉몽',
    tone: 'caution',
    heading: '흉몽 포인트',
    read:
      '흉몽으로 분류되지만, 나쁜 일을 단정하기보다 몸과 마음이 쌓아 둔 긴장을 꿈이 대신 보여 준 경우가 많습니다. 최근의 피로와 걱정이 꿈의 장면으로 올라왔다면, 지금 필요한 것은 경고에 대한 두려움이 아니라 회복입니다.',
    caution:
      '잠과 식사, 사람과의 관계에서 무리하지 않았는지 돌아보세요. 걱정이 커질 때일수록 추측보다 사실을 확인하고, 결정은 하루 뒤로 미루는 편이 안전합니다.',
  },
  warning: {
    label: '경고·예지',
    tone: 'warning',
    heading: '경고·예지 포인트',
    read:
      '경고·예지의 성격을 가진 꿈입니다. 앞으로의 선택에서 한 번 더 확인하라는 신호로 읽습니다. 미리 알아차린 마음이 있기에 꿈이 장면을 만들어 냈다고 보는 해석입니다.',
    caution:
      '돈이 오가는 일, 계약, 사람과의 약속에서 서두르지 말고 조건을 확인하세요. 특히 말로만 정한 약속은 문서나 메시지로 남겨 두면 오해를 줄일 수 있습니다.',
  },
  psych: {
    label: '심리몽',
    tone: 'psych',
    heading: '심리몽 포인트',
    read:
      '겉으로 드러나지 않은 마음의 상태를 비추는 심리몽입니다. 현실의 사건을 예고하기보다 지금 내가 무엇을 느끼고 있는지 알려 주는 쪽에 가깝습니다.',
    caution:
      '감정을 억누르기보다 안전한 방식으로 표현해 보세요. 짧게 적어 두거나 믿을 만한 사람과 이야기하는 것만으로도 꿈이 반복되는 빈도가 줄어듭니다.',
  },
}

export function dreamPath(id: string): string {
  return `/dreams/${id}`
}

/** 상세 페이지 하단 FAQ — 제목과 기운에 맞춰 문장을 조립한다. */
export function buildDreamFaq(entry: DreamEntry): { question: string; answer: string }[] {
  const polarity = DREAM_POLARITY_META[entry.polarity]
  const theme = DREAM_THEME_META[entry.theme]
  const keywords = entry.keywords.slice(0, 4).join(', ')

  return [
    {
      question: `‘${entry.title}’은 어떤 꿈인가요?`,
      answer: `‘${entry.summary}’라고 요약되는 꿈으로, ${polarity.label}으로 분류합니다. ${entry.why}`,
    },
    {
      question: `‘${entry.title}’을 꾼 뒤에는 무엇을 확인하면 좋나요?`,
      answer: `${entry.advice} ${polarity.caution}`,
    },
    {
      question: `이 꿈과 관련된 키워드는 무엇인가요?`,
      answer: `${keywords} 등이 함께 걸립니다. ${theme.label} 주제의 꿈으로, ${theme.description}에서 나타나는 상징을 함께 읽으면 해석이 구체해집니다.`,
    },
  ]
}

/** 길몽·흉몽 배지 색상. */
export const DREAM_POLARITY_BADGE: Record<DreamPolarity, { background: string; color: string; border: string }> = {
  lucky: { background: '#fef7e0', color: '#8a6c00', border: '1px solid #ecd9a3' },
  ominous: { background: '#fff1f2', color: '#9f1239', border: '1px solid #f3c7cd' },
  warning: { background: '#fff7ed', color: '#9a3412', border: '1px solid #f3d3c4' },
  psych: { background: '#eef2ff', color: '#3730a3', border: '1px solid #c7d2fe' },
}
