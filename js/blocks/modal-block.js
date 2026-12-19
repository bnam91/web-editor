/* ═══════════════════════════════════
   MODAL BLOCK — 컨테이너 + 텍스트 (현빈 발주 2026-09-08)
═══════════════════════════════════ */
//
// "그냥 컨테이너 안에 텍스트 입력" — 배송안내·교환반품·주의문구처럼 상세페이지에서 자주 쓰는
// 박스형 안내를 정식 블록으로. 그동안 frame-block + 텍스트블록 패딩 수동조절로 흉내 내던 패턴.
//
// ★모델 = dataset 이 진실, render 가 DOM 을 그린다 (grid/infocard/innercard 와 같은 계열).
//   인라인 스타일만 쓰면 저장→로드 왕복에서 값이 증발한다.
//   글자도 dataset(titleText/textText/cell1/cell2)에 산다 — 재렌더가 타이핑을 지우지 않게.
//
import { sanitizeRichTextHtml, richTextHasFormatting } from '../util/sanitize-rich-text.js';
import { sanitizeIconMarkup } from '../util/sanitize-svg.js';
/* ★1017a5 — 배경이미지 값·이름의 정본은 js/frame-bg.js «하나»다(⛔사본 금지 · 그 머리말 :22).
   ★읽는 자만 빌린다(frameBgSize/frameBgPos/FRAME_BG_SIZE_DEFAULT) — 그리는 자는 이 파일(cssText)이다. */
import { frameBgSize, frameBgPos, FRAME_BG_SIZE_DEFAULT } from '../frame-bg.js';
import { needsBgLayer, ensureBgLayer, removeBgLayer } from '../bg-layer.js';
import { cssFillToSvg, isCssGradient, redrawWhenSized } from '../util/css-grad-svg.js';
import { parseGradientStrict } from '../props/gradient-model.js';   // 지디 리뷰 ② — bg 그라데이션 = 피커 문법 허용 목록   // grad 4/5 — 꼬리 data:svg 그라데이션(Chat·Laurel 과 한 길)

// ★텍스트 요소 클래스가 `tb-mdl-*` 인 이유 = «내보내기 보험».
//   export-figma-json 의 generic 폴백이 [class^="tb-"] 만 텍스트로 수집한다.
//   전용 분기가 미래에 깨져도 글자는 살아남는다.

import { insertAfterSelected, genId, showNoSelectionHint } from '../drag-utils.js';
import { bindBlock } from '../drag-drop.js';
import { fontChain } from '../props/prop-text-utils.js';
/* 모서리 따로(7-3) — js/corner-radii.js 는 index.html 이 한 번 싣는다(window.cornerRadii) · 여기선 늦게 부름(단위 하네스 사본엔 없어도 옛 한 값 그대로) */
const readCorners = (...a) => globalThis.cornerRadii?.readCorners(...a) ?? null;
const cornersCss = (a, s) => globalThis.cornerRadii?.cornersCss(a, s) ?? `${s}px`;

const MODAL_VARIANTS = ['plain', 'titled', 'icon', 'icon-stack', 'grid-2', 'dashed'];

/* ★⑴ 「모달 아이콘의 색 = 아이콘블럭을 «새로 넣을 때»의 색」 (현빈 발주 2026-09-09)
   ⛔여기에 «수»를 적지 않는다. 적는 순간 같은 수가 두 벌이 되고, 아이콘블럭이 기본색을
     바꿔도 모달만 옛 색에 남는다 — 이 레포가 여러 번 밟은 그 병이다.
   ⇒ 아이콘블럭의 팩토리(makeIconifyBlock)를 «불러» 그 결과에서 «읽는다». 출처는 하나다.
   ★창구를 window 로 잡은 이유 = iconify-block.js 가 이미 window.makeIconifyBlock 을 내놓고
     있고(그 파일 :325), 이 레포의 아이콘 기능은 전부 그 창구로 오간다
     (window.openIconifyModal · window.updateIconifyBlock · window.showIconifyProperties).
     새 import 간선을 놓는 대신 «있는 창구»를 쓴다 — 아이콘블럭 파일은 한 글자도 안 고쳤다.
   ⚠️읽기 실패(로드 순서·비브라우저)는 MODAL_DEFAULTS.iconColor 로 떨어진다. 그건 «옛 기본색»이라
     못 읽었을 때의 화면이 지금과 같다.
   ★한 번만 읽고 기억한다 — 클릭마다 요소를 만들 이유가 없다. */
let _icnNewColorMemo;
function iconBlockNewColor() {
  if (_icnNewColorMemo !== undefined) return _icnNewColorMemo;
  let c;
  try { c = (typeof window !== 'undefined' ? window.makeIconifyBlock : null)?.()?.block?.dataset?.iconColor; }
  catch { c = undefined; }
  _icnNewColorMemo = (typeof c === 'string' && _MDL_COLOR_RE.test(c.trim())) ? c.trim() : MODAL_DEFAULTS.iconColor;
  return _icnNewColorMemo;
}

/* ★«새로 만드는» 모달의 글꼴 — ★현빈 발주(2026-10-07, 원문):
     「섹션에 ★신규로 모달블럭을 추가할떄를 말한거임. 우측패널에 기본 서체가 ★기본(시스템)으로 나오거든?
       … 근데 그냥 섹션에 ★텍스트 블럭을 추가하면 ★프리텐다드로 되어있잖아? ★그렇게 되길 원해」
   ★★정본은 ★«텍스트 블럭»이다 — 현빈이 ★그것을 기준으로 지목했다. ★실측(2026-10-07 · 하네스 bootApp):
     새 텍스트블럭 → ★내용 요소 ★인라인 `Pretendard, sans-serif` ⇒ 패널 `#txt-font-name` = ★「Pretendard」
     새 모달       → dataset.fontFamily ★없음                  ⇒ 패널 `#mdl-typo-font-name` = ★「기본 (시스템)」
   ⇒ ★그 «같은 값»을 ★같은 출처에서 받는다: `fontChain('Pretendard')` = `'Pretendard', sans-serif`
     ⛔리터럴로 적지 않는다 — `js/props/_font-picker.js:56` 이 ★`value: fontChain('Pretendard')` 로
       ★이미 쓰고 있다(= ★피커가 「Pretendard」 항목에 넣는 ★그 값) ⇒ 체인 규약이 바뀌면 ★여기도 따라간다.
     ★그 자는 ⛔serif 계열엔 Pretendard 를 ★안 끼우는 규율까지 품는다(prop-text-utils.js:30).
   ★꼴은 ★바로 위 `iconBlockNewColor` 와 ★한 벌 — 「★새것은 새 기본값, 옛것은 저장값」.
   ⚠️읽기 실패(비브라우저·모듈 미로드)엔 ★`''` ⇒ makeModalBlock 이 ★아무것도 안 박고 ★상속으로 간다
     = ★지금 화면과 같다. ⛔리터럴 폴백을 두지 않는다(지디 발주 규율).
   ★한 번만 읽고 기억한다 — 모달을 만들 때마다 체인을 다시 지을 이유가 없다. */
let _mdlNewFontMemo;
function modalNewFontFamily() {
  if (_mdlNewFontMemo !== undefined) return _mdlNewFontMemo;
  let v;
  try { v = fontChain('Pretendard'); } catch { v = undefined; }
  v = (typeof v === 'string') ? v.trim() : '';
  _mdlNewFontMemo = (v && _MDL_FONT_RE.test(v)) ? v : '';
  return _mdlNewFontMemo;
}

const MODAL_DEFAULTS = {
  variant: 'plain',
  bg: '#f6f7f9',
  radius: 0,            // ★현빈 조정⑵ — 처음엔 라디우스 없음(전 변형 공통)
  padX: 20, padY: 18,
  borderW: 0, borderStyle: 'solid', borderColor: '#c3c3ca',
  /* ★그림자 — 현빈 발주 2026-09-09: 「쉐도우도 온오프 기능있으면 좋겠다. 모달박스에
       (이 쉐도우 기능은 줌 블럭의 온오프로 작동하는 것과 같음)」
     ⇒ 줌블럭(js/blocks/zoom-block.js:80 dropShadow)과 «같은 어휘·같은 세 단계»다.
       none/soft/strong 이라는 이름도, 값도 mockup-block.js:290 의 shadows 표에서 왔다.
       어휘를 셋으로 늘리지 않으려고 «있는 표»를 그대로 빌린다.
     ★키 이름을 굳이 `dropShadow` 로 한 이유 = 줌과 «같은 이름»이면 나중에 두 패널을
       한 부품으로 묶을 때 개명이 필요 없다. 모달에는 `shadow` 라는 말이 «아직» 없어
       (실측: modal-block.js·prop-modal.js 에 shadow/box-shadow 0건) 충돌은 없지만,
       줌이 광원(shadow) 때문에 dropShadow 로 갈라 놓은 그 이름을 따라간다.
     ★기본값이 'none' 이고, renderModalBlock 은 none 일 때 «선언을 한 글자도 안 낸다»
       ⇒ 이미 만들어 둔 모달블럭의 cssText 는 바이트 단위로 그대로다. */
  dropShadow: 'none',
  wMode: 'full', width: 400,
  hMode: 'auto', height: 120,
  align: 'left', textColor: '#1c1c1e', fontSize: 36,
  // ★타이포 — 전에는 line-height 만 renderModalBlock 안에 «1.7 리터럴»로 박혀 있었다.
  //   그러면 패널이 줄간격을 바꿔도 «먹는 척하고 안 먹는다». 출처를 여기 하나로 모은다.
  fontFamily: '', fontWeight: '', lineHeight: 1.7, letterSpacing: 0,
  bold: false, italic: false, strike: false, highlight: false,
  gap: 14,
  /* ⚠️iconColor 는 «옛 기본색»이고 «렌더 폴백 전용»이다 — 새로 만드는 모달은 이 값을 안 쓴다
       (makeModalBlock 이 iconBlockNewColor() 를 쓴다).
     ⛔이 값을 새 색으로 바꾸지 마라. 바꾸는 순간 dataset.iconColor 가 없는 «옛 블록»의
       화면이 같이 움직인다 — 줌블럭 narrow 때와 같은 규약: 새것은 새 기본값, 옛것은 저장값. */
  iconSize: 24, iconColor: '#f0b429',
  iconRotation: 0,
};

/* ★크기·모서리의 «클램프 표» — 패널과 오버레이 핸들이 «같은 표»를 본다.
   ⛔핸들이 자기 리터럴을 갖는 순간 둘이 갈라진다(이 레포의 고질: 같은 수가 두 벌이 되면
     한쪽만 고쳐진다). 프로퍼티 패널의 min/max 속성도 여기서 «찍어» 낸다.
   ⛔min-width/min-height CSS 를 새로 만들지 않는다 — 최소값은 «이미 내용»이다.
     두면 «두 개의 최소값»이 생겨 어느 쪽이 이겼는지 못 읽는다.
   ⚠️height 는 «최소 높이»다 — renderModalBlock 이 min-height 로만 쓴다(아래 cssText).
     그래서 폭400+높이30 이면 실제 높이는 84px 이 된다(실측). 패널 라벨도 「최소」다.
     ⛔height 로 바꾸고 overflow:hidden 을 걸지 않는다 — 그 순간 내용이 «잘린다».
       지금은 폭 40 에서도 절대 안 잘린다(실측). 그 성질을 잃는 게 얻는 것보다 크다. */
const MODAL_LIMITS = {
  width:  { min: 80, max: 860 },
  height: { min: 30, max: 900 },
  radius: { min: 0,  max: 60  },
};

/* ★그림자의 «세 단계» — 값 표는 mockup-block.js:290 의 shadows 를 그대로 빌렸다.
     zoom 도 같은 표를 빌렸다(css/editor-blocks.css:1948-1949 의 soft/strong 이 같은 수다).
     ⇒ 이 레포에서 「도형 그림자」는 어디서나 같은 세 수를 뜻한다. 넷째 벌을 만들지 않는다.

   ⚠️★줌과 «다른 점» — 그리는 방법이 다르다. 그리고 그건 의도다.
     줌: `filter: drop-shadow(...)` — 실루엣이 clip-path 로 잘린 도형이라 box-shadow 는
         «잘리기 전 사각형»에 그림자를 드리워 모양이 안 맞는다(editor-blocks.css:1937 실측 주석).
     모달: `box-shadow` — 모달은 그냥 사각형이고 border-radius 를 갖는다. box-shadow 는
         반경을 «따라가고», filter 와 달리 안쪽 글자를 흐리게 만들 위험이 없다.
     ★그래서 값 표는 같고 «칠하는 속성»만 다르다.

   ⚠️그리고 «칠하는 자리»도 다르다. 줌은 CSS 파일(data-drop-shadow 선택자)이 칠하고,
     모달은 renderModalBlock 이 cssText 에 «직접» 낸다 — 모달의 규율이 「dataset 이 진실,
     render 가 DOM 을 그린다」(이 파일 :8)라서, 스타일을 CSS 파일로 빼면 이 블록에서만
     진실이 두 곳(dataset + 스타일시트)이 된다. ⇒ 새 CSS 를 «한 줄도» 안 만든다. */
const MODAL_DROP_SHADOWS = ['none', 'soft', 'strong'];
const MODAL_SHADOW_CSS = {
  none:   '',
  soft:   '0 20px 60px rgba(0,0,0,0.25)',
  strong: '0 30px 80px rgba(0,0,0,0.55)',
};

/** 표에 없는 값은 «기본값»(none)으로 — 저장본이 손으로 고쳐졌을 때의 착지점. */
function _dropShadow(v, dflt = MODAL_DEFAULTS.dropShadow) {
  return MODAL_DROP_SHADOWS.includes(v) ? v : dflt;
}

/* 그리는 쪽 — ★'none' 이면 «빈 문자열»이다(선언을 안 낸다).
   ⛔`box-shadow:none;` 을 내면 안 된다. 그러면 기존 모달의 cssText 가 «달라지고»,
     나중에 바깥 CSS 가 모달에 그림자를 주고 싶어도 인라인 none 이 영영 이긴다. */
function _shadowStyles(block) {
  const css = MODAL_SHADOW_CSS[_dropShadow(block.dataset.dropShadow)];
  return css ? `box-shadow:${css};` : '';
}

/* ── 장식(Decoration) — 꼬리 · 테이프 · 유리 (1012t1Z5 버즈) ─────────────────────────────
   모달의 «옵션»이다(버즈 묶음 안이든 밖이든 같다). dataset 이 진실이고 render 가 «실제 요소»로 그린다:
     data-deco-tail = left | right      → <img class="mdl-deco-tail">   (상자 밑변 아래로 21px 나오는 말꼬리 · svg data URL)
     data-deco-tape = left|center|right → <span class="mdl-deco-tape">  (윗변에 걸친 반투명 테이프)
     data-glass     = 1                 → cssText 의 backdrop-filter     (알약 스타일의 유리)
   ⛔의사요소(::before/::after)로 그리지 않는다 — ::after 는 hover 틴트의 자리이고(css/editor-blocks.css
     `.modal-block:hover::after`), 캡처 클론은 #canvas 밖이라 #canvas 로 건 의사요소 규칙이 안 닿는다.
   ⛔CSS 파일에 규칙을 두지 않는다 — 이 블럭의 규율(이 파일 머리말 「dataset 이 진실, render 가 그린다」).
   ⛔클래스 이름을 `tb-` 로 시작하지 않는다 — Figma 폴백이 [class^="tb-"] 를 «글자»로 줍는다. */
const MODAL_DECO_TAILS = ['none', 'left', 'right'];
const MODAL_DECO_TAPES = ['none', 'left', 'center', 'right'];
/* ★테이프 그리기는 «여기 한 곳»이다 — 모양(폭 · 높이 · 색 · 걸치는 깊이)은 MODAL_TAPE_SHAPE, 자리(좌/중/우 · 기울기)는
   MODAL_TAPE_POS, 마크업은 _tapeHtml 하나. 모양을 바꾸려면 이 표와 그 함수만 갈아 끼운다(부르는 쪽 · 패널 · 버즈는 값만 안다).
   모달의 «자식 실제 요소»라 모달의 회전 · 크기 · 캔버스 배율을 그대로 따라간다(자리는 전부 모달 상자 기준). */
const MODAL_TAPE_SHAPE = { w: 132, h: 40, rise: 20, color: 'rgba(148,148,148,0.5)' };   /* rise = 윗변 위로 나오는 px(높이의 절반 = 윗변에 걸친다) */
const MODAL_TAPE_POS = {
  left:   { at: 'left:9%;',  deg: -4 },
  center: { at: `left:calc(50% - ${MODAL_TAPE_SHAPE.w / 2}px);`, deg: 2 },
  right:  { at: 'right:9%;', deg: 5 },
};
function _tapeHtml(side) {
  /* 자기 키만 본다 — 'constructor' · 'toString' 같은 값이 프로토타입에서 참으로 읽히면 깨진 테이프가 그려진다(1012t1Z5 L-2). */
  if (!Object.hasOwn(MODAL_TAPE_POS, side)) return '';
  const pos = MODAL_TAPE_POS[side];
  const T = MODAL_TAPE_SHAPE;
  return `<span class="mdl-deco-tape" data-side="${side}" aria-hidden="true"`
       + ` style="position:absolute;top:-${T.rise}px;${pos.at}transform:rotate(${pos.deg}deg);width:${T.w}px;height:${T.h}px;background:${T.color};pointer-events:none;z-index:1;"></span>`;
}

/* 꼬리 그림은 텍스트 말풍선의 그것 «하나»다(js/block-factory.js getBubbleTailSVG) — path 사본을 두지 않는다.
   그 svg 의 클래스(tb-bubble-tail)에는 범위 없는 CSS 규칙이 걸려 있어 svg 째로 쓰지 않고 d 만 읽는다.
   창구가 없으면(유닛 하네스 · 로드 순서) 꼬리를 안 그린다 — 다음 렌더에서 다시 읽는다(빈 값은 기억하지 않는다). */
let _mdlTailD = '';
function _tailPathD() {
  if (_mdlTailD) return _mdlTailD;
  const svg = (typeof window !== 'undefined' && typeof window.getBubbleTailSVG === 'function') ? window.getBubbleTailSVG('left') : '';
  const m = /<path d="([^"]+)"/.exec(String(svg || ''));
  if (m) _mdlTailD = m[1];
  return _mdlTailD;
}

/** 유리 — 'none' 과 같은 규칙: 없으면 «빈 문자열»(기존 모달의 cssText 가 한 글자도 안 달라진다). */
function _glassStyles(block) {
  return block.dataset.glass === '1' ? '-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);' : '';
}

/* ★1017a5 — 배경이미지(현빈 발주 「모달블럭에 배경 이미지 입힐 수 있게」).
 *   없으면 «빈 문자열»(그림자·유리와 같은 규약 — 기존 모달의 cssText 가 한 글자도 안 달라진다).
 *   ⛔★이 함수는 ★★«background:${bg} 뒤»에만 끼워야 한다 — background 단축 속성이 뒤에 오면
 *     background-image 를 ★되돌린다(renderModalBlock cssText 조립 쪽 주석 참조 · 순서가 계약이다).
 *   ★값은 js/frame-bg.js 가 정본(frameBgSize/frameBgPos) — ⛔문자열 'cover' 를 여기 다시 적지 않는다. */
function _bgImageStyles(block, { layer = false } = {}) {
  const img = block.dataset && block.dataset.bgImg;
  if (!img) return '';
  /* ★10171a5 — 회전·색보정이 있으면 그림은 ★레이어(js/bg-layer.js)가 그린다 ⇒ 모달 자신은 ★안 그린다(이중 그림 0).
     ★섹션·프레임과 ★같은 규약(js/image-handling.js syncBg 「레이어가 그리는 동안 host 자신의 그림은 비운다」). */
  if (layer) return '';
  const rep = block.dataset.bgRepeat === 'repeat' ? 'repeat' : frameBgSize(block) === 'contain' ? 'no-repeat' : '';   // 391행 — 프레임 syncFrameBgRepeat 와 같은 뜻(Tile = 키 · Contain = 하나 · 그 밖 = 옛 바이트)
  return `background-image:url("${img}");background-size:${frameBgSize(block)};background-position:${frameBgPos(block)};` + (rep ? `background-repeat:${rep};` : '');
}

/** 꼬리 + 테이프 마크업. 둘 다 없으면 ''(기존 모달의 innerHTML 이 한 글자도 안 달라진다).
    ★꼬리의 좌우 뒤집기는 path 의 «SVG 속성» transform 이다(CSS transform 이 아니다 — js/io/h2c-prep.js 머리말).
    ★꼬리를 감싸는 span 은 상자 밑변에서 «자른다»: 꼬리 그림자(drop-shadow)가 상자 «안»을 어둡게 하지 않고,
      반투명 배경에서 상자와 꼬리가 겹쳐 진해지는 띠도 안 생긴다.
    ★꼬리 그림자는 상자 그림자와 «같은 표»(MODAL_SHADOW_CSS)의 값이다 — 새 그림자 수를 만들지 않는다. */
function _decoHtml(block, bg) {
  let out = '';
  const tail = block.dataset.decoTail;
  if (tail === 'left' || tail === 'right') {
    const d = _tailPathD();
    if (d) {
      const sh = MODAL_SHADOW_CSS[_dropShadow(block.dataset.dropShadow)];
      /* ★svg 를 «img 의 data URL»로 싣는다 — 인라인 <svg> 는 html2canvas(PNG 폴백 · 썸네일)가 이 자리에서 안 그렸다
         (2026-10-13 실측: 인라인 svg 변형 다섯 전부 빠짐 · img(data:svg) 는 그려짐. reports/S5-buzz/gen-1-h2c.png).
         색(fill)과 좌우 뒤집기는 svg 글자 안에 굳힌다 — 재렌더마다 dataset 에서 다시 짓는다. */
      /* grad 4/5 — 그라데이션 배경이면 꼬리도 «상자 박스 위 같은 선»(userSpaceOnUse · px → viewBox 는 gradientTransform 의 scale).
         꼬리 자리 = 아래 img 의 left/right·top 과 같은 수 · data: 그림은 제 문서라 id 고정이어도 안 겹친다.
         잴 수 없으면(배치 전) 꼬리 자신 박스. 단색 = 옛 바이트. shortcut: 재렌더 없이 상자 높이만 바뀌면 선이 낡는다, 그 길이 보이면 거기서 다시 그린다. */
      const _bw = block.clientWidth || 0, _bh = block.clientHeight || 0;
      if (!(_bw && _bh) && isCssGradient(bg)) redrawWhenSized(block, () => renderModalBlock(block));   // GRAD-BG-5 ④ — 보이게 되면 몸 박스 선으로 다시
      const _tf = (_bw && _bh)
        ? cssFillToSvg(bg, 'mdl-tg', { box: { x: -(tail === 'left' ? 52 : _bw - 52 - 40), y: -(_bh - 13), w: _bw, h: _bh },
                                       transform: `${tail === 'left' ? 'translate(19 0) scale(-1 1) ' : ''}scale(${19 / 40} ${16 / 34})` })
        : cssFillToSvg(bg, 'mdl-tg');
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 19 16" width="40" height="34" preserveAspectRatio="none">`
                + (_tf.def ? `<defs>${_tf.def}</defs>` : '')
                + `<path d="${d}" fill="${_esc(_tf.fill)}"${tail === 'left' ? ' transform="translate(19 0) scale(-1 1)"' : ''}/></svg>`;
      out += `<span class="mdl-deco-tailwrap" aria-hidden="true" style="position:absolute;left:0;right:0;top:100%;height:200px;overflow:hidden;pointer-events:none;">`
           + `<img class="mdl-deco-tail" data-side="${tail}" alt="" draggable="false" width="40" height="34" src="data:image/svg+xml,${encodeURIComponent(svg)}"`
           + ` style="position:absolute;top:-13px;${tail === 'left' ? 'left' : 'right'}:52px;display:block;max-width:none;${sh ? `filter:drop-shadow(${sh});` : ''}">`
           + `</span>`;
    }
  }
  out += _tapeHtml(block.dataset.decoTape);
  return out;
}

/* ── 프로필(1017t1l2 · 현빈 1018t1-l2a/b/c) ────────────────────
   장식(꼬리 · 테이프 · 유리)과 ★같은 결이다 — 모달의 «옵션»이고 dataset 이 진실, render 가 그린다.
   발주는 「버즈블럭에 프로필 이미지도 혹은 이모지도」였지만 버즈 낱개는 ★진짜 모달이라
   (js/blocks/buzz-frame.js 머리말) 그릴 자리는 여기 ★한 곳뿐이다 — 버즈 쪽에 사본을 두지 않는다.

   dataset:
     data-profile-img     사진(data URL 등) — 있으면 이모지보다 ★이긴다
     data-profile-emoji   이모지(사진이 없을 때)
     data-profile-side    left | right  (기본 left · 현빈 l2a 「지금은 좌측에 있는데 우측에도」)
     data-profile-size    px — ★본문 글자와 ★독립(현빈 l2c 「프로필 크기만 키울 수 있도록」).
                          ★안 적으면 본문 글자 × MODAL_PROFILE_SIZE_RATIO 로 글자를 따라간다(= 시안의 그 식).
     data-profile-overlay 1 = 카드 높이를 ★안 늘린다 ⇒ 커지면 배경 위아래로 넘쳐 걸친다
                          (현빈 l2c 「배경을 벗어나서 오버레이도 가능하게」)

   ★선례 — 「말풍선 옆 프로필」은 이 레포에 이미 있다: js/blocks/chat-block.js:74~117 · :143
     (showProfile · profileSize = max(48, fontSize×1.6) · 좌/우를 «차례 바꾸기»로 낸다).
     크기 식(×1.6 · 하한 48)과 경계(24~400, js/blocks/chat-bounds.js:28)를 ★그 자리에서 가져왔다.
     ⛔카드블럭·줌블럭의 imgSrc 꼴은 ★안 베겨다 — 그쪽은 「블럭이 곳 그림」이고 여기는 「글 옆의 얼굴」이다.

   ★★현빈 ★미결 둘(2026-10-18 시안이 물었으나 ★답이 안 온 칸) — ⛔다음 사람이 ★지어내지 마라:
     ② ★꼴 — 사진이 원형·네모·둥근네모 중 무엇인가 · 이모지가 「사진과 같은 크기 상자」인가
        「글자 크기」인가. ⇒ 지금은 ★시안의 기본(원형 · 사진과 ★같은 상자)으로 둔다.
        그 두 값은 바로 아래 MODAL_PROFILE_RADIUS · MODAL_PROFILE_EMOJI_RATIO ★한 자리씩이다.
     ④ ★섞인 줄 — 프로필 있는 카드와 없는 카드의 ★높이 차(시안 실측 100%에서 6px)를 ★그대로
        둘까 맞출까. ⇒ ★그대로 둔다(기본 갈래에서 프로필이 줄 높이를 ★밀다 — 시안과 같다).
        ⛔`data-profile-overlay` 를 ★「④의 답」으로 읽지 마라 — 그건 l2c 의 ★별건이고 ★기본이 아니다. */
const MODAL_PROFILE_SIDES = ['left', 'right'];
/* ② 미결 — 시안의 기본값(원형). 사진 꼴을 네모로 바꾸려면 여기 한 줄이다. */
const MODAL_PROFILE_RADIUS = '50%';
/* ② 미결 — 이모지는 「사진과 같은 상자」이고 글리프만 그 상자의 이 비율로 그린다. */
const MODAL_PROFILE_EMOJI_RATIO = 0.72;
const MODAL_PROFILE_SIZE_RATIO = 1.6;
const MODAL_PROFILE_SIZE_MIN = 48;
const MODAL_PROFILE_SIZE_LIMIT = { min: 24, max: 400, step: 2 };
/* 사진 주소는 속성에 «그대로» 들어간다. 따옴표·꺾쇠는 _esc 가 막고, 줄바꿈과 길이는 여기서 막는다
   (선례 js/blocks/chat-block.js _isImgSrcOk — 같은 짝의 상한 200000). */
const MODAL_PROFILE_SRC_MAX = 200000;
/* 프로필·아이콘이 글자와 나란히 설 때의 사이. ★한 자리다 — 가로 래퍼 둘이 같이 읽는다. */
const MODAL_ROW_GAP = 11;
/* ★t5-03ⓐ(현빈 · 수지 재측 ◑ 「간격 11 고정 · 칸 0개」) — ★프로필 행만 사용자 값(dataset.profileGap)을 받는다.
   기본 = 위 상수 그대로(안 적은 모달은 한 글자도 안 바뀐다). ⛔아이콘 행(.mdl-iconrow)은 상수 그대로 — 바꾸면 아이콘이 같이 움직인다.
   범위 = 0~400(선례 js/blocks/chat-bounds.js profileGap). ★음수(오버레이를 더 붙이기)는 현빈 답 뒤 — 지금은 0 에서 멈춘다. */
const MODAL_PROFILE_GAP_LIMIT = { min: 0, max: 400, step: 1 };
function _profileGap(ds) {
  const raw = parseFloat(ds.profileGap);
  if (!Number.isFinite(raw)) return MODAL_ROW_GAP;
  return Math.round(Math.max(MODAL_PROFILE_GAP_LIMIT.min, Math.min(MODAL_PROFILE_GAP_LIMIT.max, raw)));
}

function _profileSide(ds) {
  return MODAL_PROFILE_SIDES.includes(ds.profileSide) ? ds.profileSide : MODAL_PROFILE_SIDES[0];
}
/** 프로필 상자 한 변(px). dataset 에 적혀 있으면 ★그 값(글자와 무관) · 없으면 글자에서 파생. */
function _profileSize(ds, fontSize) {
  const raw = parseFloat(ds.profileSize);
  if (Number.isFinite(raw)) {
    return Math.round(Math.max(MODAL_PROFILE_SIZE_LIMIT.min, Math.min(MODAL_PROFILE_SIZE_LIMIT.max, raw)));
  }
  return Math.max(MODAL_PROFILE_SIZE_MIN, Math.round(fontSize * MODAL_PROFILE_SIZE_RATIO));
}
function _profileSrcOk(v) {
  return typeof v === 'string' && v.length > 0 && v.length <= MODAL_PROFILE_SRC_MAX && !/[\n\r]/.test(v);
}
/** 사진·이모지 중 ★무엇을 그리나. 둘 다 없으면 null(= 칸 자체가 안 난다 ⇒ 글이 당겨진다).
 *  ★t5-01(현빈 「일괄넣기 하면 원형 이미지(체크패턴) 먼저 온오프로 보이게」) — 켬 표식(profileOn='1')만 있고
 *    사진·이모지가 없으면 'blank' = ★체크무늬 원 자리. 사진·이모지가 들어오면 그것이 이긴다(채워진다). */
function _profileKind(ds) {
  if (_profileSrcOk(ds.profileImg)) return 'img';
  if (String(ds.profileEmoji ?? '').trim() !== '') return 'emoji';
  if (ds.profileOn === '1') return 'blank';
  return null;
}

/**
 * 프로필 칸의 마크업. 사진도 이모지도 없으면 ''(기존 모달의 innerHTML 이 한 글자도 안 달라진다).
 * ★바깥 상자는 «폭»만 자리를 먹고, 얼굴은 그 안에 ★절대배치로 세로 가운데에 건다.
 *   ⇒ 오버레이(바깥 높이 0)와 기본(높이 = 한 변)이 ★같은 마크업에서 ★숫자 하나로 갈린다.
 *   ⇒ 모달은 overflow 규칙이 한 줄도 없다(실측 2026-10-19) — 넘친 얼굴은 배경 밖에 그대로 그려진다.
 *     ⚠프레임 바깥까지 나가면 거기서 잘린다(현빈 2026-10-10 결정 · css/editor-blocks.css 프레임 머리말) — ⛔그 줄은 안 건드렸다.
 * ★× 단추는 ★에디터 크롬이다 — 생김새·호버 규칙은 css/editor-blocks.css 에 있고 여기선 자리만 낸다
 *   (⛔인라인으로 못 그린다: 호버는 인라인 style 로 표현할 수 없다. 장식과 달리 ★내보내는 그림이 아니다).
 */
/* ★t5-02㉡ — 오버레이 프로필의 «옮긴 자리» 한계(모델 px). 꺾은선 값 라벨·어노테이션 라벨 오프셋과 같은 범위. */
const MODAL_PROFILE_OFFSET_LIMIT = 600;
function _profileOffsetOf(ds) {
  const f = (v) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.max(-MODAL_PROFILE_OFFSET_LIMIT, Math.min(MODAL_PROFILE_OFFSET_LIMIT, n)) : 0; };
  return { dx: f(ds.profileDx), dy: f(ds.profileDy) };
}
/* ★t5-02㉡ — 얼굴 끌기. 끄는 동안은 style.translate 만, 놓을 때 dataset 에 쓰고 다시 그린다(⌘Z 한 걸음 — 양 끝 표본). */
function _startProfileDrag(block, face, e) {
  const sx = e.clientX, sy = e.clientY;
  const z = (block.getBoundingClientRect().width / (block.offsetWidth || 1)) || 1;
  const o0 = _profileOffsetOf(block.dataset);
  const L = MODAL_PROFILE_OFFSET_LIMIT;
  const clamp = (v) => Math.max(-L, Math.min(L, Math.round(v)));
  const hist = window.beginDragHistory?.('버즈 프로필 위치');
  let cur = null;
  const onMove = (ev) => {
    const ddx = (ev.clientX - sx) / z, ddy = (ev.clientY - sy) / z;
    if (cur === null && Math.abs(ev.clientX - sx) < 3 && Math.abs(ev.clientY - sy) < 3) return;
    hist?.arm(ddx, ddy);
    cur = { dx: clamp(o0.dx + ddx), dy: clamp(o0.dy + ddy) };
    face.style.translate = `${cur.dx}px ${cur.dy}px`;
    ev.preventDefault();
  };
  const onUp = () => {
    document.removeEventListener('mousemove', onMove, true);
    document.removeEventListener('mouseup', onUp, true);
    if (!cur) return;
    /* ★244 — 여기 있던 window.swallowNextClick() 을 걷었다(원 64e22902 · 까닭 글 0). 아래 renderModalBlock 이 얼굴 노드를 갈아
       끈 뒤 click 이 «오지 않는다»: S5 DOM ×5 두 판(그대로·삼키개 무력화) click 0 · 20/20 — 이 줄만 뺀 사본은 click 이 와서
       카드 고름이 풀리거나(다른 블럭 위에 놓기) 패널이 두 번 열렸다(10/10). ⇒ 이 길의 안전은 «렌더가 있다»에 걸려 있다.
       ⛔그 렌더를 빼거나 조건을 달면 삼키개를 되살려라. 지키는 자: tests/unit/modal-profile-drag-render-guard.test.mjs */
    if (cur.dx) block.dataset.profileDx = String(cur.dx); else delete block.dataset.profileDx;
    if (cur.dy) block.dataset.profileDy = String(cur.dy); else delete block.dataset.profileDy;
    renderModalBlock(block);
    window.pushHistory?.('버즈 프로필 위치');
    window.scheduleAutoSave?.();
    if (block.classList?.contains('selected')) window.showModalProperties?.(block);
  };
  document.addEventListener('mousemove', onMove, true);
  document.addEventListener('mouseup', onUp, true);
}

function _profileHtml(block, fontSize) {
  const ds = block.dataset;
  const kind = _profileKind(ds);
  if (!kind) return '';
  const size = _profileSize(ds, fontSize);
  const box = `width:${size}px;height:${size}px;`;
  /* ★t5-01 'blank' = 빈 원 자리 — 무늬는 CSS 한 자리(css/editor-blocks.css 빈 이미지 칸 규칙 · ⛔인라인으로 박지 않는다:
       인라인이면 저장본·단독 HTML 에 편집용 무늬가 실린다 — 그 파일 .grd-img-empty 머리말). 상자·둥글기만 여기서 준다. */
  const face = kind === 'blank'
    ? `<span class="mdl-profile-empty" style="display:block;${box}border-radius:${MODAL_PROFILE_RADIUS};"></span>`
    : kind === 'img'
    ? `<img class="mdl-profile-img" src="${_esc(ds.profileImg)}" alt="" draggable="false" style="display:block;${box}object-fit:cover;border-radius:${MODAL_PROFILE_RADIUS};">`
    : `<span class="mdl-profile-emoji" style="display:flex;align-items:center;justify-content:center;${box}font-size:${Math.round(size * MODAL_PROFILE_EMOJI_RATIO)}px;line-height:1;">${_esc(String(ds.profileEmoji).trim())}</span>`;
  const outerH = ds.profileOverlay === '1' ? 0 : size;
  /* ★t5-02㉡(2026-10-26 S3 · 현빈 「오버레이 되면 캔버스에서 선택 후 드래그로 위치 이동도 되게 해줄것」) —
     오버레이일 때만 얼굴을 끌어 옮긴 자리(profileDx/Dy · 모델 px)를 «translate» 로 건다(transform 의 가운데 맞춤과 따로 논다 —
     꺾은선 값 라벨 vDx/vDy 와 같은 길). 키가 없거나 오버레이가 아니면 한 글자도 안 바뀐다. */
  const _pOff = ds.profileOverlay === '1' ? _profileOffsetOf(ds) : { dx: 0, dy: 0 };
  const _pOffCss = (_pOff.dx || _pOff.dy) ? `translate:${_pOff.dx}px ${_pOff.dy}px;` : '';
  return `<span class="mdl-profile" data-side="${_profileSide(ds)}"`
       + ` style="position:relative;flex:0 0 auto;width:${size}px;height:${outerH}px;">`
       + `<span class="mdl-profile-face" style="position:absolute;left:0;top:50%;transform:translateY(-50%);${box}${_pOffCss}">`
       + face
       + `<button type="button" class="mdl-profile-x" title="프로필 제거" aria-label="프로필 제거">✕</button>`
       + `</span></span>`;
}

const MODAL_VALIGNS = ['top', 'center', 'bottom'];
const _MDL_JUSTIFY_V = { top: 'flex-start', center: 'center', bottom: 'flex-end' };
const _MDL_JUSTIFY_H = { left: 'flex-start', center: 'center', right: 'flex-end' };

/* ★「늘어나면 가운데」의 «그리는» 쪽 — cssText 안에 접어 넣는다.
   ⛔전에는 icon/icon-stack 만 cssText «뒤»에 block.style.display='flex' 를 따로 줬다.
     cssText 는 통째 교체라, 뒤에 붙는 개별 style 대입은 «두 번째 진실»이 된다.
   ⚠️수평은 «text-align 그대로»다 — align-items 로 하면 자식이 내용 폭으로 줄어
     여러 줄일 때 모양이 달라진다. align-items 는 stretch 를 지킨다.
   ⚠️세로쌓기(plain·dashed·titled·grid-2)는 hMode 가 'fixed' 일 때만 flex 로 바꾼다.
     높이가 내용에 딱 맞으면 나눠 줄 «여백»이 없어 justify-content 가 아무 일도 안 한다
     ⇒ 보이는 결과는 같고, display:block → flex 라는 회귀 표면만 «높이를 고정한 블록»으로
       좁아진다. 안 좁히면 모든 모달이 회귀 표면이 된다. */
/* ⚠️이 헬퍼의 출력은 cssText 의 «맨 뒤»에 붙어야 한다 — icon-stack 의 text-align:center 가
   앞쪽의 text-align:${align} 을 이겨야 하기 때문이다(같은 선언 안에서는 뒤가 이긴다).
   ★그리고 정렬 관련 선언은 «전부» 이 함수 안에 있다. cssText 쪽은 «한 줄»만 쓴다 —
     같은 자리를 만지는 다른 작업(타이포)과의 충돌 면적을 한 줄로 묶어 두기 위해서다. */
function _alignStyles(variant, align, vAlign, hMode) {
  const jv = _MDL_JUSTIFY_V[vAlign] || _MDL_JUSTIFY_V.top;
  if (variant === 'icon') {
    /* ★2026-09-20 (0920b-scratch-modal) — 「아이콘+텍스트 프리셋이 서로 중앙이 안 맞는다」
       전에는 여기서 flex-direction:row 로 «루트»를 가로로 눕혔다. 그러면 한 속성(vAlign)이
       두 가지 뜻을 떠맡는다:
         · 세로쌓기 변형에서는 justify-content = 「내용 덩어리를 상자 안에서 위/중앙/아래」
         · icon 에서는 주축이 가로라 justify-content 가 «수평»을 먹고, vAlign 이 남은
           align-items(교차축)로 밀려났다. 교차축은 「상자 안 위치」가 아니라 «아이콘과 글자가
           서로 어떻게 맞느냐»다 ⇒ 기본값 top(flex-start)에서 24px 아이콘과 61.2px 줄높이가
           위쪽 기준으로 붙어 중심이 18.59px 어긋났다(실측).
       ⇒ 루트는 다른 변형과 «같은 세로쌓기»로 되돌리고, 가로 배치는 renderModalBlock 이
         .mdl-iconrow 래퍼에서 맡는다. 이제 vAlign 은 「상자 안 세로 위치」 한 가지 뜻만 갖는다.
       ⛔여기에 align-items:center 만 쓰는 «1토큰 수정»으로 때우지 마라 — 한 줄은 맞지만
         다섯 줄 텍스트에서 아이콘이 문단 «한가운데»로 내려간다(실측 170.97px). */
    return `display:flex;flex-direction:column;align-items:stretch;justify-content:${jv};`;
  }
  if (variant === 'icon-stack') {
    /* ⛔icon-stack 의 하드코딩 center(align-items·text-align)는 «그대로 둔다».
       풀면 기존 icon-stack 블록 «전부»의 생김새가 달라진다 — 별도 승인 사안이다.
       새로 얹는 것은 justify-content 하나뿐이고, 기본값(top)은 지금과 «완전히 같다». */
    return `display:flex;flex-direction:column;align-items:center;justify-content:${jv};gap:9px;text-align:center;`;
  }
  if (hMode !== 'fixed') return '';
  return `display:flex;flex-direction:column;align-items:stretch;justify-content:${jv};`;
}

/* ★크기 «모드»를 바꾸는 단 하나의 문 — 「늘어나는 그 순간」을 여기서만 판정한다.
   패널 버튼도, 오버레이 핸들도 이 문으로 들어온다. 두 곳이 각자 dataset 을 쓰면
   「처음 늘어난 순간」이 두 벌로 갈라지고 한쪽만 고쳐진다.
   돌려주는 값 = «이번에 자동 정렬을 채웠는가»(패널이 정렬 버튼을 다시 그려야 하는지). */
function setModalSizeMode(block, axis, mode) {
  if (!block || (axis !== 'w' && axis !== 'h')) return false;
  const key = axis === 'w' ? 'wMode' : 'hMode';
  const wasFixed = block.dataset[key] === 'fixed';
  block.dataset[key] = mode;
  if (wasFixed || mode !== 'fixed') return false;   // «늘어나는 그 순간»이 아니다
  if (!window.MODAL_AUTOCENTER) return false;       // 킬스위치 — js/feature-flags.js 한 줄
  /* ⛔★값비교 금지. 「align === 'left' 니까 안 건드린 것」으로 판정하면, 사용자가
     center → left 로 되돌린 순간 그게 다시 「안 건드림」으로 읽혀 «다음 리사이즈에서 또»
     center 로 덮인다. 그게 사고다.
     ⇒ 판정은 «표시키가 있느냐» 하나. 한 번 찍으면 영영 안 채운다. */
  if ('autoCentered' in block.dataset) return false;
  block.dataset.vAlign = 'center';
  block.dataset.align = 'center';
  block.dataset.autoCentered = '1';
  return true;
}

/** 표 하나로 자르는 클램프 — 렌더·패널·오버레이 핸들이 «같은 함수»를 쓴다.
 *  ⛔각자 Math.min/max 를 쓰면 반올림·폴백이 미묘하게 갈라진다. */
const clampModal = (v, lim) => Math.min(lim.max, Math.max(lim.min, Math.round(Number(v) || 0)));

/* ★변형의 «정체» — 이 변형이 되면 무엇이 달라지는가를 «한 곳»에 모은다.
   삼항이 makeModalBlock 안에만 있어서 변형 전환 때 따라가지 않던 것을 고친다.
   표에 없는 변형은 MODAL_DEFAULTS 를 그대로 쓴다. */
const MODAL_VARIANT_IDENTITY = {
  dashed: { borderW: 2, borderStyle: 'dashed', bg: 'transparent' },
};

/* 표 전체에 «등장하는» 키의 합집합 — 전환 때 검사할 키 목록.
   prev 쪽 표에만 있는 키도 되돌릴 수 있어야 하므로 합집합이어야 한다. */
const MODAL_IDENTITY_KEYS = [...new Set(
  Object.values(MODAL_VARIANT_IDENTITY).flatMap(o => Object.keys(o))
)];

/* 그 변형에서의 «유효 기본값» — 표에 없으면 공통 기본값 */
const _effDefault = (v, key) => (MODAL_VARIANT_IDENTITY[v]?.[key] ?? MODAL_DEFAULTS[key]);

/* 변형 전환 — ★「사용자가 안 건드린 값만 채운다」.
   현재 값이 «이전 변형의 유효 기본값»과 같으면 = 손 안 댐 → 새 변형의 유효 기본값으로 갈아끼운다.
   다르면 = 사용자가 고른 값 → 그대로 둔다.
   ⛔MODAL_DEFAULTS 와만 비교하면 dashed→plain 되돌릴 때 borderW=2 가 «사용자 값»으로 오판돼
     되돌리기가 실패한다. 반드시 «이전 변형의» 유효 기본값과 비교할 것.

   ⚠️남는 모호성(플래그 없이는 못 가름): 사용자가 «일부러» 이전 변형의 기본값과 똑같은 값을
     넣어 둔 경우도 「안 건드림」으로 읽혀 덮어써진다. dataset.borderTouched 같은 플래그를 쓰면
     가를 수 있지만, 기존 블록·저장 왕복본에 플래그가 없어 전부 「안 건드림」으로 읽히므로
     마이그레이션이 필요해진다 — 그래서 «안 쓴다». 이 오작동은 알고 남긴 것이다. */
function applyModalVariant(block, next) {
  if (!block) return false;
  const nextV = MODAL_VARIANTS.includes(next) ? next : MODAL_DEFAULTS.variant;
  const prevV = MODAL_VARIANTS.includes(block.dataset.variant) ? block.dataset.variant : MODAL_DEFAULTS.variant;
  if (prevV === nextV) return false;
  // ★채우기가 «먼저», variant 갱신이 나중 — 순서가 뒤집히면 prev 판정이 무너진다.
  for (const key of MODAL_IDENTITY_KEYS) {
    // dataset 값은 «문자열»이다 — 2 !== '2' 로 물리지 않게 String() 으로 맞춘다.
    if ((block.dataset[key] ?? '') === String(_effDefault(prevV, key))) {
      block.dataset[key] = String(_effDefault(nextV, key));
    }
  }
  block.dataset.variant = nextV;
  return true;
}

// 플레이스홀더 문구 — 고디터 기존 어휘 그대로(block-factory.js:65)
const MODAL_PH = {
  title: '소제목을 입력하세요',
  text:  '본문 내용을 입력하세요.',
  cell:  '항목을 입력하세요',
};

/* ★var(--color-…) 를 «받아야» 한다 — 컬러변수 칩(color-var-chips.js)이 넣는 값이
   `var(--color-brand, #ff0000)` 형태다. 전에는 이 정규식이 그걸 «거부»해서 칩이
   「눌리는데 안 먹는」 상태였다(실측 2026-09-08). 폴백 hex 까지 통째로 허용한다.
   ⛔여는/닫는 괄호와 허용 글자를 좁게 유지한다 — cssText 에 그대로 들어가는 값이라
     세미콜론·중괄호가 새면 선언을 깨고 그 뒤를 밀어낸다. */
const _MDL_COLOR_RE = /^(#[0-9a-fA-F]{3,8}|transparent)$|^(rgb|rgba|hsl|hsla)\(\s*[\d.,\s%/]+\)$|^var\(\s*--[\w-]+\s*(?:,\s*[^;{}()]*)?\)$/;
/* grad 4/5 — 배경(bg)만 선형·원형 그라데이션도 받는다(테두리·글자·아이콘 색은 위 단색 검사 그대로).
   ⛔cssText 에 그대로 들어간다 ⇒ 막는 글자 목록이 아니라 허용 목록: parseGradientStrict(각도 deg · circle · 스탑 = #rrggbb|rgb/rgba 숫자 · %).
   따옴표·; { } url( 는 그 문법에 없어 거절(지디 리뷰 ② — 옛 정규식은 따옴표를 통과시켜 뒤 선언을 먹었다). conic 은 꼬리 SVG 가 못 그려 거절(옛 그대로). */
const _mdlBgOk = (s) => _MDL_COLOR_RE.test(s) || (/^(linear|radial)-gradient\(/.test(s) && !!parseGradientStrict(s));
const _esc = (s) => String(s ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* 폰트 패밀리는 cssText 에 «그대로» 들어간다 — 세미콜론·중괄호가 새면 선언을 깨고
   그 뒤를 통째로 밀어낸다. 피커가 주는 체인(예: `Georgia, serif`)만 통과시킨다. */
const _MDL_FONT_RE = /^[\w\s,'"\-().가-힣]+$/;

/* 그 블록의 «유효 굵기» — B 버튼이 켜져 있으면 그게 이긴다(텍스트 패널과 같은 관례).
   아무 것도 안 정했으면 null 을 준다 → 선언 자체를 «안 낸다»(현행 화면 보존). */
function _effWeight(ds) {
  if (ds.bold === '1') return '700';
  const w = String(ds.fontWeight || '').trim();
  return /^[1-9]00$/.test(w) ? w : null;
}

/* ★타이포 선언은 «이 함수 하나»에서만 나온다.
   ⛔cssText 에 여러 줄로 흩지 마라 — 같은 자리를 다른 작업(핸들·정렬)이 동시에 만진다.
   ★dataset 에 아무 것도 없으면 line-height 만 낸다(=예전 하드코딩 1.7 과 «같은 화면»).
     그래서 이 커밋은 화면을 안 바꾼다. 패널이 값을 넣기 시작할 때 비로소 달라진다. */
function _typoStyles(block) {
  const ds = block.dataset;
  const ff = String(ds.fontFamily || '').trim();
  const w  = _effWeight(ds);
  const lhRaw = parseFloat(ds.lineHeight);
  const lh = Number.isFinite(lhRaw) ? lhRaw : MODAL_DEFAULTS.lineHeight;
  const lsRaw = parseFloat(ds.letterSpacing);
  const ls = Number.isFinite(lsRaw) ? lsRaw : 0;
  return (ff && _MDL_FONT_RE.test(ff) ? `font-family:${ff};` : '')
       + (w ? `font-weight:${w};` : '')
       + `line-height:${lh};`
       + (ls !== 0 ? `letter-spacing:${ls}px;` : '')
       + (ds.italic === '1' ? 'font-style:italic;' : '')
       + (ds.strike === '1' ? 'text-decoration:line-through;' : '');
}

/* ★titled 의 제목만 «따로» 굵기를 박아야 한다 (2026-09-08 실측).
   css/editor-blocks.css 의 `.modal-block .tb-mdl-title { font-weight: 700 }` 은
   선택자가 붙은 규칙이라, 루트에 인라인으로 준 굵기가 «상속»으로 내려와도 그걸 못 이긴다.
   ⇒ 사용자가 굵기를 «정했을 때만» 제목에도 인라인으로 같은 값을 박는다.
     안 정했으면 아무 것도 안 내서 CSS 의 700(제목은 굵다)이 그대로 산다. */
function _titleWeightCss(ds) {
  const w = _effWeight(ds);
  return w ? `font-weight:${w};` : '';
}

/* ★형광펜 = 텍스트블럭과 같은 기전 — 글자 «길이»의 span.tb-hl(css/editor-layout.css .tb-hl · 색 --tb-hl-color = 토큰 --ui-highlight).
   ⛔옛 판은 슬롯 «상자» 배경을 #fff2a8 로 칠했다(_highlightCss · dataset.highlight='1' — AUDIT-right-panel-261119 R1).
   ⇒ 패널 H 는 고른 글자(없으면 글자 전체)를 span.tb-hl 로 두르고 dataset.<slot>Html 에 싣는다(prop-modal.js · RP-MODAL-HIGHLIGHT-SELECTION-01).
   ★슬롯 HTML 이 살리는 것 = 기본 명부 + class tb-hl + font-size(px) — 패널 «고른 글자만» 크기·형광펜이 저장·로드를 건너게. */
export const MODAL_RICH_TEXT_OPTS = Object.freeze({ classes: Object.freeze(['tb-hl']), styleProps: Object.freeze(['font-size']) });
if (typeof window !== 'undefined') window.MODAL_RICH_TEXT_OPTS = MODAL_RICH_TEXT_OPTS;

/* ★옛 저장본 이관 — dataset.highlight='1'(슬롯 상자 칠)을 «글자 전체 span.tb-hl» 로 바꾸고 옛 키를 지운다.
   렌더(로드·⌘Z·MCP opts.highlight)마다 먼저 부른다 — 키가 없으면 아무것도 안 한다(한 번만 돈다). 돌려주는 값 = 이관했으면 true. */
export function migrateModalHighlight(block) {
  const ds = block?.dataset;
  if (!ds || ds.highlight !== '1') return false;
  for (const K of Object.values(MODAL_SLOT_KEYS)) {
    const plain = ds[K.plain];
    if (String(plain ?? '').trim() === '') continue;
    const inner = ds[K.html] ? sanitizeRichTextHtml(ds[K.html], MODAL_RICH_TEXT_OPTS) : _esc(plain);
    ds[K.html] = `<span class="tb-hl">${inner}</span>`;
  }
  delete ds.highlight;
  return true;
}

function _num(block, key, def) {
  const n = parseInt(block.dataset[key]);
  return Number.isFinite(n) ? n : def;
}

/* 아이콘 슬롯 — ★현빈 조정⑶: 하드코딩 SVG 가 아니라 «아이콘 에셋» 구조를 쓴다.
   iconify-block 과 «같은 키»(iconName/iconSrc/raster/iconColor/iconSize)를 써서
   나중에 Iconify 모달·래스터 에셋이 그대로 물린다. 비어 있으면 placeholder SVG. */
/* ★슬롯의 «공통 머리» — 두 분기(래스터/벡터)가 같은 속성표를 쓰게 한다.
   ⛔두 분기에 각각 적으면 한쪽만 고쳐진다(이 파일이 이미 그 병으로 주석을 달아 뒀다).
   ⚠️cursor:pointer 는 ⑵의 «버튼처럼» 때문이다 — 레이아웃은 한 픽셀도 안 움직인다.
   ⚠️iconRotation 기본값 0 ⇒ 선언을 «아예 안 낸다» ⇒ 이미 만든 모달의 cssText 는 그대로다. */
/* ★아이콘과 «첫 줄»의 중심을 맞추는 오프셋 (2026-09-20) — icon 변형 전용.
   .mdl-iconrow 는 align-items:flex-start 다(여러 줄이어도 아이콘이 문단 한가운데로 안 내려가게).
   그러면 둘 다 «행 꼭대기»에 붙는다 ⇒ 중심은 각각 iconSize/2 와 줄상자/2 다.
   ⇒ «작은 쪽»을 그 차이의 절반만큼 내린다. 두 값 중 «하나만» 0 이 아니다(둘 다 클 수 없다).

   ★★2026-09-20 픽스라운드 — 초판은 아이콘 쪽만 내렸다(max(0, …)).
     그래서 아이콘이 줄상자보다 «크면» 오프셋이 0 으로 깎이고 원 신고 증상이 그대로 돌아왔다:
     기본 36×1.7 = 61.2px 줄상자에 아이콘 96px(모달 패널 슬라이더 최대) → 17.40px 어긋남,
     아이콘블럭 패널(16~512)로 128px → 33.40px 어긋남 (둘 다 실앱 9389 실측).
     ⇒ 반대 방향도 «같은 한 벌»로 낸다 — 아이콘이 크면 «글자»를 내린다.
   ⚠️줄높이의 출처는 _typoStyles 와 «같은 한 벌»이어야 한다 — 여기서 1.7 을 다시 적으면
     패널이 줄간격을 바꿀 때 한쪽만 따라간다.
   ⛔음수 마진으로 «올리지» 마라 — 512px 아이콘이 모달 패딩 위로 삐져나온다. 내리는 쪽만 쓴다. */
function _mdlLineBox(block) {
  const fs = _num(block, 'fontSize', MODAL_DEFAULTS.fontSize);
  const lhRaw = parseFloat(block.dataset.lineHeight);
  const lh = Number.isFinite(lhRaw) ? lhRaw : MODAL_DEFAULTS.lineHeight;
  return fs * lh;
}
/* ⚠️소수 둘째 자리에서 끊는다 — 36×1.7 같은 곱은 2진 부동소수라 17.400000000000002 가 나온다.
     그대로 인라인에 박으면 cssText 가 지저분해지고, 저장본 비교(바이트 대조)도 흔들린다.
     0.01px 는 화면에서 의미가 없다. */
const _mdlRound = (v) => Math.round(v * 100) / 100;
/** 아이콘이 «줄상자보다 작을 때» 아이콘을 내리는 양 */
function _mdlIconFirstLineOffset(block, size) {
  return _mdlRound(Math.max(0, (_mdlLineBox(block) - size) / 2));
}
/** ★반대 갈래 — 아이콘이 «줄상자보다 클 때» 글자를 내리는 양 */
function _mdlTextFirstLineOffset(block, size) {
  return _mdlRound(Math.max(0, (size - _mdlLineBox(block)) / 2));
}

/* @param {string} [variant] — 'icon' 일 때만 첫 줄 오프셋을 얹는다.
     ⛔icon-stack 은 «안» 얹는다: 세로쌓기라 이미 가운데 정렬이고, 얹으면 기존 icon-stack
       블록 전부의 생김새가 달라진다(:150-152 의 ⛔와 같은 규약).
     ★오프셋을 «여기»(공통 머리)에 넣는 이유 = _modalIconHtml 에 return 이 둘(래스터 img ·
       벡터 svg)이라, 분기에 각각 적으면 한쪽만 고쳐진다. 이 파일이 이미 그 병으로 주석을 달았다. */
function _modalIconAttrs(block, size, extraCss = '', variant = '') {
  const rot = _num(block, 'iconRotation', MODAL_DEFAULTS.iconRotation);
  const flo = variant === 'icon' ? _mdlIconFirstLineOffset(block, size) : 0;
  return `class="mdl-icon" data-mdl-icon="1" title="클릭하면 아이콘을 바꿔요"`
       + ` style="width:${size}px;height:${size}px;cursor:pointer;${extraCss}`
       + (flo > 0 ? `margin-top:${flo}px;` : '')
       + (rot ? `transform:rotate(${rot}deg);` : '')
       + `"`;
}

function _modalIconHtml(block, variant = '') {
  const size = _num(block, 'iconSize', MODAL_DEFAULTS.iconSize);
  const color = block.dataset.iconColor || MODAL_DEFAULTS.iconColor;
  // 래스터(PNG/JPG): goya-asset:// URL 을 <img> 로. ⛔data-URL 인라인 금지(iconify 규약).
  if (block.dataset.raster === '1') {
    const src = block.dataset.iconSrc || '';
    if (src) {
      return `<div ${_modalIconAttrs(block, size, '', variant)}>`
           + `<img src="${_esc(src)}" width="${size}" height="${size}" `
           + `style="width:${size}px;height:${size}px;object-fit:contain;display:block;pointer-events:none;" `
           + `draggable="false" alt=""></div>`;
    }
  }
  const svg = block.dataset.iconSvg || '';
  const inner = svg
    ? sanitizeIconMarkup(svg)   // ★저장된 아이콘 svg — 그릴 때 거른다(SEC 261114 · 저장 데이터는 그대로)
    : `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`;
  return `<div ${_modalIconAttrs(block, size, `color:${_esc(color)};`, variant)}>${inner}</div>`;
}

/* ★⑵ 「캔버스에서 아이콘을 누르면 바로 교체」 (현빈 발주 2026-09-09)
   ⛔고르기 UI 를 새로 짜지 않는다 — 아이콘블럭·스티커·심플카드가 쓰는 그 모달
     (window.openIconifyModal) 을 «그대로» 부른다.
   ★고른 결과가 dataset 에 앉는 자리는 applyPickedIconToModal «한 곳»이다 —
     패널의 「아이콘 고르기」 버튼도 같은 함수로 들어온다(prop-modal.js).
     전에는 그 세 줄이 패널 쪽에만 있었고, 캔버스 경로가 생기면 두 벌이 될 자리였다. */
function applyPickedIconToModal(block, picked) {
  if (!block || !picked) return false;
  if (picked.name) block.dataset.iconName = picked.name;
  if (picked.svg) { block.dataset.iconSvg = picked.svg; delete block.dataset.raster; delete block.dataset.iconSrc; }
  if (picked.src) { block.dataset.iconSrc = picked.src; block.dataset.raster = '1'; delete block.dataset.iconSvg; }
  /* ★E125(2026-10-05) — 고르기 창이 «보여 준» 크기를 그대로 앉힌다(64 를 골랐는데 24 로 남던 것). 범위는 모달 패널과 같다(prop-modal mdl-isize 12~96)
     — 창은 16~600 까지 받으니 «넘치면 패널 끝값»으로 자른다(슬라이더와 캔버스가 같은 수를 말하게). 크기가 없으면(옛 호출) 손대지 않는다.
     ⚠️창의 크기 칸 기본값이 64 라 «안 건드리고 고르면» 64 가 된다 — 태양 판정 (a) «보이는 것을 적용»(10-05). */
  const _sz = Number(picked.size);
  if (Number.isFinite(_sz) && _sz > 0) block.dataset.iconSize = String(Math.round(Math.min(96, Math.max(12, _sz))));
  return true;
}

/* 캔버스 슬롯 클릭 → 고르기 모달 → 적용 → 재렌더 → ⑷ 「아이콘블럭의 기본 기능들」 패널.
   ⛔e.stopPropagation 을 «안» 건다 — 클릭은 그대로 위로 올라가 모달블럭이 선택돼야 한다
     (선택을 막으면 핸들·레이어 하이라이트가 안 붙는다). */
function openModalIconPicker(block) {
  window.openIconifyModal?.((picked) => {
    if (!applyPickedIconToModal(block, picked)) return;
    renderModalBlock(block);
    window.pushHistory?.('모달 아이콘 교체');
    window.scheduleAutoSave?.();
    // 아이콘을 «고른 뒤»에 아이콘블럭 패널로 넘긴다 — 현빈 지시 ⑷ 그대로.
    (window.showModalIconProperties || window.showModalProperties)?.(block);
  }, { favorites: true });
}

/* ★★슬롯 → dataset 키 ★한 자리 (2026-10-08 · 수지②).
   ⛔전엔 ★이 표가 ★두 벌이었다(여기 commitModalSlot ＋ js/block-drag.js 의 조기 반환 비교).
     ★Html 키가 늘면서 ★세 벌이 될 자리였다 ⇒ ★파생시켜 ★하나로(지디 규율).
   ★`html` 키는 ★부분 서식 HTML — ★평문(`plain`) ★옆에 산다. ★없으면 ★옛 평문 경로다(무회귀).
   ★스티커 선례와 ★같은 꼴(dataset.text ＋ dataset.textHtml · js/blocks/sticker-block.js «U6b»). */
export const MODAL_SLOT_KEYS = Object.freeze({
  title: Object.freeze({ plain: 'titleText', html: 'titleHtml' }),
  text:  Object.freeze({ plain: 'textText',  html: 'textHtml'  }),
  cell1: Object.freeze({ plain: 'cell1',     html: 'cell1Html' }),
  cell2: Object.freeze({ plain: 'cell2',     html: 'cell2Html' }),
});
if (typeof window !== 'undefined') window.MODAL_SLOT_KEYS = MODAL_SLOT_KEYS;

/* ★평문을 ★프로그램적으로 쓸 때 ★묵은 Html 을 ★지운다.
   ⛔안 지우면 ★새 글자가 ★옛 서식 HTML 에 ★가려진다 — ★스티커가 그 교훈을 적어 뒀다
     (sticker-block.js: 「MCP 텍스트 수정은 평문 → 잔존 textHtml이 새 text를 가리지 않도록 제거」).
   ★tests/dom/rich-text-consumer-modal.dom.spec.js ★M7 이 그 자리다. */
function _setSlotPlain(block, slot, value) {
  const K = MODAL_SLOT_KEYS[slot];
  if (!K) return;
  block.dataset[K.plain] = value;
  delete block.dataset[K.html];
}

/* ★슬롯 한 칸의 마크업. ★htmlValue 가 있으면 ★재-sanitize 한 HTML 을, 없으면 ★옛 평문 경로(`_esc`).
   ★«렌더·로드마다 ★다시 sanitize» 가 규약이다 — 저장본·.gdt 변조 대비(스티커와 같은 까닭).
   ⛔안내문구(placeholder)는 ★언제나 ★평문이다 — Html 이 끼어들면 흐린 안내문구가 서식을 입는다. */
function _textHtml(cls, slot, value, ph, extraCss = '', htmlValue = '') {
  const empty = String(value ?? '').trim() === '';
  const shown = empty ? ph : value;
  const inner = (!empty && htmlValue) ? sanitizeRichTextHtml(htmlValue, MODAL_RICH_TEXT_OPTS) : _esc(shown);
  return `<div class="${cls}" data-mdl-slot="${slot}" contenteditable="false"`
       + ` data-placeholder="${_esc(ph)}"${empty ? ' data-is-placeholder="true"' : ''}`
       + (extraCss ? ` style="${extraCss}"` : '')
       + `>${inner}</div>`;
}

function renderModalBlock(block) {
  if (!block) return;
  migrateModalHighlight(block);   // rp119 옛 저장본 상자 형광펜 → span.tb-hl(키 없으면 0)
  const v = MODAL_VARIANTS.includes(block.dataset.variant) ? block.dataset.variant : MODAL_DEFAULTS.variant;
  // 테두리·배경은 «변형의 유효 기본값»으로 폴백한다 — dataset 이 비어 있어도 변형의 정체가 보인다.
  const bg = block.dataset?.fillHidden === '1' ? 'transparent' : (block.dataset.bg || _effDefault(v, 'bg'));   // F6-2 숨김(키 = props/_fill-section setFillHiddenKey · import 0 = 하네스 단독 적재) — 칠만 안 함 · 색 키 그대로
  /* ★모서리의 진실은 dataset.radius «하나»다. 실측으로 셋이 갈라져 있었다:
     dataset.radius=75 → 화면 75px / 슬라이더 "60" / 숫자 "75".
     ⇒ 그리는 자리에서도 «같은 표»로 자른다. 패널·핸들도 같은 clampModal 을 쓴다. */
  const radius = clampModal(_num(block, 'radius', MODAL_DEFAULTS.radius), MODAL_LIMITS.radius);
  const _mdlCorners = readCorners(block.dataset, 'radius', radius)?.map((v) => clampModal(v, MODAL_LIMITS.radius)) || null;
  const padX = _num(block, 'padX', MODAL_DEFAULTS.padX);
  const padY = _num(block, 'padY', MODAL_DEFAULTS.padY);
  const borderW = _num(block, 'borderW', _effDefault(v, 'borderW'));
  const borderStyle = block.dataset.borderStyle || _effDefault(v, 'borderStyle');
  const borderColor = block.dataset.borderColor || MODAL_DEFAULTS.borderColor;
  const align = ['left', 'center', 'right'].includes(block.dataset.align) ? block.dataset.align : MODAL_DEFAULTS.align;
  const textColor = block.dataset.textColor || MODAL_DEFAULTS.textColor;
  const fontSize = _num(block, 'fontSize', MODAL_DEFAULTS.fontSize);
  const gap = _num(block, 'gap', MODAL_DEFAULTS.gap);
  const wMode = block.dataset.wMode === 'fixed' ? 'fixed' : 'full';
  const hMode = block.dataset.hMode === 'fixed' ? 'fixed' : 'auto';
  const vAlign = MODAL_VALIGNS.includes(block.dataset.vAlign) ? block.dataset.vAlign : 'top';

  // titled 는 제목 줄이 자기 패딩을 갖는다 → 루트 패딩 0, 안쪽에서 준다
  const rootPad = (v === 'titled') ? '0' : `${padY}px ${padX}px`;

  /* ★1020t2f4 폭 — 떠 있는(오버레이) 모달은 «굳힌 폭»(dataset.overlayFrozenWidth)이 정본이다 — 지디 결정 2026-10-04 ㉠
       「떠 있는 것은 굳힌 폭이 정본」(grid-block.js:774) · 선례 grid-block.js:2791 · comparison-block.js:347.
     ★삼항 «모양»은 그대로 두고 width 의 «값»만 갈아끼운다 — 두 갈래가 내는 선언이 다르다(fixed 는 max-width·margin 까지 낸다).
       ⛔width 만 내는 셋째 갈래를 두지 않는다 — «떠 있고 fixed» 에서 max-width 가 빠진다(overlay-float.js 는 wMode 를 안 건드린다 · 0건).
       결과: 떠 있고 full → width:<굳힌 폭> / 떠 있고 fixed → width 값만 바뀜 / 안 떠 있음 → 한 글자도 안 바뀜.
     ⛔cssText 뒤에 block.style.width = … 를 따로 붙이지 않는다(위 :332~334 「두 번째 진실」).
     ★렌더는 그 키를 «읽기만» 한다 — ⛔없는 표식을 새로 심지 않는다(grid-block.js:781 · 해제 때 치울 주인은 overlay-float.js).
     ⚠️재면(2026-10-21 · w2c-frzW3): 이 값이 없으면 ⌘Z·패널 변경 뒤 width:796px → 100% (섹션 폭으로 늘어난다). */
  const _frozenW = (block.dataset.overlayBlock === 'true' && block.dataset.overlayFrozenWidth) || '';
  /* ★10171a5 — 배경 레이어(회전·색보정 · js/bg-layer.js)는 ★innerHTML 갈아끼우기에 ★같이 지워진다.
     ⇒ 판정(needsBgLayer — 그 판정의 ★한 자리)은 ★지우기 «전»에 하고, 옛 레이어(색보정 filter 의 ★유일한 소지자)를
       ★들고 있다가 ★다시 꽂는다. 키가 없으면 레이어도 없다 ⇒ 기존 모달의 cssText·innerHTML 은 한 글자도 안 달라진다. */
  const _bgLayerOld = block.querySelector?.(':scope > .sec-bg-clip') || null;
  /* ★판정은 needsBgLayer «한 자리»(js/bg-layer.js) — ⛔제 벌 조건(bgImg·회전)을 따로 붙이지 마라.
     ★이 자리는 «영구 자리»다(tests/unit/bg-layer-guard.test.mjs 부류 표 · needs ? ensure : remove 짝). */
  const _bgLayerOn = needsBgLayer(block);
  // 자유 프레임 자리도 cssText 가 지운다 — 아래 오버레이 갈래와 같은 꼴로 다시 얹는다(drag-utils keepFreePos 와 같은 뜻 · 단위 시험이 import 를 떼고 이 파일을 싣는다).
  const _freePos = block.style.position === 'absolute' ? { left: block.style.left, top: block.style.top, width: block.style.width } : null;
  block.style.cssText = 'box-sizing:border-box;position:relative;'
    + (wMode === 'fixed' ? `width:${_frozenW || _num(block, 'width', MODAL_DEFAULTS.width) + 'px'};max-width:100%;margin-left:auto;margin-right:auto;` : `width:${_frozenW || '100%'};`)
    + (hMode === 'fixed' ? `min-height:${_num(block, 'height', MODAL_DEFAULTS.height)}px;` : '')
    + `background:${bg};color:${textColor};font-size:${fontSize}px;text-align:${align};`
    + _bgImageStyles(block, { layer: _bgLayerOn })   /* ★★background 단축 «바로 뒤» — 안 그러면 단축이 이미지를 되돌린다 */
    + _typoStyles(block)
    + (_mdlCorners ? `border-radius:${cornersCss(_mdlCorners)};` : radius > 0 ? `border-radius:${radius}px;` : '')   // 모서리 따로(7-3) — 켰을 때만 네 값
    + `padding:${rootPad};`
    + (borderW > 0 ? `border:${borderW}px ${borderStyle} ${borderColor};` : '')
    + (borderW > 0 ? _modalSideWidths(block, borderW) : '')   // 단계 4-2 면별 굵기(키 있을 때만 · 없으면 옛 바이트)
    /* ★_alignStyles «앞»에 둔다 — 그 함수는 「맨 뒤여야 한다」는 계약을 갖고 있다
       (icon-stack 의 text-align:center 가 앞의 text-align 을 이겨야 한다).
       box-shadow 는 다른 어떤 선언과도 같은 자리를 다투지 않으므로 순서에 안 걸린다. */
    + _glassStyles(block)   /* 유리(장식) — 그림자와 같은 까닭으로 _alignStyles 앞 */
    + _shadowStyles(block)
    + _alignStyles(v, align, vAlign, hMode);
  /* ★★회전을 ★여기서 ★다시 얹는다 — T11(현빈 2026-10-07 「모달블럭도 로테이트」).
     ⛔위 `block.style.cssText = …` 가 ★transform 을 ★통째로 지운다 ⇒ ★회전이 ★조용히 사라진다
       (★dataset.rotation 은 남아 「저장은 되고 ★안 보인다」가 된다).
     ★★실측(2026-10-07 · 대조) — ★회전 타입 중 ★모달만 그렇다:
         modal  rotate(30deg) → ★''        ⛔지워진다   ← ★이 줄이 없으면
         canvas rotate(30deg) → rotate(30deg)  ★산다    (renderCanvas 가 ★block.style.cssText 를 ★안 쓴다 · 0건)
         mockup rotate(30deg) → rotate(30deg)  ★산다    (그 cssText 는 ★make 쪽이다 · render 엔 없다)
       ⇒ ★그 둘은 ★«안 덮어서» 살았고, 모달은 ★덮으므로 ★다시 얹는 수밖에 없다
     ⛔`window.applyRotationDeg` 를 ★부르지 않는다 — 그 함수는 ★scheduleAutoSave 를 ★같이 때린다
       ⇒ 렌더 안에서 부르면 ★저장이 렌더마다 돈다. ★여기서는 ★문자열만 얹는다(부작용 0).
     ★각도의 출처는 ★dataset.rotation ★하나다(그 헬퍼가 쓰는 그 칸) — ⛔제 칸을 만들지 않는다.
     ⛔★`iconRotation`(이 파일 :352 `_modalIconAttrs`)과 ★★다른 칸이다 — ★그건 ★«아이콘»(.mdl-icon) 축이고
       ★이것은 ★«블럭» 축이다. ★이름이 닮아 ★`grep rotation` 이 ★둘을 ★한 명부로 읽는다 ⇒ ★섞지 마라.

     ══ ⚠️★★여기서 ★transform 을 ★«통째로» 쓰는 까닭 — ★★0건을 ★재고 적는다 ═══════════
     ★공유 헬퍼는 ★기존 transform 을 ★★이어받는다:
         asset-rotate.js:218  `stripped ? \`${stripped} rotate(${d}deg)\` : …`
         asset-rotate.js:316  `existing ? \`${existing} rotate(${d}deg)\` : …`
     ★★이 줄은 ★그렇게 ★안 한다 — ★★«모달 블럭에 ★rotate 아닌 transform 이 ★앉는 판이 ★0건»이라서다.
     ★★어떻게 쟀나(2026-10-07 · 다섯 경로 전수):
       ⑴ `js/**` 의 `style.transform` 쓰기 전수 → ★모달에 닿는 것은 ★rotate 뿐
          (:87·:181 = ★에셋 전용 · :396 = ★벡터(rotate＋scale) · sticker-select:221 = ★스티커)
       ⑵ `setProperty('transform')` → ★0건
       ⑶ `cssText` 에 transform 을 품는 자리 → ★전부 ★«inner/hint» 등 ★다른 요소다(블럭 자신 0건)
       ⑷ `.modal-block` 에 걸리는 ★CSS 규칙에 transform → ★0건
          (⚠️`settings-modal.css`·`report-modal.css` 히트는 ★`.settings-toast`·`.report-disc` 다 — ★다른 것)
       ⑸ `js/effects-*.js` → ★0건 · `overlay-float.js` 는 ★읽기만(:360 getComputedStyle)
     ⇒ ★★그 0건을 ★검사가 ★잠근다 — tests/dom/modal-rotate M-ROT5
       「모달 블럭의 transform 은 ★rotate ★하나뿐이다」 ＋ ★그 자가 ★항등식이 아님을 ★같이 보인다.
     ⇒ ★★≥1 이 되는 날 ★그 칸이 ★빨개진다 ⇒ ★그때 ★헬퍼 꼴(이어받기)로 ★고쳐라.
       ⛔그때도 ★헬퍼를 ★부르지는 마라 — ★그 함수는 ★scheduleAutoSave 를 ★같이 때려 ★렌더마다 저장이 돈다.
       ⇒ ★꼴만 베끼고 ★「이어받기 관용구가 ★세 자리」를 ★별건으로 올려라. */
  const _mdlRot = parseInt(block.dataset.rotation, 10);
  window.writeRotation?.(block, Number.isFinite(_mdlRot) ? _mdlRot : 0, { key: 'rotation', keepKey: true });   // 회전 쓰기 한 함수(js/block-flip.js writeRotation · rotate → scale 고정 · QA2 ③)
  /* ★★오버레이(띄운) 모달의 자리를 ★여기서 ★다시 얹는다 — 1020t2f4(현빈 「mdl_ts0he_rxyvw2u 모달블럭을 오버레이 시켰는데
       쾌적하지가 않네? 이동이?」) · 지디 판정 2026-10-21 ㉮. 위 회전(T11)과 ★같은 꼴이다.
     ⛔위 `block.style.cssText = …` 가 ★position:absolute · left/top 을 ★통째로 지운다 ⇒ ⌘Z(restoreSnapshot → rebindAll →
       renderModalBlock → bindBlock) · 패널 변경 뒤 ★overlayBlock='true' 인데 ★흐름(relative)으로 떨어지고,
       bindPlacementDrag 가 ★draggable="true" 를 붙여 ★네이티브 끌기가 선다(가운데를 잡으면 안 따라오고 놓을 때 튄다).
     ★자리의 출처는 ★dataset.offsetX/offsetY ★하나다(overlay-float.js _applyOverlayPos 의 SSOT) — ⛔제 칸을 만들지 않는다.
     ⛔_applyOverlayPos 를 ★부르지 않는다 — 그 함수는 열린 패널의 X/Y 칸까지 만진다(렌더 안 부작용). ★문자열만 얹는다.
     ⚠️★근본은 ★cssText 통째 쓰기다 · ㉮ 는 ★«지운 뒤 다시 얹기»라, ★지워지는 것이 또 생기면 ★또 빠진다 · ★T11 과 같은 병.
       (오버레이 진입이 얹는 인라인 = position · left · top · width · max-width · margin-left/right — 무엇이 지워지는지는
        tests/dom/w2c-1020t2 F4b 의 lost 명부가 잰다.) */
  if (_freePos) { block.style.position = 'absolute'; block.style.left = _freePos.left; block.style.top = _freePos.top; if (!block.style.width || (wMode !== 'fixed' && /px$/.test(_freePos.width))) block.style.width = _freePos.width; }   // ⓑ(261125 · FigCraft layout lib.rs:186-192) 자유 프레임 안 «채우기» 모달은 받은 고정 px 를 지킨다(위 cssText 의 100% 가 덮던 것) · 옛 문서 100% 는 그대로 100%
  if (block.dataset.overlayBlock === 'true') {
    block.style.position = 'absolute';
    block.style.left = (parseInt(block.dataset.offsetX, 10) || 0) + 'px';
    block.style.top  = (parseInt(block.dataset.offsetY, 10) || 0) + 'px';
    window._overlaySecClip?.(block);   // MODAL-PANEL-SECCLIP-LOST-01 — 위 cssText 가 지운 섹션 밖 크롭(--sec-clip)도 다시(overlay-float.js _secClip · section-height.js 와 같은 문 · 패널 X/Y 안 만짐)
  }

  const title = block.dataset.titleText;
  const text  = block.dataset.textText;
  let html = '';

  if (v === 'titled') {
    /* ★rp119 — 제목·본문도 _textHtml 한 길로(서식 HTML 이 없으면 옛 바이트 그대로 · 있으면 그린다 — 옛 판은 titled 만 Html 을 안 읽어 이관한 형광펜이 사라질 자리였다) */
    html = _textHtml('tb-mdl-title', 'title', title, MODAL_PH.title, `padding:${Math.round(padY * 0.6)}px ${padX}px;${_titleWeightCss(block.dataset)}`, block.dataset.titleHtml)
         + _textHtml('tb-mdl-text', 'text', text, MODAL_PH.text, `padding:${padY}px ${padX}px;`, block.dataset.textHtml);
  } else if (v === 'grid-2') {
    // ★현빈 조정⑴ — 칼럼은 «투명 배경». 위치만 잡는 용도라 배경/테두리를 주지 않는다.
    //   셀은 «텍스트 전용»이다(드롭존 미등록) → 모달 안 모달이 안 생긴다.
    html = `<div class="mdl-grid" style="display:grid;grid-template-columns:1fr 1fr;gap:${gap}px;">`
         + _textHtml('tb-mdl-cell', 'cell1', block.dataset.cell1, MODAL_PH.cell, '', block.dataset.cell1Html)
         + _textHtml('tb-mdl-cell', 'cell2', block.dataset.cell2, MODAL_PH.cell, '', block.dataset.cell2Html)
         + `</div>`;
  } else if (v === 'icon' || v === 'icon-stack') {
    /* ★display/flex-direction/align-items/gap/text-align 은 _alignStyles 가 cssText «안»에서 준다(핸들 단위).
         형광펜은 슬롯 HTML 의 span.tb-hl 이다(rp119 — 옛 _highlightCss 상자 칠 걷음).
       ⇒ 두 단위가 «같은 줄»에서 만난다. 한쪽만 살리면 정렬이 죽거나 형광펜이 죽는다 — 둘 다 살렸다. */
    /* ★아이콘이 줄상자보다 «크면» 글자 쪽을 내린다(반대 갈래는 _modalIconAttrs 가 아이콘을 내린다).
         둘 중 하나만 0 이 아니다 — 같은 표(_mdlLineBox)에서 나오므로 두 벌이 될 수 없다.
       ⚠️icon-stack 은 0 이다(래퍼가 없고 이미 가운데 정렬). */
    const _tlo = v === 'icon'
      ? _mdlTextFirstLineOffset(block, _num(block, 'iconSize', MODAL_DEFAULTS.iconSize))
      : 0;
    const _inner = _modalIconHtml(block, v)
                 + _textHtml('tb-mdl-text', 'text', text, MODAL_PH.text,
                     (_tlo > 0 ? `margin-top:${_tlo}px;` : ''),
                     block.dataset.textHtml);
    /* ★icon 변형만 «가로 한 줄»을 래퍼로 만든다 (2026-09-20)
         루트는 _alignStyles 가 세로쌓기로 돌려놨다 ⇒ vAlign 은 「상자 안 세로 위치」,
         여기 래퍼는 「아이콘과 글자가 서로 어떻게 맞느냐」 — 두 축이 갈라졌다.
       ⚠️justify-content 를 빼먹지 마라 — 빼면 Text>정렬 버튼(좌/중/우)이 아이콘 행에 안 먹는다.
         (루트의 text-align 은 글자만 움직이고, 아이콘 포함 «행»은 여기서만 움직인다.)
       ⛔icon-stack 은 감싸지 않는다 — 세로쌓기라 이미 align-items:center 다. 감싸면
         기존 icon-stack 전부의 생김새가 달라진다(별도 승인 사안, :150-152). */
    html = (v === 'icon')
      ? `<div class="mdl-iconrow" style="display:flex;flex-direction:row;align-items:flex-start;justify-content:${_MDL_JUSTIFY_H[align] || _MDL_JUSTIFY_H.left};gap:${MODAL_ROW_GAP}px;">${_inner}</div>`
      : _inner;
  } else {
    // plain · dashed
    /* ★프로필(1017t1l2) — 사진도 이모지도 없으면 ★래퍼 자체가 안 난다 ⇒ ★예전 모달의 innerHTML 이 한 글자도 안 달라진다.
       ★그리고 그것이 곧 현빈 l2b 「x 를 누르면 글이 당겨짐(자리 사라짐)」의 그림이다 — 칸이 사라지니 빈 자리가 안 남는다.
       ⚠다른 변형(titled · icon · icon-stack · grid-2)은 ★범위 밖이다 — 버즈 낱개는 ★항상 plain 이다
         (js/blocks/buzz-frame.js _newModalRow — makeModalBlock({ variant: 'plain' })). ⛔안 재셔도 범위를 넓히지 마라. */
    const _pf = _profileHtml(block, fontSize);
    /* 프로필이 있을 때만 글 칸을 «flex 아이템»으로 만든다 — 안 그러면 줄에서 내용 폭으로 줄어
       text-align 이 보이는 것과 달라진다. 프로필이 없으면 extraCss 가 ★예전 그대로다. */
    /* ⚠그래서 아래 래퍼의 justify-content 는 ★지금은 일을 안 한다(글 칸이 남은 자리를 다 먹는다).
       ⛔그렇다고 지우지 마라 — 옆 래퍼(아이콘 행)와 ★같은 꼴이고, 글 칸의 flex 가 언제든
       빠지면 그때 «정렬»을 받을 자리가 거기다. 지금 보이는 정렬은 뿌리의 text-align 이 맡는다. */
    const _ptxt = _textHtml('tb-mdl-text', 'text', text, MODAL_PH.text,
      (_pf ? 'flex:1 1 auto;min-width:0;' : ''), block.dataset.textHtml);
    html = _pf
      ? `<div class="mdl-profilerow" style="display:flex;flex-direction:row;align-items:center;`
        + `justify-content:${_MDL_JUSTIFY_H[align] || _MDL_JUSTIFY_H.left};gap:${_profileGap(block.dataset)}px;">`   // ★t5-03ⓐ 프로필 행만
        + (_profileSide(block.dataset) === 'right' ? `${_ptxt}${_pf}` : `${_pf}${_ptxt}`)
        + `</div>`
      : _ptxt;
  }
  block.innerHTML = html;
  /* 장식(꼬리 · 테이프)은 슬롯 «뒤»에 붙인다 — 첫 [class^="tb-"] 를 글 슬롯으로 찾는 자리들이 그대로다. */
  const _deco = _decoHtml(block, bg);
  if (_deco) block.insertAdjacentHTML('beforeend', _deco);
  /* ★10171a5 — 레이어를 첫 자식으로 되꽂고(있던 것 · filter 보존) 다시 칠한다. ensureBgLayer 가 멱등이다. */
  if (_bgLayerOn) {
    if (_bgLayerOld) block.insertBefore(_bgLayerOld, block.firstChild);
    ensureBgLayer(block);
  } else {
    removeBgLayer(block);   /* innerHTML 이 이미 지웠다 — 짝(불변식 「레이어 있음 ⇔ needsBgLayer」)을 글자로 남긴다 · 멱등 */
  }

  /* ⑵ 아이콘 슬롯의 클릭 위임 — ★재렌더가 innerHTML 을 통째 갈아끼우므로 «여기서» 다시 건다
     (슬롯 인라인 편집이 block-drag 에서 위임으로 사는 것과 같은 이유).
     ⚠️addEventListener 를 슬롯에 직접 건다 — 슬롯은 매 렌더마다 «새 노드»라 중복이 안 쌓인다. */
  const _slot = block.querySelector?.('.mdl-icon');
  if (_slot?.addEventListener) {
    _slot.addEventListener('click', (e) => {
      if (block.classList?.contains('editing')) return;   // 글자 편집 중이면 비켜준다
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;    // 다중선택 제스처는 블록에 양보
      openModalIconPicker(block);
    });
  }

  /* ③ 프로필 × — 현빈 1018t1-l2b 「x 단추는 호버시 나타나게 / 누르면 글이 당겨짐(자리 사라짐)」.
     ★아이콘 슬롯과 ★같은 자리·같은 까닭으로 여기서 다시 건다(재렌더가 innerHTML 을 통째 갈아끼운다).
     ★「글이 당겨짐」 = 칸을 ★지우는 것이다 — «빈 자리로 남기기»가 아니다(래퍼 자체가 안 난다).
     ★낱개가 버즈 묶음 안에 있으면 그 row 의 «폭»도 같이 줄여야 ★자리가 안 남는다
       ⇒ window.refitBuzzRowWidth(js/blocks/buzz-frame.js) — ★자리·회전·겹침 순서는 안 건드린다.
       ⛔버즈를 import 하지 않는다 — 모달은 버즈를 모른다(창구는 window · 그 파일의 관례 그대로).
     ★히스토리는 push-after — 우측 패널 다수·버즈 패널의 그 관례다(js/CLAUDE.md · js/props/prop-frame-buzz.js:13).
     ⚠mousedown 까지 세운 까닭 = 버즈 낱개는 «끌 수 있는 .row» 안에 산다 — 단추에서 누른 채 미끄러지면
       끌기가 시작되고 click 이 안 온다(에셋의 지우기 단추는 .row 안이 아니라 그 칸이 없었다). */
  /* ⑷ t5-02㉡ — 오버레이 프로필 얼굴 끌기. ★× 단추와 같은 자리·같은 까닭(재렌더가 innerHTML 을 갈아끼운다 · 버즈 낱개는 끌 수 있는 .row 안 —
       mousedown 을 세우지 않으면 row 끌기가 시작된다). 카드가 골라져 있을 때만 · × 위 누름은 × 에게 · 편집 중엔 비켜준다. */
  const _pFace = block.querySelector?.('.mdl-profile-face');
  if (_pFace?.addEventListener && block.dataset.profileOverlay === '1') {
    _pFace.addEventListener('mousedown', (e) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      if (!block.classList?.contains('selected') || block.classList?.contains('editing')) return;
      if (e.target?.closest?.('.mdl-profile-x')) return;
      e.stopPropagation(); e.preventDefault();
      _startProfileDrag(block, _pFace, e);
    });
  }

  const _pxBtn = block.querySelector?.('.mdl-profile-x');
  if (_pxBtn?.addEventListener) {
    _pxBtn.addEventListener('mousedown', (e) => { e.stopPropagation(); });
    _pxBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      e.preventDefault();
      if (block.classList?.contains('editing')) return;   // 글자 편집 중이면 비켜준다(아이콘 슬롯과 같은 규약)
      delete block.dataset.profileImg;
      delete block.dataset.profileEmoji;
      delete block.dataset.profileOn;   // ★t5-01 — 빈 원 자리도 같이 걷는다(× = 프로필 통째 제거)
      renderModalBlock(block);
      window.refitBuzzRowWidth?.(block);
      window.pushHistory?.();
      window.scheduleAutoSave?.();
      if (block.classList?.contains('selected')) window.showModalProperties?.(block);
    });
  }
}

function makeModalBlock(opts = {}) {
  const block = document.createElement('div');
  block.className = 'modal-block';
  block.id = genId('mdl');
  block.dataset.type = 'modal';
  const variant = MODAL_VARIANTS.includes(opts.variant) ? opts.variant : MODAL_DEFAULTS.variant;
  block.dataset.variant = variant;
  // ⚠️의도한 변경: opts.bg 가 «주어졌지만 형식이 틀린» 경우, 전에는 #f6f7f9 로 굳었다.
  //   이제는 그 변형의 유효 기본값으로 간다(dashed 면 transparent). 「잘못된 입력은 유효 기본값으로」.
  block.dataset.bg = (typeof opts.bg === 'string' && _mdlBgOk(opts.bg.trim())) ? opts.bg.trim() : _effDefault(variant, 'bg');
  block.dataset.radius = String(Number.isFinite(Number(opts.radius)) ? Number(opts.radius) : MODAL_DEFAULTS.radius);
  block.dataset.padX = String(Number.isFinite(Number(opts.padX)) ? Number(opts.padX) : MODAL_DEFAULTS.padX);
  block.dataset.padY = String(Number.isFinite(Number(opts.padY)) ? Number(opts.padY) : MODAL_DEFAULTS.padY);
  // 변형별 기본값은 MODAL_VARIANT_IDENTITY 한 곳에서 온다(예: dashed 만 테두리를 기본으로 갖는다).
  // radius 는 조정⑵대로 전 변형 0 유지 → 표에 넣지 않는다.
  block.dataset.borderW = String(Number.isFinite(Number(opts.borderW)) ? Number(opts.borderW) : _effDefault(variant, 'borderW'));
  block.dataset.borderStyle = ['solid', 'dashed', 'dotted'].includes(opts.borderStyle) ? opts.borderStyle : _effDefault(variant, 'borderStyle');
  block.dataset.borderColor = (typeof opts.borderColor === 'string' && _MDL_COLOR_RE.test(opts.borderColor.trim())) ? opts.borderColor.trim() : MODAL_DEFAULTS.borderColor;
  /* ★lineHeight 와 «같은 이유»로 무조건 박는다 — 안 박으면 「그림자」라는 개념이
     저장·로드 왕복에서 아예 없는 것이 되어, 나중에 기본값을 바꾸는 순간 «이미 만든 블록»까지
     같이 움직인다. 기본값이 'none' 이라 화면은 그대로다(렌더가 선언을 안 낸다). */
  block.dataset.dropShadow = _dropShadow(opts.dropShadow);
  block.dataset.wMode = opts.wMode === 'fixed' ? 'fixed' : MODAL_DEFAULTS.wMode;
  block.dataset.width = String(Number.isFinite(Number(opts.width)) ? Number(opts.width) : MODAL_DEFAULTS.width);
  block.dataset.hMode = opts.hMode === 'fixed' ? 'fixed' : MODAL_DEFAULTS.hMode;
  block.dataset.height = String(Number.isFinite(Number(opts.height)) ? Number(opts.height) : MODAL_DEFAULTS.height);
  block.dataset.align = ['left', 'center', 'right'].includes(opts.align) ? opts.align : MODAL_DEFAULTS.align;
  block.dataset.textColor = (typeof opts.textColor === 'string' && _MDL_COLOR_RE.test(opts.textColor.trim())) ? opts.textColor.trim() : MODAL_DEFAULTS.textColor;
  block.dataset.fontSize = String(Number.isFinite(Number(opts.fontSize)) ? Number(opts.fontSize) : MODAL_DEFAULTS.fontSize);
  block.dataset.gap = String(Number.isFinite(Number(opts.gap)) ? Number(opts.gap) : MODAL_DEFAULTS.gap);
  // ★lineHeight 는 «무조건» 박는다 — 전엔 렌더에 1.7 이 리터럴이라 dataset 이 비어 있었고,
  //   그래서 저장·로드 왕복에서 「줄간격」이라는 개념 자체가 없었다. 기본값이 1.7 이라 화면은 그대로다.
  block.dataset.lineHeight = String(Number.isFinite(Number(opts.lineHeight)) ? Number(opts.lineHeight) : MODAL_DEFAULTS.lineHeight);
  // 나머지 타이포는 «사용자가 정했을 때만» 박는다 — 안 박으면 선언이 안 나가고 현행 화면이 유지된다.
  /* ★⑵ — «새로 만드는» 모달만 텍스트블럭과 ★같은 글꼴로 태어난다(현빈 2026-10-07).
       ⛔MODAL_DEFAULTS.fontFamily 는 ★`''` 로 ★그대로 둔다 — 그건 ★옛 블록용 렌더 폴백이다.
         ★거기를 바꾸는 순간 dataset.fontFamily 가 ★없는 «옛 모달»의 화면이 ★같이 움직인다
         (★바로 아래 iconColor 주석의 그 병 · 줌블럭 narrow 때와 같은 규약).
       ★★그래서 ★「옛 모달 불변」이 ★«행위»가 아니라 ★«구조»로 선다:
         ㉠ 저장된 모달은 dataset 을 ★이미 갖고 있어 ★윗 가지에서 끝난다
         ㉡ dataset 이 ★없던 옛 모달은 ★이 함수를 ★지나가지도 않는다 — 저장본은 makeModalBlock 이
            아니라 ★renderModalBlock 으로 되살아난다(save-load.js:1436 「modal: dataset 이 진실」). */
  if (typeof opts.fontFamily === 'string' && opts.fontFamily.trim()) block.dataset.fontFamily = opts.fontFamily.trim();
  else { const _nf = modalNewFontFamily(); if (_nf) block.dataset.fontFamily = _nf; }
  if (/^[1-9]00$/.test(String(opts.fontWeight || ''))) block.dataset.fontWeight = String(opts.fontWeight);
  if (Number.isFinite(Number(opts.letterSpacing))) block.dataset.letterSpacing = String(Number(opts.letterSpacing));
  for (const k of ['bold', 'italic', 'strike', 'highlight']) if (opts[k]) block.dataset[k] = '1';
  block.dataset.iconSize = String(Number.isFinite(Number(opts.iconSize)) ? Number(opts.iconSize) : MODAL_DEFAULTS.iconSize);
  /* ★⑴ — «새로 만드는» 모달만 아이콘블럭의 기본색을 따라간다.
     ⛔MODAL_DEFAULTS.iconColor 를 쓰지 않는다(그건 옛 블록용 렌더 폴백이다).
     저장된 모달은 dataset.iconColor 를 이미 갖고 있어 이 줄을 «지나가지도» 않는다 ⇒ 안 바뀐다. */
  block.dataset.iconColor = (typeof opts.iconColor === 'string' && _MDL_COLOR_RE.test(opts.iconColor.trim())) ? opts.iconColor.trim() : iconBlockNewColor();
  // 글자는 비워 둔다 → render 가 placeholder 를 그린다(새로 추가하면 흐린 안내문구가 보인다)
  /* ★_setSlotPlain — ★평문을 쓰면서 ★묵은 Html 을 ★같이 지운다(위 머리말 · M7) */
  if (typeof opts.title === 'string') _setSlotPlain(block, 'title', opts.title);
  if (typeof opts.text === 'string') _setSlotPlain(block, 'text', opts.text);
  if (typeof opts.cell1 === 'string') _setSlotPlain(block, 'cell1', opts.cell1);
  if (typeof opts.cell2 === 'string') _setSlotPlain(block, 'cell2', opts.cell2);

  renderModalBlock(block);

  const row = document.createElement('div');
  row.className = 'row';
  row.id = genId('row');
  row.dataset.layout = 'stack';
  row.appendChild(block);
  return { row, block };
}

/* ★새로 만든 모달을 «캔버스 클릭 경로와 같게» 고른다 — 뒤의 두 줄이 핵심이다.
   현빈 지적: 「처음 버튼 눌러 추가하면 모서리 버튼이 안 보여. 몇 번 클릭해야 보이는데
   첨부터 핸들이 있어야 되는 거잖아」. 실측으로 그 병을 재현했다 — 추가 직후 핸들 «0개».

   ⛔window.selectBlock 만으로는 안 된다. 그건 js/block-edit.js 의 «MCP 진입점»이라
     ⑴ 타입→패널 목록에 modal 이 없어 showTextProperties 로 «샌다»
     ⑵ showHandlesFor 를 «아예» 안 부른다 ⇒ 모서리 핸들이 안 붙는다.
   ★그래서 「호출은 있는데 핸들은 0개」였다 — 소스에 문자열이 있나로는 안 잡히는 결함이다.
   선택 클래스·레이어 하이라이트는 그대로 selectBlock 이 맡는다. 분업은 두고 «빠진 두 줄»만
   여기서 채운다(js/blocks/zoom-block.js 의 addZoomBlock 이 같은 자리를 같은 방식으로 고쳤다).

   ★2026-09-21 (T-079) — 여기 있던 ⛔경고(「js/block-edit.js 는 건드리지 않는다 — 거기 한 줄이
     asset·canvas·vector·icon-circle·zoom·mockup 일곱 종을 동시에 바꾼다. 별건으로 올린다」)가
     말한 그 «별건»이 실제로 올라왔다. selectBlock 의 9종짜리 사본과 `else showTextProperties`
     폴백을 지우고 정본 표 한 자리(js/panel-dispatch.js openPanelForBlock)로 보냈다
     ⇒ modal 도 이제 selectBlock «만»으로 제 패널이 뜬다. 아래 «빠진 두 줄» 중 패널 쪽은
     그래서 «두 번 호출»이 되는데, showModalProperties 는 block.dataset 만 읽어 패널을 새로
     그린다(js/props/prop-modal.js:45~) ⇒ 두 번째 호출이 같은 것을 다시 그릴 뿐이다.
     핸들(showHandlesFor)은 여전히 여기서만 붙으므로 두 줄을 한 벌로 남긴다.
     ⛔경고는 해소됐으니 되살리지 마라. (tests/dom/modal-resize D12 가 이 자리를 잰다.) */
function _selectNewModal(block) {
  if (!block) return;
  try { window.selectBlock?.(block.id); } catch (_) {}
  try {
    window.showModalProperties?.(block);
    window.showHandlesFor?.(block);
  } catch (_) {}
}

function addModalBlock(opts = {}) {
  // FRAMEICON 패턴 — free-layout/fullWidth 프레임 안이면 _insertToFlowFrame 이 전부 처리한다.
  let made = null;
  if (window._insertToFlowFrame?.(() => (made = makeModalBlock(opts)))) {
    if (made) { renderModalBlock(made.block); _selectNewModal(made.block); }
    window.triggerAutoSave?.();
    return made;
  }
  const sec = window.getSelectedSection?.();
  if (!sec) { showNoSelectionHint?.(); return null; }
  window.pushHistory?.();
  const { row, block } = made || makeModalBlock(opts);
  insertAfterSelected(sec, row);
  renderModalBlock(block);
  bindBlock(block);
  window.buildLayerPanel?.();
  _selectNewModal(block);
  row.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  window.triggerAutoSave?.();
  return { row, block };
}

/* 슬롯 글자 커밋 — 편집이 끝나면 DOM 이 아니라 «dataset» 에 쓴다.
   그래야 재렌더·저장·로드가 같은 값을 본다(grid 의 _gridEndEdit 과 같은 규율). */
/* ★html 은 ★이미 sanitize 된 문자열이거나 ★빈 값이다(빈 값 = ★서식 없음 ⇒ ★키를 ★지운다).
   ★⛔«평문이 같다»만으로 ★거짓을 돌려주면 ★서식만 바뀐 커밋이 ★삼켜진다(⌘B 는 글자를 안 바꾼다) —
     ★tests/dom/rich-text-consumer-modal.dom.spec.js ★M6 이 그 자리다. ⇒ ★둘을 ★같이 본다. */
function commitModalSlot(block, slot, text, html = '') {
  if (!block || !slot) return false;
  const K = MODAL_SLOT_KEYS[slot];
  if (!K) return false;
  const next = String(text ?? '');
  const nextHtml = String(html ?? '');
  const curPlain = block.dataset[K.plain] || '';
  const curHtml  = block.dataset[K.html]  || '';
  if (curPlain === next && curHtml === nextHtml) return false;
  block.dataset[K.plain] = next;
  if (nextHtml) block.dataset[K.html] = nextHtml;
  else delete block.dataset[K.html];
  return true;
}

/* ★1017t1l2 ② (현빈 「캔버스에서 어떻게 추가하는지?」 · 2026-10-25 S3) — 프로필을 «붙이는» 문 하나.
   ★패널(js/props/prop-modal.js Profile 절)과 캔버스 칩(같은 파일 _syncProfileAddChip)이 ★같이 부른다
     ⇒ 붙이는 규칙(사진·이모지 둘 중 하나 · 그리기 → 버즈 row 폭 → 이력 push-after)이 한 벌이다.
   ★지우는 쪽은 위 × 단추가 맡는다(그 자리의 규약 그대로). 돌려주는 값 = 붙였으면 true. */
function setModalProfile(block, { img, emoji } = {}) {
  if (!block || !block.dataset) return false;
  const e = String(emoji ?? '').trim();
  if (typeof img === 'string' && img) { block.dataset.profileImg = img; delete block.dataset.profileEmoji; }
  else if (e) { block.dataset.profileEmoji = e; delete block.dataset.profileImg; }
  else return false;
  renderModalBlock(block);
  window.refitBuzzRowWidth?.(block);
  window.pushHistory?.();
  window.scheduleAutoSave?.();
  if (block.classList?.contains('selected')) window.showModalProperties?.(block);
  return true;
}

window.makeModalBlock   = makeModalBlock;
window.setModalProfile  = setModalProfile;
window.addModalBlock    = addModalBlock;
window.renderModalBlock = renderModalBlock;
window.commitModalSlot  = commitModalSlot;
window.applyModalVariant = applyModalVariant;
window.MODAL_VARIANTS   = MODAL_VARIANTS;
window.MODAL_LIMITS     = MODAL_LIMITS;
window.clampModal       = clampModal;
window.setModalSizeMode = setModalSizeMode;
window.MODAL_DROP_SHADOWS = MODAL_DROP_SHADOWS;
window.MODAL_DECO_TAILS = MODAL_DECO_TAILS;
window.MODAL_DECO_TAPES = MODAL_DECO_TAPES;
window.applyPickedIconToModal = applyPickedIconToModal;
window.openModalIconPicker    = openModalIconPicker;
window.iconBlockNewColor      = iconBlockNewColor;

/* ★세션 중 «그 자리에서» 첫 줄 오프셋 다시 맞추기 (2026-09-20 픽스라운드)
     아이콘 크기를 바꾸는 문이 «둘»이다:
       ⑴ 모달 자기 패널(#mdl-isize-…, 12~96) → dataset 을 고치고 renderModalBlock 이 다시 그린다 ✅
       ⑵ ★아이콘블럭 패널(#icn-size-…, 16~512) → 슬롯의 «인라인 스타일»을 직접 고친다.
          이때는 재렌더를 «못 한다» — 그 패널이 슬롯 노드 자체를 붙들고 있어서,
          다시 그리면 슬롯이 DOM 에서 사라지고 세션이 끊긴다(prop-modal.js 의 감시자 ⓑ).
     ⇒ 그 길에서는 글자 쪽 오프셋이 «옛 크기»로 남아 다시 어긋났다(실앱 9389 실측:
       96 에서 128 로 올리면 16px, 512 로 올리면 208px). renderModalBlock 을 안 부르고
       두 마진만 현재 크기로 다시 계산해 바른다.
   ⚠️같은 값이면 «안 쓴다» — 이 함수는 MutationObserver 안에서 불린다. 같은 값이라도
     쓰면 속성 변경 기록이 또 나서 감시자가 자기 자신을 깨우는 무한 고리가 된다.
   ★크기는 «슬롯의 인라인 width»를 먼저 본다 — 세션 중에는 그게 진실이다(dataset 은 그 뒤를 따른다). */
/* ── 프로필 «지금 값» 창구 — 패널·버즈가 읽는다. ⛔패널이 제 식·제 표를 갖지 않게
   (그리는 자와 보여 주는 자가 갈라지면 «화면이 거짓말하는» 자리가 된다 — 이 파일 그림자·장식 주석의 그 까닭). */
/** 그 모달의 «지금 프로필 한 변»(px) — dataset 에 없으면 글자에서 파생된 값. */
/** 그 모달의 «지금 프로필 ↔ 글 간격»(px) — 표 밖·없음은 그리는 쪽과 같은 착지점(기본 MODAL_ROW_GAP). ★t5-03ⓐ */
function modalProfileGap(block) { return _profileGap(block?.dataset || {}); }
function modalProfileSize(block) {
  return _profileSize(block?.dataset || {}, _num(block, 'fontSize', MODAL_DEFAULTS.fontSize));
}
/** 그 모달의 «지금 자리»(left|right) — 표 밖의 값은 left 로 착지한다(그리는 쪽과 같은 착지점). */
function modalProfileSide(block) { return _profileSide(block?.dataset || {}); }
/** 'img' | 'emoji' | null — 패널이 「지금 프로필이 있나」를 이 한 자로 묻는다. */
function modalProfileKind(block) { return _profileKind(block?.dataset || {}); }
if (typeof window !== 'undefined') {
  window.modalProfileSize = modalProfileSize;
  window.modalProfileSide = modalProfileSide;
  window.modalProfileKind = modalProfileKind;
}

function syncModalIconFirstLineOffset(block) {
  if (!block || block.dataset?.variant !== 'icon') return false;
  const row  = block.querySelector?.('.mdl-iconrow');
  const icon = row?.querySelector('.mdl-icon');
  const text = row?.querySelector('.tb-mdl-text');
  if (!icon || !text) return false;
  const live = parseFloat(icon.style.width);
  const size = Number.isFinite(live) && live > 0 ? live : _num(block, 'iconSize', MODAL_DEFAULTS.iconSize);
  const put = (el, px) => {
    const want = px > 0 ? `${px}px` : '';
    if (el.style.marginTop !== want) el.style.marginTop = want;   // ⚠️같으면 안 쓴다(무한 고리 방지)
  };
  put(icon, _mdlIconFirstLineOffset(block, size));
  put(text, _mdlTextFirstLineOffset(block, size));
  return true;
}
window.syncModalIconFirstLineOffset = syncModalIconFirstLineOffset;

export { makeModalBlock, addModalBlock, renderModalBlock, commitModalSlot, applyModalVariant, _effDefault,
         applyPickedIconToModal, openModalIconPicker, iconBlockNewColor,
         MODAL_DEFAULTS, MODAL_VARIANTS, MODAL_VARIANT_IDENTITY, MODAL_PH, MODAL_LIMITS, clampModal,
         setModalSizeMode, _alignStyles, MODAL_VALIGNS,
         MODAL_DROP_SHADOWS, MODAL_SHADOW_CSS, _dropShadow, _shadowStyles,
         MODAL_DECO_TAILS, MODAL_DECO_TAPES, MODAL_TAPE_SHAPE, MODAL_TAPE_POS, _glassStyles, _decoHtml, _tapeHtml,
         _bgImageStyles,
         MODAL_PROFILE_SIDES, MODAL_PROFILE_SIZE_LIMIT, modalProfileSize, modalProfileSide, modalProfileKind,
         MODAL_PROFILE_GAP_LIMIT, modalProfileGap,
         setModalProfile, syncModalIconFirstLineOffset };

/* 단계 4-2 — 면별 굵기 키(strokeWidthTop/Right/Bottom/Left · js/stroke-look.js 와 같은 이름) → border-width 4값 · 키 없으면 ''(옛 바이트)
   ⛔stroke-look.js 를 import 하지 않는다 — 이 파일을 단독으로 올리는 하네스가 있어 의존을 늘리지 않는다(같은 식 네 줄) */
function _modalSideWidths(block, std) {
  const d = block.dataset, K = ['strokeWidthTop', 'strokeWidthRight', 'strokeWidthBottom', 'strokeWidthLeft'];
  if (!K.some((k) => d[k] != null)) return '';
  return `border-width:${K.map((k) => `${d[k] != null ? Math.max(0, Number(d[k]) || 0) : std}px`).join(' ')};`;
}
