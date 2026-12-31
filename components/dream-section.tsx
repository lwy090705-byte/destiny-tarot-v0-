"use client"

import { useDeferredValue, useEffect, useMemo, useState } from "react"
import { useLanguage } from "@/lib/language-context"
import { useResultScroll } from "@/hooks/use-result-scroll"
import {
  DREAM_TOTAL,
  getDreamById,
  getDreamCatalog,
  getDreamColorName,
  getDreamPolarityLabel,
  getDreamThemeLabel,
  getFeaturedDreams,
  searchDreams,
} from "@/lib/dreams"
import { getDailyDreamFortune } from "@/lib/dreams/daily"
import { useBackLayer } from "@/lib/back-nav"
import type { DreamColor, DreamPolarity, DreamTheme, LocalizedDream } from "@/lib/dreams/dream-types"
import { PLAY_CARD, PLAY_CHIP, PLAY_CHIP_ON, PLAY_INSET, PLAY_SOFT } from "./play-dark-theme"
import type { CSSProperties } from "react"

const DREAM_HEADER: CSSProperties = {
  background:
    'linear-gradient(135deg, rgba(36,52,107,0.96) 0%, rgba(14,23,52,0.97) 55%, rgba(66,48,14,0.94) 100%)',
  borderBottom: '1px solid rgba(232,199,115,0.42)',
}

const THEME_ORDER: DreamTheme[] = [
  'animal',
  'wealth',
  'nature',
  'people',
  'situation',
  'place',
]

/**
 * 상세 해몽 열람 비용(포인트).
 * 미리보기 동안에는 0(무료)으로 두어 검색·목록·상세·오늘의 운세를 모두 부담 없이 볼 수 있게 한다.
 * 정식 오픈 때 이 값을 올리면, 상세를 열기 직전에 기존 포인트 시스템의 deductPoints(...)로
 * 차감하는 한 줄만 더하면 되도록 열람 지점을 openDream 하나로 모아 두었다.
 */
const DREAM_DETAIL_COST: number = 0

const POLARITY_STYLE: Record<
  DreamPolarity,
  { bg: string; text: string; dot: string; border: string }
> = {
  lucky: { bg: 'rgba(232,199,115,0.16)', text: '#f3d98b', dot: '#e8c773', border: 'rgba(232,199,115,0.45)' },
  ominous: { bg: 'rgba(148,163,184,0.15)', text: '#cbd5e1', dot: '#94a3b8', border: 'rgba(203,213,225,0.34)' },
  warning: { bg: 'rgba(244,63,94,0.15)', text: '#fda4af', dot: '#fb7185', border: 'rgba(253,164,175,0.40)' },
  psych: { bg: 'rgba(139,92,246,0.16)', text: '#d8c7ff', dot: '#a78bfa', border: 'rgba(196,181,253,0.40)' },
}

const COLOR_HEX: Record<DreamColor, string> = {
  gold: '#d4af37',
  red: '#ef4444',
  blue: '#3b82f6',
  green: '#22c55e',
  white: '#f8fafc',
  purple: '#8b5cf6',
  pink: '#ec4899',
  orange: '#f97316',
  silver: '#cbd5e1',
  black: '#1f2937',
  brown: '#92400e',
  turquoise: '#14b8a6',
}

const PAGE_SIZE = 24

export function DreamSection() {
  const { language, t } = useLanguage()
  const catalog = useMemo(() => getDreamCatalog(language), [language])
  const featured = useMemo(() => getFeaturedDreams(catalog), [catalog])

  const [query, setQuery] = useState('')
  const deferredQuery = useDeferredValue(query)
  const [theme, setTheme] = useState<DreamTheme | 'all'>('all')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  // 폰 뒤로가기 → 상세 해몽 카드를 닫고 목록으로 돌아간다.
  useBackLayer(!!selectedId, () => setSelectedId(null))
  const [visible, setVisible] = useState(PAGE_SIZE)
  const [showDaily, setShowDaily] = useState(false)

  // 상세 카드가 화면에 나타난 뒤에만 부드럽게 이동한다(최초 진입 시에는 움직이지 않음).
  const { targetRef: detailRef, requestScroll: requestDetailScroll } = useResultScroll()

  const counts = useMemo(() => {
    const map: Record<DreamTheme | 'all', number> = {
      all: catalog.length,
      animal: 0,
      wealth: 0,
      nature: 0,
      people: 0,
      situation: 0,
      place: 0,
    }
    for (const dream of catalog) map[dream.theme] += 1
    return map
  }, [catalog])

  const results = useMemo(
    () => searchDreams(catalog, deferredQuery, theme),
    [catalog, deferredQuery, theme]
  )

  // 검색어·주제가 바뀌면 목록을 처음부터 보여 준다.
  useEffect(() => {
    setVisible(PAGE_SIZE)
  }, [deferredQuery, theme])

  // 언어가 바뀌면 열려 있던 상세도 새 언어로 다시 찾는다.
  useEffect(() => {
    setSelectedId((current) => (current && catalog.some((d) => d.id === current) ? current : null))
  }, [catalog])

  const selected = useMemo(
    () => (selectedId ? getDreamById(language, selectedId) ?? null : null),
    [language, selectedId]
  )

  const related = useMemo(() => {
    if (!selected) return []
    return catalog
      .filter((dream) => dream.theme === selected.theme && dream.id !== selected.id)
      .sort((a, b) => b.popularity - a.popularity)
      .slice(0, 3)
  }, [catalog, selected])

  const daily = useMemo(() => getDailyDreamFortune(language), [language])

  const openDream = (id: string) => {
    setSelectedId(id)
    requestDetailScroll()
  }

  const resetFilters = () => {
    setQuery('')
    setTheme('all')
  }

  const visibleResults = results.slice(0, visible)

  return (
    <div className="flex flex-col gap-4">
      {/* 제목 */}
      <div className="text-center px-1">
        <div className="flex items-center justify-center gap-2">
          <h3 className="text-xl font-bold" style={{ color: '#f3d98b' }}>
            {t('dream.title')}
          </h3>
          <span
            className="text-[11px] font-bold px-2 py-0.5 rounded-full"
            style={{ background: 'rgba(232,199,115,0.14)', color: '#f3d98b', border: '1px solid rgba(232,199,115,0.40)' }}
          >
            {t('dream.count').replace('{n}', String(DREAM_TOTAL))}
          </span>
        </div>
        <p className="text-xs mt-1" style={{ color: '#b8c0d9' }}>
          {t('dream.subtitle')}
        </p>
        <p className="text-[11px] mt-1" style={{ color: '#e6c46a' }}>
          {DREAM_DETAIL_COST === 0
            ? `${t('dream.free')} · ${t('dream.freeNotice')}`
            : `${DREAM_DETAIL_COST}P`}
        </p>
      </div>

      {/* 검색창 */}
      <div className="relative">
        <span
          className="absolute left-3 top-1/2 -translate-y-1/2 text-lg leading-none"
          aria-hidden="true"
        >
          🔍
        </span>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t('dream.searchPlaceholder')}
          aria-label={t('dream.searchAria')}
          className="w-full rounded-2xl border pl-10 pr-10 py-3 text-sm outline-none transition-colors placeholder:text-[#8b97b6]"
          style={{
            borderColor: query ? 'rgba(232,199,115,0.70)' : 'rgba(232,199,115,0.30)',
            background: 'rgba(6,11,28,0.64)',
            color: '#f4f1e6',
            boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.38)',
          }}
        />
        {query ? (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label={t('dream.clearSearch')}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full text-sm font-bold"
            style={{ background: 'rgba(232,199,115,0.16)', color: '#f3d98b' }}
          >
            ×
          </button>
        ) : null}
      </div>

      {/* 인기 꿈 추천 칩 */}
      <div>
        <p className="text-[11px] font-bold mb-1.5 px-1" style={{ color: '#e6c46a' }}>
          {t('dream.popular')}
        </p>
        <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
          {featured.map((dream) => {
            const style = POLARITY_STYLE[dream.polarity]
            return (
              <button
                key={dream.id}
                type="button"
                onClick={() => openDream(dream.id)}
                className="shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition-transform active:scale-95"
                style={{
                  background: style.bg,
                  color: style.text,
                  border: `1px solid ${style.border}`,
                }}
              >
                {truncate(dream.title, 14)}
              </button>
            )
          })}
        </div>
      </div>

      {/* 주제별 필터 칩 */}
      <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('dream.filterAria')}>
        {(['all', ...THEME_ORDER] as const).map((key) => {
          const active = theme === key
          const label = key === 'all' ? t('dream.theme.all') : getDreamThemeLabel(language, key)
          return (
            <button
              key={key}
              type="button"
              onClick={() => setTheme(key)}
              aria-pressed={active}
              className="rounded-full px-3 py-1.5 text-xs font-semibold transition-all"
              style={active ? PLAY_CHIP_ON : PLAY_CHIP}
            >
              {label}
              <span className="ml-1 text-[10px] opacity-70">{counts[key]}</span>
            </button>
          )
        })}
      </div>

      {/* 결과 수 */}
      <div className="flex items-center justify-between px-1">
        <p className="text-xs font-semibold" style={{ color: '#e9ecf5' }}>
          {t('dream.resultsCount').replace('{n}', String(results.length))}
        </p>
        {visibleResults.length > 0 && results.length > visibleResults.length ? (
          <p className="text-[11px]" style={{ color: '#9aa6c4' }}>
            {t('dream.showing')
              .replace('{shown}', String(visibleResults.length))
              .replace('{total}', String(results.length))}
          </p>
        ) : null}
      </div>

      {/* 상세 해몽 카드 */}
      {selected ? (
        <div ref={detailRef} id="dream-detail" className="scroll-mt-4">
          <DreamDetailCard
            dream={selected}
            related={related}
            onClose={() => setSelectedId(null)}
            onOpenRelated={openDream}
          />
        </div>
      ) : null}

      {/* 목록 */}
      {visibleResults.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {visibleResults.map((dream) => (
            <DreamCard
              key={dream.id}
              dream={dream}
              active={dream.id === selectedId}
              onOpen={() => openDream(dream.id)}
              polarityLabel={getDreamPolarityLabel(language, dream.polarity)}
              themeLabel={getDreamThemeLabel(language, dream.theme)}
            />
          ))}
        </div>
      ) : (
        <div
          className="rounded-2xl p-6 text-center"
          style={{ ...PLAY_INSET, border: '1px dashed rgba(232,199,115,0.34)' }}
        >
          <p className="text-sm font-bold" style={{ color: '#f3d98b' }}>
            {t('dream.emptyTitle')}
          </p>
          <p className="text-xs mt-1" style={{ color: '#b8c0d9' }}>
            {t('dream.emptyHint')}
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-3 rounded-full px-4 py-1.5 text-xs font-bold"
            style={{ background: 'linear-gradient(135deg, #fbeab6 0%, #f3d98b 34%, #e4be60 64%, #c99733 100%)', color: '#231906' }}
          >
            {t('dream.emptyReset')}
          </button>
        </div>
      )}

      {/* 더 보기 */}
      {results.length > visibleResults.length ? (
        <button
          type="button"
          onClick={() => setVisible((count) => count + PAGE_SIZE)}
          className="w-full rounded-2xl py-2.5 text-sm font-bold"
          style={{ ...PLAY_CHIP, color: '#f3d98b' }}
        >
          {t('dream.loadMore')}
        </button>
      ) : null}

      {/* 오늘의 꿈 운세 */}
      <div
        className="rounded-2xl p-4"
        style={PLAY_CARD}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <h4 className="text-sm font-bold" style={{ color: '#f3d98b' }}>
              {t('dream.dailyTitle')}
            </h4>
            <p className="text-[11px] mt-0.5" style={{ color: '#b8c0d9' }}>
              {t('dream.dailySubtitle')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowDaily((open) => !open)}
            className="shrink-0 rounded-full px-3 py-1.5 text-xs font-bold"
            style={{ background: 'linear-gradient(135deg, #fbeab6 0%, #f3d98b 34%, #e4be60 64%, #c99733 100%)', color: '#231906' }}
          >
            {showDaily ? t('dream.dailyHide') : t('dream.dailyButton')}
          </button>
        </div>

        {showDaily ? (
          <div className="mt-3 rounded-xl p-3" style={PLAY_INSET}>
            <p className="text-sm font-bold" style={{ color: '#f3d98b' }}>
              {daily.headline}
            </p>
            <p className="text-xs mt-1 leading-relaxed" style={{ color: '#e9ecf5' }}>
              {daily.line}
            </p>
            <button
              type="button"
              onClick={() => openDream(daily.dream.id)}
              className="mt-2 text-left text-xs font-semibold underline"
              style={{ color: '#e6c46a' }}
            >
              {t('dream.dailyTodayDream')}: {daily.dream.title}
            </button>
            <div className="mt-2 flex items-center gap-3 text-[11px]" style={{ color: '#b8c0d9' }}>
              <span className="inline-flex items-center gap-1">
                <span
                  className="inline-block w-3 h-3 rounded-full"
                  style={{
                    background: COLOR_HEX[daily.color],
                    border: '1px solid rgba(255,255,255,0.30)',
                  }}
                />
                {daily.colorName}
              </span>
              <span>
                {t('dream.dailyLucky')} {daily.number}
              </span>
            </div>
            <p className="mt-2 text-[10px]" style={{ color: '#9aa6c4' }}>
              {t('dream.dailyNote')}
            </p>
          </div>
        ) : null}
      </div>
    </div>
  )
}

function truncate(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text
}

function DreamCard({
  dream,
  active,
  onOpen,
  polarityLabel,
  themeLabel,
}: {
  dream: LocalizedDream
  active: boolean
  onOpen: () => void
  polarityLabel: string
  themeLabel: string
}) {
  const style = POLARITY_STYLE[dream.polarity]
  return (
    <button
      type="button"
      onClick={onOpen}
      className="text-left rounded-2xl p-3 transition-all active:scale-[0.99]"
      style={
        active
          ? {
              background: 'linear-gradient(180deg, rgba(232,199,115,0.18) 0%, rgba(232,199,115,0.06) 100%)',
              border: '1px solid rgba(232,199,115,0.70)',
              boxShadow: '0 6px 20px rgba(0,0,0,0.30), 0 0 16px rgba(232,199,115,0.14), inset 0 1px 0 rgba(255,255,255,0.10)',
            }
          : { ...PLAY_CARD, boxShadow: '0 6px 18px rgba(2,6,20,0.35), inset 0 1px 0 rgba(255,255,255,0.06)' }
      }
    >
      <span
        className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold"
        style={{ background: style.bg, color: style.text, border: `1px solid ${style.border}` }}
      >
        <span className="inline-block w-1.5 h-1.5 rounded-full" style={{ background: style.dot }} />
        {polarityLabel}
      </span>
      <p className="mt-1.5 text-sm font-bold leading-snug" style={{ color: '#f4f1e6' }}>
        {dream.title}
      </p>
      <p className="mt-1 text-[11px] leading-relaxed line-clamp-2" style={{ color: '#b8c0d9' }}>
        {dream.summary}
      </p>
      <p className="mt-1.5 text-[10px]" style={{ color: '#e6c46a' }}>
        #{themeLabel}
      </p>
    </button>
  )
}

function DreamDetailCard({
  dream,
  related,
  onClose,
  onOpenRelated,
}: {
  dream: LocalizedDream
  related: LocalizedDream[]
  onClose: () => void
  onOpenRelated: (id: string) => void
}) {
  const { language, t } = useLanguage()
  const style = POLARITY_STYLE[dream.polarity]
  const colorName = getDreamColorName(language, dream.color)

  return (
    <div
      className="rounded-3xl overflow-hidden"
      style={{ ...PLAY_CARD, borderRadius: 24 }}
    >
      <div
        className="px-4 py-3"
        style={DREAM_HEADER}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <span
              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold"
              style={{ background: style.bg, color: style.text, border: `1px solid ${style.border}` }}
            >
              <span
                className="inline-block w-1.5 h-1.5 rounded-full"
                style={{ background: style.dot }}
              />
              {getDreamPolarityLabel(language, dream.polarity)}
            </span>
            <h4 className="mt-1.5 text-base font-bold leading-snug" style={{ color: '#f4f1e6' }}>{dream.title}</h4>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('dream.detailClose')}
            className="shrink-0 w-8 h-8 rounded-full text-sm font-bold"
            style={{ background: 'rgba(255,255,255,0.14)', color: '#f4f1e6' }}
          >
            ×
          </button>
        </div>
        <p className="mt-1 text-[11px]" style={{ color: 'rgba(233,236,245,0.85)' }}>
          {dream.summary}
        </p>
      </div>

      <div className="px-4 py-3 flex flex-col gap-3">
        <Section title={t('dream.detailWhy')} body={dream.why} accent="#f3d98b" />
        <Section title={t('dream.detailAdvice')} body={dream.advice} accent="#e6c46a" />
        <Section title={t('dream.detailTip')} body={dream.tip} accent="#e8c773" />

        <div
          className="rounded-xl px-3 py-2.5 flex items-center justify-between"
          style={PLAY_SOFT}
        >
          <div>
            <p className="text-[10px] font-bold" style={{ color: '#b8c0d9' }}>
              {t('dream.luckyColor')}
            </p>
            <div className="mt-1 flex items-center gap-2">
              <span
                className="inline-block w-4 h-4 rounded-full"
                style={{ background: COLOR_HEX[dream.color], border: '1px solid rgba(255,255,255,0.30)' }}
              />
              <span className="text-xs font-semibold" style={{ color: '#f4f1e6' }}>
                {colorName}
              </span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[10px]" style={{ color: '#b8c0d9' }}>
              {t('dream.luckyNumber')}
            </p>
            <p className="text-xl font-extrabold" style={{ color: '#f3d98b' }}>
              {dream.number}
            </p>
          </div>
        </div>

        <div>
          <p className="text-[10px] font-bold mb-1" style={{ color: '#b8c0d9' }}>
            {t('dream.detailTags')}
          </p>
          <div className="flex flex-wrap gap-1">
            {dream.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full px-2 py-0.5 text-[10px]"
                style={{ background: 'rgba(232,199,115,0.12)', color: '#f3d98b' }}
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>

        {related.length > 0 ? (
          <div>
            <p className="text-[10px] font-bold mb-1" style={{ color: '#b8c0d9' }}>
              {t('dream.relatedTitle')}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {related.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onOpenRelated(item.id)}
                  className="rounded-full px-2.5 py-1 text-[10px] font-semibold"
                  style={{ background: 'rgba(139,92,246,0.16)', color: '#d8c7ff', border: '1px solid rgba(196,181,253,0.36)' }}
                >
                  {truncate(item.title, 18)}
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}

function Section({ title, body, accent }: { title: string; body: string; accent: string }) {
  return (
    <div>
      <p className="text-[11px] font-bold mb-1 flex items-center gap-1.5" style={{ color: accent }}>
        <span
          className="inline-block w-1 h-3 rounded-full"
          style={{ background: accent }}
          aria-hidden="true"
        />
        {title}
      </p>
      <p className="text-xs leading-relaxed" style={{ color: '#e9ecf5' }}>
        {body}
      </p>
    </div>
  )
}
