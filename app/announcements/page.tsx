'use client'

import { useLanguage } from '@/lib/language-context'
import { useAnnouncement } from '@/lib/announcement-context'
import { getBuiltinAnnouncements } from '@/lib/builtin-announcements'
import { buildUpdateAnnouncementContent } from '@/lib/update-announcement-content'
import { useMemo, useState } from 'react'
import Link from 'next/link'
import { Trash2, Plus } from 'lucide-react'
import type { Language } from '@/lib/i18n'

function announcementDateLocale(language: Language): string {
  if (language === 'ko') return 'ko-KR'
  if (language === 'ja') return 'ja-JP'
  if (language === 'zh') return 'zh-CN'
  return language
}

export default function AnnouncementsPage() {
  const { t, language } = useLanguage()
  const { announcements, deleteAnnouncement, addAnnouncement } = useAnnouncement()
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({ title: '', content: '' })
  const [isAdmin] = useState(false)

  const handleAddAnnouncement = () => {
    if (!formData.title.trim() || !formData.content.trim()) {
      alert(t('announcements.fillRequired'))
      return
    }

    addAnnouncement({
      id: `announcement-${Date.now()}`,
      title: formData.title,
      content: formData.content,
      isNew: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      version: '1.0.0',
    })

    setFormData({ title: '', content: '' })
    setShowForm(false)
  }

  const dateLocale = announcementDateLocale(language)

  // 코드에 들어 있는 기본 공지(항상 노출, SSR 포함) + 이 기기에 저장된 공지를 최신순으로 합친다.
  // localStorage 기본 항목(제목·본문이 빈 업데이트 팝업용 안내)은 목록에서 빼고,
  // 팝업 안내는 기존 팝업(AnnouncementModal)이 그대로 맡는다.
  const builtinAnnouncements = useMemo(() => {
    const base = getBuiltinAnnouncements(language).map((item) => ({
      ...item,
      updatedAt: item.createdAt,
      version: 'builtin',
    }))
    // 한국어·영어 밖의 언어는 최신 v4.0 공지를 팝업용 다국어 문구(17개국어)로 보여 준다.
    if (language === 'ko' || language === 'en') return base
    const popup = buildUpdateAnnouncementContent(t)
    return base.map((item) =>
      item.id === 'v4-launch-2027-01-01'
        ? { ...item, title: popup.title, content: popup.content }
        : item
    )
  }, [language, t])
  const localAnnouncements = announcements.filter(
    (item) => item.title.trim() !== '' && item.content.trim() !== ''
  )
  const visibleAnnouncements = [...builtinAnnouncements, ...localAnnouncements]

  return (
    <div className="lg-page min-h-screen pb-16">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="mb-8">
          <p aria-hidden className="mb-2 text-[11px] font-black tracking-[0.3em] text-[#f3d98b]">✦ ✦ ✦</p>
          <h1 className="text-3xl font-extrabold lg-gold-text mb-2">{t('announcements.title')}</h1>
          <p className="text-[#c6cdf0] text-sm leading-relaxed">{t('announcements.subtitle')}</p>
        </div>

        <section className="mb-6 lg-glass rounded-2xl p-5">
          <h2 className="text-lg font-bold text-[#f7e7a8] mb-2">공지사항 안내</h2>
          <p className="text-sm text-[#dbe1f7] leading-relaxed m-0 mb-3">
            운명과 타로의 새 기능, 점검 일정, 정책 변경 소식을 이곳에 올립니다. 결제와 포인트처럼
            중요한 변경은 앱 첫 화면 팝업으로도 함께 안내합니다.
          </p>
          <ul className="list-disc pl-5 text-sm text-[#dbe1f7] space-y-1 leading-relaxed m-0">
            <li>공지는 최신순으로 표시되며, 새 소식에는 NEW 표시가 붙습니다.</li>
            <li>서비스 점검이나 Pi 네트워크 정책 변경으로 결제가 일시 중단될 수 있습니다.</li>
            <li>포인트·행운번호·커뮤니티 운영 기준 변경도 이곳에서 먼저 알립니다.</li>
            <li>문의: lwy090705@gmail.com (평일 10:00~18:00, 한국 시간)</li>
          </ul>
          <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1.5 text-xs">
            <Link href="/privacy" className="text-[#f3d98b] hover:text-white underline underline-offset-2">
              개인정보처리방침
            </Link>
            <Link href="/terms" className="text-[#f3d98b] hover:text-white underline underline-offset-2">
              이용약관
            </Link>
            <Link href="/dreams" className="text-[#f3d98b] hover:text-white underline underline-offset-2">
              꿈해몽 사전
            </Link>
            <Link href="/tarot-guide" className="text-[#f3d98b] hover:text-white underline underline-offset-2">
              타로 78장 사전
            </Link>
          </div>
        </section>

        {isAdmin && (
          <div className="mb-8 lg-glass rounded-2xl p-6">
            <h2 className="text-lg font-bold text-[#f7e7a8] mb-4 flex items-center gap-2">
              <Plus className="h-5 w-5 text-[#f6d879]" />
              {t('announcements.adminTitle')}
            </h2>

            {!showForm ? (
              <button
                onClick={() => setShowForm(true)}
                className="lg-btn-gold w-full py-3 px-4 rounded-xl font-black transition-all"
              >
                {t('announcements.newPost')}
              </button>
            ) : (
              <div className="space-y-4">
                <input
                  type="text"
                  placeholder={t('announcements.formTitle')}
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="lg-input w-full px-4 py-2.5 text-[15px]"
                />
                <textarea
                  placeholder={t('announcements.formContent')}
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  rows={6}
                  className="lg-input w-full px-4 py-2.5 text-[15px] resize-none"
                />
                <div className="flex gap-3">
                  <button
                    onClick={handleAddAnnouncement}
                    className="lg-btn-gold flex-1 py-2.5 px-4 rounded-xl font-black transition-all"
                  >
                    {t('announcements.save')}
                  </button>
                  <button
                    onClick={() => {
                      setShowForm(false)
                      setFormData({ title: '', content: '' })
                    }}
                    className="flex-1 rounded-xl px-4 py-2.5 font-bold text-[#c6cdf0] transition-all"
                    style={{
                      background: 'rgba(255,255,255,0.05)',
                      border: '1px solid rgba(240,210,130,0.35)',
                    }}
                  >
                    {t('announcements.cancel')}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="space-y-4">
          {visibleAnnouncements.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-[#98a0cb]">{t('announcements.empty')}</p>
            </div>
          ) : (
            visibleAnnouncements.map((announcement, index) => (
              <div
                key={announcement.id}
                className="lg-glass rounded-2xl p-6 transition-all"
                style={
                  index === 0
                    ? {
                        background:
                          'linear-gradient(135deg, rgba(36,52,107,0.96) 0%, rgba(14,23,52,0.98) 55%, rgba(66,48,14,0.94) 100%)',
                        border: '1px solid rgba(240,210,130,0.6)',
                      }
                    : undefined
                }
              >
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div className="flex items-center gap-3">
                    {announcement.isNew && (
                      <span
                        className="text-[#2a1a03] text-xs font-black px-2 py-1 rounded-full shrink-0"
                        style={{
                          background: 'linear-gradient(135deg, #fff6cf 0%, #ffe184 32%, #f0c23c 66%, #c99a24 100%)',
                          border: '1px solid rgba(255,246,208,0.85)',
                        }}
                      >
                        NEW
                      </span>
                    )}
                    <div>
                      <h3 className="font-bold text-[#fff3cf] text-lg">{announcement.title}</h3>
                      <p className="text-sm text-[#98a0cb] mt-1">
                        {new Date(announcement.createdAt).toLocaleDateString(dateLocale, { timeZone: 'Asia/Seoul' })}
                      </p>
                    </div>
                  </div>
                  {isAdmin && (
                    <button
                      onClick={() => deleteAnnouncement(announcement.id)}
                      className="p-2 text-[#98a0cb] hover:text-[#ff9db0] hover:bg-[rgba(244,63,94,0.14)] rounded-lg transition-colors"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  )}
                </div>

                <p className="text-[#dbe1f7] text-sm leading-relaxed whitespace-pre-wrap">
                  {announcement.content}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
