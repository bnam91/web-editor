/* sanitize-svg.js — «svg 문자열»을 안전한 꼴로 «다시 짓는» 순수 함수 한 벌. (1013t2B5)
 *
 * ★왜 있나
 *   마킹 블럭의 아이콘은 svg «문자열»로 dataset(data-count-icon-svg)에 실리고, 그릴 때 innerHTML 로 들어간다.
 *   로드 세척(js/io/save-load.js sanitizeCanvasHtml)은 «DOM 으로 파싱된» script·on* 만 지우고
 *   data-* 속성 «값 안의 문자열»은 안 본다 ⇒ 저장본을 손대면 `<svg onload=…>` 가 세척을 지나
 *   그리는 순간 살아난다. 그래서 «쓸 때»와 «그릴 때마다» 이 함수로 거른다.
 *
 * ★어떻게 — «걸러 내기»가 아니라 «다시 짓기»(허용목록 재구성)다.
 *   입력을 토큰으로 읽어, 허용한 태그·속성만 «새 문자열»로 다시 적는다. 그 밖은 통째로 버린다.
 *   · 뿌리는 <svg> 하나여야 한다. 아니면 ''.
 *   · 허용 태그 = SVG_ALLOWED_TAGS. 그 밖(script · style · foreignObject · use · image · a · animate* · set …)은 «안의 것까지» 버린다.
 *   · 속성(2차 · 이벨류에이터 D3~D5 반영 — 「남길 것만 남긴다」 쪽으로 좁혔다):
 *       - 값은 먼저 실체참조를 «한 번» 풀고(&amp; &lt; &gt; &quot; &apos; · &#NN; · &#xHH;) 그 풀린 값으로 판정한 뒤 다시 이스케이프한다
 *         ⇒ 두 번 걸러도 같은 글자다(멱등 — `&amp;` 가 `&amp;amp;` 로 자라지 않는다) · `&#106;avascript:` 는 풀린 채로 걸린다
 *       - on* · href · src · srcdoc · action · formaction · `class` · `data-*` · 이름에 `:` 가 든 것(xlink:href · xml:base · xmlns:xlink …) 제거
 *       - `style` 은 안전 그림 속성 허용 목록만(_SVG_STYLE_OK · url( 든 선언 버림 · 이스케이프·주석·규칙 꼴이면 속성째 버림)
 *       - 값에 javascript: / vbscript: / data:text/html 이 있으면 제거 · 역슬래시(`\`)가 있으면 제거(CSS 이스케이프 `\75rl(` 길)
 *       - 괄호는 «허용한 함수»만: url(#안쪽id) · rgb · rgba · hsl · hsla · matrix · translate · scale · rotate · skewX · skewY.
 *         그 밖의 함수(바깥 주소 url( · image-set( · expression( · var( …)가 든 값은 속성째 버린다
 *       - `id` 는 url(#…) 가 가리키는 태그(linearGradient · radialGradient · clipPath · mask)에만 남긴다.
 *         ⚠️그 id 는 문서의 다른 id 와 부딪칠 수 있다(접두사를 안 붙인다 — 붙이면 url(#…) 참조를 전부 다시 써야 한다).
 *           그림 요소(path · g …)의 id · class · data-* 를 버리는 까닭이 그것이다: 에디터의 셀렉터
 *           (.sticker-block[data-count] · #stk-count-label …)에 «아이콘 안의 가짜 요소»가 잡히지 않게.
 *   · 글자 노드는 <title> 안의 것만(실체참조를 풀고 다시 이스케이프해서) 남긴다. 주석·doctype·처리 명령은 버린다.
 *   · 글자 SVG(opts.allowText · 0.9.13 144행 · 현빈 261126 «svg 정리 범위를 넓혀» · 지디 GO) — 켤 때만 <text>·<tspan> 과 그 안 글자 노드를 남긴다.
 *       - 기본(안 켬)은 옛 바이트 그대로: text·tspan 은 버리고 dropped 에 든다(«빠진 요소: text» 토스트).
 *       - 속성은 _SVG_TEXT_ATTR_OK 만(x y dx dy rotate text-anchor dominant-baseline font-* letter-spacing + 칠·선·투명도·transform · style 은 위 허용 목록) — 값은 위 속성 판정을 그대로 거친다.
 *       - ⛔textPath(href 가 있어야 함) · 바깥 글꼴(@font-face 는 <style> 안이라 버린다 · style 허용 목록에 font-* 없음)은 여전히 버린다.
 *       - 켜는 자리 = 아이콘 라이브러리 길만(④ 미리보기·적용·저장 토스트 · ⑥ 관리자 로컬 라이브러리). ①②③⑤ 는 기본.
 *   · 안 닫힌 태그는 끝에서 닫아 준다.
 *   · ★선형 시간(D1): 여는 태그를 읽다 «문자열 끝»에 닿으면 거기서 끝낸다(뒤에 `>` 가 없으면 더 읽을 태그도 없다).
 *     옛 판은 태그마다 끝까지 다시 읽어 `<g x` 가 줄지은 16KB 에 5초가 걸렸다. 입력 상한도 20,000자로 낮췄다(아이콘은 수 KB).
 *   · 뿌리 덮어쓰기(opts.root)는 «부르는 쪽이 지은 값»이라 위 속성 판정을 안 거친다(값은 이스케이프된다) — style 을 넣는 유일한 길이다.
 *
 * ★DOM 을 안 쓴다 — 문자열만 다룬다. 그래서 유닛(tests/unit/sanitize-svg.test.mjs)이 Node 에서 그대로 돌린다.
 *   ⛔「위험한 것을 찾아 지우는」 정규식 치환이 아니다 — 출력에 들어가는 것은 이 파일이 «직접 적은» 꼴뿐이다.
 *   브라우저에서 실제로 아무것도 안 도는지는 tests/dom/marking-icon-label.dom.spec.js M3 이 잰다.
 *
 * ★이 파일이 사는 자리의 규약(js/util/) — 임자 없는 순수 함수만. 상태·DOM 소유·블럭 지식 없음.
 *
 * ★소비자 — 늘면 여기 적어라
 *   ⑴ js/blocks/sticker-block.js — 마킹 블럭의 커스텀 아이콘을 «그릴 때»(뿌리 속성 덮어쓰기 포함) + window._sanitizeSvgString 알리아스
 *   ⑵ js/count-sticker-tool.js(고전 스크립트 · 그 알리아스로) — dataset 에 «쓸 때»
 *   ⑶ js/blocks/sticker-block.js — 아이콘 스티커(shape:'icon')의 data-icon-svg 를 «그릴 때»(261114 · 예전엔 날것)
 *   ⑷ js/props/prop-iconify.js — SVG 프리셋 라이브러리 미리보기·적용(261114 · 예전엔 날것)
 *       └ 미리보기·적용·저장(썸네일 토스트) = allowText(글자 살림 · 261126)
 *   ⑹ js/panels/library-panel.js — 관리자 로컬 라이브러리 SVG(<userData>/admin-library · 사용자 폴더라 손댈 수 있다) 미리보기·벡터 넣기 «전»(LIB-FIGMA 261118) = allowText(261126)
 *   ⑸ sanitizeIconMarkup(아래) — 저장된 «아이콘»(svg 또는 iconify <img> 폴백)을 그리는 6곳: 아이콘 스티커 · 스티커 즐겨찾기 · 아이콘 창 즐겨찾기·고른 미리보기 · 모달 아이콘 · 카드 아이콘
 */

export const SVG_ALLOWED_TAGS = [
  'svg', 'g', 'path', 'circle', 'ellipse', 'rect', 'line', 'polyline', 'polygon',
  'defs', 'linearGradient', 'radialGradient', 'stop', 'clipPath', 'mask', 'title',
];
/** opts.allowText 일 때만 더 허용하는 태그(기본 허용 목록은 안 넓힌다 · ⛔textPath 없음 — href 가 있어야 한다). */
const _SVG_TEXT_TAGS = ['text', 'tspan'];
/** 입력 상한 — 넘으면 ''. 아이콘 svg 는 수 KB 다(상한이 크면 손댄 저장본이 그릴 때마다 그만큼 읽힌다). */
export const SVG_MAX_LEN = 20000;
/** opts.maxLen 의 천장(SEC-VECTOR-SVG-RAW-01 · 지디 261113 결정 A) — 벡터 블록은 MCP 상한(200000 · vector-block.js updateVectorBlock)·긴 펜 경로가 있어 아이콘 상한으로는 빈 그림이 된다.
    ⛔이 수를 «기본»으로 올리지 마라 — 아이콘 소비자는 20000 그대로다(올리는 쪽만 opts 로 연다). 선형 시간(D1)이라 상한은 읽는 시간만 늘린다. */
export const SVG_MAX_LEN_CEIL = 200000;

const _SVG_CANON = Object.create(null);
SVG_ALLOWED_TAGS.forEach((t) => { _SVG_CANON[t.toLowerCase()] = t; });
const _SVG_TEXT_CANON = Object.create(null);
_SVG_TEXT_TAGS.forEach((t) => { _SVG_TEXT_CANON[t] = t; });
/* 글자 노드를 남기는 부모(바로 위 열린 태그). text·tspan 은 allowText 일 때만 열린다 ⇒ 기본 길은 옛대로 title 만. */
const _SVG_TEXT_KEEP = { title: 1, text: 1, tspan: 1 };
/* text·tspan 에 남기는 속성 이름(소문자) — 이 밖은 버린다. 값은 _svgAttrOk(style 은 _svgStyleClean)를 그대로 거친다. */
const _SVG_TEXT_ATTR_OK = Object.create(null);
['x', 'y', 'dx', 'dy', 'rotate', 'text-anchor', 'dominant-baseline', 'font-size', 'font-weight', 'font-style', 'letter-spacing', 'font-family',
  'fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-linecap', 'stroke-linejoin', 'opacity', 'transform', 'style',
].forEach((n) => { _SVG_TEXT_ATTR_OK[n] = 1; });

const _SVG_NAME_RE = /^[A-Za-z][A-Za-z0-9:_.-]*/;
const _SVG_WS_RE = /[\u0000- ]/;

function _svgEsc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/* 실체참조를 «한 번» 푼다(되풀이 안 함 — `&amp;lt;` 는 `&lt;` 까지만). _svgEsc 의 짝이다: _svgDecode(_svgEsc(x)) === x. */
const _SVG_ENT_RE = /&(?:#(\d{1,7})|#[xX]([0-9a-fA-F]{1,6})|(amp|lt|gt|quot|apos));?/g;
const _SVG_ENT_NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
function _svgDecode(s) {
  if (s.indexOf('&') < 0) return s;
  return s.replace(_SVG_ENT_RE, (m, dec, hex, named) => {
    if (named) return _SVG_ENT_NAMED[named];
    const cp = dec ? parseInt(dec, 10) : parseInt(hex, 16);
    if (!(cp > 0) || cp > 0x10FFFF || (cp >= 0xD800 && cp <= 0xDFFF)) return '�';
    return String.fromCodePoint(cp);
  });
}

/* 값 안에서 «불러도 되는» 함수 이름(소문자). url 은 안쪽 참조(url(#id))일 때만 — 아래에서 따로 본다. */
const _SVG_FUNC_OK = { url: 1, rgb: 1, rgba: 1, hsl: 1, hsla: 1, matrix: 1, translate: 1, scale: 1, rotate: 1, skewx: 1, skewy: 1 };
/* id 를 남기는 태그 — url(#…) 가 가리키는 것들뿐. */
const _SVG_ID_TAGS = { linearGradient: 1, radialGradient: 1, clipPath: 1, mask: 1 };

/* style 은 «안전한 그림 속성»만 남긴다(VECTOR 거르개 ⑥ · 현빈 261117 — 피그마 «Copy as SVG» 의 mask-type:alpha·mix-blend-mode 가 통째 버림에 사라져 그림이 달라졌다).
   ⛔옛 규칙(2차 · D4 «style 은 무해해 보여도 통째로»)을 «허용 목록»으로 바꾼다 — 위험한 꼴은 여전히 못 지난다:
     속성째 버림 = 역슬래시(CSS 이스케이프) · 주석 · { } @ < > " (규칙·끼워넣기)
     선언째 버림 = 목록 밖 속성 · url( (안쪽 #id 도 — style 의 url 은 막는다) · rgb/rgba/hsl/hsla 밖 함수(expression·var·calc·image-set …) · 허용 밖 글자 */
const _SVG_STYLE_OK = {
  'fill': 1, 'fill-opacity': 1, 'fill-rule': 1, 'stroke': 1, 'stroke-width': 1, 'stroke-opacity': 1, 'stroke-linecap': 1, 'stroke-linejoin': 1,
  'stroke-dasharray': 1, 'stroke-dashoffset': 1, 'stroke-miterlimit': 1, 'opacity': 1, 'mask-type': 1, 'mix-blend-mode': 1, 'isolation': 1,
  'stop-color': 1, 'stop-opacity': 1, 'color': 1, 'clip-rule': 1, 'paint-order': 1, 'vector-effect': 1, 'shape-rendering': 1,
};
const _SVG_STYLE_FUNC_OK = { rgb: 1, rgba: 1, hsl: 1, hsla: 1 };
/** style 값 → 남길 선언만 «p:v;p:v» 로(없으면 ''). value 는 실체참조를 푼 값. */
function _svgStyleClean(value) {
  const v = String(value);
  if (/[\\{}@<>"]|\/\*/.test(v)) return '';
  const out = [];
  v.split(';').forEach((decl) => {
    const c = decl.indexOf(':');
    if (c < 0) return;
    const p = decl.slice(0, c).trim().toLowerCase();
    const val = decl.slice(c + 1).trim().replace(/\s*!\s*important\s*$/i, '');
    if (!_SVG_STYLE_OK[p] || !val || !/^[#A-Za-z0-9.,%() -]+$/.test(val)) return;
    const probe = val.replace(/\s+/g, '').toLowerCase();
    if (probe.indexOf('url(') >= 0) return;
    for (const m of probe.matchAll(/([a-z-]*)\(/g)) if (!_SVG_STYLE_FUNC_OK[m[1]]) return;
    out.push(p + ':' + val);
  });
  return out.join(';');
}

/** 속성을 남겨도 되나. name 은 원문 그대로, value 는 «실체참조를 푼» 값, canon 은 그 태그의 정식 이름. */
function _svgAttrOk(name, value, canon) {
  if (!/^[A-Za-z][A-Za-z0-9_.-]*$/.test(name)) return false;      // 이름에 ':' 가 든 것(xlink:href · xml:base …)도 여기서 떨어진다
  const n = name.toLowerCase();
  if (n.slice(0, 2) === 'on') return false;
  if (n === 'href' || n === 'src' || n === 'srcdoc' || n === 'action' || n === 'formaction') return false;
  if (n === 'style' || n === 'class' || n.slice(0, 5) === 'data-') return false;
  if (n === 'id' && !_SVG_ID_TAGS[canon]) return false;
  const v = String(value);
  if (v.indexOf('\\') >= 0) return false;
  const probe = v.replace(/[\u0000- ]+/g, '').toLowerCase();
  if (probe.indexOf('javascript:') >= 0 || probe.indexOf('vbscript:') >= 0 || probe.indexOf('data:text/html') >= 0) return false;
  /* 괄호 — 여는 괄호마다 바로 앞의 이름이 허용 함수여야 한다. url 은 `url(#…)` 만. */
  let at = probe.indexOf('(');
  while (at >= 0) {
    let st = at;
    while (st > 0) { const c = probe.charCodeAt(st - 1); if ((c >= 97 && c <= 122) || c === 45) st--; else break; }
    const fn = probe.slice(st, at);
    if (!_SVG_FUNC_OK[fn]) return false;
    if (fn === 'url') {
      let k = at + 1;
      const q = probe.charAt(k);
      if (q === '"' || q === "'") k++;
      if (probe.charAt(k) !== '#') return false;
    }
    at = probe.indexOf('(', at + 1);
  }
  return true;
}

/** `<name …>` 한 개를 읽는다. i = '<' 다음 글자.
 *  돌려줌 = { name, attrs:[[n,v]…], selfClose, end } · null(태그가 아니다 — 이름 꼴이 아님) · _SVG_EOF(읽다가 문자열 끝에 닿았다 = 안 닫힌 태그).
 *  ★_SVG_EOF 를 받으면 부르는 쪽은 «거기서 끝낸다» — 뒤에 `>` 가 없으니 더 읽을 태그가 없다(다시 읽으면 태그 수 × 길이 = O(n²)). */
const _SVG_EOF = { eof: true };
function _svgReadTag(src, i) {
  const m = _SVG_NAME_RE.exec(src.slice(i, i + 64));
  if (!m) return null;
  const name = m[0];
  let p = i + name.length;
  const attrs = [];
  const len = src.length;
  for (;;) {
    while (p < len && _SVG_WS_RE.test(src.charAt(p))) p++;
    if (p >= len) return _SVG_EOF;
    const c = src.charAt(p);
    if (c === '>') return { name, attrs, selfClose: false, end: p + 1 };
    if (c === '/') {
      if (src.charAt(p + 1) === '>') return { name, attrs, selfClose: true, end: p + 2 };
      p++; continue;
    }
    let q = p;
    while (q < len && !_SVG_WS_RE.test(src.charAt(q)) && src.charAt(q) !== '=' && src.charAt(q) !== '>' && src.charAt(q) !== '/') q++;
    if (q === p) { p++; continue; }
    const an = src.slice(p, q);
    p = q;
    while (p < len && _SVG_WS_RE.test(src.charAt(p))) p++;
    let av = '';
    if (src.charAt(p) === '=') {
      p++;
      while (p < len && _SVG_WS_RE.test(src.charAt(p))) p++;
      const quote = src.charAt(p);
      if (quote === '"' || quote === "'") {
        const close = src.indexOf(quote, p + 1);
        if (close < 0) return _SVG_EOF;
        av = src.slice(p + 1, close);
        p = close + 1;
      } else {
        q = p;
        while (q < len && !_SVG_WS_RE.test(src.charAt(q)) && src.charAt(q) !== '>') q++;
        av = src.slice(p, q);
        p = q;
      }
    }
    attrs.push([an, av]);
  }
}

/** 버린 태그 목록 → 토스트 꼬리 « · 빠진 요소: a, b»(없으면 '') — 부르는 곳마다 같은 낱말 한 벌(144 · 261126). */
export function svgDroppedNote(dropped) {
  return Array.isArray(dropped) && dropped.length ? ` · 빠진 요소: ${dropped.join(', ')}` : '';
}

/**
 * svg 문자열을 허용목록으로 «다시 지어» 돌려준다. 뿌리가 <svg> 가 아니거나 못 읽으면 ''.
 * @param {string} input
 * opts.idPrefix(3차 · N2) = 남기는 id 와 그것을 가리키는 url(#…) 에 붙일 접두사([A-Za-z][A-Za-z0-9_-]* 꼴만 받는다).
 *   같은 아이콘을 든 블럭이 한 문서에 여럿이면 id 가 겹쳐 뒤 블럭의 url(#g) 가 앞 블럭 것을 가리킨다 — 그리는 쪽이 블럭마다 다른 접두사를 준다.
 *   url(#…) 는 «이 svg 가 남기는 id» 만 가리킬 수 있다 — 밖 id 를 가리키는 속성은 버린다(접두사 줄 때만 · 261120).
 *   ⚠️접두사를 준 결과는 «그 자리에서 그릴 것»이다 — dataset 에 되쓰면 걸 때마다 접두사가 자란다(쓰는 길은 이 옵션을 안 준다).
 * opts.maxLen = 입력 상한(정수 · SVG_MAX_LEN_CEIL 이 천장 · 없거나 틀리면 SVG_MAX_LEN).
 * opts.allowText = true 면 <text>·<tspan> 과 그 안 글자를 남긴다(아이콘 라이브러리 길만 · 위 머리글). 아니면 옛 바이트 그대로.
 * opts.dropped = 배열을 주면 «버린 태그 이름»(맨 바깥 것만 · 소문자 · 중복 없음)을 넣어 준다 — 부르는 쪽이 손실을 알리게(조용히 버리지 않게).
 * @param {{ root?: Record<string,string>, idPrefix?: string, maxLen?: number, dropped?: string[] }} [opts]  root = 뿌리 <svg> 에 «덮어쓸» 속성(같은 이름은 바꾸고 없으면 더한다 — 값은 이스케이프된다)
 */
export function sanitizeSvgString(input, opts) {
  if (typeof input !== 'string') return '';
  const maxLen = (opts && Number.isInteger(opts.maxLen) && opts.maxLen > 0) ? Math.min(opts.maxLen, SVG_MAX_LEN_CEIL) : SVG_MAX_LEN;
  if (input.length > maxLen) return '';
  const dropped = (opts && Array.isArray(opts.dropped)) ? opts.dropped : null;
  const drop = (nm) => { if (dropped && dropped.indexOf(nm) < 0) dropped.push(nm); };
  const allowText = !!(opts && opts.allowText === true);
  const canonOf = (lower) => _SVG_CANON[lower] || (allowText ? _SVG_TEXT_CANON[lower] : undefined);
  const src = input;
  const len = src.length;
  let lowerSrc = null;      // script/style 의 닫는 자리를 찾을 때만 한 번 만든다
  /* 뿌리 덮어쓰기 — 이름은 소문자로 견준다(원문이 WIDTH 여도 한 번만 적힌다). 이름 꼴이 아닌 것은 안 받는다. */
  const idPrefix = (opts && typeof opts.idPrefix === 'string' && /^[A-Za-z][A-Za-z0-9_-]*$/.test(opts.idPrefix)) ? opts.idPrefix : '';
  /* 접두사를 줄 때만(VISUAL-9 · 261120): 이 svg 가 «스스로 남기는» id 목록 — 접두사 없이 한 번 세척한 결과에서 읽는다(뒤에 오는 defs 도 잡힌다).
     url(#…) 가 이 목록 밖(다른 아이콘·문서의 id)을 가리키면 그 속성째 버린다. 접두사 없는 길은 이 목록을 안 만든다(출력 바이트 그대로). */
  let ownIds = null;
  if (idPrefix) {
    ownIds = Object.create(null);
    const bare = sanitizeSvgString(input, (opts && (opts.maxLen || allowText)) ? { maxLen: opts.maxLen, allowText } : undefined);
    for (const m of bare.matchAll(/\sid="([^"]*)"/g)) ownIds[_svgDecode(m[1])] = 1;
  }
  let overLower = null;
  if (opts && opts.root) {
    overLower = Object.create(null);
    Object.keys(opts.root).forEach((an) => {
      if (/^[A-Za-z][A-Za-z0-9:_.-]*$/.test(an)) overLower[an.toLowerCase()] = [an, String(opts.root[an])];
    });
  }
  let out = '';
  const open = [];        // 지금 열려 있는 «허용» 태그(정식 이름)
  const skip = [];        // 버리는 중인 «불허» 태그(소문자) — 안의 것까지 버린다
  const openHas = Object.create(null);   // 그 이름이 open 에 몇 개 있나(같은 까닭)
  const skipHas = Object.create(null);   // 그 이름이 skip 에 몇 개 있나 — 없는 이름의 닫는 태그마다 스택을 훑지 않게(선형 시간)
  const skipPush = (nm) => { skip.push(nm); skipHas[nm] = (skipHas[nm] || 0) + 1; };
  let started = false;    // 뿌리 <svg> 를 적었다
  let i = 0;

  while (i < len) {
    const lt = src.indexOf('<', i);
    /* 글자 — <title>(allowText 면 <text>·<tspan> 도) 바로 안의 것만 남긴다 */
    const textEnd = lt < 0 ? len : lt;
    if (textEnd > i && started && !skip.length && open.length && _SVG_TEXT_KEEP[open[open.length - 1]]) {
      out += _svgEsc(_svgDecode(src.slice(i, textEnd)));
    }
    if (lt < 0) break;
    i = lt + 1;
    if (started && !open.length) break;                  // 뿌리가 닫힌 뒤의 것은 안 읽는다

    if (src.slice(i, i + 3) === '!--') {                 // 주석
      const e = src.indexOf('-->', i + 3);
      i = e < 0 ? len : e + 3;
      continue;
    }
    const c0 = src.charAt(i);
    if (c0 === '!' || c0 === '?') {                      // doctype · CDATA · 처리 명령
      const e = src.indexOf('>', i);
      i = e < 0 ? len : e + 1;
      continue;
    }
    if (c0 === '/') {                                    // 닫는 태그
      const m = _SVG_NAME_RE.exec(src.slice(i + 1, i + 65));
      const e = src.indexOf('>', i);
      i = e < 0 ? len : e + 1;
      if (!m) continue;
      const lower = m[0].toLowerCase();
      if (skip.length) {
        if (skipHas[lower]) {                            // 그 태그와 그 안에 안 닫힌 것들까지 걷는다
          let top;
          do { top = skip.pop(); skipHas[top] -= 1; } while (top !== lower);
        }
        continue;
      }
      const canon = canonOf(lower);
      if (!canon) continue;
      if (!openHas[canon]) continue;                     // 열린 적 없는 이름 — 스택을 훑지 않는다(선형 시간)
      let top;
      do { top = open.pop(); openHas[top] -= 1; out += '</' + top + '>'; } while (top !== canon);
      continue;
    }

    const tag = _svgReadTag(src, i);
    if (tag === _SVG_EOF) break;                         // 안 닫힌 여는 태그 — 뒤에 읽을 것이 없다(선형 시간 · D1)
    if (!tag) continue;                                  // 태그가 아니다 — '<' 한 글자를 버리고 계속
    i = tag.end;
    const lower = tag.name.toLowerCase();
    if (skip.length) {
      if (!tag.selfClose) skipPush(lower);
      continue;
    }
    const canon = canonOf(lower);
    if (!canon) {
      drop(lower);
      if (tag.selfClose) continue;
      if (lower === 'script' || lower === 'style') {     // 날글자 요소 — 안의 '<' 를 태그로 읽지 않고 닫는 자리까지 건너뛴다
        if (lowerSrc === null) lowerSrc = src.toLowerCase();
        const e = lowerSrc.indexOf('</' + lower, i);
        if (e < 0) { i = len; continue; }
        const g = src.indexOf('>', e);
        i = g < 0 ? len : g + 1;
        continue;
      }
      skipPush(lower);
      continue;
    }
    if (!started) {
      if (canon !== 'svg') return '';                    // 뿌리가 svg 가 아니다
      started = true;
    }
    const seen = Object.create(null);
    const kept = [];
    const isRoot = open.length === 0;
    for (let a = 0; a < tag.attrs.length; a++) {
      const an = tag.attrs[a][0];
      const av = _svgDecode(tag.attrs[a][1]);            // 실체참조를 풀어서 판정하고, 적을 때 다시 이스케이프한다(멱등 · D3)
      const key = an.toLowerCase();
      if (seen[key]) continue;                           // 같은 이름은 첫 것만(HTML 파서와 같은 규칙)
      if (isRoot && overLower && overLower[key]) continue;   // 뿌리에서 덮어쓸 속성 — 원문 것은 버리고 아래에서 새로 적는다
      if (_SVG_TEXT_CANON[canon] && !_SVG_TEXT_ATTR_OK[key]) continue;   // text·tspan = 이름 허용 목록만(allowText 길)
      if (key === 'style') {                             // ⑥ style = 허용 목록(_svgStyleClean) · 남는 선언이 없으면 속성째 없음
        const sv = _svgStyleClean(av);
        if (sv) { seen[key] = true; kept.push([an, sv]); }
        continue;
      }
      if (!_svgAttrOk(an, av, canon)) continue;
      seen[key] = true;
      /* 접두사(N2) — id 자신과, 값 안의 url(#…) 참조를 같이 고친다(여기까지 온 url( 은 전부 #참조다 — _svgAttrOk 가 걸렀다).
         ★참조가 «이 svg 안» id(ownIds)가 아니면 속성째 버린다 — 접두사가 밖 참조를 살려 두지 않게(VISUAL-9 · 261120). href 는 _svgAttrOk 가 늘 버린다. */
      let outV = av;
      if (idPrefix) {
        if (key === 'id') outV = idPrefix + av;
        else if (av.indexOf('(') >= 0) {
          let outside = false;
          outV = av.replace(/(url\(\s*['"]?\s*#)([^'")\s]*)/gi, (m, head, ref) => { if (!ownIds[ref]) outside = true; return head + idPrefix + ref; });
          if (outside) continue;
        }
      }
      kept.push([an, outV]);
    }
    if (isRoot && overLower) Object.keys(overLower).forEach((k) => kept.push(overLower[k]));
    out += '<' + canon;
    for (let a = 0; a < kept.length; a++) out += ' ' + kept[a][0] + '="' + _svgEsc(kept[a][1]) + '"';
    if (tag.selfClose) out += '/>';
    else { out += '>'; open.push(canon); openHas[canon] = (openHas[canon] || 0) + 1; }
    if (tag.selfClose && isRoot) break;                  // <svg/> 한 개로 끝
  }
  if (!started) return '';
  while (open.length) out += '</' + open.pop() + '>';
  return out;
}

/** 아이콘 «그리기» 한 벌(SEC 261114 2차 · 인텔 전수 modal-icon-img-fallback 회귀) — 저장된 아이콘은 svg 만이 아니다:
 *  아이콘 창이 svg 를 못 받으면 «<img src=https://api.iconify.design/…svg …>» 를 그대로 블럭 iconSvg 에 저장한다(js/panels/iconify-panel.js 폴백 ·
 *  실사용자 프로젝트에 실재). sanitizeSvgString 은 그것을 '' 로 만들어 아이콘이 빈칸이 됐다(표시 손실).
 *  ⇒ svg 면 sanitizeSvgString · «<img> 하나»면 다시 짓는다(src 는 https: 만 · width/height 수 · alt · style 은 display 만 · 나머지·on* 버림) · 그 밖 ''.
 *  ⛔저장 데이터는 안 바꾼다 — «그릴 때» 쓴다. 라이브러리(svg-presets) 파일은 svg 만이라 거기선 sanitizeSvgString 그대로. */
export function sanitizeIconMarkup(input, opts) {
  if (typeof input !== 'string') return '';
  const s = input.trim();
  if (!/^<img[\s/>]/i.test(s)) return sanitizeSvgString(input, opts);
  if (s.length > 4096) return '';
  const t = _svgReadTag(s, 1);
  if (!t || t === _SVG_EOF || t.name.toLowerCase() !== 'img') return '';
  if (s.slice(t.end).replace(/^\s*<\/img\s*>/i, '').trim() !== '') return '';   // <img> 하나만
  const seen = Object.create(null);
  let out = '<img';
  for (const [n, raw] of t.attrs) {
    const k = n.toLowerCase();
    if (seen[k]) continue;
    const v = _svgDecode(raw).trim();
    if (k === 'src') {
      let u; try { u = new URL(v); } catch (_) { return ''; }
      if (u.protocol !== 'https:') return '';
      out += ` src="${_svgEsc(u.href)}"`;
    } else if (k === 'width' || k === 'height') {
      if (!/^\d{1,4}(?:\.\d+)?$/.test(v)) continue;
      out += ` ${k}="${v}"`;
    } else if (k === 'alt') {
      out += ` alt="${_svgEsc(v.slice(0, 200))}"`;
    } else if (k === 'style') {
      const d = /(?:^|;)\s*display\s*:\s*(block|inline-block|inline)\s*(?:;|$)/i.exec(v);
      if (!d) continue;
      out += ` style="display:${d[1].toLowerCase()};"`;
    } else continue;
    seen[k] = 1;
  }
  return seen.src ? out + '>' : '';
}
