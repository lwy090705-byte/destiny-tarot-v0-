import { NextResponse } from 'next/server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * 순수 Pi SDK 진단 페이지 (/pi-test).
 *
 * Next.js 레이아웃(app/layout.tsx)·AdSense·Provider·localStorage·다른 스크립트가
 * 전혀 없는 HTML 만 반환한다. 외부에서 불러오는 스크립트는 Pi SDK 하나뿐이다.
 * 원인 규명이 끝나면 app/pi-test 폴더를 통째로 지운다.
 */
const HTML = `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<title>Pi SDK 순수 테스트 (/pi-test)</title>
<script src="https://sdk.minepi.com/pi-sdk.js" onerror="window.__piSdkLoadError=true"></script>
<style>
  * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
  html, body { margin: 0; padding: 0; }
  body {
    min-height: 100vh;
    background: linear-gradient(160deg, #140a2e 0%, #2a165f 55%, #3b1173 100%);
    color: #ffffff;
    font-family: -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Noto Sans KR", "Segoe UI", Roboto, sans-serif;
    display: flex;
    justify-content: center;
    padding: 18px 14px 32px;
  }
  .wrap { width: 100%; max-width: 390px; }
  h1 { font-size: 22px; line-height: 1.3; margin: 6px 0 4px; font-weight: 800; letter-spacing: -0.3px; }
  .sub { font-size: 13px; color: #c4b5fd; margin: 0 0 14px; line-height: 1.45; }
  .log {
    background: #000000;
    border: 1px solid #3f3f46;
    border-radius: 14px;
    padding: 12px;
    height: 270px;
    overflow-y: auto;
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, "Courier New", monospace;
    font-size: 13px;
    line-height: 1.55;
    color: #f1fff1;
    word-break: break-all;
    white-space: pre-wrap;
    box-shadow: inset 0 0 0 2px rgba(74, 222, 128, 0.12);
  }
  .line { margin: 0 0 3px; }
  .line.ok { color: #4ade80; font-weight: 800; }
  .line.err { color: #ff6b6b; font-weight: 800; }
  .line.warn { color: #facc15; }
  .line.head { color: #93c5fd; font-weight: 700; margin-top: 6px; }
  .wait {
    display: none;
    margin-top: 6px;
    padding-top: 6px;
    border-top: 1px dashed #3f3f46;
    color: #4ade80;
    font-weight: 800;
    font-size: 15px;
  }
  .btns { display: flex; flex-direction: column; gap: 14px; margin-top: 18px; }
  button.big {
    width: 100%;
    min-height: 76px;
    padding: 18px 14px;
    border: none;
    border-radius: 18px;
    font-size: 19px;
    font-weight: 800;
    line-height: 1.25;
    color: #ffffff;
    cursor: pointer;
    font-family: inherit;
    letter-spacing: -0.2px;
    box-shadow: 0 8px 22px rgba(0, 0, 0, 0.35);
    transition: transform 0.08s ease, opacity 0.15s ease;
  }
  button.big:active { transform: scale(0.98); }
  button.big:disabled { opacity: 0.4; cursor: not-allowed; box-shadow: none; }
  #btn-auth { background: linear-gradient(135deg, #a855f7 0%, #ec4899 100%); }
  #btn-pay { background: linear-gradient(135deg, #22c55e 0%, #0d9488 100%); }
  #btn-pay.ready { box-shadow: 0 0 0 3px rgba(74, 222, 128, 0.55), 0 8px 22px rgba(0, 0, 0, 0.35); }
  .hint { font-size: 12px; color: #c4b5fd; margin: 12px 2px 0; line-height: 1.5; text-align: center; }
  .note { font-size: 11px; color: #8b7cc8; margin: 6px 2px 0; text-align: center; }
</style>
</head>
<body>
<div class="wrap">
  <h1>🧪 Pi SDK 순수 테스트</h1>
  <p class="sub">AdSense·레이아웃·Provider 없이 Pi SDK 하나만 불러온 진단 페이지입니다.</p>

  <div id="log" class="log">
    <div id="lines"></div>
    <div id="wait" class="wait">대기 중: 0s</div>
  </div>

  <div class="btns">
    <button id="btn-auth" class="big" type="button">Pi 로그인 테스트 (init + authenticate)</button>
    <button id="btn-pay" class="big" type="button" disabled>1 Pi 결제 테스트 (createPayment)</button>
  </div>
  <p class="hint">로그인 성공 후에 결제 테스트 버튼이 활성화됩니다.</p>
  <p class="note">임시 진단 페이지 · www.destiny-tarot.kr/pi-test</p>
</div>

<script>
(function () {
  var logBox = document.getElementById('log');
  var lines = document.getElementById('lines');
  var waitEl = document.getElementById('wait');
  var btnAuth = document.getElementById('btn-auth');
  var btnPay = document.getElementById('btn-pay');
  var timer = null;
  var authOk = false;

  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function stamp() {
    var d = new Date();
    return pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
  }
  function log(msg, kind) {
    var line = document.createElement('div');
    line.className = 'line' + (kind ? ' ' + kind : '');
    line.textContent = '[' + stamp() + '] ' + msg;
    lines.appendChild(line);
    logBox.scrollTop = logBox.scrollHeight;
  }
  function startWait() {
    stopWait();
    var started = Date.now();
    waitEl.style.display = 'block';
    waitEl.textContent = '대기 중: 0s';
    timer = setInterval(function () {
      var s = Math.floor((Date.now() - started) / 1000);
      waitEl.textContent = '대기 중: ' + s + 's';
      logBox.scrollTop = logBox.scrollHeight;
    }, 1000);
  }
  function stopWait() {
    if (timer !== null) { clearInterval(timer); timer = null; }
    waitEl.style.display = 'none';
    waitEl.textContent = '';
  }
  function errText(e) {
    if (e === null || e === undefined) return String(e);
    if (typeof e === 'string') return e;
    if (e.message) return e.message;
    try { return JSON.stringify(e); } catch (x) { return String(e); }
  }

  /* ---------- 즉시 진단 출력 ---------- */
  log('UA: ' + navigator.userAgent);
  log('window.Pi: ' + (typeof window.Pi !== 'undefined' ? '있음 (typeof ' + typeof window.Pi + ')' : '없음'));
  log('window.top === window.self: ' + (window.top === window.self ? '예 (최상위 창)' : '아니오 (iframe 안)'));
  if (window.__piSdkLoadError) {
    log('Pi SDK 스크립트 로드 실패 (onerror)', 'err');
  }

  /* ---------- 버튼 1: Pi.init + Pi.authenticate ---------- */
  btnAuth.addEventListener('click', function () {
    log('▶ Pi.init + authenticate 시작', 'head');

    if (typeof window.Pi === 'undefined') {
      log('ERROR: window.Pi 없음 — Pi SDK가 로드되지 않았습니다', 'err');
      return;
    }

    /* Pi.init 은 기다리지 않고 동기 호출 */
    try {
      var initRet = window.Pi.init({ version: '2.0', sandbox: false });
      log('Pi.init({ version: "2.0", sandbox: false }) 호출 완료');
      if (initRet && typeof initRet.catch === 'function') {
        initRet.catch(function (e) { log('Pi.init reject: ' + errText(e), 'err'); });
      }
    } catch (e) {
      log('Pi.init THROW: ' + errText(e), 'err');
    }

    startWait();

    /* 바로 authenticate 호출 */
    try {
      window.Pi.authenticate(['username', 'payments'], function (p) {
        log('incomplete: ' + JSON.stringify(p), 'warn');
      }).then(function (res) {
        stopWait();
        log('SUCCESS: ' + res.user.username, 'ok');
        authOk = true;
        btnPay.disabled = false;
        btnPay.className = 'big ready';
      }).catch(function (err) {
        stopWait();
        log('ERROR: ' + errText(err), 'err');
      });
    } catch (e) {
      stopWait();
      log('ERROR: ' + errText(e), 'err');
    }
  });

  /* ---------- 버튼 2: 1 Pi createPayment ---------- */
  btnPay.addEventListener('click', function () {
    if (!authOk) {
      log('먼저 Pi 로그인 테스트를 성공시켜 주세요.', 'warn');
      return;
    }
    if (typeof window.Pi === 'undefined') {
      log('ERROR: window.Pi 없음', 'err');
      return;
    }
    log('▶ Pi.createPayment({ amount: 1 }) 시작', 'head');

    function postJson(url, payload) {
      return fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).then(function (r) {
        return r.text().then(function (t) {
          var body;
          try { body = JSON.parse(t); } catch (x) { body = t; }
          return { status: r.status, body: body };
        });
      });
    }

    try {
      window.Pi.createPayment({
        amount: 1,
        memo: 'Pi 순수 테스트 1 Pi 결제',
        metadata: { test: 'pi-test' }
      }, {
        onReadyForServerApproval: function (paymentId) {
          log('onReadyForServerApproval: ' + paymentId);
          postJson('/pi-test/approve', { paymentId: paymentId })
            .then(function (x) {
              log('approve 응답 ' + x.status + ': ' + JSON.stringify(x.body), (x.body && x.body.ok) ? 'ok' : 'err');
            })
            .catch(function (e) { log('approve 요청 오류: ' + errText(e), 'err'); });
        },
        onReadyForServerCompletion: function (paymentId, txid) {
          log('onReadyForServerCompletion: ' + paymentId + ' / txid: ' + txid);
          postJson('/pi-test/complete', { paymentId: paymentId, txid: txid })
            .then(function (x) {
              log('complete 응답 ' + x.status + ': ' + JSON.stringify(x.body), (x.body && x.body.ok) ? 'ok' : 'err');
              if (x.body && x.body.ok) log('결제 테스트 완료!', 'ok');
            })
            .catch(function (e) { log('complete 요청 오류: ' + errText(e), 'err'); });
        },
        onCancel: function (paymentId) {
          log('onCancel: ' + paymentId, 'warn');
        },
        onError: function (err) {
          log('onError: ' + errText(err), 'err');
        }
      });
    } catch (e) {
      log('createPayment THROW: ' + errText(e), 'err');
    }
  });
})();
</script>
</body>
</html>`

export function GET() {
  return new NextResponse(HTML, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store, max-age=0',
    },
  })
}
