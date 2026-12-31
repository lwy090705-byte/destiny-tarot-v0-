"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Building2, Mail, Phone, User, MessageSquare, Send, CheckCircle, UserCircle2 } from "lucide-react"
import Link from "next/link"
import { useLanguage } from "@/lib/language-context"

const INPUT_CLASS =
  "lg-input w-full px-4 py-3 text-[15px] transition placeholder:text-[#7f88b3]"
const SELECT_CLASS =
  "lg-input w-full px-4 py-3 text-[15px] transition [&>option]:bg-[#0b1244] [&>option]:text-[#f3f5ff]"

export default function PartnerPage() {
  const { t, language } = useLanguage()
  const [formData, setFormData] = useState({
    companyName: '',
    contactName: '',
    email: '',
    phone: '',
    businessType: '',
    message: '',
  })
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const businessTypes = [
    { key: 'partner.type.adMarketing', value: '광고/마케팅' },
    { key: 'partner.type.appDev', value: '앱 개발/기술 협력' },
    { key: 'partner.type.content', value: '콘텐츠 제휴' },
    { key: 'partner.type.investment', value: '투자 문의' },
    { key: 'partner.type.piNetwork', value: 'Pi Network 관련' },
    { key: 'partner.type.other', value: '기타' },
  ]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, lang: language, source: 'partner' }),
      })
      if (response.ok) {
        setIsSubmitted(true)
      } else {
        alert(t('partner.errorSubmit'))
      }
    } catch {
      alert(t('partner.errorNetwork'))
    } finally {
      setIsLoading(false)
    }
  }

  if (isSubmitted) {
    return (
      <div className="lg-page min-h-screen flex items-center justify-center p-4">
        <div className="lg-glass rounded-3xl p-8 max-w-md w-full text-center">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
            style={{ background: 'rgba(52,211,153,0.14)', border: '1px solid rgba(110,231,183,0.42)' }}
          >
            <CheckCircle className="h-8 w-8 text-[#86efac]" />
          </div>
          <h2 className="text-2xl font-extrabold lg-gold-text mb-2">{t('partner.successTitle')}</h2>
          <p className="text-[#c6cdf0] text-sm leading-relaxed mb-6">
            {t('partner.successMessage')}
            <br />{t('partner.thanks')}
          </p>
          <Link href="/">
            <Button className="lg-btn-gold rounded-xl px-6 py-3 text-[15px] font-black">
              {t('partner.backHome')}
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="lg-page min-h-screen pb-24">
      <header className="lg-header sticky top-0 z-40">
        <div className="max-w-lg mx-auto px-4 py-4 flex items-center gap-3">
          <Link href="/" className="text-[#f6d879] hover:text-white transition" aria-label="back">
            <ArrowLeft className="h-6 w-6" />
          </Link>
          <h1 className="text-xl font-extrabold lg-gold-text">{t('partner.title')}</h1>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-6">
        <div
          className="rounded-2xl p-6 mb-6 text-white"
          style={{
            background:
              'linear-gradient(135deg, rgba(36,52,107,0.96) 0%, rgba(14,23,52,0.98) 55%, rgba(66,48,14,0.94) 100%)',
            border: '1px solid rgba(232,199,115,0.5)',
            boxShadow: '0 12px 30px rgba(2,5,22,0.5), inset 0 1px 0 rgba(255,236,180,0.14)',
          }}
        >
          <p aria-hidden className="mb-2 text-[11px] font-black tracking-[0.3em] text-[#f3d98b]">✦ ✦ ✦</p>
          <h2 className="text-xl font-extrabold mb-2 text-[#fff3cf]">{t('partner.headerTitle')}</h2>
          <p className="text-[#c6cdf0] text-sm leading-relaxed">
            {t('partner.headerDesc')}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="lg-glass rounded-2xl p-6 space-y-5">
          <h3
            className="text-lg font-bold text-[#f3f5ff] pb-3"
            style={{ borderBottom: '1px solid rgba(232,199,115,0.24)' }}
          >
            {t('partner.formTitle')}
          </h3>

          <div>
            <label className="flex items-center gap-2 text-sm font-semibold text-[#e6d7a8] mb-2">
              <Building2 className="h-4 w-4 text-[#f6d879]" />
              {t('partner.companyName')}
            </label>
            <input
              type="text"
              required
              value={formData.companyName}
              onChange={(e) => setFormData({...formData, companyName: e.target.value})}
              className={INPUT_CLASS}
              placeholder={t('partner.companyPlaceholder')}
            />
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm font-semibold text-[#e6d7a8] mb-2">
              <User className="h-4 w-4 text-[#f6d879]" />
              {t('partner.contactName')}
            </label>
            <input
              type="text"
              required
              value={formData.contactName}
              onChange={(e) => setFormData({...formData, contactName: e.target.value})}
              className={INPUT_CLASS}
              placeholder={t('partner.contactPlaceholder')}
            />
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm font-semibold text-[#e6d7a8] mb-2">
              <Mail className="h-4 w-4 text-[#f6d879]" />
              {t('partner.email')}
            </label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className={INPUT_CLASS}
              placeholder="example@company.com"
            />
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm font-semibold text-[#e6d7a8] mb-2">
              <Phone className="h-4 w-4 text-[#f6d879]" />
              {t('partner.phone')}
            </label>
            <input
              type="tel"
              required
              value={formData.phone}
              onChange={(e) => setFormData({...formData, phone: e.target.value})}
              className={INPUT_CLASS}
              placeholder={t('partner.phonePlaceholder')}
            />
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm font-semibold text-[#e6d7a8] mb-2">
              <UserCircle2 className="h-4 w-4 text-[#f6d879]" />
              {t('partner.businessType')}
            </label>
            <select
              required
              value={formData.businessType}
              onChange={(e) => setFormData({...formData, businessType: e.target.value})}
              className={SELECT_CLASS}
            >
              <option value="">{t('partner.businessTypePlaceholder')}</option>
              {businessTypes.map((type) => (
                <option key={type.key} value={type.value}>{t(type.key)}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm font-semibold text-[#e6d7a8] mb-2">
              <MessageSquare className="h-4 w-4 text-[#f6d879]" />
              {t('partner.message')}
            </label>
            <textarea
              required
              value={formData.message}
              onChange={(e) => setFormData({...formData, message: e.target.value})}
              rows={5}
              className={`${INPUT_CLASS} resize-none`}
              placeholder={t('partner.messagePlaceholder')}
            />
          </div>

          <Button
            type="submit"
            disabled={isLoading}
            className="lg-btn-gold w-full py-6 rounded-xl text-lg font-black disabled:opacity-50"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <span className="w-5 h-5 border-2 border-[#2a1404] border-t-transparent rounded-full animate-spin" />
                {t('partner.submitting')}
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Send className="h-5 w-5" />
                {t('partner.submit')}
              </span>
            )}
          </Button>

          <p className="text-xs text-[#98a0cb] text-center leading-relaxed">
            {t('partner.disclaimer')}
          </p>
        </form>
      </main>
    </div>
  )
}
