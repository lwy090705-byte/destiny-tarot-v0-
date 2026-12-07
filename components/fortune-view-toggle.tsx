"use client"

/**
 * 사주·운세 화면 맨 꼭대기의 전환 탭 — `오늘 운세 | 2027 신년운세`
 * - 화면 상태는 부모(home-client)가 들고 있고, 이 컴포넌트는 표시만 한다.
 * - 생년월일 입력 카드·저장 목록보다 위에 놓여 화면에 들어오자마자 보인다.
 */

import { useLanguage } from "@/lib/language-context"

export type FortuneView = 'today' | 'year2027'

interface FortuneViewToggleProps {
  view: FortuneView
  onChange: (view: FortuneView) => void
}

export function FortuneViewToggle({ view, onChange }: FortuneViewToggleProps) {
  const { t } = useLanguage()

  return (
    <div
      role="tablist"
      aria-label={t('ny2027.title')}
      className="flex gap-1 rounded-2xl p-1"
      style={{
        background: 'rgba(15,23,52,0.55)',
        border: '1.5px solid rgba(212,175,55,0.42)',
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06)',
        backdropFilter: 'blur(8px)',
      }}
    >
      {(['today', 'year2027'] as const).map((id) => {
        const active = view === id
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(id)}
            className="flex-1 rounded-xl py-2 text-[12.5px] font-bold transition-all active:scale-[0.98]"
            style={{
              background: active
                ? 'linear-gradient(135deg, rgba(251,191,36,0.96) 0%, rgba(217,119,6,0.96) 100%)'
                : 'transparent',
              color: active ? '#1a1206' : '#e6ddf6',
              boxShadow: active
                ? '0 4px 14px rgba(251,191,36,0.35), inset 0 1px 0 rgba(255,255,255,0.35)'
                : 'none',
              border: active ? '1px solid rgba(255,255,255,0.35)' : '1px solid transparent',
              transition: 'background 0.18s, color 0.18s, box-shadow 0.18s',
            }}
          >
            {id === 'today' ? t('ny2027.tab.today') : t('ny2027.tab.year')}
          </button>
        )
      })}
    </div>
  )
}
