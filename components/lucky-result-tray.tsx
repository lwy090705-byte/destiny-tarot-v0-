"use client"

/**
 * 결과 트레이 — 방송 스튜디오의 "당첨 번호" 다크 글래스 트레이.
 *
 * 황금 이중 테두리 + 월계관 장식 + 유리 반사. 공이 하나씩 나올 때마다
 * 그 자리에서 황금빛 파동(burst)이 번지고, 공이 탄성 있게 튕겨 안착합니다.
 * 모든 공이 나오면 트레이 위에 "행운을 빕니다!" 황금 리본 배너가 떠오릅니다.
 */

import type { ReactNode } from 'react'
import { LottoBall } from '@/components/lucky-ball'
import type { BallPalette } from '@/components/lucky-ball'
import { LaurelBranch } from '@/components/lucky-ornaments'

export interface TraySlot {
  key: string
  text: string
  palette: BallPalette
  /** 공 아래 작은 라벨(보너스/파워볼 등) */
  label?: string
  /** 조 표시처럼 가로로 긴 캡슐 */
  pill?: boolean
}

interface LuckyResultTrayProps {
  title: string
  gameLabel?: string
  slots: TraySlot[]
  shownCount: number
  complete: boolean
  /** 모든 공이 나온 뒤 표시할 마무리 멘트 */
  goodLuck?: string
  /** 값이 바뀔 때마다 황금 플래시를 다시 터뜨린다 */
  burstTick?: number
  /** 공 크기(px) */
  ballSize?: number
  /** 게임별 복사 버튼 등 우측 상단 액션 */
  action?: ReactNode
  className?: string
}

export function LuckyResultTray({
  title,
  gameLabel,
  slots,
  shownCount,
  complete,
  goodLuck,
  burstTick = 0,
  ballSize = 38,
  action,
  className,
}: LuckyResultTrayProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-[24px] px-3 pb-3.5 pt-2.5 ${className ?? ''}`}
      style={{
        background:
          'linear-gradient(175deg, rgba(39,20,80,0.94) 0%, rgba(19,11,46,0.96) 56%, rgba(9,5,24,0.98) 100%)',
        border: '2px solid rgba(212,175,55,0.72)',
        boxShadow:
          '0 14px 34px rgba(4,1,16,0.65), inset 0 1px 0 rgba(255,255,255,0.16), inset 0 0 24px rgba(124,58,237,0.22), 0 0 22px rgba(251,191,36,0.18)',
      }}
    >
      {/* 내부 금테 라인 */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-[4px] rounded-[20px]"
        style={{ border: '1px solid rgba(247,231,168,0.22)' }}
      />

      {/* 상단 유리 반사 */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-1/2"
        style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.1) 0%, transparent 100%)' }}
      />

      {/* 공이 나올 때마다 터지는 황금 플래시 */}
      {burstTick > 0 ? (
        <span
          key={`tray-flash-${burstTick}`}
          aria-hidden
          className="lucky-tray-flash pointer-events-none absolute inset-0"
        />
      ) : null}

      {/* 헤더 — 월계관 + 당첨 번호 */}
      <div className="relative flex items-start justify-center pt-1">
        <div className="relative flex items-center gap-1">
          <LaurelBranch side="left" className="h-[30px] w-[22px] opacity-95" />
          <div className="text-center">
            {gameLabel ? (
              <p className="text-[9px] font-bold tracking-[0.16em] text-[#c9b6ff]">{gameLabel}</p>
            ) : null}
            <h4
              className="lucky-gold-text text-[17px] font-black leading-tight tracking-tight"
              style={{ filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.7))' }}
            >
              {title}
            </h4>
          </div>
          <LaurelBranch side="right" className="h-[30px] w-[22px] opacity-95" />
        </div>
        {action ? <div className="absolute right-0 top-0">{action}</div> : null}
      </div>

      {/* 공 트레이 */}
      <div className="relative mt-2 flex min-h-[58px] flex-wrap items-end justify-center gap-x-1.5 gap-y-2 px-0.5">
        {/* 바닥 금빛 반사 */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-3 bottom-1 h-[16px] rounded-[50%]"
          style={{
            background:
              'radial-gradient(ellipse at 50% 50%, rgba(251,191,36,0.35) 0%, rgba(251,191,36,0.08) 52%, rgba(0,0,0,0) 78%)',
            filter: 'blur(3px)',
          }}
        />
        {slots.map((slot, index) => {
          const revealed = shownCount > index
          const isLastRevealed = revealed && index === shownCount - 1 && shownCount < slots.length
          return (
            <span key={slot.key} className="flex items-end gap-1">
              {/* 보너스 공 앞의 + 구분 */}
              {slot.label ? (
                <span
                  aria-hidden
                  className="mb-1 text-[15px] font-black leading-none text-[#f6d365]"
                  style={{ textShadow: '0 0 8px rgba(251,191,36,0.8)' }}
                >
                  +
                </span>
              ) : null}
              <span className="relative flex flex-col items-center">
              {slot.label ? (
                <span
                  className="absolute -top-[15px] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-1.5 py-[1px] text-[8.5px] font-extrabold leading-none"
                  style={{
                    background: 'linear-gradient(135deg, #ffe9a8 0%, #d4af37 100%)',
                    color: '#3a2402',
                    boxShadow: '0 1px 4px rgba(0,0,0,0.5)',
                  }}
                >
                  {slot.label}
                </span>
              ) : null}
              {revealed ? (
                <span className="relative inline-flex">
                  <LottoBall
                    palette={slot.palette}
                    text={slot.text}
                    size={ballSize}
                    pill={slot.pill}
                    fontSize={slot.pill ? 10 : Math.round(ballSize * 0.34)}
                    className={isLastRevealed ? 'lucky-ball-slam' : complete ? 'lucky-ball-settled' : undefined}
                  />
                  {/* 공에서 번지는 황금 파동 */}
                  {isLastRevealed || (shownCount === slots.length && index === slots.length - 1) ? (
                    <span aria-hidden className="lucky-burst-ring" />
                  ) : null}
                </span>
              ) : (
                <span
                  aria-hidden
                  className={`rounded-full ${slot.pill ? 'animate-pulse' : ''}`}
                  style={{
                    width: slot.pill ? ballSize * 1.5 : ballSize,
                    height: ballSize,
                    border: '1.5px dashed rgba(212,175,55,0.45)',
                    background: 'radial-gradient(circle at 50% 40%, rgba(255,255,255,0.07), rgba(0,0,0,0.2))',
                    boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.45)',
                  }}
                />
              )}
              </span>
            </span>
          )
        })}
      </div>

      {/* 마무리 멘트 — 행운을 빕니다! */}
      {complete && goodLuck ? (
        <div className="relative mt-2.5 flex justify-center">
          <span
            className="lucky-luck-banner inline-flex items-center gap-1.5 rounded-full px-3.5 py-[5px] text-[12px] font-black"
            style={{
              background: 'linear-gradient(135deg, #fff6cf 0%, #f6d365 38%, #dcae35 72%, #b98a16 100%)',
              color: '#3a2402',
              border: '1px solid rgba(255,255,255,0.7)',
              boxShadow: '0 4px 16px rgba(251,191,36,0.45), inset 0 1px 0 rgba(255,255,255,0.85)',
              textShadow: '0 1px 0 rgba(255,255,255,0.6)',
            }}
          >
            <span aria-hidden>✦</span>
            {goodLuck}
            <span aria-hidden>✦</span>
          </span>
        </div>
      ) : null}
    </div>
  )
}
