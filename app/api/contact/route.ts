import { NextRequest, NextResponse } from 'next/server'
import nodemailer, { type Transporter } from 'nodemailer'
import { PUBLIC_SITE_ORIGIN } from '@/lib/seo'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** 문의 알림을 받는 사업주 메일함. 방문자는 이 주소를 알 필요가 없다. */
const NOTIFY_TO = 'lwy090705@gmail.com'
const GMAIL_USER = 'lwy090705@gmail.com'

/**
 * Gmail 앱 비밀번호를 찾는다.
 * 1) Vercel 환경변수 `GMAIL_APP_PASSWORD`(또는 PIWORKS와 같은 이름 `GMAIL_APP_PASSWORD_PIWORKS`)
 * 2) 없으면 Supabase Vault 의 `GMAIL_APP_PASSWORD` (service_role 만 읽는 함수)
 * 값은 서버 안에서만 쓰고 응답·로그에 남기지 않는다.
 */
let cachedSecret: { value: string; at: number } | null = null
let secretInFlight: Promise<string | null> | null = null

function envPassword(): string | null {
  const raw = process.env.GMAIL_APP_PASSWORD || process.env.GMAIL_APP_PASSWORD_PIWORKS
  if (!raw) return null
  const trimmed = raw.replace(/\s+/g, '')
  return trimmed || null
}

async function vaultPassword(): Promise<string | null> {
  if (cachedSecret && Date.now() - cachedSecret.at < 10 * 60 * 1000) return cachedSecret.value
  if (secretInFlight) return secretInFlight

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return null

  secretInFlight = (async () => {
    try {
      const res = await fetch(`${url.replace(/\/$/, '')}/rest/v1/rpc/get_app_secret`, {
        method: 'POST',
        headers: {
          apikey: key,
          Authorization: `Bearer ${key}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ p_name: 'GMAIL_APP_PASSWORD' }),
        cache: 'no-store',
      })
      if (!res.ok) {
        console.error(JSON.stringify({ event: 'contact_mail', ok: false, error: `vault_${res.status}` }))
        return null
      }
      const data = (await res.json()) as unknown
      const value = typeof data === 'string' ? data.replace(/\s+/g, '') : ''
      if (!value) return null
      cachedSecret = { value, at: Date.now() }
      return value
    } catch (err) {
      console.error(
        JSON.stringify({ event: 'contact_mail', ok: false, error: err instanceof Error ? err.name : 'vault' }),
      )
      return null
    } finally {
      secretInFlight = null
    }
  })()

  return secretInFlight
}

let transporter: Transporter | null = null

/** 재사용하는 SMTP 연결. 앱 비밀번호가 없으면 null. */
async function mailer(): Promise<Transporter | null> {
  const pass = envPassword() || (await vaultPassword())
  if (!pass) return null
  if (transporter) return transporter
  transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: { user: GMAIL_USER, pass },
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 12000,
  })
  return transporter
}

/* --------------------------------- helpers -------------------------------- */

const hits = new Map<string, { n: number; at: number }>()

function rateLimited(ip: string): boolean {
  const now = Date.now()
  const row = hits.get(ip)
  if (!row || now - row.at > 10 * 60 * 1000) {
    hits.set(ip, { n: 1, at: now })
    return false
  }
  row.n += 1
  return row.n > 6
}

function clean(value: unknown, max: number): string {
  if (typeof value !== 'string') return ''
  return value
    .replace(/<[^>]*>/g, ' ')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max)
}

function isEmail(v: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)
}

function isPhone(v: string): boolean {
  return /^[+()\d][\d\s()\-.]{6,}$/.test(v) && v.replace(/\D/g, '').length >= 7
}

function esc(v: string): string {
  return v
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function kstStamp(date: Date): string {
  try {
    return new Intl.DateTimeFormat('ko-KR', {
      timeZone: 'Asia/Seoul',
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(date)
  } catch {
    return date.toISOString()
  }
}

const BUSINESS_TYPES: Record<string, string> = {
  ad: '광고 / 마케팅',
  dev: '앱 개발 / 기술 협력',
  content: '콘텐츠 제휴',
  invest: '투자 문의',
  pi: 'Pi Network 관련',
  other: '기타',
}

type Inquiry = {
  companyName: string
  contactName: string
  email: string
  phone: string
  businessType: string
  message: string
  lang: string
  source: string
  ip: string
  submittedAt: Date
}

/* ------------------------------ mail sending ------------------------------ */

async function sendInquiryMail(row: Inquiry): Promise<boolean> {
  const t = await mailer()
  if (!t) return false

  const typeLabel = BUSINESS_TYPES[row.businessType] || row.businessType || '미지정'
  const who = row.companyName || row.contactName || '이름 미기재'
  const subject = `[운명과 타로 제휴문의] ${typeLabel} · ${who}`
  const stamp = kstStamp(row.submittedAt)

  const fields: [string, string][] = [
    ['사업체명', row.companyName || '-'],
    ['담당자명', row.contactName || '-'],
    ['이메일', row.email || '-'],
    ['연락처', row.phone || '-'],
    ['협력 유형', typeLabel],
    ['언어', row.lang || 'ko'],
    ['접수 경로', row.source || '-'],
    ['접수 시각', `${stamp} (KST)`],
  ]

  const text = [
    '운명과 타로 사이트에 새로운 제휴·사업협력 문의가 도착했습니다.',
    '',
    '[문의 내용]',
    row.message,
    '',
    '[접수 정보]',
    ...fields.map(([k, v]) => `${k}: ${v}`),
    '',
    `— ${PUBLIC_SITE_ORIGIN.replace(/^https?:\/\//, '')} 문의 폼 자동 알림`,
  ].join('\n')

  const html = `<!doctype html><html><body style="margin:0;padding:24px;background:#0b0616;font-family:-apple-system,'Segoe UI',Roboto,sans-serif;color:#f6f2ff">
<div style="max-width:640px;margin:0 auto;background:#150d2a;border:1px solid #35275c;border-radius:14px;overflow:hidden">
<div style="padding:18px 22px;background:linear-gradient(135deg,#3a2468,#150d2a)">
<div style="font-size:13px;letter-spacing:.14em;color:#e8c46a;text-transform:uppercase">Destiny &amp; Tarot · 제휴 문의</div>
<div style="font-size:20px;font-weight:700;margin-top:6px">${esc(who)} 님의 문의</div>
<div style="font-size:13px;color:#a99ccc;margin-top:4px">${esc(typeLabel)} · ${esc(stamp)}</div>
</div>
<div style="padding:20px 22px">
<div style="font-size:12px;letter-spacing:.1em;color:#a99ccc;text-transform:uppercase;margin-bottom:8px">문의 내용</div>
<div style="white-space:pre-wrap;line-height:1.65;font-size:15px;background:#0f0820;border:1px solid #35275c;border-radius:10px;padding:14px">${esc(
    row.message,
  )}</div>
<table style="width:100%;border-collapse:collapse;margin-top:18px;font-size:14px">
${fields
  .map(
    ([k, v]) =>
      `<tr><td style="padding:8px 0;border-bottom:1px solid #2a1f47;color:#a99ccc;width:38%;vertical-align:top">${esc(
        k,
      )}</td><td style="padding:8px 0;border-bottom:1px solid #2a1f47;color:#f6f2ff">${esc(v)}</td></tr>`,
  )
  .join('')}
</table>
<p style="margin:18px 0 0;font-size:13px;color:#7b6f99">문의자가 이메일을 남겼다면 이 메일에 그대로 답장하면 됩니다.</p>
</div></div></body></html>`

  const replyTo = isEmail(row.email) ? row.email : undefined

  // 일시적인 SMTP 오류를 한 번 더 시도한다(총 2회).
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const info = await t.sendMail({
        from: `"운명과 타로" <${GMAIL_USER}>`,
        to: NOTIFY_TO,
        replyTo,
        subject,
        text,
        html,
      })
      console.log(
        JSON.stringify({
          event: 'contact_mail',
          ok: true,
          attempt,
          id: info.messageId,
          type: row.businessType,
        }),
      )
      return true
    } catch (err) {
      console.error(
        JSON.stringify({
          event: 'contact_mail',
          ok: false,
          attempt,
          error: err instanceof Error ? err.name : 'unknown',
        }),
      )
      if (attempt === 1) await new Promise((r) => setTimeout(r, 700))
    }
  }
  return false
}

/* --------------------------------- handler -------------------------------- */

export async function POST(request: NextRequest) {
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'unknown'

  if (rateLimited(ip)) {
    return NextResponse.json(
      { success: false, message: '문의가 너무 많습니다. 잠시 후 다시 시도해 주세요.' },
      { status: 429 },
    )
  }

  let body: Record<string, unknown>
  try {
    body = (await request.json()) as Record<string, unknown>
  } catch {
    return NextResponse.json({ success: false, message: '잘못된 요청입니다.' }, { status: 400 })
  }

  // 숨김 필드(봇이 채운다)
  if (typeof body.website === 'string' && body.website.trim() !== '') {
    return NextResponse.json({ success: true, message: '문의가 접수되었습니다.' })
  }

  const companyName = clean(body.companyName, 100)
  const contactName = clean(body.contactName, 80)
  const email = clean(body.email, 120)
  const phone = clean(body.phone, 60)
  const businessType = clean(body.businessType, 40)
  const message = clean(body.message, 4000)
  const lang = clean(body.lang, 12) || 'ko'
  const source = clean(body.source, 120)

  if (message.length < 5) {
    return NextResponse.json(
      { success: false, message: '문의 내용을 5자 이상 적어 주세요.' },
      { status: 400 },
    )
  }
  if (email && !isEmail(email)) {
    return NextResponse.json(
      { success: false, message: '이메일 주소를 확인해 주세요.' },
      { status: 400 },
    )
  }
  if (!email && !isPhone(phone)) {
    return NextResponse.json(
      { success: false, message: '답변받으실 이메일이나 연락처를 남겨 주세요.' },
      { status: 400 },
    )
  }

  if (!envPassword() && !(await vaultPassword())) {
    console.error(JSON.stringify({ event: 'contact_mail', ok: false, error: 'mail_not_configured' }))
    return NextResponse.json(
      { success: false, message: '접수 시스템 설정이 필요합니다. lwy090705@gmail.com으로 직접 보내 주세요.' },
      { status: 503 },
    )
  }

  const sent = await sendInquiryMail({
    companyName,
    contactName,
    email,
    phone,
    businessType,
    message,
    lang,
    source,
    ip,
    submittedAt: new Date(),
  })

  if (!sent) {
    // 메일이 나가지 못했으면 접수된 것처럼 답하지 않는다(문의가 사라지지 않게).
    return NextResponse.json(
      {
        success: false,
        message: '메일 발송에 실패했습니다. lwy090705@gmail.com으로 직접 보내 주세요.',
      },
      { status: 502 },
    )
  }

  return NextResponse.json({
    success: true,
    emailed: true,
    message: '문의가 성공적으로 접수되었습니다.',
  })
}
