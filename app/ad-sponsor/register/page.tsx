"use client"

import { useState, useRef } from "react"
import Link from "next/link"
import { ArrowLeft, Upload, Link2, Clock, CheckCircle, X, AlertCircle, Hourglass, BadgeCheck, XCircle } from "lucide-react"
import { Button } from "@/components/ui/button"

const DURATION_OPTIONS = [
  { label: "7일", days: 7, price: "10 파이" },
  { label: "1개월", days: 30, price: "30 파이" },
]

// 광고 승인 상태 타입
type ApprovalStatus = "pending" | "approved" | "rejected"

type Step = "form" | "awaiting" | "payment" | "done"

interface AdDraft {
  title: string
  linkUrl: string
  imagePreview: string | null
  duration: { label: string; days: number; price: string }
  status: ApprovalStatus
  rejectionReason?: string
}

export default function AdRegisterPage() {
  const [step, setStep] = useState<Step>("form")
  const [title, setTitle] = useState("")
  const [linkUrl, setLinkUrl] = useState("")
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [selectedDuration, setSelectedDuration] = useState(DURATION_OPTIONS[0])
  const [error, setError] = useState("")
  const [draft, setDraft] = useState<AdDraft | null>(null)

  // 수정 재제출용
  const [resubmitNote, setResubmitNote] = useState("")
  const [resubmitted, setResubmitted] = useState(false)

  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => setImagePreview(ev.target?.result as string)
    reader.readAsDataURL(file)
  }

  // 신청하기 — 결제 없이 승인 대기 상태로 전환
  const handleSubmitForm = () => {
    if (!title.trim()) {
      setError("광고 제목을 입력해 주세요.")
      return
    }
    setError("")

    const newDraft: AdDraft = {
      title: title.trim(),
      linkUrl: linkUrl.trim(),
      imagePreview,
      duration: selectedDuration,
      status: "pending",
    }
    setDraft(newDraft)

    // localStorage에 대기 상태로 저장
    const stored = localStorage.getItem("adDraftList")
    const list = stored ? JSON.parse(stored) : []
    const entry = {
      id: `draft_${Date.now()}`,
      ...newDraft,
      submittedAt: new Date().toISOString(),
    }
    list.push(entry)
    localStorage.setItem("adDraftList", JSON.stringify(list))

    setStep("awaiting")
  }

  // 결제하기 (개발자 승인 후)
  const handlePayment = () => {
    if (!draft) return
    const now = new Date()
    const expiresAt = new Date(now.getTime() + draft.duration.days * 24 * 60 * 60 * 1000)
    const newAd = {
      id: `ad_${Date.now()}`,
      title: draft.title,
      imageUrl: draft.imagePreview || "",
      linkUrl: draft.linkUrl,
      expiresAt: expiresAt.toISOString(),
      active: true,
    }
    const stored = localStorage.getItem("adSponsorList")
    const list = stored ? JSON.parse(stored) : []
    list.push(newAd)
    localStorage.setItem("adSponsorList", JSON.stringify(list))
    setStep("done")
  }

  // 수정 재제출
  const handleResubmit = () => {
    if (!resubmitNote.trim()) return
    setResubmitted(true)
    // 상태를 다시 pending으로 업데이트
    if (draft) {
      setDraft({ ...draft, status: "pending", rejectionReason: undefined })
    }
  }

  // --- 개발자 시뮬레이션 버튼 (개발/테스트용) ---
  const simulateApprove = () => {
    if (draft) setDraft({ ...draft, status: "approved" })
  }
  const simulateReject = () => {
    if (draft) setDraft({
      ...draft,
      status: "rejected",
      rejectionReason: "광고 내용이 서비스 정책에 부합하지 않습니다. 제목 또는 이미지를 수정하여 재제출해 주세요."
    })
  }

  return (
    <div className="lg-page min-h-screen pb-10">
      <header className="lg-header sticky top-0 z-40">
        <div className="max-w-lg mx-auto px-4 py-4 flex items-center gap-3">
          <Link href="/ad-sponsor" className="text-[#f6d879] hover:text-white transition">
            <ArrowLeft className="h-6 w-6" />
          </Link>
          <h1 className="text-xl font-extrabold lg-gold-text">광고 등록하기</h1>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-6">

        {/* 단계 표시 */}
        <div className="flex items-center justify-center gap-3 mb-6">
          {(["form", "awaiting", "payment", "done"] as Step[]).map((s, i) => {
            const labels = ["정보입력", "승인대기", "결제", "완료"]
            const currentIdx = ["form", "awaiting", "payment", "done"].indexOf(step)
            return (
              <div key={s} className="flex items-center gap-2">
                <div className="flex flex-col items-center gap-0.5">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition ${
                    step === s ? 'bg-[#f0c23c] text-[#2a1a03]' :
                    currentIdx > i ? 'bg-[#a8873f] text-[#2a1a03]' :
                    'bg-white/20 text-white/50'
                  }`}>
                    {i + 1}
                  </div>
                  <span className="text-[9px] text-white/60">{labels[i]}</span>
                </div>
                {i < 3 && <div className="w-6 h-0.5 bg-white/20 mb-3" />}
              </div>
            )
          })}
        </div>

        {/* STEP 1: 광고 정보 입력 */}
        {step === "form" && (
          <div className="space-y-4">
            <div className="lg-glass rounded-2xl p-5 shadow-lg space-y-4">
              <h2 className="font-bold text-[#f3f5ff] text-base">광고 정보 입력</h2>

              {/* 이미지 업로드 */}
              <div>
                <label className="block text-sm font-medium text-[#dbe1f7] mb-2">광고 이미지 (배너)</label>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full h-36 border-2 border-dashed rounded-xl flex flex-col items-center justify-center gap-2 transition overflow-hidden border-[rgba(232,199,115,0.4)] bg-[rgba(6,11,28,0.45)] hover:brightness-110 text-[#c6cdf0]"
                >
                  {imagePreview ? (
                    <img src={imagePreview} alt="preview" className="w-full h-full object-cover" />
                  ) : (
                    <>
                      <Upload className="h-8 w-8 text-[#98a0cb]" />
                      <span className="text-sm text-[#b8c0d9]">클릭하여 이미지 업로드</span>
                      <span className="text-xs text-[#98a0cb]">JPG, PNG, GIF 권장</span>
                    </>
                  )}
                </button>
                <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                {imagePreview && (
                  <button onClick={() => setImagePreview(null)} className="mt-1 text-xs text-[#ff9db0] flex items-center gap-1">
                    <X className="h-3 w-3" /> 이미지 제거
                  </button>
                )}
              </div>

              {/* 제목 */}
              <div>
                <label className="block text-sm font-medium text-[#dbe1f7] mb-2">
                  광고 제목 <span className="text-[#ff9db0]">*</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="광고 제목을 입력하세요"
                  className="lg-input w-full px-4 py-2.5 text-sm"
                />
              </div>

              {/* 링크 */}
              <div>
                <label className="block text-sm font-medium text-[#dbe1f7] mb-2">광고 링크 (URL)</label>
                <div className="lg-input flex items-center gap-2 px-3">
                  <Link2 className="h-4 w-4 text-[#98a0cb] flex-shrink-0" />
                  <input
                    type="url"
                    value={linkUrl}
                    onChange={e => setLinkUrl(e.target.value)}
                    placeholder="https://example.com"
                    className="flex-1 py-2.5 text-sm focus:outline-none bg-transparent text-[#f3f5ff] placeholder:text-[#7f88b3]"
                  />
                </div>
              </div>

              {/* 노출 기간 */}
              <div>
                <label className="block text-sm font-medium text-[#dbe1f7] mb-2">
                  <Clock className="inline h-4 w-4 mr-1" />노출 기간
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {DURATION_OPTIONS.map(opt => (
                    <button
                      key={opt.label}
                      onClick={() => setSelectedDuration(opt)}
                      className={`border-2 rounded-xl p-3 text-center transition ${
                        selectedDuration.label === opt.label
                          ? 'border-[#f0c23c] bg-[rgba(246,216,121,0.14)]'
                          : 'border-[rgba(232,199,115,0.24)] hover:border-[rgba(246,216,121,0.6)]'
                      }`}
                    >
                      <p className="font-bold text-[#f3f5ff]">{opt.label}</p>
                      <p className="text-sm text-[#f3d98b] font-semibold">{opt.price}</p>
                    </button>
                  ))}
                </div>
              </div>

              {error && <p className="text-[#ff9db0] text-sm">{error}</p>}
            </div>

            <Button
              onClick={handleSubmitForm}
              className="lg-btn-gold w-full font-black py-3 rounded-xl"
            >
              다음 - 신청하기
            </Button>
          </div>
        )}

        {/* STEP 2: 승인 대기 */}
        {step === "awaiting" && (
          <div className="space-y-4">
            {/* 승인 대기 중 */}
            {(!draft || draft.status === "pending") && !resubmitted && (
              <div className="lg-glass rounded-2xl p-6 shadow-lg text-center space-y-4">
                <Hourglass className="h-14 w-14 text-[#f6d879] mx-auto animate-pulse" />
                <h2 className="text-lg font-bold text-[#f7e7a8]">개발자 승인 대기 중</h2>
                <p className="text-[#b8c0d9] text-sm leading-relaxed">
                  광고 신청이 완료되었습니다.<br />
                  검토 후 승인까지 <strong>1~2일</strong>이 소요될 수 있습니다.<br />
                  승인 완료 시 결제를 진행하실 수 있습니다.
                </p>
                <div className="rounded-xl p-3 text-left space-y-1 text-sm bg-[rgba(251,191,36,0.12)] border border-[rgba(251,191,36,0.4)]">
                  <p className="text-[#f7e7a8] font-semibold">신청 정보</p>
                  <p className="text-[#c6cdf0]">제목: <span className="font-medium text-[#f3f5ff]">{draft?.title}</span></p>
                  <p className="text-[#c6cdf0]">기간: <span className="font-medium text-[#f3f5ff]">{draft?.duration.label}</span></p>
                </div>

                {/* 개발/테스트 시뮬레이션 버튼 */}
                <div className="border-t border-[rgba(232,199,115,0.16)] pt-4 space-y-2">
                  <p className="text-xs text-[#98a0cb]">[테스트] 개발자 승인 시뮬레이션</p>
                  <div className="flex gap-2">
                    <button onClick={simulateApprove} className="flex-1 text-xs bg-[rgba(52,211,153,0.14)] text-[#86efac] border border-[rgba(110,231,183,0.4)] rounded-lg py-2 transition hover:brightness-110">
                      승인 처리
                    </button>
                    <button onClick={simulateReject} className="flex-1 text-xs bg-[rgba(244,63,94,0.14)] text-[#fda4af] border border-[rgba(253,164,175,0.4)] rounded-lg py-2 transition hover:brightness-110">
                      거절 처리
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* 재제출 완료 */}
            {resubmitted && (
              <div className="lg-glass rounded-2xl p-6 shadow-lg text-center space-y-4">
                <Hourglass className="h-14 w-14 text-[#f6d879] mx-auto animate-pulse" />
                <h2 className="text-lg font-bold text-[#f7e7a8]">수정 내용 재제출 완료</h2>
                <p className="text-[#b8c0d9] text-sm">수정된 내용으로 다시 검토 중입니다. 1~2일 내에 결과를 확인해 주세요.</p>
              </div>
            )}

            {/* 승인 완료 */}
            {draft?.status === "approved" && (
              <div className="space-y-4">
                <div className="lg-glass rounded-2xl p-6 shadow-lg text-center space-y-4">
                  <BadgeCheck className="h-14 w-14 text-[#86efac] mx-auto" />
                  <h2 className="text-lg font-bold text-[#f7e7a8]">승인 완료!</h2>
                  <p className="text-[#b8c0d9] text-sm">광고가 승인되었습니다. 아래 버튼을 눌러 결제를 진행해 주세요.</p>
                  <div className="bg-[rgba(4,8,28,0.55)] rounded-xl p-4 space-y-2 text-sm text-left">
                    <div className="flex justify-between">
                      <span className="text-[#b8c0d9]">노출 기간</span>
                      <span className="font-medium">{draft.duration.label}</span>
                    </div>
                    <div className="flex justify-between border-t border-[rgba(232,199,115,0.22)] pt-2">
                      <span className="font-bold text-[#f3f5ff]">결제 금액</span>
                      <span className="font-bold text-[#f3d98b]">{draft.duration.price}</span>
                    </div>
                  </div>
                  <div className="rounded-xl p-3 text-xs bg-[rgba(96,165,250,0.12)] border border-[rgba(147,197,253,0.4)] text-[#bfdbfe]">
                    현재 무료 제공 기간으로 파이 결제 없이 등록이 가능합니다.
                  </div>
                </div>
                <Button
                  onClick={handlePayment}
                  className="lg-btn-gold w-full font-black py-3 rounded-xl"
                >
                  결제하기
                </Button>
              </div>
            )}

            {/* 거절 */}
            {draft?.status === "rejected" && !resubmitted && (
              <div className="space-y-4">
                <div className="lg-glass rounded-2xl p-6 shadow-lg space-y-4">
                  <div className="flex items-center gap-3">
                    <XCircle className="h-10 w-10 text-[#ff9db0] flex-shrink-0" />
                    <div>
                      <h2 className="text-base font-bold text-[#f7e7a8]">승인 거절</h2>
                      <p className="text-xs text-[#b8c0d9]">아래 사유를 확인하고 수정 후 재제출해 주세요.</p>
                    </div>
                  </div>
                  <div className="rounded-xl p-4 bg-[rgba(244,63,94,0.12)] border border-[rgba(253,164,175,0.4)]">
                    <p className="text-sm font-medium text-[#fda4af] mb-1">거절 사유</p>
                    <p className="text-sm text-[#ff9db0]">{draft.rejectionReason}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#dbe1f7] mb-2">수정 내용 입력 <span className="text-[#ff9db0]">*</span></label>
                    <textarea
                      value={resubmitNote}
                      onChange={e => setResubmitNote(e.target.value)}
                      rows={4}
                      placeholder="수정 사항을 입력하고 다시 제출해 주세요."
                      className="lg-input w-full px-4 py-3 text-sm resize-none"
                    />
                  </div>
                </div>
                <Button
                  onClick={handleResubmit}
                  disabled={!resubmitNote.trim()}
                  className="lg-btn-gold w-full font-black py-3 rounded-xl disabled:opacity-50"
                >
                  수정 내용 재제출
                </Button>
                <Button
                  onClick={() => setStep("form")}
                  variant="outline"
                  className="w-full border border-[rgba(240,210,130,0.45)] text-[#f7e7a8] bg-[rgba(255,255,255,0.05)] hover:bg-[rgba(255,255,255,0.1)]"
                >
                  처음부터 다시 작성
                </Button>
              </div>
            )}
          </div>
        )}

        {/* STEP 3: 완료 */}
        {step === "done" && (
          <div className="lg-glass rounded-2xl p-8 shadow-lg text-center space-y-4">
            <CheckCircle className="h-16 w-16 text-[#86efac] mx-auto" />
            <h2 className="text-xl font-bold text-[#f7e7a8]">광고 등록 완료!</h2>
            <p className="text-[#c6cdf0] text-sm leading-relaxed">
              광고가 정상적으로 등록되었습니다.<br />
              선택한 기간({draft?.duration.label}) 동안 광고가 노출됩니다.<br />
              기간 종료 후 자동으로 비활성화됩니다.
            </p>
            <Link href="/ad-sponsor">
              <Button className="lg-btn-gold w-full font-black mt-2">
                광고 목록으로 돌아가기
              </Button>
            </Link>
          </div>
        )}
      </main>
    </div>
  )
}
