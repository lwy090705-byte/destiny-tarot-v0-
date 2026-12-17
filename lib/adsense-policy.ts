/**
 * 애드센스 노출 정책 — **Pi Browser 안에서는 다른 광고 네트워크를 쓰지 않는다**
 * (Pi Developer Ad Network 신청 조건: "sole usage on Pi Browser").
 *
 * 규칙
 *  - Pi Browser(`PiBrowser`/`PiNetwork` UA), `*.pinet.com` 호스트(8위 셸·정식 메인넷 래퍼),
 *    `*.pinet.com` 프레임 안, `*.minepi.com` 컨테이너 iframe 안 → `pagead2.googlesyndication.com`
 *    요청 **0건**.
 *  - 그 밖의 일반 웹(크롬·사파리·네이버 인앱·Googlebot·Mediapartners-Google 등) →
 *    기존과 똑같이 `ca-pub-3800755907918334` 스크립트를 **그대로 로드**한다.
 *
 * 왜 정적 `<script>` 가 아니라 파스 시점 로더인가
 *  - `RootLayout` 에서 `headers()` 를 읽어 서버에서 갈라내면 모든 라우트가 동적 렌더로
 *    바뀌어 첫 화면이 느려진다(오빠가 가장 싫어하는 부분). 그래서 HTML 은 모두에게 같게
 *    두고, `app/layout.tsx` 의 `<head>` **맨 앞에서 문서 파싱 중에** 동기 실행되는
 *    인라인 스크립트가 UA·호스트·프레임을 보고 그 자리에서 스크립트를 붙이거나 막는다.
 *    (본문 파싱 전에 결정되므로 요청 시점·성능은 정적 태그와 사실상 같다.)
 *  - 판정 함수는 이 스크립트가 `window.__destinyAdsense` 로 내보내고,
 *    `components/adsense-guard.tsx` 가 마운트 뒤 한 번 더 같은 함수로 확인한다
 *    (Pi Browser 는 문서가 뜬 뒤에 `window.Pi` 가 생기므로 그 시점 검사가 필요하다).
 *
 * ⚠️ 이 파일의 문자열과 `components/adsense-guard.tsx` 의 동작은 한 쌍이다.
 *    한쪽 규칙을 바꾸면 다른 쪽도 함께 확인한다.
 */

export const ADSENSE_CLIENT = 'ca-pub-3800755907918334'

export const ADSENSE_SCRIPT_SRC = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`

/** 스크립트 태그를 우리가 넣은 것인지 알아보는 표식. */
export const ADSENSE_SCRIPT_MARKER = 'data-adsense'

export type AdsenseMode =
  | 'web'
  | 'pi-browser-ua'
  | 'pinet-host'
  | 'pinet-frame'
  | 'minepi-frame'
  | 'pi-sdk'

/**
 * 문서 파싱 중 `<head>` 맨 앞에서 실행되는 인라인 로더.
 *
 * - 절대 throw 하지 않는다(광고 판정이 페이지를 막으면 안 된다).
 * - `window.__destinyAdsense.evaluate()` / `.apply()` / `.block(mode)` 를 남겨
 *   `AdsenseGuard` 가 같은 규칙을 재사용한다.
 */
export const ADSENSE_HEAD_LOADER = `(function(){try{
var SRC=${JSON.stringify(ADSENSE_SCRIPT_SRC)};
var MARK=${JSON.stringify(ADSENSE_SCRIPT_MARKER)};
function isPiUA(ua){return /PiBrowser|PiNetwork/i.test(ua||'');}
function isPinetHost(h){return /(^|\\.)pinet\\.com$/i.test(h||'');}
function isPinetUrl(u){return /(^|\\.)pinet\\.com([:\\/?#]|$)/i.test(u||'');}
function isMinepiUrl(u){return /(^|\\.)minepi\\.com([:\\/?#]|$)/i.test(u||'');}
function ancestorList(){try{return Array.prototype.slice.call(window.location.ancestorOrigins||[]);}catch(e){return [];}}
function frames(){var out=[];try{if(document.referrer)out.push(document.referrer);}catch(e){}var a=ancestorList();for(var i=0;i<a.length;i++)out.push(a[i]);return out;}
function evaluate(){
  var ua='',host='';
  try{ua=navigator.userAgent||'';}catch(e){}
  try{host=window.location.hostname||'';}catch(e){}
  if(isPiUA(ua))return{load:false,mode:'pi-browser-ua'};
  if(isPinetHost(host))return{load:false,mode:'pinet-host'};
  var f=frames(),pinet=false,minepi=false;
  for(var i=0;i<f.length;i++){if(isPinetUrl(f[i]))pinet=true;if(isMinepiUrl(f[i]))minepi=true;}
  if(pinet)return{load:false,mode:'pinet-frame'};
  var framed=false;try{framed=window.top!==window.self;}catch(e){framed=true;}
  if(framed&&minepi)return{load:false,mode:'minepi-frame'};
  try{if(typeof window.Pi!=='undefined')return{load:false,mode:'pi-sdk'};}catch(e){}
  return{load:true,mode:'web'};
}
function mark(mode){try{document.documentElement.setAttribute('data-adsense',mode);}catch(e){}}
function inject(){
  try{
    if(document.querySelector('script[src*="pagead2.googlesyndication.com"]'))return;
    var s=document.createElement('script');
    s.async=true;s.src=SRC;s.crossOrigin='anonymous';
    s.setAttribute(MARK,'1');
    (document.head||document.documentElement).appendChild(s);
  }catch(e){}
}
function block(mode){
  try{
    var n=document.querySelectorAll('script[src*="pagead2.googlesyndication.com"]');
    for(var i=0;i<n.length;i++){try{if(n[i].parentNode)n[i].parentNode.removeChild(n[i]);}catch(e){}}
  }catch(e){}
  try{
    var a=window.adsbygoogle;
    if(!a||!a.__destinyBlocked){
      var stub=function(){return 0;};
      stub.__destinyBlocked=true;
      window.adsbygoogle={__destinyBlocked:true,push:stub,loaded:true};
    }
  }catch(e){}
  mark(mode||'blocked');
}
function apply(forced){
  var d=evaluate();
  if(forced==='block'){block(d.mode);return;}
  if(d.load){mark(d.mode);inject();}else{block(d.mode);}
}
var api={evaluate:evaluate,apply:apply,block:function(m){block(m||evaluate().mode);},src:SRC};
try{window.__destinyAdsense=api;}catch(e){}
api.apply();
}catch(e){}})();`

/** 로더 판정 결과 타입(브라우저 쪽 `window.__destinyAdsense`). */
export type AdsenseRuntimeApi = {
  evaluate: () => { load: boolean; mode: AdsenseMode }
  apply: () => void
  block: (mode?: string) => void
  src: string
}

declare global {
  interface Window {
    __destinyAdsense?: AdsenseRuntimeApi
    adsbygoogle?: { __destinyBlocked?: boolean; push: (...args: unknown[]) => number; loaded?: boolean }
  }
}
