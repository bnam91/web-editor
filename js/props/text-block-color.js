/* text-block-color.js
 * 전역 헬퍼: 텍스트 블럭 "전체 글자색" 적용 (스포이드 / 프로그램적 색 적용 공용 경로)
 *
 * prop-text-wireup-text-edit.js 의 applyColorToSel 무선택 분기(블럭 전체 색)와 동일한
 * "내부 span 색 mix 해제 → contentEl.style.color 우선" 로직을 wireup 클로저 밖에서도
 * 재사용할 수 있게 노출한다. 스포이드(editor.js i키)와 색상 피커가 같은 경로를 타도록 하는 목적.
 *
 * ★0918r2 textgrad(T-059 확장, 현빈 결정 = 피그마 기준): 글자 그라데이션.
 *   저장소는 «contentEl 인라인 스타일 하나»다 — data 속성 사본을 두지 않는다(둘이 어긋날 일이 없게).
 *     background-image: <그라데이션 css> · (-webkit-)background-clip: text
 *     -webkit-text-fill-color: transparent · color / caret-color: 첫 스탑 불투명 hex(캐럿·대체색)
 *   인라인이라 저장(sanitizeCanvasHtml)·undo(HTML 스냅샷)·HTML 내보내기에 그대로 따라간다.
 *   ⛔단색을 쓰는 모든 경로는 먼저 clearTextGradient 를 불러야 한다 — 안 그러면 그라데이션이 단색을 가린다
 *     (tests/unit/text-gradient-solid-writers.test.mjs 가 contentEl.style.color 대입 전수를 감시).
 */
import { parseGradient } from './gradient-model.js';
import { forgetLabelAutoColor } from './label-auto-color.js';
import { textShadowToDropShadowFilter, parseShadowList, shadowFilterId, svgShadowFilterMarkup } from './text-shadow-filter.js';

// rgb/rgba/#rrggbb → #rrggbb (프로퍼티 UI 동기화용). 파싱 실패 시 null.
function _toHex6(c) {
  if (typeof c !== 'string') return null;
  const s = c.trim();
  if (/^#[0-9a-f]{6}$/i.test(s)) return s.toLowerCase();
  const m = s.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (m) {
    const h = n => Math.max(0, Math.min(255, +n)).toString(16).padStart(2, '0');
    return '#' + h(m[1]) + h(m[2]) + h(m[3]);
  }
  return null;
}

const _CONTENT_SEL = '[contenteditable],.tb-h1,.tb-h2,.tb-h3,.tb-body,.tb-caption,.tb-label,.tb-bullet,.tb-liner';

/**
 * 그라데이션·단색이 «실제로 칠해지는» 요소를 고른다 — 텍스트 그라데이션의 유일한 저장소.
 * ★export 이유(0920b textgrad-bar): 캔버스 그라데이션 바 어댑터(gradient-model.js)도 같은 판정을
 *   써야 한다. 어댑터가 자기 셀렉터를 따로 들면 «패널은 contentEl 에 칠하는데 바는 블럭을 재는»
 *   어긋남이 생긴다(명부가 둘이면 언젠가 갈라진다).
 */
export function resolveTextContentEl(blockEl) {
  return _resolveContentEl(blockEl);
}

/* ★P1.5 ⓔ(261125) 글자 그라데이션 «표식» = 런타임 클래스 gd-tg-host — 진실원은 인라인 style(background-clip:text) 그대로, 표식은 파생.
   CSS 가 [style*=…] + 변수 + @container style() 로 판정하던 때는 인라인 style 쓰기(#canvas-scaler 높이 등)마다 자손 전부를 다시 쟀다
   (S8 드롭 뒤 패스 8159 → 4209 요소 · 실측). 거는·걷는 길(패널·MCP·로드·붙여넣기·⌘Z·템플릿)이 많아 길마다 손대지 않고
   캔버스 하나를 지켜본다 — style 속성 바뀜·노드 추가 때 그 요소만 맞춘다. 저장·히스토리에선 section-serialize RUNTIME_MARKER_CLS 가 벗긴다. */
const TG_HOST = 'gd-tg-host';
const _TG_RE = /background-clip:\s*text/;
function _syncTgHost(el) {
  if (el.nodeType !== 1) return;
  const want = _TG_RE.test(el.getAttribute('style') || '');
  if (want !== el.classList.contains(TG_HOST)) el.classList.toggle(TG_HOST, want);
}
function _syncTgTree(root) {
  _syncTgHost(root);
  root.querySelectorAll?.(`[style*="background-clip"],.${TG_HOST}`).forEach(_syncTgHost);
}
export function installTgHostMarks(scope = document.getElementById('canvas-scaler') || document.body) {   // 하네스(앱 껍데기 없음)는 body
  if (!scope || scope._tgHostMo) return;
  _syncTgTree(scope);
  scope._tgHostMo = new MutationObserver((recs) => {
    for (const r of recs) {
      if (r.type === 'attributes') _syncTgHost(r.target);
      else r.addedNodes.forEach((n) => { if (n.nodeType === 1) _syncTgTree(n); });
    }
  });
  scope._tgHostMo.observe(scope, { subtree: true, childList: true, attributes: true, attributeFilter: ['style'] });
}
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => installTgHostMarks());
  else installTgHostMarks();
}

function _resolveContentEl(blockEl) {
  if (!blockEl) return null;
  return blockEl.querySelector('[contenteditable]')
    || blockEl.querySelector('.tb-h1,.tb-h2,.tb-h3,.tb-body,.tb-caption,.tb-label,.tb-bullet,.tb-liner')
    || (blockEl.matches && blockEl.matches(_CONTENT_SEL) ? blockEl : null);
}

/**
 * 텍스트 블럭 전체 글자색을 color(hex 또는 rgb/rgba)로 적용한다.
 * @param {Element} blockEl - .text-block(또는 그 자손/contentEl)
 * @param {string} color
 * @returns {boolean} 적용 성공 여부
 */
window.applyTextBlockColor = function (blockEl, color) {
  const tb = (blockEl && blockEl.classList && blockEl.classList.contains('text-block'))
    ? blockEl
    : (blockEl && blockEl.closest ? blockEl.closest('.text-block') : null) || blockEl;
  const contentEl = _resolveContentEl(tb);
  if (!contentEl || !color) return false;

  // 글자 그라데이션이 걸려 있으면 먼저 푼다 — 안 풀면 그라데이션이 새 단색을 가린다(0918r2 textgrad)
  clearTextGradient(contentEl);

  // mix 상태(내부 span별 부분 색)를 풀어줘야 contentEl.style.color 가 우선 적용됨
  contentEl.querySelectorAll('span[style*="color"]').forEach(s => {
    s.style.color = '';
    const styleStr = s.getAttribute('style') || '';
    if (!styleStr.replace(/;|\s/g, '')) {
      const parent = s.parentNode;
      while (s.firstChild) parent.insertBefore(s.firstChild, s);
      parent.removeChild(s);
    }
  });
  contentEl.style.color = color;
  forgetLabelAutoColor(contentEl);   // 0920r5 polish2: 사용자가 고른 색 — 라벨 표식 폐기(타입 전환 때 안 걷어내게)

  window.pushHistory?.('글자색 추출');
  window.scheduleAutoSave?.();

  // 프로퍼티 색상 UI 동기화 (해당 블럭 프로퍼티가 열려 있을 때만 존재)
  const hex = _toHex6(color);
  if (hex) {
    const cp = document.getElementById('txt-color');
    const ch = document.getElementById('txt-color-hex');
    const sw = cp && cp.closest ? cp.closest('.prop-color-swatch') : null;
    if (cp) cp.value = hex;
    if (ch) ch.value = hex.replace('#', '').toUpperCase();
    if (sw) sw.style.background = color;
  }
  return true;
};


/* ─────────────────────────────────────────────────────────────
 * 글자 그라데이션 (0918r2 textgrad)
 * ───────────────────────────────────────────────────────────── */

// 그라데이션을 받을 수 있는 글자 역할. 라벨(박스 배경이 같이 잘림)·불릿(::marker 투명)·라이너(SVG)·말풍선은 제외.
export const TEXT_GRADIENT_CLASSES = ['tb-h1', 'tb-h2', 'tb-h3', 'tb-body', 'tb-caption'];
export const TEXT_GRADIENT_BLOCKED_NOTE = '라벨·불릿·곡선·말풍선 글자는 단색만 돼요 (그라데이션 미지원)';

// 글자 효과(이스터에그 **text_) 중 «자기 배경으로 글자를 칠하는» 프리셋 — CSS 가 background … !important 라
// 사용자 그라데이션을 캔버스에서 이긴다. 둘은 함께 쓸 수 없다(캔버스·Figma 불일치 방지, 이벨류 지적).
//   규칙: 이런 효과가 걸려 있으면 그라데이션 탭은 막힌다(이유 툴팁), 효과를 새로 걸면 그라데이션은 풀린다.
//   neon 은 text-shadow 만 쓰므로 제외(그라데이션과 공존). 0919r3: 그 글로우는 syncTextGradShadow 가
//   SVG 필터(여러 겹을 따로 만들어 합침)로 옮겨 글자 «뒤»에 깐다(text-shadow-filter.js 주석).
export const TEXT_EFFECT_PAINT_CLASSES = ['tfx-metallic', 'tfx-grunge', 'tfx-vintage', 'tfx-cinematic'];
export const TEXT_GRADIENT_EFFECT_NOTE = '글자 효과(메탈릭·그런지·빈티지·시네마틱)가 글자 칠을 쓰고 있어 그라데이션을 함께 못 써요';

export function hasPaintingTextEffect(contentEl) {
  return !!(contentEl && contentEl.classList && TEXT_EFFECT_PAINT_CLASSES.some(c => contentEl.classList.contains(c)));
}

/** 그라데이션을 못 받는 이유(받을 수 있으면 ''). */
export function textGradientBlockedReason(contentEl) {
  if (!contentEl || !contentEl.classList) return TEXT_GRADIENT_BLOCKED_NOTE;
  if (!TEXT_GRADIENT_CLASSES.some(c => contentEl.classList.contains(c))) return TEXT_GRADIENT_BLOCKED_NOTE;
  const tb = contentEl.closest ? contentEl.closest('.text-block') : null;
  if (tb && (tb.classList.contains('speech-bubble-block') || tb.classList.contains('liner-block'))) return TEXT_GRADIENT_BLOCKED_NOTE;
  if (hasPaintingTextEffect(contentEl)) return TEXT_GRADIENT_EFFECT_NOTE;
  return '';
}

export function textGradientAllowed(contentEl) {
  return textGradientBlockedReason(contentEl) === '';
}

function _clipIsText(st) {
  if (!st) return false;
  const a = st.getPropertyValue('background-clip') || '';
  const b = st.getPropertyValue('-webkit-background-clip') || '';
  return /\btext\b/.test(a) || /\btext\b/.test(b);
}

/** 인라인 스타일에 글자 그라데이션이 걸려 있나(computed 아님 — 저장소 기준). */
export function hasTextGradient(contentEl) {
  const st = contentEl && contentEl.style;
  if (!st) return false;
  return _clipIsText(st) && /gradient\(/i.test(st.backgroundImage || '');
}

// rgb()/rgba()/#hex → #rrggbb (불투명 hex)
function _hexOf(c) {
  return _toHex6(c) || (typeof c === 'string' && /^#[0-9a-f]{3}$/i.test(c.trim())
    ? '#' + c.trim().slice(1).split('').map(x => x + x).join('').toLowerCase() : null);
}

/**
 * 그라데이션을 못 그리는 경로(html2canvas·design-json·Figma style.color)의 대체 단색 = 첫 스탑 불투명 hex.
 * ★인라인 color 는 «마지막 단색»을 지키는 자리라(솔리드 복귀·라벨 전환이 그 값을 쓴다) 여기서 따로 계산한다.
 */
export function textGradientFallbackColor(el) {
  const st = el && el.style;
  if (!st) return null;
  const clip = (st.getPropertyValue('background-clip') || '') + ' ' + (st.getPropertyValue('-webkit-background-clip') || '');
  if (!/\btext\b/.test(clip)) return null;
  const m = parseGradient(st.backgroundImage || '');
  if (!m || !Array.isArray(m.stops) || !m.stops.length) return null;
  const first = [...m.stops].sort((a, b) => a.offset - b.offset)[0];
  return _hexOf(first.color);
}

/** contentEl → {type, angle, stops:[{color:#hex, offset, opacity}], css} | null */
export function getTextGradient(contentEl) {
  if (!hasTextGradient(contentEl)) return null;
  const css = contentEl.style.backgroundImage;
  const m = parseGradient(css);
  if (!m || !Array.isArray(m.stops) || m.stops.length < 2) return null;
  return {
    type: m.type,
    angle: m.angle,
    stops: m.stops.map(s => ({ color: _hexOf(s.color) || '#000000', offset: s.offset, opacity: s.opacity })),
    css,
  };
}

// 부분 색 span 에 붙인 text-fill 잔재까지 걷는다(그라데이션이 없으면 color 가 곧 채움색이라 필요 없다).
function _stripSpanFill(host) {
  host.querySelectorAll('[style*="text-fill-color"]').forEach(s => {
    s.style.removeProperty('-webkit-text-fill-color');
    const styleStr = s.getAttribute('style') || '';
    if (s.tagName === 'SPAN' && !styleStr.replace(/;|\s/g, '')) {
      const parent = s.parentNode;
      while (s.firstChild) parent.insertBefore(s.firstChild, s);
      parent.removeChild(s);
    }
  });
}

/** 글자 그라데이션 해제 — 단색 쓰기 경로가 먼저 부른다. 걸려 있지 않으면 아무것도 안 한다(false). */
export function clearTextGradient(contentEl) {
  if (!contentEl || !contentEl.style) return false;
  const had = hasTextGradient(contentEl);
  if (!had) return false;
  const st = contentEl.style;
  st.removeProperty('background-image');
  st.removeProperty('background-clip');
  st.removeProperty('-webkit-background-clip');
  st.removeProperty('-webkit-text-fill-color');
  st.removeProperty('caret-color');
  st.removeProperty('--tb-grad-fb');   /* 옛 저장본(2026-10-08~11-10)의 점 글자 대체 채움색 — 이제 안 쓴다(T4-02 · CSS 앵커). 걷는 줄만 남긴다 */
  _clearGradGeometry(st);
  _stripSpanFill(contentEl);
  syncTextGradShadow(contentEl);   // 0919r3: 그라데이션이 풀리면 원래 text-shadow 로 복귀
  // 0920b textgrad-bar: 그라데이션이 «실제로» 풀렸을 때만 캔버스 바를 내린다.
  //   여기 한 곳이 세 경로를 덮는다 — 단색 전체 적용(_applyColorWholeEditable)·스포이드/프로그램 색
  //   (applyTextBlockColor)·타입 전환(prop-text-wireup-type.js). 안 내리면 «단색으로 바꿨는데 바가
  //   남아 있다»가 된다(prop-shape.js 가 같은 이유로 hideGradientLine 을 부른다).
  window.hideGradientLine?.(contentEl.closest?.('.text-block') || contentEl);
  return true;
}

/* ★t4-02 (현빈 tb_rwx4l_atr5nd1): background-clip:text 는 그라데이션을 «상자» 전체에 깐다.
 *   폭 100% 블럭에서 정렬로 «글자만» 옮기면 글자는 그라데이션의 한 구간만 받는다
 *   (실측 600px 상자·267px 글자: 가운데 = 28~72% · 오른쪽 = 55~100% ⇒ 기본 «100%→0%»는 오른쪽 정렬이면 거의 투명
 *    = 「솔리드 갔다 다시 그라데이션을 걸어도 안 먹는다」의 정체 — 값은 걸렸고 «보이는 구간»이 틀렸다).
 * ⇒ 칠 구간의 폭 = 글자 폭(가장 긴 줄), 가로 위치 = 정렬 비율(0/50/100%). % 위치는 (상자−그림)×p 라
 *   글자 덩어리의 왼끝과 정확히 같고, 상자 폭이 바뀌어도 따라간다. 폭만 «잰 값»이라 글자·스타일이 바뀌면 다시 잰다
 *   (아래 관찰자 · applyTextGradient · 정렬 단추). 저장소는 같은 인라인 스타일 한 곳(옛 저장본 = 열 때 한 번 맞춘다). */
const _GEO_PROPS = ['background-size', 'background-position', 'background-origin'];
function _clearGradGeometry(st) { _GEO_PROPS.forEach(p => st.removeProperty(p)); }
// 글자 노드들의 가로 범위(화면 px). 줄 div·점 span 같은 «요소 상자»는 빼고 글자만 센다(Range 가 요소면 상자 전폭을 준다).
function _textSpanX(el) {
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const r = document.createRange();
  let L = Infinity, R = -Infinity;
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    if (!n.data.trim()) continue;
    r.selectNodeContents(n);
    for (const q of r.getClientRects()) { if (q.width) { L = Math.min(L, q.left); R = Math.max(R, q.right); } }
  }
  return R > L ? { left: L, right: R } : null;
}
/** 글자 그라데이션의 칠 구간을 글자에 맞춘다. 글자가 비면 기하를 걷는다(= 예전처럼 상자 전체). 글자 그라데이션이 아니면 아무것도 안 한다(그 걷기는 removeTextGradient 몫). */
export function syncTextGradGeometry(contentEl) {
  const st = contentEl && contentEl.style;
  if (!st || !contentEl.isConnected) return false;
  /* ★int-3(261110 · sec-bg-live G5 이분 = t4-02) — 글자 그라데이션이 «아닌» 요소의 background-* 는 남의 것이다 — ⛔안 건드린다.
     관찰자 셀렉터([style*="background-clip"])는 섹션·프레임 배경(background-clip 인라인)도 집는다 → 옛 판은 여기서 그들의
     background-size/position/origin 을 지웠다(배경 편집 스케일 중 화면 틀어짐 · 저장되면 배경 자리 잃음). 그라데이션을 «풀 때»의 걷기는 removeTextGradient 가 직접 한다. */
  if (!hasTextGradient(contentEl)) return false;
  const x = _textSpanX(contentEl);
  const bw = contentEl.getBoundingClientRect().width;
  if (!x || !bw) { if (st.backgroundSize) _clearGradGeometry(st); return false; }
  // shortcut: 줌(scale)은 상자 비율로 되돌리지만 회전 블럭은 AABB 라 폭이 근사다 — 회전 글자 그라데이션 민원이 오면 offset 기준으로 바꿀 것.
  const w = Math.round((x.right - x.left) * contentEl.offsetWidth / bw * 10) / 10;
  const ta = getComputedStyle(contentEl).textAlign;
  const want = { 'background-size': `${w}px 100%`,
    'background-position': (ta === 'center' ? '50%' : (ta === 'right' || ta === 'end') ? '100%' : '0%') + ' 0%',
    'background-origin': 'content-box' };
  for (const p of _GEO_PROPS) if (st.getPropertyValue(p) !== want[p]) st.setProperty(p, want[p]);   // 같으면 안 쓴다 — 관찰자 되먹임 차단
  return true;
}
/** 캔버스 그라데이션 바용 «칠 구간» 사각형(화면 px) — 가로 = 글자 범위, 세로 = 상자. 그라데이션 없으면 null. */
export function textGradientPaintRect(contentEl) {
  /* ★아직 안 잰 그라데이션(옛 저장본 · 감시자가 돌기 전)이면 지금 잰다 — 안 그러면 캔버스 바가 «상자» 자리에 섰다가
     다음 프레임에 «글자» 자리로 튄다(실측 x 471 → 385 · B4 칩 끌기가 빗나가던 원인). */
  if (hasTextGradient(contentEl) && !contentEl.style.backgroundSize) syncTextGradGeometry(contentEl);
  if (!hasTextGradient(contentEl) || !contentEl.style.backgroundSize) return null;
  const x = _textSpanX(contentEl);
  if (!x) return null;
  const b = contentEl.getBoundingClientRect();
  return new DOMRect(x.left, b.top, x.right - x.left, b.height);
}

/**
 * 블럭 전체 글자에 그라데이션을 칠한다.
 * @param {Element} blockEl  .text-block 또는 contentEl
 * @param {{css:string, stops?:Array}} g   css = 피커 _buildGradientCSS 결과
 * @param {{commit?:boolean}} opts  commit 일 때만 pushHistory 1회
 */
export function applyTextGradient(blockEl, g, { commit = false } = {}) {
  const tb = (blockEl && blockEl.classList && blockEl.classList.contains('text-block'))
    ? blockEl : (blockEl && blockEl.closest ? blockEl.closest('.text-block') : null) || blockEl;
  const contentEl = (blockEl && blockEl.matches && blockEl.matches(_CONTENT_SEL) && blockEl !== tb) ? blockEl : _resolveContentEl(tb);
  if (!contentEl || !g || typeof g.css !== 'string' || !/gradient\(/i.test(g.css)) return false;
  if (!textGradientAllowed(contentEl)) return false;
  const model = parseGradient(g.css);
  if (!model || model.stops.length < 2) return false;
  // 부분 색 span 해제 — 단색 «전체 적용»과 같은 규칙(블럭 전체만 지원, 부분 그라데이션은 범위 밖)
  contentEl.querySelectorAll('span[style*="color"]').forEach(s => {
    s.style.color = '';
    s.style.removeProperty('-webkit-text-fill-color');
    const styleStr = s.getAttribute('style') || '';
    if (!styleStr.replace(/;|\s/g, '')) {
      const parent = s.parentNode;
      while (s.firstChild) parent.insertBefore(s.firstChild, s);
      parent.removeChild(s);
    }
  });
  // 블럭 전체 형광펜은 글자 모양으로 같이 잘려 «글자 속 색»이 돼 버린다 — 함께 쓸 수 없다(버튼도 막힌다).
  if (contentEl.style.backgroundColor) contentEl.style.backgroundColor = '';
  const first = [...model.stops].sort((a, b) => a.offset - b.offset)[0];
  const fb = _hexOf(first.color) || '#000000';
  const st = contentEl.style;
  st.setProperty('background-image', g.css);
  st.setProperty('-webkit-background-clip', 'text');
  st.setProperty('background-clip', 'text');
  st.setProperty('-webkit-text-fill-color', 'transparent');
  // ★color 는 건드리지 않는다 — 인라인 color = «마지막 단색» 저장소다(이벨류 지적 ①③):
  //   재선택/재로드 뒤 솔리드 복귀가 그 값으로 돌아가고, 라벨 전환도 «원래 인라인 색이 없었음»을 그대로 본다.
  //   그라데이션을 못 그리는 경로의 대체색은 textGradientFallbackColor(첫 스탑)가 따로 계산한다.
  st.setProperty('caret-color', fb);
  /* ⚰️--tb-grad-fb(점 글자의 첫 스탑 단색 · 2026-10-08) 는 안 쓴다 — 점 글자도 부모 그라데이션을 그대로 탄다(T4-02 · css/editor-layout.css .tb-dot). */
  st.removeProperty('--tb-grad-fb');
  syncTextGradShadow(contentEl);   // 0919r3: 그림자·네온이 있으면 글자 «뒤»로(기록 «전»에 — 스냅샷에 같이 실린다)
  syncTextGradGeometry(contentEl);  // t4-02: 칠 구간 = 글자 폭(기록 «전»에)
  if (commit) window.pushHistory?.('글자 그라데이션');
  window.scheduleAutoSave?.();
  return true;
}

/* ─────────────────────────────────────────────────────────────
 * 그라데이션 글자의 그림자를 글자 «뒤»로 (0919r3 textshadow)
 *
 * 원인: 그라데이션은 «배경» 단계, text-shadow 는 «글자» 단계에 칠해진다 → 그림자가 그라데이션 위에 덮이고
 *   채움이 transparent 라 글자 안쪽까지 그림자색이 보인다(0% 쪽 페이드가 그림자색으로 메워짐).
 * 방법: 저장 원본(일반 그림자 인라인 text-shadow + data-shadow-*, 네온 클래스·변수, 그라데이션 인라인)은
 *   «그대로» 두고, 파생값만 붙인다 —
 *     class  tgs            → css/editor-blocks.css: text-shadow:none + filter:var(--tgs-filter) (둘 다 !important)
 *     --tgs-src             = 원래 computed text-shadow 목록(Figma DROP_SHADOW 가 이걸 읽는다)
 *     --tgs-filter          = 한 겹: drop-shadow() · 여러 겹: url(#tgs-f-…) SVG 필터(text-shadow-filter.js)
 *   ⛔인라인 filter 로 두면 안 된다 — clearTextEffect 가 인라인 filter 를 지운다.
 *   클래스·변수라 저장(sanitize)·undo(HTML 스냅샷)·native PNG 클론에 그대로 따라간다.
 *   멱등: 몇 번 불러도 같은 결과. 모든 쓰기 경로 끝 + 노드 삽입(로드·undo·붙여넣기) 때 부른다.
 * ───────────────────────────────────────────────────────────── */
// 여러 겹 그림자용 SVG 필터 보관소 — 캔버스 «밖»(body 직속)이라 저장·undo 스냅샷에 안 실린다.
//   url(#id) 를 쓰는 글자가 로드·복원되면 sync 가 여기 다시 만든다(같은 목록 = 같은 id, 한 번만).
//   native PNG 는 같은 문서의 클론을 찍으므로 그대로 참조된다.
function _ensureSvgShadowFilter(id, items) {
  try {
    if (document.getElementById(id)) return true;
    let svg = document.getElementById('tgs-svg-defs');
    if (!svg) {
      svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('id', 'tgs-svg-defs');
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('width', '0');
      svg.setAttribute('height', '0');
      svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
      document.body.appendChild(svg);
    }
    const tpl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    tpl.innerHTML = svgShadowFilterMarkup(id, items);
    const f = tpl.firstElementChild;
    if (!f) return false;
    svg.appendChild(f);
    // 새 정의가 생길 때마다 안 쓰이는 정의를 치운다(슬라이더 드래그 = input 마다 새 목록 → 새 정의).
    //   ⚠️지금 만든 id 는 아직 어떤 글자도 참조하지 않는다(호출자가 이 뒤에 --tgs-filter 를 쓴다) → keep.
    if (svg.childElementCount > _TGS_DEFS_HARD_CAP) gcTextGradShadowFilters(id);
    _scheduleSvgGc();
    return true;
  } catch (_) { return false; }
}

// 안 쓰이는 SVG 필터 정의 치우기 (0919r3 이벨류: 네온 색 슬라이더 300번 = 정의 301개 누적)
//   쓰임 = 문서 안 어떤 요소의 인라인 --tgs-filter 가 url(#id) 로 가리킴(캔버스·native PNG 클론 모두 포함).
//   undo 스냅샷이 가리키던 정의를 지워도 안전하다 — 복원(노드 삽입) 때 관찰자의 sync 가 같은 id 로 다시 만든다.
const _TGS_DEFS_HARD_CAP = 64;
let _gcTimer = 0;
function _scheduleSvgGc() {
  try {
    if (_gcTimer) clearTimeout(_gcTimer);
    _gcTimer = setTimeout(() => { _gcTimer = 0; gcTextGradShadowFilters(); }, 300);
  } catch (_) {}
}
const _URL_ID = /url\(\s*["']?#(tgs-f-[0-9a-z]+)["']?\s*\)/g;
function _usedFilterIds(root) {
  const used = new Set();
  const scope = root || document;
  const list = [];
  if (scope.nodeType === 1 && scope.matches && scope.matches('[style*="--tgs-filter"]')) list.push(scope);
  scope.querySelectorAll && list.push(...scope.querySelectorAll('[style*="--tgs-filter"]'));
  for (const el of list) {
    const v = el.style ? el.style.getPropertyValue('--tgs-filter') : '';
    if (!v) continue;
    for (const m of v.matchAll(_URL_ID)) used.add(m[1]);
  }
  return used;
}
/** 안 쓰이는 필터 정의를 지운다. keepId 는 남긴다. 지운 개수를 돌려준다. */
export function gcTextGradShadowFilters(keepId) {
  try {
    const svg = document.getElementById('tgs-svg-defs');
    if (!svg) return 0;
    const used = _usedFilterIds(document);
    if (keepId) used.add(keepId);
    let n = 0;
    for (const f of [...svg.children]) {
      if (!used.has(f.id)) { f.remove(); n++; }
    }
    return n;
  } catch (_) { return 0; }
}

/** root 안 글자들이 쓰는 SVG 필터 정의만 담은 <svg> 마크업 — 내보낸 HTML 처럼 문서 «밖»으로 나가는 사본용. 없으면 ''. */
export function textGradShadowDefsMarkup(root) {
  try {
    const used = _usedFilterIds(root);
    if (!used.size) return '';
    let inner = '';
    for (const id of used) {
      const f = document.getElementById(id);
      if (f && f.closest('#tgs-svg-defs')) inner += f.outerHTML;
    }
    if (!inner) return '';
    return '<svg id="tgs-svg-defs" aria-hidden="true" width="0" height="0" style="position:absolute;width:0;height:0;overflow:hidden;pointer-events:none">'
      + inner + '</svg>';
  } catch (_) { return ''; }
}

export function syncTextGradShadow(contentEl) {
  if (!contentEl || !contentEl.style || !contentEl.classList) return false;
  const had = contentEl.classList.contains('tgs');
  // 떨어진 노드는 computed 를 못 읽는다 — 손대지 않는다(붙는 순간 아래 관찰자가 다시 맞춘다)
  if (!contentEl.isConnected) return had;
  let src = '';
  /* ★1012t1E1 — «내부» 외곽선(SVG 필터 erode)도 같은 길을 탄다: 필터는 요소가 칠한 «전부»(text-shadow·글로우 포함)를
     깎아 띠를 그리므로, 그림자를 text-shadow 로 두면 그림자 가장자리에도 외곽선이 생긴다.
     ⇒ 그림자를 filter 사슬로 옮기고 CSS(.tgs)가 [외곽선 필터 → 그림자] 순서로 합성한다(css/editor-blocks.css). */
  const insideStroke = !!(contentEl.dataset && contentEl.dataset.strokeOn === 'true' && contentEl.dataset.strokeAlign === 'inside');
  if (hasTextGradient(contentEl) || insideStroke) {
    if (had) contentEl.classList.remove('tgs');
    try {
      const ts = getComputedStyle(contentEl).textShadow;
      if (ts && ts !== 'none') src = ts;
    } catch (_) {}
  }
  // 한 겹 = drop-shadow(정확) · 두 겹 이상(네온) = SVG 필터(겹이 누적되지 않게 — text-shadow-filter.js 주석)
  const items = src ? parseShadowList(src) : null;
  let filt = '';
  if (items && items.length === 1) filt = textShadowToDropShadowFilter(src);
  else if (items && items.length > 1) {
    const id = shadowFilterId(src);
    if (_ensureSvgShadowFilter(id, items)) filt = `url(#${id})`;
  }
  const st = contentEl.style;
  if (filt) {
    if (st.getPropertyValue('--tgs-src') !== src) st.setProperty('--tgs-src', src);
    if (st.getPropertyValue('--tgs-filter') !== filt) st.setProperty('--tgs-filter', filt);
    contentEl.classList.add('tgs');
    return true;
  }
  if (had) contentEl.classList.remove('tgs');
  if (st.getPropertyValue('--tgs-src')) st.removeProperty('--tgs-src');
  if (st.getPropertyValue('--tgs-filter')) st.removeProperty('--tgs-filter');
  return false;
}

/** 이 글자의 «원래» text-shadow 목록(.tgs 가 computed 를 none 으로 가려도 원본을 돌려준다). 없으면 ''. */
export function textShadowSource(el) {
  if (!el) return '';
  try {
    if (el.classList && el.classList.contains('tgs')) {
      const v = (el.style.getPropertyValue('--tgs-src') || '').trim();
      if (v) return v;
    }
    const ts = getComputedStyle(el).textShadow;
    return ts && ts !== 'none' ? ts : '';
  } catch (_) { return ''; }
}

const _TGS_SEL = '.tgs, [style*="background-clip"], [data-stroke-align="inside"]';   /* ★1012t1E1 내부 외곽선도 */
const _GEO_SEL = '[style*="background-clip"]';
// t4-02: 칠 구간 다시 재기 줄 — 요소당 프레임당 한 번(Set) · 끄는 동안 보류(_geoHeld).
const _geoQ = new Set();
let _geoRaf = 0, _geoHeld = false;
const _geoSeen = new WeakSet();
const _geoRO = typeof ResizeObserver === 'function' ? new ResizeObserver(es => _geoQueue(es.map(e => e.target))) : null;
function _geoQueue(els) {
  for (const e of els) _geoQ.add(e);
  if (_geoQ.size && !_geoRaf && !_geoHeld) _geoRaf = requestAnimationFrame(_geoFlush);
}
function _geoFlush() {
  _geoRaf = 0;
  if (_geoHeld) return;
  const q = [..._geoQ]; _geoQ.clear();
  for (const el of q) {
    // ⚠️observe 는 한 번만 — 다시 부르면 첫 통지가 또 와서 매 프레임 되먹임 고리가 된다
    if (syncTextGradGeometry(el) && _geoRO && !_geoSeen.has(el)) { _geoSeen.add(el); _geoRO.observe(el); }
  }
}
function _syncTree(node) {
  if (!node || node.nodeType !== 1) return;
  if (node.matches && node.matches(_TGS_SEL)) syncTextGradShadow(node);
  node.querySelectorAll && node.querySelectorAll(_TGS_SEL).forEach(syncTextGradShadow);
}

if (typeof window !== 'undefined') {
  window.syncTextGradShadow = syncTextGradShadow;
  window.textShadowSource = textShadowSource;
  window.gcTextGradShadowFilters = gcTextGradShadowFilters;
  window.textGradShadowDefsMarkup = textGradShadowDefsMarkup;
  // 편집 중 선택 하이라이트 번짐 (0919r3 이벨류): filter 는 «요소가 칠한 전부» — ::selection 사각형까지 —
  //   를 흐려 선택 박스 둘레에 글로우가 번진다. 편집 중인(포커스) 그라데이션 글자에 «펼친 선택»이 있는 동안만
  //   html.tgs-selecting 을 달아 CSS 가 filter 를 끄고 원래 text-shadow(--tgs-src)로 잠시 돌린다.
  //   html 클래스라 캔버스 저장본에는 안 실린다.
  try {
    document.addEventListener('selectionchange', () => {
      let on = false;
      try {
        const sel = document.getSelection();
        if (sel && sel.rangeCount && !sel.isCollapsed) {
          const n = sel.anchorNode;
          const el = n && (n.nodeType === 1 ? n : n.parentElement);
          const t = el && el.closest && el.closest('.tgs');
          on = !!(t && t.isContentEditable);
        }
      } catch (_) {}
      document.documentElement.classList.toggle('tgs-selecting', on);
    });
  } catch (_) {}
  // 로드 정규화: 캔버스 로드·undo 복원(innerHTML)·붙여넣기로 들어온 노드를 한 번 맞춘다.
  //   이 변경 전에 저장된 «그라데이션 + 그림자» 프로젝트도 열면 글자 뒤 그림자로 보인다.
  //   (sync 는 속성만 바꾸므로 childList 관찰과 되먹임 고리가 없다)
  try {
    const _start = () => {
      _syncTree(document.body);
      new MutationObserver((muts) => {
        const geo = [];
        for (const m of muts) {
          for (const n of m.addedNodes) {
            _syncTree(n);
            if (n.nodeType === 1) { if (n.matches(_GEO_SEL)) geo.push(n); geo.push(...n.querySelectorAll(_GEO_SEL)); }   // 로드·undo·붙여넣기
          }
          /* t4-02: 글자·스타일(정렬·크기·서체)이 바뀌면 칠 구간을 다시 잰다(폭이 «잰 값»이라).
             ★그라데이션 글자 «안»의 변화만 센다 — 조상(프레임·섹션) 스타일은 버린다: 프레임 끌기 틱마다 하위 그라데이션 전부를 재던 원인.
             조상 크기 변화로 글자가 다시 접히는 꼴은 아래 ResizeObserver 가 받는다(이동엔 안 울린다). */
          const t = m.target.nodeType === 1 ? m.target : m.target.parentElement;
          const g = t && t.closest && t.closest(_GEO_SEL);
          if (g) geo.push(g);
        }
        _geoQueue(geo);
      }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['style', 'class'] });
      /* 마우스 단추가 눌린 동안(끌기)은 재지 않고 모아 두었다가 놓은 뒤 rAF 에 한 번 잰다.
         shortcut: 앱에 전역 «끄는 중» 깃발이 없어(beginDragHistory 엔 끝 훅이 없다) 단추 상태로 본다 — 끌기 상태가 생기면 그걸로 바꿀 것. */
      window.addEventListener('mousedown', () => { _geoHeld = true; }, true);
      const _geoRelease = () => { _geoHeld = false; _geoQueue([]); };
      for (const ev of ['mouseup', 'pointercancel']) window.addEventListener(ev, _geoRelease, true);
      window.addEventListener('blur', _geoRelease);   // 창 밖에서 놓은 꼴 · ⚠️캡처로 걸면 요소 blur(끌기 시작의 포커스 이동)까지 받아 보류가 풀린다
      document.fonts?.addEventListener?.('loadingdone', () => document.querySelectorAll(_GEO_SEL).forEach(syncTextGradGeometry));
    };
    if (typeof document !== 'undefined') {
      if (document.body) _start(); else document.addEventListener('DOMContentLoaded', _start, { once: true });
    }
  } catch (_) {}
  window.applyTextGradient = applyTextGradient;
  window.clearTextGradient = clearTextGradient;
  window.getTextGradient = getTextGradient;
  window.textGradientAllowed = textGradientAllowed;
  window.textGradientFallbackColor = textGradientFallbackColor;
  window.syncTextGradGeometry = syncTextGradGeometry;
  window.textGradientPaintRect = textGradientPaintRect;
  window.resolveTextContentEl = resolveTextContentEl;   // 0920b textgrad-bar: 캔버스 바 어댑터 공용
}
