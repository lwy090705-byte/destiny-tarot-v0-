/* APPWORKS 통합 현황(/admin/all) 공용 스타일 — 다크 + 골드 (#0b1220 바탕) */
export const UNIFIED_ADMIN_STYLES = `
.uaRoot, .uaRoot *, .uaRoot *::before, .uaRoot *::after { box-sizing: border-box; }
/* globals.css 의 html[data-lang="ko"] { word-break: keep-all } 이 상속돼 안내문이 줄바꿈 없이
   한 줄로 뻗고, flex 자식(.uaCard)이 min-width:auto 로 늘어나 폰 화면 오른쪽이 잘리던 문제를 막는다.
   (삼성 인터넷 등 글자 확대 브라우저에서도 overflow-wrap:anywhere 가 단어 중간이라도 줄을 바꾼다.) */
.uaRoot, .uaRoot * { word-break: break-word; overflow-wrap: anywhere; }
.uaRoot {
  position: fixed;
  inset: 0;
  width: 100%;
  max-width: 100%;
  overflow-y: auto;
  overflow-x: hidden;
  overscroll-behavior-x: none;
  -webkit-overflow-scrolling: touch;
  -webkit-text-size-adjust: 100%;
  text-size-adjust: 100%;
  background:
    radial-gradient(120% 60% at 50% -10%, rgba(212,175,55,.16), transparent 60%),
    radial-gradient(90% 50% at 100% 100%, rgba(56,189,248,.08), transparent 60%),
    #0b1220;
  color: #f5f1e6;
  font-family: var(--font-sans), 'Noto Sans KR', system-ui, -apple-system, sans-serif;
  padding: calc(env(safe-area-inset-top) + 14px) 14px calc(env(safe-area-inset-bottom) + 24px);
  z-index: 9999;
}
/* 이 화면이 떠 있을 때 문서(body)가 가로로 넓어져 안드로이드 크롬 레이아웃 폭이 늘어나는 것을 막는다. */
html:has(.uaRoot), body:has(.uaRoot) { overflow-x: hidden; max-width: 100%; }
.uaShell { max-width: 430px; width: 100%; min-width: 0; margin: 0 auto; display: flex; flex-direction: column; gap: 12px; }
/* flex 세로 배치 자식들이 내용 최소폭 때문에 셸보다 넓어지지 않도록 고정 */
.uaShell > * { min-width: 0; max-width: 100%; }
.uaTopRow { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; min-width: 0; }
.uaTopRow > div { min-width: 0; }
.uaKicker { font-size: 11px; letter-spacing: .18em; color: #f0c75e; font-weight: 700; }
.uaTop h1 { font-size: 26px; font-weight: 800; margin: 2px 0 0; letter-spacing: -.02em; color: #fff; }
.uaSub { margin: 4px 0 0; font-size: 12px; color: #9aa7bd; }
.uaSub b { color: #f5f1e6; font-weight: 700; }
.uaTopActs { display: flex; gap: 6px; }
.uaRound {
  width: 38px; height: 38px; border-radius: 50%;
  border: 1px solid rgba(212,175,55,.5);
  background: rgba(212,175,55,.12); color: #f0c75e;
  font-size: 18px; font-weight: 700; line-height: 1;
}
.uaRound:disabled { opacity: .5; }

.uaHero, .uaPayHero, .uaCard {
  border-radius: 18px;
  border: 1px solid rgba(212,175,55,.22);
  background: linear-gradient(165deg, rgba(22,32,54,.96) 0%, rgba(10,16,30,.96) 100%);
  box-shadow: 0 10px 30px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,255,255,.04);
  padding: 16px;
  width: 100%; max-width: 100%; min-width: 0;
}
.uaHero {
  border-color: rgba(212,175,55,.55);
  background:
    radial-gradient(90% 120% at 0% 0%, rgba(212,175,55,.22), transparent 55%),
    linear-gradient(165deg, #17223a 0%, #0b1220 100%);
}
.uaHeroTop, .uaPayHeroTop { display: flex; justify-content: space-between; align-items: center; font-size: 12px; color: #f0c75e; font-weight: 700; letter-spacing: .04em; }
.uaChipSoft {
  font-size: 11px; font-weight: 600; color: #f5f1e6;
  background: rgba(255,255,255,.08); border: 1px solid rgba(255,255,255,.12);
  border-radius: 999px; padding: 2px 8px;
}
.uaHeroNum { font-size: 44px; font-weight: 800; letter-spacing: -.03em; color: #fff; line-height: 1.15; margin-top: 4px; }
.uaHeroNote { font-size: 11px; color: #9aa7bd; margin-top: 4px; line-height: 1.45; }
.uaHeroSplit { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin-top: 12px; }
.uaHeroCell {
  background: rgba(255,255,255,.05); border: 1px solid rgba(255,255,255,.08);
  border-radius: 12px; padding: 8px 9px; display: flex; flex-direction: column; gap: 2px; min-width: 0;
}
.uaHeroCell span { font-size: 10.5px; color: #9aa7bd; }
.uaHeroCell b { font-size: 18px; color: #f5f1e6; font-weight: 800; }

.uaPayHero { border-color: rgba(212,175,55,.4); }
.uaGoldDot { width: 8px; height: 8px; border-radius: 50%; background: #f0c75e; box-shadow: 0 0 12px rgba(240,199,94,.8); }
.uaPayHeroRow { display: flex; align-items: baseline; gap: 5px; margin-top: 6px; }
.uaPayHeroRow b { font-size: 32px; font-weight: 800; color: #f0c75e; letter-spacing: -.02em; }
.uaPayHeroRow i { font-style: normal; font-size: 14px; color: #9aa7bd; margin-right: 8px; }
.uaPayHeroApps { display: flex; flex-wrap: wrap; gap: 6px 14px; margin-top: 6px; font-size: 12px; color: #f5f1e6; }

.uaCardHead { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 12px; min-width: 0; }
.uaCardHead > div { min-width: 0; }
.uaAppTitle { display: flex; align-items: center; gap: 10px; min-width: 0; }
.uaDot { width: 10px; height: 10px; border-radius: 50%; flex: 0 0 auto; box-shadow: 0 0 10px currentColor; }
.uaAppTitle h2 { font-size: 16px; font-weight: 800; margin: 0; color: #fff; }
.uaAppTitle p { margin: 1px 0 0; font-size: 11px; color: #9aa7bd; }
.uaBadge { font-size: 11px; font-weight: 700; border: 1px solid; border-radius: 999px; padding: 3px 9px; white-space: nowrap; }

.uaTriple { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.uaTripleCell {
  background: rgba(255,255,255,.045); border: 1px solid rgba(255,255,255,.08);
  border-radius: 12px; padding: 9px 10px; display: flex; flex-direction: column; gap: 3px; min-width: 0;
}
.uaTripleCell span { font-size: 10.5px; color: #9aa7bd; }
.uaTripleCell b { font-size: 20px; font-weight: 800; color: #f5f1e6; letter-spacing: -.02em; }

.uaMiniNote { font-size: 11px; color: #9aa7bd; margin: 8px 0 0; line-height: 1.5; }
.uaPayRow { margin-top: 12px; padding-top: 12px; border-top: 1px dashed rgba(212,175,55,.25); }
.uaPayMain { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
.uaPayMain span { font-size: 12px; color: #9aa7bd; }
.uaPayMain b { font-size: 17px; font-weight: 800; color: #f0c75e; }
.uaNoData { color: #9aa7bd !important; font-size: 15px !important; }
.uaKinds { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 8px; }
.uaKind { font-size: 10.5px; color: #f5f1e6; background: rgba(212,175,55,.1); border: 1px solid rgba(212,175,55,.25); border-radius: 999px; padding: 2px 8px; }

.uaRecent, .uaLedger { list-style: none; margin: 10px 0 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }
.uaRecent li {
  display: grid; grid-template-columns: 66px minmax(0, 1fr) auto; gap: 6px; align-items: center;
  font-size: 12px; padding: 6px 8px; border-radius: 10px; background: rgba(255,255,255,.035);
  min-width: 0;
}
.uaRecentWhen { color: #9aa7bd; font-size: 11px; }
.uaRecentWhat { color: #f5f1e6; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.uaRecentWhat em { font-style: normal; color: #9aa7bd; }
.uaRecentAmt { color: #f0c75e; font-weight: 800; font-size: 12px; white-space: nowrap; }

.uaNotice {
  margin-top: 12px; border-radius: 12px; padding: 10px 11px;
  border: 1px solid rgba(251,191,36,.4); background: rgba(251,191,36,.08);
}
.uaNoticeHead { display: flex; align-items: center; gap: 6px; font-size: 12px; color: #fcd34d; }
.uaNoticeIc {
  width: 16px; height: 16px; border-radius: 50%; background: #fbbf24; color: #1b1300;
  font-size: 11px; font-weight: 900; display: inline-flex; align-items: center; justify-content: center;
}
.uaNotice p { margin: 6px 0 0; font-size: 11.5px; line-height: 1.5; color: #fde68a; overflow-wrap: anywhere; }
.uaNotice em { font-style: normal; color: #9aa7bd; font-size: 11px; }
/* KST 안내 — 경고가 아닌 정보 박스(차분한 하늘색) */
.uaNotice.uaNoticeInfo { border-color: rgba(125,211,252,.32); background: rgba(56,189,248,.07); }
.uaNotice.uaNoticeInfo .uaNoticeHead { color: #bae6fd; }
.uaNotice.uaNoticeInfo .uaNoticeIc { background: #7dd3fc; color: #06202e; }
.uaNotice.uaNoticeInfo p { color: #cfe8fb; }

.uaBars { display: flex; align-items: flex-end; gap: 5px; height: 44px; margin-top: 10px; }
.uaBars i { flex: 1; background: linear-gradient(180deg, rgba(251,146,60,.95), rgba(251,146,60,.35)); border-radius: 4px 4px 2px 2px; min-height: 4px; }

.uaLedger li { padding: 9px 10px; border-radius: 12px; background: rgba(255,255,255,.04); border: 1px solid rgba(255,255,255,.06); }
.uaLedgerTop { display: flex; align-items: center; gap: 7px; }
.uaLedgerTop b { font-size: 13px; color: #f5f1e6; flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.uaAppTag { font-size: 10px; font-weight: 800; border-radius: 6px; padding: 2px 6px; }
.uaAppTag.tarot { background: rgba(192,132,252,.18); color: #d8b4fe; border: 1px solid rgba(192,132,252,.4); }
.uaAppTag.robot { background: rgba(56,189,248,.16); color: #7dd3fc; border: 1px solid rgba(56,189,248,.4); }
.uaAppTag.ham { background: rgba(251,146,60,.16); color: #fdba74; border: 1px solid rgba(251,146,60,.4); }
.uaLedgerSub { display: flex; justify-content: space-between; gap: 8px; margin-top: 4px; font-size: 11px; color: #9aa7bd; }
.uaLedgerSub span:first-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

.uaCard.uaCenter { display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 30px 16px; }
.uaMuted { color: #9aa7bd; font-size: 12px; margin: 0; text-align: center; line-height: 1.55; max-width: 100%; overflow-wrap: anywhere; }
.uaLo { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 6px; padding: 22px 16px; }
.uaLo > * { max-width: 100%; min-width: 0; }
.uaLo h2 { font-size: 17px; margin: 0; color: #fff; font-weight: 800; }
.uaLo p { max-width: 100%; }
.uaLo form { display: flex; flex-direction: column; gap: 8px; width: 100%; max-width: 100%; min-width: 0; margin-top: 8px; }
.uaLock { font-size: 26px; }
.uaInput {
  width: 100%; max-width: 100%; min-width: 0; height: 46px; border-radius: 12px; border: 1px solid rgba(212,175,55,.4);
  background: rgba(255,255,255,.06); color: #fff; padding: 0 14px; font-size: 16px; outline: none;
}
.uaInput:focus { border-color: #f0c75e; box-shadow: 0 0 0 3px rgba(240,199,94,.18); }
.uaBtn {
  width: 100%; max-width: 100%; min-width: 0; height: 46px; border-radius: 12px; border: none; cursor: pointer;
  background: linear-gradient(180deg, #f6d16b, #d4af37); color: #1a1300; font-weight: 800; font-size: 15px;
}
.uaBtn:disabled { opacity: .5; }
.uaErr { color: #fca5a5; font-size: 12px; margin: 6px 0 0; text-align: center; }
.uaErrList { margin: 6px 0 0; padding-left: 18px; font-size: 11px; color: #9aa7bd; }
.uaSpin {
  width: 22px; height: 22px; border-radius: 50%;
  border: 2px solid rgba(212,175,55,.25); border-top-color: #f0c75e; animation: uaSpin 0.8s linear infinite;
}
@keyframes uaSpin { to { transform: rotate(360deg); } }
.uaBottomRow { display: flex; justify-content: center; margin-top: 2px; }
.uaGhost {
  background: none; border: 1px solid rgba(255,255,255,.16); color: #9aa7bd;
  border-radius: 999px; padding: 7px 14px; font-size: 12px; cursor: pointer;
}
.uaFoot { text-align: center; font-size: 10.5px; color: #6b7a93; margin: 4px 0 0; line-height: 1.5; }

/* ── 탭 바 (요약 · 타로 · 로봇 · 햄찌팡 · Pi 앱) ─────────────────────── */
.uaTabBar {
  position: sticky; top: 4px; z-index: 40;
  display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 4px;
  margin: 0; padding: 7px; width: 100%; max-width: 100%; min-width: 0;
  background: rgba(11,18,32,.94);
  -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px);
  border: 1px solid rgba(212,175,55,.22);
  border-radius: 16px;
  box-shadow: 0 6px 18px rgba(0,0,0,.35);
}
.uaTabBtn {
  height: 36px; border-radius: 11px; padding: 0 1px; min-width: 0;
  border: 1px solid rgba(212,175,55,.32); background: rgba(255,255,255,.045);
  color: #cdd6e6; font-size: 12px; font-weight: 800; cursor: pointer; white-space: nowrap;
  overflow: hidden; text-overflow: ellipsis; letter-spacing: -.02em;
}
.uaTabBtn.on {
  background: linear-gradient(135deg, #fbe7a0 0%, #f0c75e 45%, #c99a24 100%);
  color: #1a1300; border-color: rgba(255,255,255,.55);
  box-shadow: 0 4px 14px rgba(240,199,94,.28);
}

/* ── 탭 내부 공통 ─────────────────────────────────────────────────── */
.uaTabWrap { display: flex; flex-direction: column; gap: 12px; }
.uaSubTabs { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 5px; }
.uaPill {
  height: 34px; border-radius: 999px; border: 1px solid rgba(212,175,55,.3);
  background: rgba(255,255,255,.04); color: #b9c4d8; font-size: 11.5px; font-weight: 800;
  cursor: pointer; white-space: nowrap; padding: 0 2px; min-width: 0;
  overflow: hidden; text-overflow: ellipsis;
}
.uaPill.on { background: rgba(240,199,94,.18); border-color: rgba(240,199,94,.7); color: #ffe9a8; }

.uaSec {
  border-radius: 18px; border: 1px solid rgba(212,175,55,.22);
  background: linear-gradient(165deg, rgba(22,32,54,.96) 0%, rgba(10,16,30,.96) 100%);
  box-shadow: 0 10px 30px rgba(0,0,0,.32), inset 0 1px 0 rgba(255,255,255,.04);
  padding: 14px; width: 100%; max-width: 100%; min-width: 0;
}
.uaSecHead { display: flex; justify-content: space-between; align-items: baseline; flex-wrap: wrap; gap: 2px 8px; margin: 0 0 10px; }
.uaSecHead h2 { margin: 0; font-size: 13.5px; font-weight: 800; color: #f0c75e; letter-spacing: .01em; white-space: nowrap; }
.uaSecHead small { font-size: 10.5px; color: #9aa7bd; font-weight: 600; text-align: right; margin-left: auto; min-width: 0; overflow-wrap: anywhere; }
.uaSub2 { font-size: 11px; color: #9aa7bd; margin: 8px 0 0; line-height: 1.5; overflow-wrap: anywhere; }
.uaSub2 b { color: #f5f1e6; }
.uaGenLine { font-size: 10.5px; color: #7d8aa3; margin: 0; text-align: right; overflow-wrap: anywhere; }

.uaGrid2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.uaGrid3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 7px; }
.uaGrid4 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; }
.uaGrid5 { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 5px; }
.uaStat {
  background: rgba(255,255,255,.045); border: 1px solid rgba(255,255,255,.08);
  border-radius: 12px; padding: 9px 10px; display: flex; flex-direction: column; gap: 2px; min-width: 0;
}
.uaStat span { font-size: 10.5px; color: #9aa7bd; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.uaStat b { font-size: 18px; font-weight: 800; color: #f5f1e6; letter-spacing: -.02em; font-variant-numeric: tabular-nums; }
.uaStat.isz b { font-size: 15px; }
.uaStat em { font-style: normal; font-size: 10.5px; color: #f0c75e; font-variant-numeric: tabular-nums; }
.uaStat i { font-style: normal; font-size: 10.5px; color: #9aa7bd; }

/* ── 표 ───────────────────────────────────────────────────────────── */
.uaTable { width: 100%; border-collapse: collapse; font-size: 11px; font-variant-numeric: tabular-nums; }
/* 표가 카드보다 넓어지면(글자 확대 등) 페이지가 아니라 그 표 안에서만 가로 스크롤되게 */
.uaTableWrap { width: 100%; max-width: 100%; min-width: 0; overflow-x: auto; -webkit-overflow-scrolling: touch; }
.uaTable th { text-align: right; padding: 4px 2px; color: #9aa7bd; font-size: 10px; font-weight: 700; white-space: nowrap; }
.uaTable th:first-child, .uaTable td:first-child { text-align: left; }
.uaTable td { text-align: right; padding: 6px 2px; border-top: 1px solid rgba(212,175,55,.14); color: #e8edf6; white-space: nowrap; }
.uaTable td:first-child { color: #cdd6e6; }
.uaTable td.hl { color: #ffe9a8; font-weight: 800; }
.uaTable td.dim { color: #7d8aa3; }
.uaTable.tight { font-size: 10.5px; }
.uaTable.tight th, .uaTable.tight td { padding-left: 1px; padding-right: 1px; }
.uaScrollBox { max-height: 270px; overflow-y: auto; overflow-x: auto; -webkit-overflow-scrolling: touch; border: 1px solid rgba(212,175,55,.16); border-radius: 10px; }
.uaScrollBox table thead th { position: sticky; top: 0; background: #101a2e; z-index: 1; }
.uaScrollBox table td, .uaScrollBox table th { padding-left: 7px; padding-right: 7px; }
.uaCardTap { cursor: pointer; }
.uaCardTap:active { opacity: .92; }
.uaTapHint { font-size: 10.5px; color: #9aa7bd; white-space: nowrap; }

/* ── 막대 차트 ───────────────────────────────────────────────────── */
.uaChart { display: flex; align-items: flex-end; gap: 2px; height: 118px; margin-top: 8px; padding: 0 2px; overflow: hidden; }
.uaChartCol { flex: 1; min-width: 0; height: 100%; display: flex; flex-direction: column; justify-content: flex-end; align-items: center; gap: 3px; background: transparent; border: none; padding: 0; color: inherit; font: inherit; }
.uaChartBars { display: flex; align-items: flex-end; justify-content: center; gap: 1px; width: 100%; height: 96px; }
.uaChartBars i { flex: 1; max-width: 12px; border-radius: 3px 3px 1px 1px; min-height: 2px; }
.uaChartBars i.gold { background: linear-gradient(180deg, #ffe9a8 0%, #d4af37 100%); }
.uaChartBars i.goldSel { background: linear-gradient(180deg, #fff9e3 0%, #f7d774 60%, #e2b73a 100%); box-shadow: 0 0 8px rgba(251,191,36,.55); }
.uaChartBars i.purple { background: #8b5cf6; }
.uaChartBars i.blue { background: linear-gradient(180deg, #7dd3fc 0%, #0ea5e9 100%); }
.uaChartBars i.sky { background: rgba(125,211,252,.45); }
.uaChartBars i.orange { background: linear-gradient(180deg, #fdba74 0%, #fb923c 100%); }
.uaChartBars i.orangeSoft { background: rgba(253,186,116,.45); }
.uaChartLab { font-size: 7.5px; color: #7d8aa3; line-height: 1; white-space: nowrap; font-variant-numeric: tabular-nums; letter-spacing: -.02em; }
.uaChartCol.on .uaChartLab { color: #ffe9a8; font-weight: 800; }
.uaLegend { display: flex; flex-wrap: wrap; gap: 4px 12px; margin-top: 8px; font-size: 10px; color: #9aa7bd; }
.uaLegend i { display: inline-block; width: 8px; height: 8px; border-radius: 2px; margin-right: 4px; vertical-align: -1px; }

/* ── 가로 비중 막대 (국가/언어/유입경로) ───────────────────────────── */
.uaRankList { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.uaRankTop { display: flex; align-items: baseline; gap: 6px; font-size: 11.5px; }
.uaRankName { flex: 1; min-width: 0; font-weight: 700; color: #e8edf6; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.uaRankVal { color: #f0c75e; font-weight: 800; font-variant-numeric: tabular-nums; white-space: nowrap; }
.uaRankPct { width: 42px; text-align: right; color: #9aa7bd; font-size: 10.5px; font-variant-numeric: tabular-nums; white-space: nowrap; }
.uaRankTopWide .uaRankPct { width: auto; min-width: 42px; }
.uaRankBar { height: 5px; border-radius: 99px; background: rgba(255,255,255,.07); overflow: hidden; margin-top: 3px; }
.uaRankBar i { display: block; height: 100%; border-radius: 99px; background: linear-gradient(90deg, rgba(240,199,94,.95), rgba(240,199,94,.35)); }
.uaRankBar.blue i { background: linear-gradient(90deg, rgba(56,189,248,.95), rgba(56,189,248,.3)); }
.uaRankBar.orange i { background: linear-gradient(90deg, rgba(251,146,60,.95), rgba(251,146,60,.3)); }

/* ── 커뮤니티 ─────────────────────────────────────────────────────── */
.uaSearchRow { display: flex; gap: 6px; }
.uaSearchInput {
  flex: 1; min-width: 0; height: 42px; border-radius: 12px; box-sizing: border-box;
  border: 1px solid rgba(212,175,55,.4); background: rgba(255,255,255,.06);
  color: #fff; padding: 0 12px; font-size: 14px; outline: none;
}
.uaSearchInput:focus { border-color: #f0c75e; box-shadow: 0 0 0 3px rgba(240,199,94,.18); }
.uaSearchBtn {
  height: 42px; padding: 0 14px; border-radius: 12px; border: none; cursor: pointer;
  background: linear-gradient(180deg, #f6d16b, #d4af37); color: #1a1300; font-weight: 800; font-size: 12.5px; white-space: nowrap;
}
.uaSearchBtn:disabled { opacity: .5; }
.uaFilterRow { display: flex; gap: 5px; margin-top: 8px; min-width: 0; }
.uaFilterBtn {
  flex: 1; min-width: 0; height: 32px; border-radius: 999px; border: 1px solid rgba(212,175,55,.28);
  background: rgba(255,255,255,.04); color: #b9c4d8; font-size: 11px; font-weight: 800; cursor: pointer; white-space: nowrap;
  overflow: hidden; text-overflow: ellipsis;
}
.uaFilterBtn.on { background: rgba(240,199,94,.18); border-color: rgba(240,199,94,.7); color: #ffe9a8; }
.uaPostList { list-style: none; margin: 10px 0 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.uaPost { padding: 9px 10px; border-radius: 12px; background: rgba(255,255,255,.035); border: 1px solid rgba(212,175,55,.16); min-width: 0; }
.uaPost.uaPostHidden { border-color: rgba(248,113,113,.42); background: rgba(248,113,113,.06); }
.uaPostTop { display: flex; align-items: center; gap: 6px; }
.uaPostTitle { flex: 1; min-width: 0; font-size: 12.5px; font-weight: 800; color: #ffe9a8; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.uaPostWhen { font-size: 10px; color: #9aa7bd; white-space: nowrap; }
.uaPostMeta { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 7px; margin-top: 4px; font-size: 10.5px; color: #9aa7bd; }
.uaPostPreview { margin-top: 4px; font-size: 11.5px; color: #c9d2e2; line-height: 1.45; overflow-wrap: anywhere; }
.uaPostActs { display: flex; gap: 6px; margin-top: 8px; flex-wrap: wrap; }
.uaTag { display: inline-block; font-size: 9.5px; font-weight: 800; border-radius: 999px; padding: 1px 7px; border: 1px solid; white-space: nowrap; }
.uaTag.on { color: #6ee7b7; border-color: rgba(52,211,153,.45); background: rgba(52,211,153,.12); }
.uaTag.off { color: #fca5a5; border-color: rgba(248,113,113,.5); background: rgba(248,113,113,.12); }
.uaTag.auto { color: #fcd34d; border-color: rgba(251,191,36,.45); background: rgba(251,191,36,.1); }
.uaTag.cat { color: #c4b5fd; border-color: rgba(139,92,246,.4); background: rgba(139,92,246,.12); }
.uaBtnMini {
  min-height: 30px; padding: 0 11px; border-radius: 999px; font-size: 11px; font-weight: 800;
  color: #f0c75e; background: rgba(212,175,55,.12); border: 1px solid rgba(212,175,55,.45); cursor: pointer; white-space: nowrap;
}
.uaBtnMini.off { color: #fca5a5; border-color: rgba(248,113,113,.5); background: rgba(248,113,113,.1); }
.uaBtnMini.primary { color: #1a1300; background: linear-gradient(180deg, #f6d16b, #d4af37); border-color: rgba(255,255,255,.45); }
.uaBtnMini:disabled { opacity: .5; }
.uaComments { margin-top: 8px; padding-top: 8px; border-top: 1px dashed rgba(212,175,55,.22); display: flex; flex-direction: column; gap: 6px; }
.uaComment { padding: 6px 8px; border-radius: 10px; background: rgba(255,255,255,.03); font-size: 11px; min-width: 0; }
.uaComment.uaCommentHidden { border: 1px solid rgba(248,113,113,.35); }
.uaCommentTop { display: flex; align-items: center; gap: 6px; }
.uaCommentTop b { font-size: 11px; color: #e8edf6; }
.uaCommentTop time { flex: 1; font-size: 9.5px; color: #7d8aa3; }
.uaCommentBody { margin-top: 3px; color: #c9d2e2; line-height: 1.45; overflow-wrap: anywhere; }

/* ── 포인트 지급 ──────────────────────────────────────────────────── */
.uaUserCard { padding: 11px; border-radius: 14px; background: rgba(255,255,255,.04); border: 1px solid rgba(212,175,55,.3); }
.uaUserRow { display: flex; justify-content: space-between; gap: 10px; padding: 4px 0; font-size: 11.5px; border-bottom: 1px dashed rgba(212,175,55,.12); }
.uaUserRow:last-child { border-bottom: none; }
.uaUserRow span { color: #9aa7bd; white-space: nowrap; }
.uaUserRow b { color: #e8edf6; font-weight: 700; text-align: right; overflow-wrap: anywhere; }
.uaUserRow b.gold { color: #f0c75e; font-weight: 800; font-size: 13px; }
.uaResultList { display: flex; flex-direction: column; gap: 6px; margin-top: 8px; }
.uaResultItem {
  display: flex; align-items: center; gap: 8px; padding: 8px 10px; border-radius: 12px;
  background: rgba(255,255,255,.04); border: 1px solid rgba(212,175,55,.22); cursor: pointer; text-align: left; width: 100%; color: inherit; font: inherit;
}
.uaResultItem.on { border-color: rgba(240,199,94,.8); background: rgba(240,199,94,.13); }
.uaResultMain { flex: 1; min-width: 0; }
.uaResultMain b { display: block; font-size: 12.5px; color: #ffe9a8; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.uaResultMain span { display: block; font-size: 10px; color: #9aa7bd; margin-top: 2px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.uaField { display: flex; flex-direction: column; gap: 5px; margin-top: 10px; }
.uaField label { font-size: 11px; color: #b9c4d8; font-weight: 700; }
.uaFieldNote { font-size: 10px; color: #7d8aa3; line-height: 1.45; margin: 0; }
.uaLedgerList { list-style: none; margin: 8px 0 0; padding: 0; display: flex; flex-direction: column; gap: 5px; }
.uaLedgerItem { display: grid; grid-template-columns: 64px minmax(0, 1fr) auto; gap: 6px; align-items: center; padding: 6px 8px; border-radius: 10px; background: rgba(255,255,255,.035); font-size: 11px; }
.uaLedgerWhen { color: #7d8aa3; font-size: 10px; font-variant-numeric: tabular-nums; white-space: nowrap; }
.uaLedgerWhat { min-width: 0; color: #e8edf6; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.uaLedgerWhat em { font-style: normal; color: #9aa7bd; }
.uaLedgerAmt { font-weight: 800; font-variant-numeric: tabular-nums; white-space: nowrap; }
.uaLedgerAmt.plus { color: #6ee7b7; }
.uaLedgerAmt.minus { color: #fca5a5; }

/* ── Pi 앱 신청 관리 ─────────────────────────────────────────────── */
.uaTag.featured {
  color: #1a1300; border-color: rgba(255,255,255,.5);
  background: linear-gradient(135deg, #fbe7a0 0%, #f0c75e 45%, #c99a24 100%);
}
.uaTag.pi-pending { color: #fcd34d; border-color: rgba(251,191,36,.45); background: rgba(251,191,36,.1); }
.uaTag.pi-approved { color: #6ee7b7; border-color: rgba(52,211,153,.45); background: rgba(52,211,153,.12); }
.uaTag.pi-rejected { color: #fca5a5; border-color: rgba(248,113,113,.5); background: rgba(248,113,113,.12); }
.uaTag.pi-hidden { color: #cbd5e1; border-color: rgba(148,163,184,.45); background: rgba(148,163,184,.14); }
.uaPiList { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 9px; }
.uaPiCard {
  padding: 11px; border-radius: 14px; min-width: 0;
  background: rgba(255,255,255,.04); border: 1px solid rgba(212,175,55,.22);
}
.uaPiCardHead { display: flex; align-items: flex-start; gap: 10px; min-width: 0; }
.uaPiMain { flex: 1; min-width: 0; }
.uaPiTitleRow { display: flex; align-items: center; flex-wrap: wrap; gap: 5px 7px; min-width: 0; }
.uaPiName { font-size: 14px; font-weight: 800; color: #fff; overflow-wrap: anywhere; }
.uaPiTagline { margin: 4px 0 0; font-size: 11.5px; color: #c9d2e2; line-height: 1.45; overflow-wrap: anywhere; }
.uaPiBadges { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 8px; }
.uaPiUrlRow { display: flex; align-items: center; min-width: 0; margin-top: 7px; }
.uaPiUrl {
  display: block; max-width: 100%; min-width: 0; font-size: 11px; color: #7dd3fc;
  text-decoration: none; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.uaPiUrl:hover, .uaPiUrl:focus { text-decoration: underline; }
.uaPiUrlBad { font-size: 10.5px; color: #fca5a5; line-height: 1.45; overflow-wrap: anywhere; }
.uaPiMeta { display: flex; flex-wrap: wrap; gap: 3px 10px; margin-top: 7px; font-size: 10.5px; color: #9aa7bd; font-variant-numeric: tabular-nums; }
.uaPiNote { margin: 6px 0 0; font-size: 10.5px; color: #9aa7bd; line-height: 1.45; overflow-wrap: anywhere; }
.uaPiActs { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 9px; }

/* ── 모달 · 토스트 ────────────────────────────────────────────────── */
.uaModalBg { position: fixed; inset: 0; z-index: 110; display: flex; align-items: center; justify-content: center; padding: 18px; background: rgba(2,4,16,.8); }
.uaModal {
  width: 100%; max-width: 360px; border-radius: 18px; border: 1px solid rgba(212,175,55,.5);
  background: linear-gradient(165deg, #17223a 0%, #0b1220 100%); padding: 16px;
  box-shadow: 0 20px 50px rgba(0,0,0,.5); color: #f5f1e6;
}
.uaModal h3 { margin: 0 0 8px; font-size: 15.5px; font-weight: 800; color: #f0c75e; }
.uaModalBody { font-size: 12.5px; color: #e8edf6; line-height: 1.6; margin: 0 0 8px; overflow-wrap: anywhere; }
.uaModalBody b { color: #ffe9a8; }
.uaModalWarn { margin: 10px 0 0; padding: 9px 10px; border-radius: 10px; border: 1px solid rgba(248,113,113,.45); background: rgba(248,113,113,.1); color: #fecaca; font-size: 12px; line-height: 1.55; overflow-wrap: anywhere; }
.uaModalWarn b { color: #fca5a5; }
.uaModalRow { display: flex; justify-content: space-between; gap: 10px; padding: 6px 0; border-bottom: 1px dashed rgba(212,175,55,.18); font-size: 12px; }
.uaModalRow span { color: #9aa7bd; white-space: nowrap; }
.uaModalRow b { color: #f5f1e6; text-align: right; overflow-wrap: anywhere; }
.uaModalRow b.gold { color: #f0c75e; font-size: 14px; }
.uaModalActs { display: flex; gap: 8px; margin-top: 14px; }
.uaModalCancel { flex: 1; height: 44px; border-radius: 12px; border: 1px solid rgba(255,255,255,.2); background: rgba(255,255,255,.05); color: #cdd6e6; font-size: 13px; font-weight: 800; cursor: pointer; }
.uaModalOk { flex: 1; height: 44px; border-radius: 12px; border: none; background: linear-gradient(180deg, #f6d16b, #d4af37); color: #1a1300; font-size: 13.5px; font-weight: 800; cursor: pointer; }
.uaModalOk.danger { background: linear-gradient(180deg, #fca5a5, #ef4444); color: #1a0505; }
.uaModalOk:disabled { opacity: .5; }
.uaToast {
  position: fixed; left: 50%; bottom: calc(env(safe-area-inset-bottom) + 22px); transform: translateX(-50%);
  z-index: 130; max-width: calc(100vw - 32px); padding: 10px 16px; border-radius: 999px;
  background: linear-gradient(135deg, #fff6cf 0%, #ffe184 32%, #f0c23c 68%, #c99a24 100%);
  color: #2a1a03; font-size: 12.5px; font-weight: 800; text-align: center; box-shadow: 0 10px 26px rgba(251,191,36,.38);
}

/* ── 좁은 안드로이드 폭(≤380px) · 설치형(PWA) 안전 여백 ───────────── */
@media (max-width: 380px) {
  .uaRoot { padding-left: 10px; padding-right: 10px; }
  .uaSec { padding: 12px; }
  .uaHero, .uaPayHero, .uaCard { padding: 14px; }
  .uaTop h1 { font-size: 24px; }
  .uaTabBar { gap: 3px; padding: 5px; }
  .uaTabBtn { font-size: 11.5px; }
  .uaFilterBtn { font-size: 10.5px; }
  .uaStat span { font-size: 10px; }
  .uaStat b { font-size: 17px; }
  .uaSecHead h2 { font-size: 13px; }
}
@media (display-mode: standalone) {
  .uaRoot { padding-top: calc(max(env(safe-area-inset-top), 26px) + 10px); }
}
`
