/* SEC — 캔버스 HTML 정리기 «한 벌»(save-load.js 에서 옮김 · OTHER-SINKS-01 리뷰 7회차 O7-1).
   의존 0 — 편집 창(save-load.js import)과 떼어낸 템플릿 창(pages/template-browser.html module)이 같은 본문을 쓴다.
   시험 몇이 이 정리기 함수 본문을 이 파일에서 글자로 찾아 떼어 돌린다(그 함수 선언 글자를 주석에 쓰지 말 것) — 본문 밖 의존 만들지 말 것. */
/* GAP-006/RCE: 비신뢰 프로젝트 HTML 소독.
   마켓플레이스/파일에서 받은 프로젝트의 canvas HTML이 DOM에 들어올 때 실행 가능한
   벡터(on* 이벤트 핸들러·<script>·javascript: URL)를 제거한다. 정상 디자인 콘텐츠
   (div/text/img/svg/style)는 그대로 보존 — 합법 블록엔 on 핸들러나 script가 없음.
   <template>로 파싱해 inert(스크립트 미실행·이미지 미로드) 상태에서 정리 후 반환. */
/* SEC r3 N1 — 한 번 정리해 문자열로 돌려주면 받는 쪽이 «다시» 파싱한다. 파싱·직렬화는 멱등이 아니라(이름공간 뒤바뀜 꼴)
   정리기가 본 DOM 과 받는 쪽이 짓는 DOM 이 다를 수 있다 ⇒ «돌려줄 그 문자열»을 받는 쪽과 같은 맥락(div)으로 다시 파싱해
   걸러낼 것 0 · 직렬화 그대로(고정점)일 때만 돌려준다. 몇 번 돌아도 안 멈추면 던진다(N4 — '' 로 바꿔 조용히 저장하지 않는다). */
/* N4 — 정리 실패 = 그 길을 «안 탄다»(화면·state·파일 손 0) + 사용자에게 한 줄 */
/* 한 함수 안에 다 둔다 — 시험 몇이 이 함수 «본문만» 떼어 돌린다(modal-resize D9 · section-protect P6 · zoom-drop-shadow D3)
   상태(창 없는 문서·마지막 한 장 캐시)는 함수 속성 _doc · _memo([입력, 출력] — 입력 문자열 === 일 때만 · 고정점 통과분만 담음)
   캐시 = 페이지 전환·지우기의 «바꾸기 전 정리»를 바로 뒤 넣기에서 다시 씀(큰 장 두 번 파싱 X) · shortcut: 마지막 한 장만 쥠, 메모리 문제 나면 넣은 뒤 비울 것 */
function sanitizeCanvasHtml(html) {
  function once(html) {
    const doc = sanitizeCanvasHtml._doc = sanitizeCanvasHtml._doc || document.implementation.createHTMLDocument('');   // 창 없는 문서 = 스크립트·이미지 로드 0
    const root = doc.createElement('div');
    root.innerHTML = html;
    let stripped = 0;
    // 1) 앱 마크업이 안 만드는 «실행·이동 그릇» 통째 제거(SEC-SANITIZE-CANVAS-SRCDOC-01 · 앱 코드에 만드는 곳 0 — 블럭 마크업 손 0)
    //    template = 속(content)을 querySelectorAll 이 안 본다 — 편집기에선 잠자도 내보낸 HTML 에서 살아날 수 있다(앱은 파서로만 쓰고 캔버스에 안 넣음)
    //    math = 이름공간 뒤바뀜(N1)의 문 · 앱이 안 만듦(grep 0)
    //    noscript = 이 작업 문서(스크립트 꺼짐)는 속을 마크업으로, 편집 창(켜짐)은 날 글로 읽는다 — 두 파싱이 갈려 고정점이 거짓이 된다(r3 R3-1) · noembed·noframes·xmp 도 앱이 안 만듦
    //    link = 문서 전체 CSS 를 끌어오는 같은 무리(rel 무엇이든 · 앱이 캔버스에 안 만듦 · 리뷰 7회차 O7-3)
    //    style = 캔버스 안 <style> 은 편집기 문서 «전체»에 먹는 CSS(속성값 새기·화면 덮기 · 리뷰 2회차 N3) · 앱이 캔버스에 안 만듦(실 9 판·내장 템플릿·선반·Figma 출력 0 · OTHER-SINKS-01)
    root.querySelectorAll('script,template,iframe,frame,frameset,object,embed,portal,meta,base,form,math,noscript,noembed,noframes,xmp,style,link').forEach(el => { el.remove(); stripped++; });
    // 2) svg 애니메이션이 href 를 겨누면 제거(누를 때 바뀐 주소로 감) · use 의 바깥 href(# 아닌 것) 제거
    root.querySelectorAll('animate,set,animateMotion,animateTransform,animatemotion,animatetransform').forEach(el => {
      if (/^(xlink:)?href$/i.test((el.getAttribute('attributeName') || el.getAttribute('attributename') || '').trim())) { el.remove(); stripped++; }
    });
    root.querySelectorAll('use').forEach(el => {
      for (const n of ['href', 'xlink:href']) { const v = (el.getAttribute(n) || '').trim(); if (v && !v.startsWith('#')) { el.removeAttribute(n); stripped++; } }
    });
    // 3) 속성: on* · srcdoc · formaction 제거 · «주소를 받는 속성»(URL_ATTRS) 값이 javascript:/vbscript:/data:text/html 이면 제거
    //    · style 은 url(javascript:|vbscript:) 이 있을 때만 속성째(expression·behavior·-moz-binding 은 Chromium 에서 효과 0 — 걸면 scroll-behavior 같은 정상 선언까지 날아감 · SEC r1 F3)
    //    alt·title·aria-label 같은 글 속성은 값이 «javascript:» 로 시작해도 그대로(실행 0 · 글 손실 0)
    const BAD_URL = /^(javascript|vbscript):|^data:text\/html/;
    const URL_ATTRS = new Set(['href', 'xlink:href', 'src', 'srcset', 'action', 'formaction', 'poster', 'background', 'cite', 'ping', 'data', 'codebase', 'lowsrc', 'dynsrc']);
    root.querySelectorAll('*').forEach(el => {
      for (const attr of Array.from(el.attributes)) {
        const name = attr.name.toLowerCase();
        const val = (attr.value || '').replace(/[\s\u0000-\u001f]+/g, '').toLowerCase();
        if (name.startsWith('on') || name === 'srcdoc' || name === 'formaction') { el.removeAttribute(attr.name); stripped++; continue; }
        if (name === 'style' ? /url\((['"]?)(javascript|vbscript):/.test(val) : (URL_ATTRS.has(name) && BAD_URL.test(val))) { el.removeAttribute(attr.name); stripped++; }
      }
    });
    return { out: root.innerHTML, stripped };
  }
  if (html == null || html === '') return '';
  /* r3 R3-2 — 문자열 아닌 canvas(배열 등)는 받는 쪽 innerHTML 이 날 글로 바꿔 넣는다 ⇒ 그냥 돌려주지 않고 거부(N4 와 같은 «열지 않음») */
  if (typeof html !== 'string') throw new TypeError('[sanitize] canvas 가 문자열이 아님 — 열기·적용 거부');
  const memo = sanitizeCanvasHtml._memo;
  if (memo && memo[0] === html) return memo[1];
  let s = html, total = 0;
  for (let i = 0; i < 4; i++) {
    const { out, stripped } = once(s);
    total += stripped;
    if (!stripped && out === s) {
      if (total) console.warn(`[sanitize] 비신뢰 canvas에서 위험 속성/요소 ${total}건 제거`);
      sanitizeCanvasHtml._memo = [html, out]; return out;
    }
    s = out;
  }
  throw new Error('[sanitize] canvas 정리가 고정점에 안 닿음 — 열기·적용 거부');
}
if (typeof window !== 'undefined') window.sanitizeCanvasHtml = sanitizeCanvasHtml;
/* r5 R4-1 ㉡ — 정리한 문자열을 «정리기가 검사한 div 맥락» 그대로 파싱한 노드. 넣을 자리(부모)에서 다시 읽으면 해석이 달라질 수 있다 */
function canvasFragment(html) { const d = document.createElement('div'); d.innerHTML = html; const f = document.createDocumentFragment(); f.append(...d.childNodes); return f; }
if (typeof window !== 'undefined') window.canvasFragment = canvasFragment;
export { sanitizeCanvasHtml, canvasFragment };
