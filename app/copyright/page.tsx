"use client"

import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { useLanguage } from "@/lib/language-context"

function CopyrightSectionBody({ body }: { body: string }) {
  const paragraphs = body.split("\n\n").filter((p) => p.trim().length > 0)
  return (
    <div className="text-[#dbe1f7] space-y-3 leading-relaxed text-sm">
      {paragraphs.map((paragraph, index) => (
        <p key={index} className="whitespace-pre-line">{paragraph}</p>
      ))}
    </div>
  )
}

export default function CopyrightPage() {
  const { t } = useLanguage()

  const sections = [
    { id: "section1", titleKey: "copyright.section1.title", bodyKey: "copyright.section1.body" },
    { id: "section2", titleKey: "copyright.section2.title", bodyKey: "copyright.section2.body" },
    { id: "section3", titleKey: "copyright.section3.title", bodyKey: "copyright.section3.body" },
    { id: "section4", titleKey: "copyright.section4.title", bodyKey: "copyright.section4.body" },
    { id: "section5", titleKey: "copyright.section5.title", bodyKey: "copyright.section5.body" },
    { id: "section6", titleKey: "copyright.section6.title", bodyKey: "copyright.section6.body" },
  ] as const

  return (
    <div className="lg-page min-h-screen pb-8">
      <header className="lg-header sticky top-0 z-40">
        <div className="max-w-lg mx-auto px-4 py-4 flex items-center gap-3">
          <Link href="/" className="text-[#f6d879] hover:text-white transition" aria-label="back">
            <ArrowLeft className="h-6 w-6" />
          </Link>
          <h1 className="text-xl font-extrabold lg-gold-text">{t("copyright.title")}</h1>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-6">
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
          <h1 className="text-2xl font-extrabold mb-2 text-[#fff3cf]">{t("copyright.title")}</h1>
          <p className="text-[#c6cdf0] text-sm">{t("copyright.lastUpdated")}</p>
        </div>

        <div className="lg-glass rounded-2xl p-5 mb-6">
          <h2 className="text-[17px] font-extrabold text-[#f7e7a8] mb-4">{t("copyright.toc")}</h2>
          <ul className="space-y-2 text-sm">
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="text-[#f3d98b] hover:text-white underline underline-offset-2">
                  {t(s.titleKey)}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-4">
          {sections.map((s) => (
            <section key={s.id} id={s.id} className="lg-glass rounded-2xl p-5 scroll-mt-24">
              <h2 className="text-[17px] font-extrabold text-[#f7e7a8] mb-3 leading-snug">{t(s.titleKey)}</h2>
              <CopyrightSectionBody body={t(s.bodyKey)} />
            </section>
          ))}
        </div>

        <div className="mt-6 lg-glass rounded-2xl p-5">
          <h3 className="text-base font-bold text-[#f7e7a8] mb-2">{t("copyright.contact")}</h3>
          <p className="text-[#c6cdf0] text-sm leading-relaxed">{t("copyright.contactDesc")}</p>
        </div>
      </div>
    </div>
  )
}
