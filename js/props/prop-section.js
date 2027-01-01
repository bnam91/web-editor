import { propPanel } from '../globals.js';
import { exportFormatOptionsHTML, isAnimFormat } from '../io/export-formats.js';   /* ★t6-01 — 꼴 명부 정본 한 자리 */
import { syncSectionCheckerTextTone } from '../canvas-contrast.js';   /* T6 — 섹션 안 글자 밝기 자동(판정은 그 파일 한 자리) */
import { blockHeaderHTML, escHtml, wireNumberScrub, alignBtn, _alignTextChainHTML, ALSO_ALIGN_TEXT, ALIGN_TEXT_CHAIN } from './_helpers.js';
import { renderPanel, sec as panelSec, panelRenderGen, selectionColorsSectionHTML } from './_panel-frame.js';
import { layoutSizeRowHTML, layoutPadSlotHTML, layoutSlotNumberHTML, layoutAlignHTML, layoutPadExcludeClipHTML, wireLayoutSection } from './_layout-section.js';   // 표준 Layout 패딩(탑 워커 261125)
import { textSelectionColors } from './text-selection-colors.js';   // #421 ② Selection Colors 글 색 줄(그룹 패널과 한 벌)
import { colorFieldHTML, wireColorField } from './color-picker.js';
import { fillSectionHTML, fillHeadToolsHTML, checkerToneEndSlotHTML, setFillKindName, fillKindOfCss, fillHiddenOf, setFillHiddenKey, wireFillSection } from './_fill-section.js';   // 표준 Fill(DS-FILL-STD-REST-01) — 섹션 배경 = 겹 줄(그라데이션 = 이름칸) · VAR·최근·이미지·무늬 = 그대로
import { wireColorVarChips, parseColorVarName } from './color-var-chips.js';   /* 섹션 보강(현빈 261123 · d92ea91) — 배경색 VAR·최근 줄(텍스트 Fill 과 같은 벌) */
import { pushHistory, PRESETS, _presetsReady, rgbToHex, getBlockBreadcrumb } from '../editor.js';
import { alignFlowBlock } from './prop-multisel.js';
import { collectBulkAlignTargets } from './bulk-align-targets.js';
/* ★띠 변수의 «거두기»는 prop-page.js 한 벌에서 온다 — 여기서 이름 명부를 다시 적지 않는다.
   (그 파일이 패딩 비주얼 on/off 의 «단일 진실원»이기도 하다. 순환 없음: prop-page 는 이 파일을 안 부른다.) */
import { sweepPadHintVars } from './prop-page.js';
import { needsBgLayer, ensureBgLayer, removeBgLayer } from '../bg-layer.js';
import { pickerFitToBgSize, bgSizeToPickerFit } from '../frame-bg.js';   // #374 고르개 맞춤 값 표 한 자리   /* ★1017t1k1·k2 — 배경 레이어 판정·관리의 ★한 자리 */
const _fr = (en, ko) => (window.dstdApply?.FAMILY?.frame ? en : ko);   // 우측패널 프레임 몫 영어(켬 = 영어 · 끔 = 옛 한글 그대로 · 부를 때마다 고름 · 미카사 261230 · 표 2 rp-frame-en-table2-mikasa · 낱말 대성 1a3611fa)

/* ═══════════════════════════════════
   SECTION PROPERTIES PANEL
═══════════════════════════════════ */

/* ═══════════════════════════════════
   좌우 패딩 힌트 — 만지는 «동안»만 띠를 비춘다
   그리는 쪽: css/editor-canvas.css 의 `body.gdt-pad-on .section-inner::before`.
     테두리 «두께»가 곧 패딩 폭이라 여기선 계산이 없다 — 변수만 넘긴다.
   ★변수는 «그 섹션의 inner 에» 박는다. body 에 박으면 섹션마다 패딩이 다른데도
     모든 섹션이 같은 띠를 쓰게 된다. 변수를 안 가진 섹션은 0px 라 저절로 안 보인다.
   ★400ms 뒤 클래스와 «변수까지» 지운다. 변수를 남기면 인라인 style 이라
     getSerializedCanvas(= clone.innerHTML)를 타고 «프로젝트 파일»에 실린다.
     옆집 그리드 가이드가 DOM 을 전혀 안 건드리는 이유가 바로 그것이다.
     autoSave 디바운스가 1500ms 라 400ms 청소가 «먼저» 끝난다.
═══════════════════════════════════ */
let _padHintTimer = null;
let _padHintHeld = false;   // #396 끌개를 누른 «동안» = 띠 거두기 미룸(상한에서 값 무변 → input 0 이라도) · 놓을 때 거둠
/* ★띠를 거두는 «문»은 하나다 — 좌우(_showPadXHint)와 아래(_showPadBHint)가 ★같이 쓴다.
   ⚠️★타이머도 한 벌이어야 한다: 좌우를 만지다 아래를 만지면 ★뒤 타이머가 앞을 이어받는다.
     따로 두면 앞 타이머가 «둘 다»의 클래스(gdt-pad-on)를 먼저 꺼서 ★뒤 띠가 사라진다.
   ★400ms — 이 수를 두 군데 적지 않으려고 여기 한 줄로 모았다.
   ★변수 이름 명부는 ⛔적지 않는다: sweepPadHintVars 가 `--gdt-pad-` 접두사로 걷는다
     (prop-page.js 그 함수 머리말 — 요소 명부도 같이 없앤 까닭이 적혀 있다). */
let _padHintHold = null;   // #212 — 칸에 포커스·호버 있는 동안 띠를 붙잡는 그 칸(null = 안 붙잡음)
function _schedulePadHintClear() {
  clearTimeout(_padHintTimer);
  if (_padHintHeld || _padHintHold?.isConnected) return;   // #396 끌개 누른 동안 || #212 붙잡은 칸이 패널에 살아 있는 동안 = 거두기 미룸
  _padHintTimer = setTimeout(() => {
    document.body.classList.remove('gdt-pad-on');
    sweepPadHintVars();
  }, 400);
}
function _showPadXHint(inner, v) {
  /* ★꺼져 있으면 «아예 아무것도 안 한다» — 클래스도, 변수도 안 붙는다.
     ⇒ 끈 상태에서는 거둘 것도 새어나갈 것도 없다(저장 경합 자체가 생기지 않는다).
     ★기본은 «켜짐». 그 판단은 prop-page.js 의 readPadHintOn 한 곳에만 있다 —
       여기서 localStorage 를 다시 읽으면 기본값이 두 벌이 되어 언젠가 갈린다.
     ⛔`!window.readPadHintOn?.()` 로 쓰지 마라 — 함수가 아직 없을 때(로드 순서)
       「꺼짐」으로 읽혀 기본값이 뒤집힌다. «있고 그게 false 일 때»만 접는다. */
  if (window.readPadHintOn && window.readPadHintOn() === false) return;
  inner.style.setProperty('--gdt-pad-l', v + 'px');
  inner.style.setProperty('--gdt-pad-r', v + 'px');
  document.body.classList.add('gdt-pad-on');
  /* 섹션을 빠르게 갈아타며 만졌을 수 있다 — 거두기는 «남은 변수 전부»를 걷는다(공용 한 벌). */
  _schedulePadHintClear();
}

/* ═══════════════════════════════════
   ★아래 패딩 띠 — 만지는 «동안»만 (2026-10-07 현빈 ①)
   > 「섹션선택 > 우측패널 > ★아래 패딩 슬라이드 조절 시 ★좌우패딩하면 ★색이 보이는데
      ★아래 패딩 조절시 ★안보이는 문제가 있음 / ★이걸 조절해도 ★패딩이 어떻게 줄어드는지 ★안보임」
   ★2026-09-08 당시엔 ★일부러 안 만들었다(그때 범위가 「좌우 하나」였고, 검사 T5 가 그걸 잠갔다).
     ⇒ 그 ★까닭이 죽었다. T5 는 ★지우지 않고 ★방향을 뒤집었다 — 범위가 ★늘었을 뿐,
       「범위를 안 넘었다」는 규칙은 살아 있다(같은 파일 T6 이 세운 선례 그대로).
   ★왜 _showPadXHint 를 그냥 부르지 않나 — ★그릴 상자가 다르다.
     좌우는 `.section-inner` 의 padding-left/right, 아래는 ★`.section-block` 의 padding-bottom 이다
     (applyPadB 가 `sec.style.paddingBottom` 에 쓴다). ⇒ 받는 요소도, 변수도 다르다.
   ★거두기·타이머·on/off 게이트는 ★좌우와 «한 벌»을 쓴다 — 갈라 두면 둘이 서로를 끈다.
   ★그리는 쪽: css/editor-canvas.css `body.gdt-pad-on .section-block[style*="--gdt-pad-b"]::before`
═══════════════════════════════════ */
function _showPadBHint(sec, v) {
  /* ★게이트는 좌우와 «같은 문»을 본다(prop-page.js readPadHintOn) — 「패딩 비주얼 끔」이면
     좌우는 안 뜨는데 아래만 뜨는 꼴이 되면 그게 결함이다.
     ⛔`!window.readPadHintOn?.()` 로 쓰지 마라 — 로드 순서 때문에 기본값이 뒤집힌다(T9 와 같은 까닭). */
  if (window.readPadHintOn && window.readPadHintOn() === false) return;
  sec.style.setProperty('--gdt-pad-b', v + 'px');
  document.body.classList.add('gdt-pad-on');
  _schedulePadHintClear();
}


/* #212 — 숫자칸이 띠를 붙잡고(field) 놓음(null) · 놓을 때 그 칸이 붙잡은 것일 때만 400ms 거둠 · 배선 = 부르는 패널(prop-table.js) */
function holdPadHint(field, on) {
  if (on) { _padHintHold = field; return; }
  if (_padHintHold === field) { _padHintHold = null; _schedulePadHintClear(); }
}
/* ★프레임 패널의 「좌우 패딩」도 «같은 띠»를 쓴다(F5) — 사본 없이 이 함수를 그대로 부른다.
   (inner 자리에 프레임을 넘긴다. 그리는 쪽 규칙은 css/editor-canvas.css 에 프레임용 선택자 한 줄이 붙었다.) */
window._showPadXHint = _showPadXHint;
window.holdPadHint = holdPadHint;
window._showPadBHint = _showPadBHint;
/* 13249 ③(지디 원문 판) — 프레임 «상하» 패딩 띠(새 그리드 칸 · 블럭 배경 감싼 틀) · 문·거두기·타이머 = 위 두 벌과 같은 것(그리기만 · 저장 꼴 0) · 그리는 쪽 css/editor-canvas.css --gdt-pad-t */
window._showPadTHint = (el, v) => {
  if (window.readPadHintOn && window.readPadHintOn() === false) return;
  el.style.setProperty('--gdt-pad-t', v + 'px');
  document.body.classList.add('gdt-pad-on');
  _schedulePadHintClear();
};   /* ★짝을 맞춘다 — 좌우만 노출하면 다음 사람이 「아래는 없다」로 읽는다 */

/**
 * 섹션 배경 적용 헬퍼 — 이미지와 색을 동시에 합성한다.
 * ★2026-10-10 갱신 — 「불투명이면 이미지 가림 = 의도된 동작」은 ★더는 참이 아니다(현빈 지적).
 * - 이미지 + ★«반투명» 색: `background: linear-gradient(<color>,<color>), url(<img>)` → 이미지에 tint(기능)
 * - 이미지 + ★«불투명» 색: ★★이미지가 이긴다. 색은 dataset 에 남고 그림 «아래» 받침으로만 쓰인다
 * - 이미지만: backgroundImage = url(...), backgroundColor = (색 있으면 그 색, 없으면 transparent)
 * - 색만: backgroundColor = <color>, backgroundImage = none
 * - ★그라데이션(1013t2E1): 색 자리(dataset.bg)에 그라데이션 CSS 가 오면 `backgroundImage` 에 그린다.
 *   그림과 같이 있으면 위 두 줄 규약을 그대로 잇는다 — 반투명 정지점이 있으면 그림 «위» 물들임, 전부 불투명이면 그림이 이긴다.
 * - 둘 다 없음: 모두 클리어
 *
 * 색은 sec.dataset.bg, 이미지는 sec.dataset.bgImg, 사이즈는 sec.dataset.bgSize에서 읽는다.
 */
/* ★섹션 색이 «불투명»인가 — 불투명이면 _applySectionBg 규약상 색 층이 그림 위라 배경 이미지를 덮는다.
   판정은 여기 한 곳(패널 상시 한 줄 · 에셋→배경 토스트가 같이 쓴다, 2026-10-01 C2). */
/* ★1013t2E1 — 섹션 배경«색» 자리(dataset.bg)에 그라데이션 CSS 가 들어올 수 있다(프레임·배너02 와 같은 규약).
   판정은 여기 한 곳 — 패널·그리개·복원이 같이 쓴다. ⛔url( 이 낀 값(예: 물들임 합성 결과)은 그라데이션 «값»이 아니다. */
/* ★1013t2E1 중-1(보안) — 앞머리만 보면 `linear-gradient(…)"><img onerror=…>` 같은 값도 통과해 패널 innerHTML 로 갔다.
   ⇒ «그라데이션 함수 하나»로 좁힌다: ⑴ 앞머리 linear|radial-gradient( ⑵ 금지 글자(; " < > { } \\ ' 백틱 그리고 url()가 없다
   ⑶ 괄호 짝이 맞고, 맨 바깥 괄호가 «문자열 끝»에서 닫힌다(뒤에 다른 층·꼬리 없음). 통과 못 하면 «그라데이션 아님» —
   그리개는 그 값을 그리지 않고(backgroundColor 대입은 CSSOM 이 무효로 버린다) 패널도 스와치에 싣지 않는다.
   ⛔프레임 판정(prop-frame.js:322 · :817 · frame-bg.js:47 — /gradient\s*\(/ 만 본다)은 이번에 안 건드렸다(목록은 E-notes). */
export function isSectionGradient(v) {
  const s = String(v || '').trim();
  if (!/^(linear|radial|conic)-gradient\s*\(/i.test(s)) return false;   // FX-GRADIENT-GAZE-01 — 원뿔형도 «그라데이션 함수 하나»
  if (/[;"<>{}\\'\x60]/.test(s) || /url\(/i.test(s)) return false;   /* \x60 = 백틱 — 글자 그대로 쓰면 tests/unit/name-axes-to-markup 의 보간 스캐너가 템플릿 시작으로 읽어 이 파일을 못 본다 */
  let depth = 0;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === '(') depth++;
    else if (ch === ')') {
      depth--;
      if (depth < 0) return false;
      if (depth === 0 && i !== s.length - 1) return false;   // 함수가 끝났는데 뒤에 뭔가 있다
    }
  }
  return depth === 0;
}
window.isSectionGradient = isSectionGradient;

export function isOpaqueSectionColor(color) {
  const c = String(color || '').trim().toLowerCase();
  if (!c || c === 'transparent') return false;
  /* 그라데이션 — 정지점이 «하나라도» 반투명이면 불투명이 아니다(그 틈으로 그림이 비친다 = 물들임).
     피커가 쓰는 꼴은 `#rrggbb` 와 `rgba(r,g,b,a)` 둘뿐이다(color-picker.js _buildGradientCSS). */
  if (isSectionGradient(c)) {
    if (/\btransparent\b/.test(c)) return false;
    const re = /rgba\(([^)]+)\)/g;
    let g;
    while ((g = re.exec(c))) { if (parseFloat(g[1].split(',')[3]) < 1) return false; }
    return true;
  }
  const m = c.match(/^rgba\(([^)]+)\)$/);
  if (m) { const a = parseFloat(m[1].split(',')[3]); return !(a < 1); }
  return true;
}
window.isOpaqueSectionColor = isOpaqueSectionColor;

/* ★★`prev-06` — ★메시 그라데이션 ★v1 (2026-10-25 · server-manager 가 전한 현빈 ⒜ GO
     「메시 그라데이션 ★v1 으로 ★비슷하게 ★흉내낼 것」 · `radial-gradient` 4겹 ＋ blend · CSS 만).
   ★현빈이 「피그마와 똑같진 않다」를 ★수용했다 — ⒝(저장꼴 재설계) 길은 ★안 간다.

   ★★★값이 ★«이 칸»에 사는 ★까닭 — ⛔4겹 CSS 를 ★`dataset.bg` 에 ★넣을 ★수가 ★없다.
     바로 위 `isSectionGradient` 의 마지막 칸이 ★«맨 바깥 괄호가 문자열 끝에서 닫혀야 참»이라
     ★`radial-gradient(…), radial-gradient(…)` 를 ★거짓으로 ★돌려준다. 그 좁힘은 ★일부러 한 것이다
     (★1013t2E1 중-1 보안 — 패널 innerHTML 주입). ⇒ ★★그 검사를 ★넓히지 ★않는다.
     ★`dataset.bg` 를 보는 자가 ★넷이라(이 파일 그리기·패널 · io/save-load.js 복원 · block-factory.js
     setSectionBg) ★거기 4겹을 싣는 순간 ★넷이 ★동시에 ★틀린다.
   ⇒ ★★«네 모서리 색»만 ★`dataset.bgMesh` 에 두고 ★CSS 는 ★`_applySectionBg` ★한 자리가 ★조립한다.
     ★저장 꼴은 ★덧붙임이다 — ★메시를 ★안 쓴 섹션은 ★바이트가 ★한 글자도 ★안 바뀐다(모든 새 코드가 이 칸 뒤에 있다).

   ★★겹을 ★`transparent` 로 ★끝내지 ★마라 — 그 키워드는 `rgba(0,0,0,0)` 이라 ★엔진에 따라 ★검은 테가 돈다.
     ★같은 색의 ★알파 0 으로 끝낸다(`_meshFade`).
   ★★`MESH_SHAPE`·`MESH_STOP`·`MESH_BLEND` 는 ★261025 ★픽셀 실측으로 ★확정했다 — 각 상수 머리말에 ★잰 값이 있다.

   ★검사 = tests/dom/section-mesh-gradient-v1 (★M4 가 ★「보안 검사 무변」을 ★잰다 —
     ★4겹=거짓 ★과 ★한 겹=참 ★한 쌍으로 걸어 ★항등식이 안 되게 했다). */
export const MESH_CORNERS = Object.freeze(['tl', 'tr', 'br', 'bl']);
const MESH_AT = Object.freeze({ tl: '0% 0%', tr: '100% 0%', br: '100% 100%', bl: '0% 100%' });
const MESH_LABEL = () => (_fr(1, 0) ? { tl: 'Top left', tr: 'Top right', br: 'Bottom right', bl: 'Bottom left' } : { tl: '왼위', tr: '오른위', br: '오른아래', bl: '왼아래' });   // 그릴 때 고름(쓸기 문)
/* ★처음 켤 때의 네 색(TL·TR·BR·BL) — t4-04(현빈 「무채색 또는 저채도」 · 지디 ㉠ 무채색): 색상 대신 ★밝기 단차로 메시가 읽힌다.
   ★바꿀 자리는 이 한 줄뿐(후보 ㉡ 저채도 따뜻 #f0eeea #d8d1cb #aca29a #e5e2dc · ㉢ 저채도 차가움 #eaedf0 #c7d1cc #929cab #d9e0e2).
   ★이미 저장된 섹션은 자기 네 색을 data-bg-mesh 에 들고 있어 ★안 바뀐다. */
export const MESH_DEFAULT = Object.freeze(['#f5f5f5', '#d9d9d9', '#a8a8a8', '#e6e6e6']);
const MESH_HEX_RE = /^#[0-9a-f]{6}$/i;
/* ★★★겹의 ★«꼴» — ★★`circle` 을 ★쓰지 ★마라. (261025 ★픽셀 실측 · tests/dom/section-mesh-gradient-v1 ★M7 이 잠근다)
     ★`circle` 의 기본 반지름은 ★`farthest-corner` = ★★대각선이라, ★가로로 긴 섹션(실측 344×168)에서
     ★왼위 겹이 ★왼아래까지 ★닿아 ★★사용자가 ★왼아래에 고른 ★노랑을 ★덮는다.
     ★★실측(같은 네 색 · `getImageData`) :
         circle                → BL `#feaa8e` (★고른 값 `#ffd166`) · BR `#5ea5e3` (★고른 값 `#4ad7d1`)
         ellipse farthest-side → BL `#fdd068`  ✅            · BR `#4cd5d0`  ✅
     ★★까닭 — `ellipse farthest-side at 0% 0%` 는 ★x반지름=폭·y반지름=높이라 ★이웃 두 모서리에서
       ★정확히 ★1.0 이 된다 ⇒ ★상자 ★비율이 ★어떻든 ★다른 모서리를 ★안 침범한다. */
const MESH_SHAPE = 'ellipse farthest-side';
/* ★겹이 ★사라지는 자리(%) — ★★72. (261025 ★실측 · 위 꼴과 ★한 쌍이다)
   ★`ellipse farthest-side` 에서 ★이웃 모서리가 ★1.0, ★가운데가 ★0.707 이다 ⇒
     ★72 면 ★가운데가 ★거의 바닥색(네 색 평균)이라 ★네 색이 ★부드럽게 ★만난다.
     ★100 은 ★가운데가 ★더 섞이지만 ★실측 그림에서 ★노랑이 ★약해졌다(shots/mesh4-ell-fs-100.png). */
const MESH_STOP = 72;
/* ★★`background-blend-mode` = ★★`normal`. (261025 ★픽셀 실측으로 ★골랐다 — ⛔발주서 낱말만 보고 안 박았다)
   ★★잰 법 — ★같은 네 색·★같은 꼴(ellipse farthest-side 72%)에서 ★여섯 모드의 ★네 모서리 ★픽셀을 읽었다.
     ★★고른 값 = TL `#ff6ec7` · TR `#7b5cff` · BR `#4ad7d1` · BL `#ffd166`
         normal      TL `#fd6fc6` TR `#7d5efe` BR `#4cd5d0` BL `#fdd068`   ← ★★고른 색 ★그대로
         screen      TL `#fdc6f0` TR `#d6c0fe` BR `#c7eef2` BL `#fdecd8`   ← ★희게 날아간다
         overlay     TL `#fd90e2` TR `#af83fe` BR `#91dfe7` BL `#fddab3`   ← ★밝아진다
         soft-light  TL `#d495cf` TR `#af8ddc` BR `#9bbad1` BL `#d4b8b6`   ← ★탁해진다
         multiply    TL `#b14696` TR `#583bbf` BR `#36859d` BL `#b1814f`   ← ★어두워진다
         lighten     TL `#fd9dc6` TR `#b19dfe` BR `#b1d5d0` BL `#fdd0bf`   ← ★밝아진다
   ⇒ ★★★「사용자가 ★모서리에 ★고른 색이 ★그 모서리에 ★그대로 나온다」가 ★가장 센 성질이고,
     ★`normal` ★말고는 ★전부 그걸 ★깬다. ⇒ ★`normal`.
   ★발주서의 「＋blend」는 ★`background-blend-mode` 를 ★쓴다는 뜻이지 ★모드를 ★지정한 것이 ★아니다 —
     ★`normal` 도 ★그 속성의 ★값이다(겹이 ★넷이라 ★값도 ★넷으로 센다).
   ★★★⛔앞선 판정(「overlay 가 낫다」)은 ★★무효였다 — ★그때는 ★꼴이 ★`circle` 이라 ★모서리가
     ★이미 ★틀어져 있었고, ★나는 ★틀어진 그림끼리 ★견줬다. ★꼴을 고친 뒤 ★다시 쟀다. */
const MESH_BLEND = 'normal';

function _meshFade(hex) {
  const h = hex.slice(1);
  return 'rgba(' + parseInt(h.slice(0, 2), 16) + ', ' + parseInt(h.slice(2, 4), 16)
    + ', ' + parseInt(h.slice(4, 6), 16) + ', 0)';
}
/** 네 색의 ★평균 — ★가운데를 ★받치는 바닥색. ⛔한 모서리 색을 쓰면 ★그 색이 ★가운데를 ★지배한다. */
function _meshBase(cols) {
  const avg = (i) => Math.round(cols.reduce((a, c) => a + parseInt(c.slice(1 + i * 2, 3 + i * 2), 16), 0) / cols.length);
  return 'rgb(' + avg(0) + ', ' + avg(1) + ', ' + avg(2) + ')';
}
/** 네 색 명부 → 저장 꼴 한 줄. */
export function meshSpecOf(cols) { return cols.join('|'); }
/* ★★1013t2E2ⓑ2 (t7-02) 「각 모서리 별로 스톱을 추가할 수 있도록 해줄래? 멀티 그라데이션처럼 말야」 — 모서리마다 N 스톱.
   ★선례 = 컬러피커 그라데이션 탭(js/props/color-picker.js 「Gradient — N-stop bar」) 그대로 따른다(⛔새 꼴 발명 금지):
     자료 = stops[{ color:#rrggbb, pct:0..100, opacity:0..1 }] (피커의 offset 0..1 을 «저장 글자와 같은» % 로 든다)
     저장 = CSS 정지점 글자 «색 위치%» 를 «, » 로 — 피커가 dataset.bg 에 쓰는 글자와 같은 꼴(투명도 < 1 이면 rgba)
     UI   = 막대 하나 + 손잡이(드래그 이동) · 막대 더블클릭 = 이웃 보간색으로 추가 · × = 고른 스톱 삭제(최소 2) — 아래 패널 칸.
   ★한 모서리 한 칸 = 그 모서리 겹의 정지점 목록이고, 네 칸을 «|» 로 잇는 저장 키(dataset.bgMesh)는 그대로다.
   ★★옛 저장본 호환 — 옛 칸은 `#rrggbb` 하나다 = «그 색 0% → 같은 색 알파 0 MESH_STOP%»(_meshFade · 지금까지 그린 그대로).
     ⇒ 옛 칸을 읽으면 그 두 스톱이 되고, 두 스톱이 «그 꼴 그대로»면 다시 `#rrggbb` 로 쓴다(meshSpecOfCorners)
       ⇒ 스톱을 안 건드린 섹션은 저장 바이트도 그리는 CSS 도 한 글자도 안 바뀐다(검사 = section-mesh-gradient-v1 M5·M8 · mesh-stops).
   ★값은 style 에 그대로 실린다 — ⛔꼴 검사를 넓히지 마라(isSectionGradient 머리말 1013t2E1 중-1 과 같은 까닭): 색은 #hex6 · rgba(정수, 정수, 정수, 알파) 만. */
const MESH_STOP_RE = /^(?:(#[0-9a-f]{6})|rgba\((\d{1,3}), (\d{1,3}), (\d{1,3}), (0|1|0?\.\d{1,3})\)) (\d{1,3}(?:\.\d{1,2})?)%$/i;
const _hex2 = (n) => Math.max(0, Math.min(255, n | 0)).toString(16).padStart(2, '0');
const _meshPct = (v) => Math.round(Math.max(0, Math.min(100, Number(v) || 0)) * 100) / 100;
const _meshAlpha = (v) => Math.round(Math.max(0, Math.min(1, Number(v))) * 1000) / 1000;
/** 옛 칸(`#rrggbb`)의 두 스톱 — 지금까지 그려 온 그 겹. */
function _meshLegacyStops(hex) {
  return [{ color: hex, pct: 0, opacity: 1 }, { color: hex, pct: MESH_STOP, opacity: 0 }];
}
/** 한 칸 글자 → 스톱 목록(위치 오름차순). 꼴이 안 맞으면 `null`. */
function _meshCornerStopsOf(part) {
  const t = String(part || '').trim();
  if (MESH_HEX_RE.test(t)) return _meshLegacyStops(t.toLowerCase());
  const items = t.split(/,\s*(?![^()]*\))/);
  if (items.length < 2) return null;
  const stops = [];
  for (const it of items) {
    const m = MESH_STOP_RE.exec(it.trim());
    if (!m) return null;
    let color, opacity;
    if (m[1]) { color = m[1].toLowerCase(); opacity = 1; }
    else {
      if (+m[2] > 255 || +m[3] > 255 || +m[4] > 255) return null;
      color = '#' + _hex2(+m[2]) + _hex2(+m[3]) + _hex2(+m[4]);
      opacity = _meshAlpha(m[5]);
    }
    const pct = Number(m[6]);
    if (!(pct >= 0 && pct <= 100)) return null;
    stops.push({ color, pct, opacity });
  }
  return stops.sort((x, y) => x.pct - y.pct);
}
/** 스톱 하나 → CSS 정지점 글자. 알파 1 = #hex · 그 밖 = rgba(옛 _meshFade 와 같은 띄어쓰기). */
function _meshStopCss(st) {
  const a = _meshAlpha(st.opacity);
  const col = a >= 1 ? st.color : _meshFade(st.color).replace(/, 0\)$/, ', ' + a + ')');
  return col + ' ' + _meshPct(st.pct) + '%';
}
/** 스톱 목록 → 한 칸 글자. «옛 꼴 그대로»면 `#rrggbb` (옛 저장본과 같은 바이트). */
function _meshCornerToken(stops) {
  const [a, b] = stops;
  if (stops.length === 2 && a.color === b.color && a.pct === 0 && _meshAlpha(a.opacity) === 1
      && b.pct === MESH_STOP && _meshAlpha(b.opacity) === 0) return a.color;
  return stops.slice().sort((x, y) => x.pct - y.pct).map(_meshStopCss).join(', ');
}
/** 저장 꼴 한 줄 → 네 모서리 스톱 목록. 꼴이 ★안 맞으면 `null`(= 메시 아님 · ⛔부분 수용 금지). */
export function meshCornersOf(spec) {
  const parts = String(spec || '').split('|');
  if (parts.length !== MESH_CORNERS.length) return null;
  const corners = parts.map(_meshCornerStopsOf);
  return corners.every(Boolean) ? corners : null;
}
/** 네 모서리 스톱 목록 → 저장 꼴 한 줄. */
export function meshSpecOfCorners(corners) { return corners.map(_meshCornerToken).join('|'); }
/** 저장 꼴 한 줄 → 네 «모서리 색»(각 모서리 첫 스톱 = 그 모서리에 서는 색). 꼴이 ★안 맞으면 `null`. */
export function meshColorsOf(spec) {
  const corners = meshCornersOf(spec);
  return corners ? corners.map((st) => st[0].color) : null;
}
/* ★t4-03 ㉠ — 모서리 겹의 «자리»(중심 x·y · 반지름 rx·ry, 단위 % · 100% 반지름 = 상자 폭·높이).
   저장 = `data-bg-mesh-geo="x y rx ry|…×4"`(TL|TR|BR|BL) — ⛔data-bg-mesh 안에 넣지 마라: 옛 판(v0.9.9·10)이 그 칸을
   못 읽으면 메시를 통째로 끈다(설계서 T403A §1-1). 옛 판은 이 속성을 모르니 기본 모서리로 그린다.
   네 칸이 모두 기본이면 속성을 지운다 = 저장 바이트·CSS 가 오늘과 같다. 꼴·범위가 틀리면 geo 만 버린다(메시는 그린다). */
export const MESH_POS_RANGE = Object.freeze([-20, 120]);
export const MESH_RAD_RANGE = Object.freeze([10, 200]);
const MESH_GEO_DEF = Object.freeze({ tl: [0, 0], tr: [100, 0], br: [100, 100], bl: [0, 100] });
const MESH_GEO_RE = /^-?\d{1,3}(?:\.\d{1,2})? -?\d{1,3}(?:\.\d{1,2})? \d{1,3}(?:\.\d{1,2})? \d{1,3}(?:\.\d{1,2})?$/;
const _geoR = (v) => Math.round(v * 100) / 100;
const _geoClamp = (v, [lo, hi]) => _geoR(Math.max(lo, Math.min(hi, Number(v) || 0)));
export const meshGeoDefault = (k) => ({ x: MESH_GEO_DEF[k][0], y: MESH_GEO_DEF[k][1], rx: 100, ry: 100 });
const _geoIsDefault = (g, k) => g.x === MESH_GEO_DEF[k][0] && g.y === MESH_GEO_DEF[k][1] && g.rx === 100 && g.ry === 100;
/** 저장 글자 → [{x,y,rx,ry}×4] · 꼴이나 범위가 하나라도 틀리면 `null`. */
export function meshGeoParse(str) {
  const parts = String(str ?? '').split('|');
  if (parts.length !== MESH_CORNERS.length || !parts.every((p) => MESH_GEO_RE.test(p))) return null;
  const geo = parts.map((p) => { const [x, y, rx, ry] = p.split(' ').map(Number); return { x, y, rx, ry }; });
  const inR = (v, [lo, hi]) => v >= lo && v <= hi;
  return geo.every((g) => inR(g.x, MESH_POS_RANGE) && inR(g.y, MESH_POS_RANGE) && inR(g.rx, MESH_RAD_RANGE) && inR(g.ry, MESH_RAD_RANGE)) ? geo : null;
}
/** 섹션 → 네 겹의 자리(없거나 틀리면 기본 모서리). */
export function meshGeoOf(sec) { return meshGeoParse(sec?.dataset?.bgMeshGeo) || MESH_CORNERS.map(meshGeoDefault); }
/** 네 겹의 자리 → 저장 글자 · 모두 기본이면 ''. */
export function meshGeoSpecOf(geo) {
  if (geo.every((g, i) => _geoIsDefault(g, MESH_CORNERS[i]))) return '';
  return geo.map((g) => [g.x, g.y, g.rx, g.ry].join(' ')).join('|');
}
/** 한 겹의 자리를 쓰고(범위로 자르고) 다시 칠한다 — 캔버스 모서리 점(js/mesh-corner-overlay.js)이 쓴다. */
export function setMeshCornerGeo(sec, i, g) {
  const geo = meshGeoOf(sec);
  geo[i] = g ? { x: _geoClamp(g.x, MESH_POS_RANGE), y: _geoClamp(g.y, MESH_POS_RANGE), rx: _geoClamp(g.rx, MESH_RAD_RANGE), ry: _geoClamp(g.ry, MESH_RAD_RANGE) }
    : meshGeoDefault(MESH_CORNERS[i]);
  const spec = meshGeoSpecOf(geo);
  if (spec) sec.dataset.bgMeshGeo = spec; else delete sec.dataset.bgMeshGeo;
  _applySectionBg(sec);
  return geo[i];
}
/** 저장 꼴 → 그릴 CSS. 꼴이 안 맞으면 `null`. geo 를 안 주거나 그 겹이 기본이면 오늘 글자 그대로(farthest-side at 모서리). */
export function sectionMeshCss(spec, geo) {
  const corners = meshCornersOf(spec);
  if (!corners) return null;
  const cols = corners.map((st) => st[0].color);
  const image = MESH_CORNERS
    .map((k, i) => {
      const g = geo?.[i];
      const shape = !g || _geoIsDefault(g, k) ? MESH_SHAPE + ' at ' + MESH_AT[k] : `ellipse ${g.rx}% ${g.ry}% at ${g.x}% ${g.y}%`;
      return 'radial-gradient(' + shape + ', ' + corners[i].map(_meshStopCss).join(', ') + ')';
    })
    .join(', ');
  return { image, blend: MESH_CORNERS.map(() => MESH_BLEND).join(', '), base: _meshBase(cols), colors: cols, corners };
}
window.sectionMeshCss = sectionMeshCss;
window.meshGeoOf = meshGeoOf;
window.setMeshCornerGeo = setMeshCornerGeo;
window.meshCornersOf = meshCornersOf;

/* ★t3-09 노트 배경 — 고정 SVG 6종(js/data/note-bg-patterns.js) 대신 «조절되는» 줄눈·모눈·점모눈.
   정본 = `sec.dataset.bgNote` 한 칸 `kind|gap|#rrggbb|width|opacity` (메시와 같은 «dataset 한 칸·없으면 끔»).
   그리기는 `_applySectionBg` 한 자리(CSS 그라데이션 = 이미지 0) · Figma 는 같은 값으로 SVG(sectionNoteSvg). */
export const NOTE_KINDS = Object.freeze(['lines', 'grid', 'dots']);
const NOTE_LABEL = () => (_fr(1, 0) ? { lines: 'Lines', grid: 'Grid', dots: 'Dots' } : { lines: '줄눈', grid: '모눈', dots: '점모눈' });   // 그릴 때 고름(쓸기 문)
export const NOTE_RANGE = Object.freeze({ gap: [4, 200], width: [1, 20], opacity: [0, 100] });
export const NOTE_DEFAULT = 'lines|28|#9ca3af|1|100';
const NOTE_RE = /^(lines|grid|dots)\|(\d{1,3})\|(#[0-9a-f]{6})\|(\d{1,2})\|(\d{1,3})$/i;
const _noteIn = (v, [lo, hi]) => v >= lo && v <= hi;
/** 저장 글자 → {kind,gap,color,width,opacity}. 꼴·범위가 틀리면 null(= 안 그린다). 선이 칸보다 굵으면(width >= gap) null. */
export function noteParse(spec) {
  const m = NOTE_RE.exec(String(spec || '').trim());
  if (!m) return null;
  const n = { kind: m[1].toLowerCase(), gap: +m[2], color: m[3].toLowerCase(), width: +m[4], opacity: +m[5] };
  const R = NOTE_RANGE;
  return _noteIn(n.gap, R.gap) && _noteIn(n.width, R.width) && _noteIn(n.opacity, R.opacity) && n.width < n.gap ? n : null;
}
/** 값 → 저장 글자(범위로 자른다 · 선은 칸보다 1 가늘게). kind 가 틀리면 lines. */
export function noteSpecOf(n) {
  const cl = (v, [lo, hi]) => Math.min(hi, Math.max(lo, Math.round(Number(v) || 0)));
  const kind = NOTE_KINDS.includes(n.kind) ? n.kind : 'lines';
  const gap = cl(n.gap, NOTE_RANGE.gap);
  const width = Math.min(cl(n.width, NOTE_RANGE.width), gap - 1);
  const color = /^#[0-9a-f]{6}$/i.test(n.color) ? n.color.toLowerCase() : '#9ca3af';
  return `${kind}|${gap}|${color}|${width}|${cl(n.opacity, NOTE_RANGE.opacity)}`;
}
const _noteRgba = (hex, op) => `rgba(${parseInt(hex.slice(1, 3), 16)}, ${parseInt(hex.slice(3, 5), 16)}, ${parseInt(hex.slice(5, 7), 16)}, ${op / 100})`;
/** 저장 글자 → 그릴 CSS {image,size,layers}. 꼴이 틀리면 null.
    ⛔repeating-*·두 위치 정지점은 안 쓴다 — 동봉 html2canvas 1.4.1(PNG 폴백)이 «한 칸 그라데이션 + background-size 반복»만 확실히 그린다. */
export function sectionNoteCss(spec) {
  const n = noteParse(spec);
  if (!n) return null;
  const c = _noteRgba(n.color, n.opacity), w = n.width, g = n.gap;
  const band = (dir) => `linear-gradient(${dir}, ${c} 0px, ${c} ${w}px, transparent ${w}px, transparent 100%)`;
  if (n.kind === 'lines') return { image: band('to bottom'), size: `100% ${g}px`, layers: 1 };
  if (n.kind === 'grid') return { image: `${band('to bottom')}, ${band('to right')}`, size: `${g}px ${g}px, ${g}px ${g}px`, layers: 2 };
  return { image: `radial-gradient(circle, ${c} 0px, ${c} ${w}px, transparent ${w}px, transparent 100%)`, size: `${g}px ${g}px`, layers: 1 };
}
/** 같은 값 → W×H SVG 글자(Figma 렌더러 create_node_from_svg 가 받는다). 꼴이 틀리면 ''. CSS 와 같은 자리(칸 위쪽·왼쪽 띠, 점은 칸 가운데). */
export function sectionNoteSvg(spec, w, h) {
  const n = noteParse(spec);
  if (!n) return '';
  const W = Math.max(1, Math.round(w)), H = Math.max(1, Math.round(h)), g = n.gap, s = n.width;
  const fill = `fill="${n.color}" fill-opacity="${n.opacity / 100}"`;
  const tile = n.kind === 'dots' ? `<circle cx="${g / 2}" cy="${g / 2}" r="${s}" ${fill}/>`
    : `<rect width="${g}" height="${s}" ${fill}/>` + (n.kind === 'grid' ? `<rect width="${s}" height="${g}" ${fill}/>` : '');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>`
    + `<pattern id="gdnote" width="${g}" height="${g}" patternUnits="userSpaceOnUse">${tile}</pattern>`
    + `</defs><rect width="${W}" height="${H}" fill="url(#gdnote)"/></svg>`;
}
window.sectionNoteCss = sectionNoteCss;
window.sectionNoteSvg = sectionNoteSvg;

function _applySectionBg(sec) {
  /* ★체크 배경(빈 이미지 자리) — 무늬는 CSS 한 자리(.sec-bg-empty)가 준다.
     ⛔인라인으로 박지 마라: 저장본(.gdt)·배송 HTML 에 무늬가 그대로 실린다
     (css/editor-blocks.css 의 .grd-img-empty 머리말이 그 사고를 이미 적어 뒀다). */
  sec.classList.toggle('sec-bg-empty', sec.dataset.bgImgEmpty === '1' && !sec.dataset.bgImg);
  const color = sec.dataset.bg || '';
  const img   = sec.dataset.bgImg || '';
  const size  = sec.dataset.bgSize || 'cover';
  // ★bgPos 는 dataset 이 정본(save-load.js 복원과 동일). 예전엔 여기서 'center' 로 덮어써서
  //   「위치 편집」으로 잡은 위치가 사이즈 변경·색 변경 한 번에 되돌아갔다.
  //   ⚠️★★이 줄의 ★「위치 편집」은 ★★«그때의 이름»이다 — ⛔2026-10-10 의 ★이름 변경으로
  //     ★★바꾸지 ★마라. ★바꾸면 ★★그때 ★일어난 일을 ★★거짓으로 적게 된다(★역사 문장).
  const pos   = sec.dataset.bgPos || 'center';
  const grad  = isSectionGradient(color);   /* ★1013t2E1 — 색 자리에 그라데이션 */

  // 항상 shorthand는 초기화 후 개별 속성으로 재설정 (이전 multi-layer 잔재 제거)
  sec.style.background = '';
  /* ★`background-blend-mode` 는 ★`background` shorthand 에 ★안 든다 — ★따로 비워야
     ★메시를 끈 뒤에도 ★남아 ★배경이미지·그라데이션에 ★섞인다(prev-06). */
  sec.style.backgroundBlendMode = '';

  /* ★1017t1k1·k2 — rotate·색보정이 ★필요하면 그림은 ★레이어(js/bg-layer.js)가 그린다.
     섹션 본체는 ★색만(그림은 'none') — ⛔반투명 색의 «물들임» 합성(아래 분기)은 ★레이어가
     설 때는 ★아직 ★미확정이다(열린 질문 — tint 층을 .sec-bg-clip::after 로 옮기는 안,
     1017t1 Planner 설계서 ③). 지금은 ★불투명/무색 케이스만 정확하고, 반투명 tint 는 ★보류한다. */
  if (needsBgLayer(sec)) {
    ensureBgLayer(sec);
    sec.style.backgroundImage = 'none';
    sec.style.backgroundColor = color || '';
    sec.style.backgroundSize = '';
    sec.style.backgroundPosition = '';
    sec.style.backgroundRepeat = '';
    return;
  }
  removeBgLayer(sec);

  /* ★★2026-10-10 (현빈 「솔리드배경에서 ★즉각 바껴야지」) — ★«불투명» 색은 ★★그림 위에 ★안 깐다.
     ★★왜 — ★예전엔 ★색·그림이 ★둘 다 있으면 ★언제나 ★`linear-gradient(색,색), url(그림)` 로 합성했고,
       ★색 층이 ★첫째(=★위)라 ★★불투명 색이면 ★그림이 ★★0픽셀도 ★안 보였다.
       ★실측(2026-10-10 · 픽셀): ★«불투명 솔리드＋이미지» 가 ★«솔리드만»과 ★★픽셀 ★완전 동일했다.
     ★★그런데 ★«반투명» 색은 ★그림에 ★물을 들이는 ★★기능이다(★같은 실측의 ★양성대조: ★반투명이면 ★달라진다).
       ⇒ ★★그래서 ★★«불투명일 때만» 갈라낸다. ⛔반투명 합성을 ★없애지 ★마라.
     ★★색을 ★«치우지»는 ★않는다(지디 기본값) — ★`dataset.bg` 에 ★그대로 두고 ★★그리기만 ★양보한다.
       ⇒ ★그림을 ★지우면 ★아래 `else if (color)` 가 ★그 색을 ★★다시 그린다 = ★사용자가 ★안 잃는다.
     ★그리고 ★그림만 그릴 때 ★`backgroundColor` 를 ★★`transparent` 가 아니라 ★★그 색으로 둔다 —
       ★배경색은 ★언제나 ★그림 ★«아래»라 ★가릴 일이 없고, ★그림이 ★못 뜨면 ★그 색이 ★받쳐 준다. */
  /* ★★prev-06 메시 — ★그림이 ★없을 때만. ★그림이 있으면 ★그 합성이 ★주인이다(아래 분기 그대로). */
  const mesh = img ? null : sectionMeshCss(sec.dataset.bgMesh, meshGeoOf(sec));
  /* ★t3-09 노트 — 그림·메시가 없을 때만. 배경색(dataset.bg)은 무늬 «아래» 받침(그라데이션이면 맨 아래 겹). */
  const note = (img || mesh) ? null : sectionNoteCss(sec.dataset.bgNote);
  if (note) {
    sec.style.backgroundImage = note.image + (grad ? `, ${color}` : '');
    sec.style.backgroundColor = grad ? '' : color;
    sec.style.backgroundSize = note.size + (grad ? ', 100% 100%' : '');
    sec.style.backgroundPosition = '0px 0px';
    sec.style.backgroundRepeat = 'repeat';
  } else if (mesh) {
    sec.style.backgroundImage = mesh.image;
    sec.style.backgroundBlendMode = mesh.blend;
    sec.style.backgroundColor = mesh.base;   /* ★가운데를 받치는 네 색의 평균 */
    sec.style.backgroundSize = 'cover';
    sec.style.backgroundPosition = 'center';
    sec.style.backgroundRepeat = 'no-repeat';
  } else if (img && color && !isOpaqueSectionColor(color)) {
    // multi-background: gradient(색) 위, url(이미지) 아래 — ★반투명 색의 ★물들임
    sec.style.background = `${grad ? color : `linear-gradient(${color}, ${color})`}, url(${img})`;
    // 색 layer 는 gradient — 고유 크기가 없어 어떤 키워드든 박스 전체다. 'cover' 로 고정해야
    // 이미지 layer 가 px 값(「배경이미지 편집」 결과)일 때 색이 박스 일부만 덮는 사고가 없다.
    sec.style.backgroundSize = `cover, ${size}`;
    sec.style.backgroundPosition = `center, ${pos}`;
    sec.style.backgroundRepeat = `no-repeat, ${sec.dataset.bgRepeat || 'no-repeat'}`;   // #374
  } else if (img) {
    sec.style.backgroundImage = `url(${img})`;
    /* ★그림 «아래» 받침 — 불투명 색도 여기서는 안 가린다. 그라데이션은 backgroundColor 에 못 실린다 ⇒ 받침 없음(dataset 에 남는다) */
    sec.style.backgroundColor = grad ? 'transparent' : (color || 'transparent');
    sec.style.backgroundSize = size;
    sec.style.backgroundPosition = pos;
    sec.style.backgroundRepeat = sec.dataset.bgRepeat || 'no-repeat';   // #374
  } else if (color) {
    /* ★1013t2E1 — 그라데이션은 «그림 칸»에 그린다(backgroundColor 는 그라데이션을 못 받는다 = 예전엔 여기서 조용히 버려졌다).
       backgroundColor 는 비워 .section-block 기본 바탕(흰색)이 반투명 정지점을 받친다. */
    sec.style.backgroundImage = grad ? color : 'none';
    sec.style.backgroundColor = grad ? '' : color;
    sec.style.backgroundSize = '';
    sec.style.backgroundPosition = '';
    sec.style.backgroundRepeat = '';
  } else {
    sec.style.backgroundImage = '';
    sec.style.backgroundColor = '';
    sec.style.backgroundSize = '';
    sec.style.backgroundPosition = '';
    sec.style.backgroundRepeat = '';
  }
}

function applyPreset(sec, presetId) {
  const preset = PRESETS.find(p => p.id === presetId);
  // 기존 preset 변수 초기화
  PRESETS.forEach(p => Object.keys(p.variables).forEach(k => sec.style.removeProperty(k)));
  delete sec.dataset.preset;

  if (preset && presetId !== 'default') {
    Object.entries(preset.variables).forEach(([k, v]) => sec.style.setProperty(k, v));
    sec.dataset.preset = presetId;
  }
  // 프리셋 배경색 적용 (정의된 경우에만) — 이미지가 있으면 합성 유지
  if (preset?.backgroundColor) {
    sec.dataset.bg = preset.backgroundColor;
    _applySectionBg(sec);
  }
  pushHistory();
}

function setRpIdBadge(id) {
  const badge = document.getElementById('rp-block-id-badge');
  if (!badge) return;
  if (id) {
    badge.textContent = id;
    badge.style.display = '';
    badge.onclick = () => _copyToClipboard(id);
  } else {
    badge.style.display = 'none';
  }
}

/* 무늬·효과 묶음 = 소제목 + 노트 무늬 + 파티클. 둘 다 비면(그림 있음 + 파티클 미탑재) 소제목도 안 낸다.
   ⚠️그리개(파티클 칸 HTML) 호출은 Background 절 «안» 템플릿 자리에 둔다 — fx-particles-panel P10 이 그 자리를 잰다. */
/* Effects 세그먼트(PRS-02) — 켠 것 = active · 다시 누르면 끔. 배선은 옛 id 그대로: sec-bg-mesh · sec-bg-note · 파티클 = 꺼짐 sec-fxpart-toggle(그리개가 낸 켜기 단추 대신) / 켜짐 sec-fxpart-seg → 카드 머리 끄기.
   partHTML = 파티클 그리개 산출(꺼짐 = 켜기 단추 · 켜짐 = 카드) — 그리개 호출 자체는 Fill 절 등록 «안»에 둔다(fx-particles-panel P10) */
function _fxBlock({ hasBgImg, meshOn, noteOn, below, partHTML }) {
  const partOn = /sec-fxpart-card/.test(partHTML);
  const btn = (id, on, label, title) => `<button type="button" class="prop-type-btn${on ? ' active' : ''}" id="${id}" aria-pressed="${on}" title="${title}">${label}</button>`;
  const seg = (hasBgImg ? '' : btn('sec-bg-mesh', meshOn, _fr('Mesh gradient', '메시 그라데이션'), _fr('Blends four corner colors into a mesh gradient · press again to turn off', '네 모서리 색을 번지게 섞어 메시 그라데이션처럼 보이게 합니다(v1) · 켜진 것을 다시 누르면 끕니다'))
      + btn('sec-bg-note', noteOn, _fr('Note pattern', '노트 무늬'), _fr('Draws lines, a grid or dots without an image — the background color stays underneath · press again to turn off', '줄눈·모눈·점모눈을 이미지 없이 그립니다 — 배경색은 무늬 아래 · 다시 누르면 끕니다')))
    + (partHTML ? btn(partOn ? 'sec-fxpart-seg' : 'sec-fxpart-toggle', partOn, _fr('Particles', '파티클'), _fr("Lays particles on this section's background — the background color stays · press again to turn off", '이 섹션 배경에 파티클을 깝니다 — 배경색은 바뀌지 않습니다 · 다시 누르면 끕니다')) : '');
  return _fxGroupHTML(seg, below + (partOn ? partHTML : ''));
}
/* 409 ④ fill_v1.10(현빈 12381) — 한 줄 [Effects | 드롭다운(- · 단추 이름들)] · 고름 = 그 단추 켬(나머지 끔) · 단추·id 는 숨긴 채 남김(배선 그대로 · 고름이 그 단추를 누른다) */
function _fxGroupHTML(segHTML, belowHTML) {
  if (!segHTML) return '';
  const btns = [...segHTML.matchAll(/id="([^"]+)" aria-pressed="(true|false)"[^>]*>([^<]*)</g)];
  const cur = (btns.find((m) => m[2] === 'true') || [])[1] || '';
  const opts = btns.map(([, id, , label]) => `<option value="${id}"${id === cur ? ' selected' : ''}>${label}</option>`).join('');
  return `<div class="prop-row" id="sec-fx-row"><span class="prop-label" id="sec-fx-group-label">Effects</span><select class="prop-select" id="sec-fx-select" aria-label="Effects" style="flex:1;min-width:0"><option value="">-</option>${opts}</select></div>`
    + '<div class="prop-type-group" id="sec-fx-seg" role="group" aria-label="Effects" hidden style="margin-bottom:0">' + segHTML + '</div>' + belowHTML;
}

const _SEC_P8 = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M3 4.5 6 7.5l3-3"/></svg>';   // ★현빈 12777(탑 ③) — 머리 여닫이 그림 = 셰브론(접힘 아래 · 펼침 위 · prop-grid _GRD_FOLD_DN/UP · _helpers _FOLD_P/M 와 같은 바이트)
const _SEC_M8 = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M3 7.5 6 4.5l3 3"/></svg>';
/* 머리 ＋/− 로 몸 폼을 펼침/접음(블럭 Template 절 wireBlockTemplate 과 같은 동작 · 저장 0 — 패널 표시만) */
function _wireSecFold(toggleId, formId, openTitle, closeTitle) {
  const tog = document.getElementById(toggleId), form = document.getElementById(formId);
  if (!tog || !form) return;
  tog.addEventListener('click', () => {
    const open = form.hidden; form.hidden = !open;
    tog.innerHTML = open ? _SEC_M8 : _SEC_P8; tog.setAttribute('aria-expanded', String(open)); tog.title = open ? closeTitle : openTitle;
  });
}
/* 409 ④ 머리 끝 접기 토글(Export·Templates 단추 꼴 그대로) — open = 처음 펼침 여부 */
const _secFoldBtn = (id, bodyId, open, openTitle, closeTitle) => `<button type="button" class="prop-chain-btn" id="${id}" title="${open ? closeTitle : openTitle}" aria-expanded="${open}" aria-controls="${bodyId}">${open ? _SEC_M8 : _SEC_P8}</button>`;

/* ⑫ — 섹션 너비가 왜 잠겼나(페이지 폭 고정 · 섹션마다 못 바꿈) · 한 벌 */
const SEC_W_WHY = () => _fr('Section width is fixed to the page width — choose the export width in Export', '섹션 너비는 페이지 폭으로 고정이에요(섹션마다 못 바꿔요) — 내보낼 폭은 Export 에서 골라요');   // 그릴 때 고름
async function showSectionProperties(sec) {
  /* ★«기다리는 사이 선택이 옮겨갔나»를 먼저 기억한다 (2026-09-22 T-084).
     이 함수는 async 다 — 아래 await 한 줄이 패널 쓰기를 «다음 마이크로태스크»로 미룬다.
     그래서 js/editor.js selectSection 이 이걸 부르고 «동기로» 돌아간 뒤 호출자가
     곧바로 블럭을 고르면, 늦게 도착한 섹션 패널이 «더 최신인 블럭 패널»을 덮었다.
       실측(9639, 2026-09-22): addDeviceMockupBlock('iphone') / addPresetRow('img2') 에서
       동기 시점 패널 = 새 블럭(mkp_…) → +50ms = 섹션(sec_…). 새 블럭엔 파란 테두리가
       붙어 있는데 우측 패널만 섹션이라 「지금 뭘 고치는 중인지」가 또 어긋났다(카드 ⑤).
     ⛔«선택 안 된 섹션은 안 그린다»로 만들지 마라 — 선택과 무관하게 패널을 새로 그리는
       호출자가 있다(js/image-handling.js · 이 파일의 재렌더 3자리). 그래서 「부를 때는
       선택돼 있었는데 기다리는 사이 아니게 된 경우」만 접는다. */
  const _wasSelected = !!sec?.classList?.contains('selected');
  const _gen0 = panelRenderGen();
  // race condition 방지: Electron readPresets() IPC가 완료될 때까지 대기 후 PRESETS 사용
  await _presetsReady;
  if (!sec || !sec.isConnected) return;
  if (_wasSelected && !sec.classList.contains('selected')) return;   // 더 최신 선택이 패널 주인이다
  /* ★U6 R9 — 위 줄은 «섹션이 아직 골라져 있으면» 그린다. 그런데 섹션 안 블럭을 고르면 섹션도 .selected 로 남는다(selectShapeBlock 등) ⇒
     같은 태스크에서 selectSection → 블럭 추가·선택(MCP·프리셋·검사 손)이면 늦게 온 섹션 패널이 «더 최신인 블럭 패널»을 덮었다
     (rp-u4-panel-hygiene H1·H2·X1 — 도형 패널이 섹션 패널로 갈림). ⇒ 기다리는 사이 다른 패널이 그려졌으면 그쪽이 주인이다. */
  if (panelRenderGen() !== _gen0) return;
  // dataset.bg(헬퍼가 기록한 색)를 우선, 없으면 인라인 스타일에서 추출
  const meshCols = meshColorsOf(sec.dataset.bgMesh);
  const meshOn   = !!meshCols;
  const meshCorners = meshOn ? meshCornersOf(sec.dataset.bgMesh) : null;   /* ★1013t2E2ⓑ2 — 모서리마다 스톱 */
  /* ★★prev-06 — ★메시가 켜져 있으면 ★인라인 `backgroundColor` 를 ★읽지 ★않는다.
     ★왜 — 그 값은 ★제품이 ★메시의 ★바닥으로 ★깐 ★«네 색 평균»이지 ★★사용자가 ★고른 값이 ★아니다.
       ★예전(=이 줄 넣기 전)엔 ★「배경색 B19DBF」처럼 ★고른 적 없는 ★hex 가 ★칸에 떴다(261025 ★캡처로 잡았다).
     ⇒ ★메시일 땐 ★`dataset.bg` 만 본다 — ★사용자가 ★정말 고른 적이 ★있으면 ★그 값이 ★그대로 뜬다.
     ★칸을 ★숨기지는 ★않는다 — 숨기면 ★「색을 고르면 메시가 걷힌다」(M9) 길이 ★패널에서 ★사라진다.
     ★대신 ★그 칸이 ★무엇을 하는지 ★한 줄로 ★알린다(옛 안내 줄 sec-bg-mesh-hint 는 PRS-03 으로 걷음 · ★M10 은 칸 값만 잰다). */
  const rawBg = meshOn
    ? (sec.dataset.bg || '')
    : (sec.dataset.bg || sec.style.backgroundColor || sec.style.background || '');
  /* ★1013t2E1 — 그라데이션이면 rawBg 는 색이 아니다(rgbToHex 가 쓰레기 hex 를 낸다 — 프레임 T-059 와 같은 병).
     그라데이션 CSS 를 따로 잡아 wireColorField(gradientValue)로 넘긴다: 스와치 = 그라데이션 · 피커 = 그라데이션 탭 · Solid 복귀 = 첫 정지점.
     ⛔그림이 있을 땐 인라인 backgroundImage 를 보지 않는다(거긴 그림/물들임 합성이 산다) — dataset.bg 만 본다. */
  const bgGradCss = [sec.dataset.bg, sec.dataset.bgImg ? '' : sec.style.backgroundImage].find(isSectionGradient) || '';
  const _varFb = (String(rawBg).match(/var\(\s*--color-[^,]+,\s*(#[0-9a-f]{6})/i) || [])[1];   /* VAR 칩 바인딩(var(--color-x, #hex)) — 칸엔 fallback hex */
  const hexBg = bgGradCss ? '#ffffff' : _varFb ? _varFb : rawBg
    ? (/^#[0-9a-f]{6}$/i.test(rawBg) ? rawBg : rgbToHex(rawBg))
    : '#ffffff';
  const _secBgM = rawBg.match(/rgba?\(([^)]+)\)/i);
  const secBgAlpha = !bgGradCss && _secBgM && _secBgM[1].split(',').length === 4
    ? Math.round(parseFloat(_secBgM[1].split(',')[3]) * 100)
    : 100;
  /* ★★prev-06 — ★메시 그라데이션 칸. ★그림이 ★있으면 ★안 보인다(그때는 그림 합성이 주인이라 켜도 안 그려진다
     ⇒ ★켤 수 있는데 안 그려지는 ★거짓 단추를 ★만들지 않는다). */
  const hasBgImg  = !!sec.dataset.bgImg;
  const bgSize    = sec.dataset.bgSize || 'cover';
  const secPadB   = parseInt(sec.style.paddingBottom) || 0;
  const inner     = sec.querySelector('.section-inner');
  const hasPadXOverride = inner?.dataset.paddingX !== '' && inner?.dataset.paddingX !== undefined;
  const secPadX        = hasPadXOverride
    ? parseInt(inner.dataset.paddingX)
    : (parseInt(inner?.style.paddingLeft) || 0);
  const secPadXAsset   = inner?.dataset.padXExcludesAsset || '';
  // 「배경이미지 편집」으로 잡은 크기는 px 값이라 3개 키워드 어디에도 안 맞는다 —
  // 옵션을 안 넣으면 select 가 «Cover» 로 보이는 거짓말을 한다.
  const _bgEmpty = sec.dataset.bgImgEmpty === '1';
  /* ★S1 섹션 체커 톤(2026-10-06 현빈 「일괄이 아니라 섹션마다」 · R1 = 섹션 «배경» 체커만).
     정본은 이 dataset 하나다 — ⛔전역 보기설정을 되살리지 마라(css/editor-base.css 머리말).
     ★키가 없으면 라이트 = 지금까지 저장된 모든 프로젝트가 «픽셀 동일»이다(마이그레이션 코드 0). */
  const _bgTone  = sec.dataset.checkerTone === 'dark' ? 'dark' : 'light';
  const _bgSizeCustom = /px/.test(bgSize);
  /* ★★prev-06 — ★메시가 켜진 동안만 뜬다. ★M10 의 ★음성대조가 ★「끄면 사라진다」를 잰다. */
  /* PRS-03(현빈 GO 261122 · 8910 prsmesh) — «메시 그라데이션 사용 중 — 배경색을 고르면 메시가 꺼집니다» 힌트 줄 걷음(세그먼트의 켜짐 표시가 그 뜻을 맡는다) · 파생 바닥색을 칸에 안 보이는 규약(M10)은 그대로 */
  const meshHTML = sec.dataset.bgImg ? '' : `
    ${meshOn ? MESH_CORNERS.map((k, i) => `
    <div class="prop-color-row" style="margin-top:4px;" data-mesh-corner="${k}">
      <span class="prop-label">${MESH_LABEL()[k]}</span>
      ${colorFieldHTML({ idPrefix: `sec-mesh-${k}`, hex: meshCols[i], alpha: Math.round(meshCorners[i][0].opacity * 100) })}
    </div>
    <div class="sec-mesh-stops" data-corner="${k}" data-mesh-corner="${k}">
      <div class="goya-cp-gradient-bar sec-mesh-bar" id="sec-mesh-${k}-bar" title="${_fr('Double-click to add a stop', '더블클릭으로 스톱 추가')}"><div class="goya-cp-gradient-fill"></div></div>
      <button type="button" class="prop-icon-btn goya-cp-grad-stop-del" id="sec-mesh-${k}-del" title="${_fr('Remove', '삭제')}" aria-label="${_fr('Remove', '삭제')}">−</button>
    </div>`).join('') + `
    <div class="goya-cp-grad-hint">${_fr('Per corner · double-click to add a stop · drag to move · the color field above = selected stop', '모서리마다 · 더블클릭으로 스톱 추가 · 드래그로 위치 이동 · 위 색 칸 = 고른 스톱')}</div>` : ''}
  `;
  /* ★t3-09 노트 배경 — 그림이 있으면 안 뜬다(메시와 같은 까닭: 그림이 주인이라 켜도 안 그려진다).
     칸은 기존 부품만 쓴다: 켜기 = .prop-action-btn(메시 선례) · 종류 = .prop-select · 수 = layoutSlotNumberHTML(std128-w6 · 옛 sliderRowHTML) · 선색 = colorFieldHTML. */
  const noteVal = noteParse(sec.dataset.bgNote);
  const noteHTML = hasBgImg ? '' : `
    ${noteVal ? `
    <div class="prop-row">
      <span class="prop-label">${_fr('Type', '종류')}</span>
      <select class="prop-select" id="sec-note-kind">
        ${NOTE_KINDS.map((k) => `<option value="${k}" ${noteVal.kind === k ? 'selected' : ''}>${NOTE_LABEL()[k]}</option>`).join('')}
      </select>
    </div>
    ${layoutSlotNumberHTML({ id: 'sec-note-gap-number', label: noteVal.kind === 'lines' ? _fr('Line gap', '줄 간격') : _fr('Grid size', '격자 크기'), value: noteVal.gap, min: NOTE_RANGE.gap[0], max: NOTE_RANGE.gap[1] })}   <!-- std128-w6 — 노트 슬라이더 셋 → 표준 슬롯 숫자(라벨 끌기 · MATRIX 검사 4) · 수 칸 id·범위·저장(dataset.bgNote) 그대로 -->
    ${layoutSlotNumberHTML({ id: 'sec-note-width-number', label: noteVal.kind === 'dots' ? _fr('Dot size', '점 크기') : _fr('Line width', '선 두께'), value: noteVal.width, min: NOTE_RANGE.width[0], max: NOTE_RANGE.width[1] })}
    ${layoutSlotNumberHTML({ id: 'sec-note-opacity-number', label: _fr('Opacity', '투명도'), value: noteVal.opacity, min: 0, max: 100 })}
    <div class="prop-color-row">
      <span class="prop-label">${_fr('Line color', '선 색')}</span>
      ${colorFieldHTML({ idPrefix: 'sec-note', hex: noteVal.color, alpha: 100 })}
    </div>` : ''}
  `;
  const bgImgHTML = hasBgImg ? `
    <div class="prop-row">
      <span class="prop-label">${_fr('Size', '사이즈')}</span>
      <select class="prop-select" id="sec-bg-size">
        <option value="cover"   ${bgSize==='cover'   ?'selected':''}>Cover</option>
        <option value="contain" ${bgSize==='contain' ?'selected':''}>Contain</option>
        <option value="auto"    ${bgSize==='auto'    ?'selected':''}>Auto</option>
        ${_bgSizeCustom ? `<option value="${bgSize}" selected>${_fr('Custom', '직접 조절')}</option>` : ''}
      </select>
    </div>
    <button class="prop-action-btn secondary" id="sec-bg-pos-btn" style="margin-top:6px;">${sec._secBgEditing ? _fr('Done editing', '배경이미지 편집 완료') : _fr('Edit background image', '배경이미지 편집')}</button>
    <!-- ★2026-10-10 — ★«배경색이 불투명하다»고 알리던 ★안내 한 줄을 ★걷었다.
         ★까닭: ★_applySectionBg 가 ★더는 ★덮지 않는다(불투명 색은 그림 «아래»로 간다) ⇒ ★안내할 것이 ★없다.
         ★실측(2026-10-10 · t3frame): 고치기 «전» 판에서 그 줄은 ★정말 떴고 ★보였다(211×51 · 11px · #888) —
           ★즉 ★«안 뜨는 버그»가 아니라 ★«뜨는데도 현빈이 바꾸라 하신 것»이었다. ⇒ 규약을 바꿨으니 ★줄도 간다.
         ⛔되살리지 마라 — 되살리려면 ★위 분기부터 되돌려야 한다(둘은 한 쌍이다). -->
    <!-- C2 역방향(2026-10-01) — 배경 이미지를 스크래치패드로 «복사». 배경은 그대로 남는다. -->
    <button class="prop-action-btn secondary" id="sec-bg-to-scratch" style="margin-top:4px;">${_fr('Send to scratchpad', '스크래치로 보내기')}</button>
    <button class="prop-action-btn danger" id="sec-bg-img-remove" style="margin-top:4px;">${_fr('Remove image', '이미지 제거')}</button>
  ` : `
    <!-- ★16:42 ⑩(현빈 QA · 261126) — 「이미지 선택 · 체크 배경 라이트/다크」 = Background Image 라벨 아래 «한 줄»(옛 두 줄 · 옛 «체크 배경» 라벨 걷음 · 뜻은 무리 aria-label·title 에) · id·배선·저장 키 그대로 -->
    <div class="prop-row" id="sec-bg-img-row" hidden>   <!-- 409 ④(현빈 12313 · fill_v1.11) — 이 줄 = 고르개 이미지 탭으로(409①) · id·배선 남김 -->
      <button class="prop-action-btn secondary" id="sec-bg-img-btn" style="flex:1 1 0;min-width:0;margin-top:0">${_fr('Choose image', '이미지 선택')}</button>
      <input type="file" id="sec-bg-img-input" accept="image/*" style="display:none">
      <!-- ★체크 배경(현빈 2026-09-28 「이미지 없이 체크배경으로」 · ⛔새 무늬 0 — .asset-block 72px 정본) · PRS-04(현빈 GO 261122) — [라이트 | 다크] 세그먼트 둘:
           누르면 그 톤으로 켬 · 켜진 쪽을 다시 누르면 끔. 저장 키 그대로(dataset.bgImgEmpty · checkerTone) · 내보내기엔 무늬 안 나감 -->
      <div class="prop-type-group" role="group" aria-label="체크 배경" title="체크 배경 — 이미지를 넣기 «전»에 자리만 잡아 둔다(이 섹션 배경만). 켜진 쪽을 다시 누르면 끈다. 내보내기엔 무늬가 안 나간다" style="flex:1 1 0;min-width:0;margin-bottom:0">
        <button type="button" class="prop-type-btn${_bgEmpty && _bgTone === 'light' ? ' active' : ''}" id="sec-bg-chk-light" aria-pressed="${_bgEmpty && _bgTone === 'light'}">라이트</button>
        <button type="button" class="prop-type-btn${_bgEmpty && _bgTone === 'dark' ? ' active' : ''}" id="sec-bg-chk-dark" aria-pressed="${_bgEmpty && _bgTone === 'dark'}">다크</button>
      </div>
    </div>
  `;

  // 섹션 내 텍스트 블록 타입별 수집(#421 ② 공용 도우미 — 그룹 패널과 한 벌)
  const { rows: colorRows, wire: _wireTxtColors } = textSelectionColors(sec, 'sec-txt');

  // section memo (P/G/E + Codex 리뷰) — 메모는 섹션 툴바 📝 버튼(section-memo.js popover)에서 편집 — prop 패널에는 없음.

  /* Effects 세그먼트(PRS-02) — 켠 것 = active · 다시 누르면 끔(배선은 옛 id 그대로: sec-bg-mesh · sec-bg-note · 파티클 = 꺼짐 sec-fxpart-toggle / 켜짐 sec-fxpart-seg → 카드의 끄기) */
  /* ★U3(right-panel-unify) — 절은 틀(_panel-frame.js)에 등록. Preset = Type · 높이/핀 = Size · Text Color 는 Fill 안 · 섹션 밖 보이기 = Appearance.
     ★panel: 'section' — 순서 예외(Fill 을 머리 바로 아래로 · 현빈 261118 D5 ①)는 _section-spec.js SECTION_ORDER_EXCEPT 한 자리가 정한다. */
  renderPanel(sec, {
    panel: 'section',
    header: blockHeaderHTML({
      icon: `          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path fill="#888" fill-rule="evenodd" d="M5.5 3a.5.5 0 0 1 .5.5V5h4V3.5a.5.5 0 0 1 1 0V5h1.5a.5.5 0 0 1 0 1H11v4h1.5a.5.5 0 0 1 0 1H11v1.5a.5.5 0 0 1-1 0V11H6v1.5a.5.5 0 0 1-1 0V11H3.5a.5.5 0 0 1 0-1H5V6H3.5a.5.5 0 0 1 0-1H5V3.5a.5.5 0 0 1 .5-.5m4.5 7V6H6v4z" clip-rule="evenodd"/>
          </svg>`,
      name: sec._name || sec.dataset.name,
      defaultName: 'Section',
      crumb: getBlockBreadcrumb(sec),
      id: sec.id,
    }),
    sections: [
      /* PRS-01(현빈 GO 261122 · 8910 v117a 상태 70) — Preset 줄 걷음. 프리셋 적용 함수(applyPreset)·저장 키(dataset.preset)는 그대로(다른 길에서 쓸 수 있게) */
      panelSec('size', `
      <!-- ★(다) 이 섹션의 «지금» 높이 — 현빈 2026-10-07. 표시 + 숫자칸(261114 — 치면 section-pin.js setHeight = «핀 + 그 높이»).
           ⛔수를 여기서 다시 계산하지 마라 — 캔버스 배지·합계와 ★같은 함수(window.measureSectionHeight)를
             부른다. 값의 출처가 둘이면 어느 날 갈린다(js/section-height.js 머리말).
           갱신은 js/section-height.js 가 #sec-height-value 를 찾아서 한다(섹션 높이가 바뀌는 동안 패널이 열려 있을 수 있다). -->
      <!-- 섹션 보강(현빈 261123 승인 d92ea91 · 8910 v117a 상태 70) — Size 줄 = [너비 고정(읽기) | 높이] + 📌 엔드슬롯(끝 칼럼 · .prop-chain-btn). 높이 칸 id·data 그대로(section-height.js 가 #sec-height-value 를 갱신) -->
      <!-- 표준 Layout 크기 줄(탑 261125 · FigCraft layout_panel.rs dimensions :161~) — W 읽기전용(페이지 폭) · H 숫자칸(치면 핀) · 끝 = 📌(블럭 단추 id 그대로 · 배선 _bindSectionPin)
           ⑦ 높이 고정(핀) — js/section-pin.js. 켤 때 «지금 높이»로 고정 · 손잡이로 맞춘다 · 숫자칸에 치면(Enter/blur) 그 높이로 핀(Q13 ⓖ · 현빈 261114)
           data-sec-id·placeholder «—»·data-empty 는 _bindSectionPin 이 칸에 단다(부품에 칸 없음 · 값·뜻 무변) -->
      ${layoutSizeRowHTML({ prefix: 'sec',
        w: { id: 'sec-width-value', value: sec.offsetWidth || 860, max: sec.offsetWidth || 860, readonly: true },
        h: { id: 'sec-height-value', value: (() => { const h = window.measureSectionHeight?.(sec); return h == null ? '' : h; })(), min: 1, max: 5000 },   /* 325 — section-pin MAX_H 와 같은 수(입력만 · 옛 값 표시는 그대로) */
        end: { id: 'sec-pin-btn', on: false, title: _fr('Fix height', '높이 고정'), icon: '📌' }, dims: true })}   <!-- 366 L — W·H 라벨 «Dimensions»(layout_v1.13 ④ · 칸 id·📌 그대로) · ★현빈 12942(12198 layout_v1.18 «크기 줄 끝 = 📌» · 탑 정정) — 📌 = Dimensions 엔드슬롯 그대로(12781 Component 옮김 되돌림) -->
      <!-- ⑦ 안전장치(현빈 Q10 요구 · 문구 최소) — 숨은 블럭이 있을 때만 보인다 -->
      <div class="prop-row" id="sec-pin-hidden-row" style="display:none;gap:4px;">
        <span class="prop-value-text" style="color:var(--ui-danger);white-space:nowrap;">${_fr('Hidden blocks: <b class="sec-pin-hidden-n">0</b>', '숨은 블럭 <b class="sec-pin-hidden-n">0</b>개')}</span>
        <button type="button" class="prop-action-btn secondary" id="sec-pin-peek-btn" aria-pressed="false" style="width:auto;flex:1;margin-top:0;">${_fr('Show all', '전체 보기')}</button>
        <button type="button" class="prop-action-btn secondary" id="sec-pin-off-btn" style="width:auto;flex:1;margin-top:0;">${_fr('Unpin', '핀 해제')}</button>
      </div>
`),
      panelSec('layout', `
      <span class="prop-field-label" title="Align child blocks inside">Alignment</span>${layoutAlignHTML({ six: { id: 'sec-align-group', html: [   /* ★C8 A(layout_v1.29·v1.30 · 13077 · 13320) — 담는 블럭 정렬 = 공용 한 줄 6 · «Alignment» 라벨 걷음 · 세로 3 흐림(까닭) 그대로 · id 무변 · 12781 (가) */
        alignBtn('object-h', 'left', { label: _fr('Align left', '왼쪽 정렬'), title: _fr('Align left', '왼쪽 정렬'), attrs: { id: 'sec-align-left' } }),
        alignBtn('object-h', 'center', { label: _fr('Align center', '가운데 정렬'), title: _fr('Align center', '가운데 정렬'), attrs: { id: 'sec-align-center' } }),
        alignBtn('object-h', 'right', { label: _fr('Align right', '오른쪽 정렬'), title: _fr('Align right', '오른쪽 정렬'), attrs: { id: 'sec-align-right' } })
      ].join(''), end: _alignTextChainHTML(ALSO_ALIGN_TEXT) } })}   <!-- ★현빈 13540 ⑩ — 활성 3 만(흐린 세로 3 걷음 · 옛 12783 (가) 까닭 툴팁째) -->
`, { std: true }),   // 409 ④ 표준 꼴(지디 · 0.9.14 · 칸 id·저장 무변)
      panelSec('padding', `
      ${layoutPadSlotHTML({ xId: 'sec-padx-number', x: secPadX, max: 100, std: true,   /* ★현빈 12781 · 시안 layout_v1.23·70 — 두 칸 [↔ 좌우 = inner 그대로][↕ 흐림] + Individual padding · 켬 = 네 칸 · 왼·오른·위 흐림 · 아래 = sec-padb(옛 Bottom 줄 옮김 · id·키·배선 무변) · 새 키 0 */
        indiv: { on: secPadB > 0, bId: 'sec-padb-number', b: { value: secPadB, min: 0, max: 200, step: 4 },   // 처음 = 아래 값 있으면 켬(옛 Bottom 줄 값이 안 숨게) · 켬/끔 = 보기만(저장 0)
          na: { y: _fr('Sections have no top padding — set the bottom in Individual padding', '섹션은 위 패딩이 없어요 — 아래는 개별 패딩에서'), lx: true, r: _fr('Left and right share one value — use the ↔ field', '섹션 좌우는 한 값 — ↔ 칸'), t: _fr('Sections have no top padding', '섹션은 위 패딩이 없어요') } } })}
      <!-- 섹션 보강(현빈 261123 · v117a) — Clip content 줄은 Layout 묶음 «맨 아래»(Padding 뒤)로 자리만 옮김 · 기본값·극성은 그대로(기본 끔은 태양 ty/0913b-clip-default 몫) -->
      ${layoutPadExcludeClipHTML({ clip: { id: 'sec-clip-content', checked: sec.dataset.overflowVisible !== 'true', attrs: `title="${_fr('When on, parts outside the section are clipped on canvas and in preview. When off, they show outside (a working aid). PNG export is always clipped to the section.', '켜면 섹션 경계 밖으로 나간 부분을 캔버스·미리보기에서 자릅니다. 끄면 캔버스·미리보기에서 밖까지 보입니다(작업 보조). 내보내기 PNG는 항상 섹션 크기로 잘림.')}"` } })}   <!-- ★C8 A(13320) — Clip = 공용 체크 줄 · 극성·저장 키 data-overflow-visible 그대로(현빈 261123 D-3) -->
`, { std: true }),   // 409 ④ 표준 꼴(지디 · 0.9.14 · 칸 id·저장 무변)
      panelSec('fill', `
      <!-- ★16:42 ⑪(현빈 QA · 261126) — 배경 그림을 색 칠 «위로»: 칠 목록 = 위가 위 층(FigCraft paints · Figma 칠 목록 꼴) · 그리기도 그림이 색 위(_applySectionBg) -->
      ${hasBgImg ? '<span class="prop-field-label">Background Image</span>' : ''}
      ${bgImgHTML}
      ${fillSectionHTML({ prefix: 'sec-fill', hiddenWhy: '', hidden: fillHiddenOf(sec), kind: fillKindOfCss(bgGradCss), removeWhy: _fr("The section background can't be removed — set opacity to 0 to hide it", '섹션 배경은 지울 수 없어요 — 투명도 0 으로 숨기세요'), std: true, colorHtml: colorFieldHTML({ idPrefix: 'sec-bg', hex: hexBg, alpha: secBgAlpha, gradientCss: bgGradCss }) })}
      <div class="cv-chips" id="sec-bg-chips" hidden></div>
      ${hasBgImg || window.dstdApply?.FAMILY?.frame ? '' : `<div class="ui-fill-slot" data-slot="below" data-slot-kind="checker"><div id="sec-bg-empty-box"><div class="prop-row"><span class="prop-label">Checker</span><button type="button" class="prop-action-btn ${_bgEmpty ? 'primary' : 'secondary'}" id="sec-bg-img-empty" style="flex:1" title="이미지를 넣기 «전»에 자리만 잡아 둔다. 내보내기엔 무늬가 안 나간다">${_bgEmpty ? 'Hide checker' : 'Show checker'}</button>${_bgEmpty && !window.dstdApply?.FAMILY?.frame ? checkerToneEndSlotHTML({ id: 'sec-checker-tone-on', dark: _bgEmpty && _bgTone === 'dark', title: '이 섹션의 체크 배경만 어둡게 합니다 — 흰 글자가 체커 위에서 보이게. 내보내기에는 체커가 나가지 않습니다.' }) : ''}</div></div></div>`}   <!-- #194 — 프레임 ss-checker-tone-on 과 같은 톤 엔드슬롯(체커 켰을 때만 · 누름 = _chk 다크↔라이트 · 키 checkerTone 그대로) -->   <!-- 12777 R8(8910 fill_v1.13 12313-chk · 12359 · 70 71 74) — 28 Fill [체커 | 단추] 줄 꼴(prop-frame #ss-bg-empty-box · id ss→sec) · 자리 = 색 줄 → VAR 칩 → 체커 → Effects · 누름 = 옛 [라이트] 단추 길(_chk(false) · 키 bgImgEmpty·checkerTone 그대로 · 새 키 0) -->
      <!-- ★무늬·효과 묶음 — 현빈 261116 «노트무늬를 파티클 켜기랑 같이 묶고 소제목을 바꿔(임시)». 소제목은 여기 한 자리
           (secParticlesHTML 은 라벨을 안 낸다). 둘 다 비면(그림 있음 + 파티클 미탑재) 라벨도 안 낸다. -->
      <!-- ★파티클 — 섹션 «배경»이라 이 절에 산다(지디 2026-10-07 Q1 판정 ⒞ · js/effects-particles.js:8~15).
           ★칸의 몸은 js/props/prop-section-particles.js 한 자리다 — 효과가 늘어도 이 줄은 그대로다.
           ⛔배경색·배경이미지 칸과 «섞이지» 않는다: 그 파일은 sec.style.background* 와 sec.dataset.bg* 를
             한 번도 쓰지 않는다(현빈 2026-10-07 「배경색이 계속 바뀌면 안되는거 알지?」). -->
      ${_fxBlock({ hasBgImg, meshOn, noteOn: !!noteVal, below: meshHTML + noteHTML, partHTML: window.secParticlesHTML?.(sec) || '' })}
`, { std: true, headTools: fillHeadToolsHTML({ prefix: 'sec-fill', on: true, std: true, dstd: !!window.dstdApply?.FAMILY?.frame, checker: hasBgImg ? undefined : { id: 'sec-checker-tone-on', dark: _bgEmpty && _bgTone === 'dark', title: _fr("Darken only this section's checker background — so white text shows on it. The checker is not exported.", '이 섹션의 체크 배경만 어둡게 합니다 — 흰 글자가 체커 위에서 보이게. 내보내기에는 체커가 나가지 않습니다.') } }) }),   /* U403 blk — 깃발 켬 = 머리 [체커 톤 · 접기](A4 · 톤 단추 몸 → 머리 · id·배선 #194 그대로) */   /* 409 ④ fill_v1.11(현빈 12383② · 12384②) — 머리 끝 = 공용 Fill 접기 토글(끔 = 몸 숨김 · data-fill-hidden · 값 기억 · 배선 wireFillSection) */
      /* 섹션 보강(현빈 261123 · d92ea91) — Text Color 는 Fill 밖 «Selection Colors» 절(Figma 꼴 · 지디 261123 Title Case) · 칸 id·배선 그대로 */
      colorRows.length ? panelSec('selection', selectionColorsSectionHTML(colorRows, { std: true }), { std: true, headTools: _secFoldBtn('sec-sel-toggle', 'psec-selection-body', true, _fr('Expand selection colors', 'Selection Colors 펼치기'), _fr('Collapse selection colors', 'Selection Colors 접기')) }) : '',   /* 409 ④ selection_v1.3(현빈 12383①) — 몸 = 공용 꼴 · 머리 끝 접기 토글(처음 펼침) */
      panelSec('export', `
      <div id="sec-export-form" hidden>
      <div class="prop-row" style="margin-bottom:4px;">
        <select class="prop-select" id="sec-export-format" style="flex:1;min-width:0;">
          ${/* ★t6-01 — ★꼴 명부 정본 한 자리에서 파생. ★섹션 쪽은 ★기억값이 ★없다(언제나 첫 꼴). */''}
          ${exportFormatOptionsHTML()}
        </select>
        <select class="prop-select" id="sec-export-width" style="flex:2;min-width:0;">
          <option value="860">860px (default)</option>
          <option value="780">780px (Coupang)</option>
          <option value="1000">1000px</option>
          ${/* ★t13C-03 — 1280 (유튜브) 는 썸네일 섹션에만(그 섹션은 관리자만 만든다 · 보통 섹션 내보내기는 무변) */ sec.dataset.thumb === 'youtube' ? '<option value="1280">1280px (YouTube)</option>' : ''}
        </select>
      </div>
      <button class="prop-export-btn" id="sec-export-btn">Export this section</button>
      ${/* ★t13C-03 ③ — 미리보기(보기 전용 · js/yt-thumb-preview.js)는 썸네일 섹션 + 프리셋과 같은 문지기(animGifVisible · 관리자 노출) */ sec.dataset.thumb === 'youtube' && window.animGifVisible?.(true, window.__admin?.state?.() ?? null) ? `<button class="prop-btn prop-btn-full" id="sec-yt-preview-btn" style="margin-top:4px">${_fr('YouTube preview', 'YouTube 미리보기')}</button>` : ''}
      </div>
`, { headTools: `<button type="button" class="prop-chain-btn" id="sec-export-toggle" title="${_fr('Expand export', 'Export 펼치기')}" aria-expanded="false" aria-controls="sec-export-form">${_SEC_P8}</button>` }),   /* Q33(현빈 261120) · 섹션 보강 — 처음엔 머리만 · ＋ → 꼴·폭·내보내기 · − = 접힘 · ★현빈 12937 = 전 블럭 Templates·Export 처음 접힘(12777 R7 «펼침» 되돌림) */
      panelSec('template', `
      <div class="prop-tpl-form" id="sec-tpl-form" hidden>
      <div class="prop-row" style="margin-bottom:4px;">
        <select class="prop-select" id="sec-tpl-folder" style="flex:1;min-width:0;">
          ${(()=>{
            const tpls = window.loadTemplates ? window.loadTemplates() : [];
            const folders = window.listTemplateFolders?.(tpls) || [];
            if (!folders.length) folders.push('내 템플릿');
            return folders.map(f => `<option value="${f.replace(/"/g,'&quot;')}">${_fr({ '블록': 'Block', '레거시': 'Legacy', '내 템플릿': 'My templates' }[f], '') || f.replace(/</g,'&lt;')}</option>`).join('') +
              `<option value="__new__">${_fr('New folder...', '새 폴더...')}</option>`;
          })()}
        </select>
        <select class="prop-select" id="sec-tpl-cat" style="flex:1;min-width:0;" title="${_fr('Section role — pick one to see its suggested tags below', '이 섹션의 «역할». 고르면 아래에 그 역할의 추천 태그가 뜬다')}">
          ${window.TPL_ROLES ? window.TPL_ROLES.map(r => `<option value="${r.key}">${r.ko}</option>`).join('')
            : (_fr(1, 0) ? '<option value="head">Head</option><option value="body">Body</option><option value="foot">Foot</option><option value="etc">Other</option>' : '<option value="head">머리 (head)</option><option value="body">본문 (body)</option><option value="foot">꼬리 (foot)</option><option value="etc">기타 (etc)</option>')}
        </select>
      </div>
      <input type="text" id="sec-tpl-folder-new" class="tpl-name-input" placeholder="${_fr('New folder name...', '새 폴더 이름')}" style="display:none;margin-bottom:4px;">
      <input type="text" id="sec-tpl-name" class="tpl-name-input" placeholder="${_fr('Template name', '템플릿 이름')}" style="margin-bottom:4px;">
      <input type="text" id="sec-tpl-tags" class="tpl-name-input" placeholder="${_fr('Tags (comma separated)', '태그 (쉼표 구분)')}" style="margin-bottom:4px;">
      <!-- ★추천 태그 — 역할을 고르면 여기가 바뀐다. ⛔«가둠»이 아니다: 위 입력칸에 직접 쳐도 된다. -->
      <div id="sec-tpl-tag-recos" class="tpl-tag-recos" style="margin-bottom:4px;"></div>
      <button class="prop-action-btn primary" id="sec-tpl-save-btn">${_fr('Save as template', '템플릿으로 저장')}</button>
      </div>
`, { headTools: `<button type="button" class="prop-chain-btn" id="sec-tpl-toggle" title="${_fr('Expand save as template', '섹션 템플릿으로 저장 — 펼치기')}" aria-expanded="false" aria-controls="sec-tpl-form">${_SEC_P8}</button>` }),   /* Templates 통일(df02f17 · 블럭 Template 절과 같은 꼴) — 처음엔 머리만 · ＋ → 폼 · ★현빈 12937(12777 R7 되돌림) */
    ],
  });

  if (window.setRpIdBadge) window.setRpIdBadge(sec.id || null);
  window.syncSectionFkeyBadges?.();   // #264 머리 섹션 이름 옆 F 핫키 딱지(js/panels/layer-panel.js 한 벌 · id 표지 뒤)
  _wireSecFold('sec-export-toggle', 'sec-export-form', _fr('Expand export', 'Export 펼치기'), _fr('Collapse export', 'Export 접기'));
  _wireSecFold('sec-tpl-toggle', 'sec-tpl-form', _fr('Expand save as template', '섹션 템플릿으로 저장 — 펼치기'), _fr('Collapse save as template', 'Templates 접기'));
  _wireSecFold('sec-sel-toggle', 'psec-selection-body', _fr('Expand selection colors', 'Selection Colors 펼치기'), _fr('Collapse selection colors', 'Selection Colors 접기'));

  // 좌우 패딩 이벤트 — 표준 Layout 배선(input = 그림 · change = pushHistory 한 번 · 라벨 끌기)
  const padXNumber = document.getElementById('sec-padx-number');
  if (padXNumber && inner) {
    const applyPadX = v => {
      // 0도 명시 override로 저장 (페이지 padX inherit 방지)
      inner.style.paddingLeft  = v + 'px';
      inner.style.paddingRight = v + 'px';
      inner.dataset.paddingX   = String(v);
      _showPadXHint(inner, v);                                       // 만지는 «동안»만 좌우 패딩 띠를 비춘다
      window.syncMergedPartMargins?.(sec, { applyPadding: true });   // 사용자가 «직접» 바꿨으니 아래 몸도 전체 적용
      // 글로벌 padXExcludesAsset도 고려 (prop-page.js의 getEffectiveUsePadx 헬퍼)
      // section-inner의 '직접' 자식 ab만 처리 — row 안에 있는 ab는 row 핸들러가 관리
      const usePadx = window.getEffectiveUsePadx;
      inner.querySelectorAll(':scope > .asset-block').forEach(ab => {
        if (usePadx && usePadx(ab) && v > 0) {
          ab.style.marginLeft  = -v + 'px';
          ab.style.marginRight = -v + 'px';
          ab.style.width = `calc(100% + ${v * 2}px)`;
        } else {
          ab.style.marginLeft  = '';
          ab.style.marginRight = '';
          if (!ab.style.width || ab.style.width.includes('calc')) ab.style.width = '';
        }
      });
    };
    wireLayoutSection({ commit: () => pushHistory(), w: { numberId: 'sec-padx-number', max: 100, apply: applyPadX, read: () => parseInt(inner.dataset.paddingX) || parseInt(inner.style.paddingLeft) || 0 } });
    const padXScrub = document.getElementById('sec-padx-number-scrub');
    padXScrub?.addEventListener('pointerdown', (e) => { if (padXScrub.hasPointerCapture(e.pointerId)) _padHintHeld = true; });   // 공용 wireNumberScrub 이 잡은 뒤(막힌 칸 = 잡음 0 = 미룸 0)
    padXScrub?.addEventListener('lostpointercapture', () => { _padHintHeld = false; _schedulePadHintClear(); });
  }

  // 아래 여백 이벤트 — 같은 배선
  const applyPadB = v => {
    sec.style.paddingBottom = v ? v + 'px' : '';
    _showPadBHint(sec, v);                                           // 만지는 «동안»만 아래 패딩 띠를 비춘다
  };
  wireLayoutSection({ commit: () => pushHistory(), w: { numberId: 'sec-padb-number', max: 200, step: 4, apply: applyPadB, read: () => parseInt(sec.style.paddingBottom) || 0 } });
  /* ★현빈 12781 — Individual padding 켬/끔 = 보기만(네 칸 ↔ 두 칸 · 저장 0 · 글 패딩 엔드슬롯 꼴) */
  document.querySelector('#panel-right .ui-lay-slot[data-slot="pad-indiv"]:has(#sec-padb-number) [data-indiv-btn]')?.addEventListener('click', (e) => {
    const b = e.currentTarget, on = b.getAttribute('aria-pressed') !== 'true', slot = b.closest('.ui-lay-slot');
    b.setAttribute('aria-pressed', String(on)); b.classList.toggle('active', on);
    slot?.querySelectorAll('[data-indiv="off"]').forEach((x) => { x.hidden = on; }); slot?.querySelectorAll('[data-indiv="on"]').forEach((x) => { x.hidden = !on; });
  });

  // Clip content(현빈 261123 D-3) — 체크 = 자름 = 옛 «섹션 밖 보이기» 꺼짐 = data-overflow-visible 없음. 끄면 이 섹션만 캔버스·미리보기 밖까지(내보내기는 늘 자름). CSS 가 정해 rerender 불필요.
  document.getElementById('sec-clip-content')?.addEventListener('change', e => {
    if (e.target.checked) delete sec.dataset.overflowVisible;
    else sec.dataset.overflowVisible = 'true';
    pushHistory();
  });

  // 배경색 이벤트 (solid + gradient)
  /* ★1013t2E1 (현빈 「섹션블럭에 배경색을 지정하려는데 왜 그라데이션이 적용이 안되는지?」)
     ★왜 안 됐나 — 이 칸만 손으로 쓴 배선이라 ⑴ «그라데이션을 받는다»를 선언하지 않았고(native input 의 data-cp-modes 없음
       ⇒ color-picker.js _applyModeGate 가 그라데이션 탭을 disabled 로 잠근다) ⑵ goya-cp:gradient 를 듣는 자도 없었고
       ⑶ _applySectionBg 가 값을 backgroundColor 에만 실어 그라데이션을 그릴 길도 없었다.
       프레임·에셋·배너02·비교는 wireColorField(onGradient) 한 자리로 받는다 — 에셋도 같은 병을 앓았다(T-011).
     ⇒ 손 배선을 걷고 그 한 자리를 쓴다. 값은 dataset.bg 에 그라데이션 CSS 그대로(프레임과 같은 규약) · 그리기는 _applySectionBg 한 곳.
     ⛔onGradient 를 빼면 탭이 다시 잠긴다(tests/unit/section-bg-gradient-wiring.test.mjs · tests/dom/section-bg-gradient.dom.spec.js). */
  /* ★★prev-06 — ★배경«색»을 고르면 ★메시는 ★걷힌다. ★둘은 ★같은 자리(섹션 배경)를 ★다투기 때문이다.
     ⛔안 걷으면 ★`_applySectionBg` 가 ★메시를 ★먼저 그려 ★사용자가 ★고른 색이 ★아무 일도 ★안 한다
       (★「피커가 먹통」으로 보인다 · tests/dom/section-mesh-gradient-v1 ★M9 가 잰다).
     ★이것은 ★새 규약이 ★아니다 — ★그라데이션도 ★「단색을 주면 걷는다」가 ★이미 규약이다
       (tests/dom/section-bg-gradient ★G10 · `block-factory.js setSectionBg` 머리말). */
  const _setSecBg = (v) => { delete sec.dataset.bgMesh; delete sec.dataset.bgMeshGeo; sec.dataset.bg = v; _applySectionBg(sec); _syncSecGradLine(sec); };
  /* ★16:42 ⑭⑮(현빈 QA · 261126) — 공용 피커 «이미지» 탭을 섹션 배경에서 켠다(옛: cpModes 에 image 없음 → «이미지 채우기를 지원하지 않아요»로 막힘).
     받는 길 = 아래 goya-cp:image → «이미지 선택» 단추와 «같은» 저장 키(dataset.bgImg · bgSize · bgImgEmpty) · ⛔wireColorField 보다 먼저(없을 때만 자기 값을 심는다) */
  { const ci = document.getElementById('sec-bg-color'); if (ci) { ci.dataset.cpModes = 'solid,gradient,image'; ci.dataset.cpImageTone = sec.dataset.bgImgEmpty === '1' ? (sec.dataset.checkerTone === 'dark' ? 'dark' : 'light') : ''; if (sec.dataset.bgImg) ci.dataset.cpImageFit = bgSizeToPickerFit(sec.dataset.bgSize); else delete ci.dataset.cpImageFit; } }   // #375 그림 든 섹션 = 지금 맞춤 내놓음   // 409① — 고르개 이미지 쪽 [라이트 | 다크] 칩을 켠다(값 = 지금 체크 배경 톤 · 패널 칸 표식뿐 · 저장 키 아님)
  wireColorField('sec-bg', {
    initialAlpha: secBgAlpha,
    gradientValue: bgGradCss,   // 재선택 뒤에도 그라데이션 탭·정지점으로 열린다(T-059 2라운드 규약)
    onApply: (c) => { _setSecBg(c); setFillKindName(document.getElementById('sec-bg-hex'), 'solid'); },
    onGradient: (css, commit) => {
      if (_applyingSecGradExternal) return;   // 캔버스 바가 쓴 값의 메아리 — 이미 칠했다(루프 방지)
      _setSecBg(css);
      setFillKindName(document.getElementById('sec-bg-hex'), fillKindOfCss(css));   // 이름칸 Linear/Radial(프레임·banner02 와 같은 손)
      if (commit) pushHistory();
    },
    onCommit: () => pushHistory(),
  });
  /* ⑭⑮ — src 있음(올림) = 그림 넣기(«이미지 선택»과 한 몸) · src 없음(탭만 누름) = 그림이 없을 때만 체크 배경(라이트) 자리표시 — 이미 그림/체크면 아무것도 안 함(바이트 무변) */
  document.getElementById('sec-bg-color')?.addEventListener('goya-cp:image', (e) => {
    const d = e.detail || {};
    /* 409①(현빈 12417 · 지디 12455) — 고르개 이미지 쪽 [라이트 | 다크] = 패널 체크 배경 단추(PRS-04)와 같은 규약·같은 저장 키(아래 _chk 한 몸) · 패널은 다시 그리지 않음(254 — 고르개 칸이 떨어지지 않게) */
    if (d.fitOnly) { if (!sec.dataset.bgImg) return; const f = pickerFitToBgSize(d.fit); if (f.size === (sec.dataset.bgSize || 'cover') && (f.repeat === 'repeat') === (sec.dataset.bgRepeat === 'repeat')) return;   /* 같은 맞춤(fill↔crop) = 손 0 · bgPos·이력 그대로 */ sec.dataset.bgSize = f.size; if (f.repeat === 'repeat') sec.dataset.bgRepeat = 'repeat'; else delete sec.dataset.bgRepeat; delete sec.dataset.bgPos; _applySectionBg(sec); window.pushHistory?.('섹션 배경 맞춤'); window.scheduleAutoSave?.(); return; }   // #375 맞춤만 바꿈(그림 그대로 · 패널 안 다시 그림 = 고르개 대상 칸 지킴 254)
    if (!d.src && (d.tone === 'light' || d.tone === 'dark')) { _chkQuiet = true; try { _chk(d.tone === 'dark'); } finally { _chkQuiet = false; } return; }
    if (!d.src) {
      if (sec.dataset.bgImg || sec.dataset.bgImgEmpty === '1') return;
      sec.dataset.bgImgEmpty = '1'; delete sec.dataset.checkerTone;
      _applySectionBg(sec); syncSectionCheckerTextTone(sec); pushHistory(); window.scheduleAutoSave?.();
      /* 254(미카사 15판) — ⛔여기서 패널을 다시 그리지 마라: 피커가 잡은 대상 칸(#sec-bg-color)이 떨어져 바로 이은 업로드가
         grdAssetSrcFor(떨어진 칸) = null 로 버려졌다(그림 0). 패널은 그대로 두고 체커 단추만 제자리에서 켠다(라이트 · 톤 걷음). */
      _chkSync();
      return;
    }
    window.pushHistory?.('섹션 배경 이미지');
    sec.dataset.bgImg = d.src;
    if (d.fit) { const f = pickerFitToBgSize(d.fit); sec.dataset.bgSize = f.size; if (f.repeat === 'repeat') sec.dataset.bgRepeat = 'repeat'; else delete sec.dataset.bgRepeat; }   // #374 지디 (가) — 맞춤 안 건드리면(fit 없음) 지금 값 그대로
    else if (!sec.dataset.bgSize) sec.dataset.bgSize = 'cover';   // 감사 qa1642 — 그림 없던 섹션 첫 올림 = «이미지 선택» 단추 길과 같은 키(옛 꼴 'cover')
    delete sec.dataset.bgImgEmpty;
    _applySectionBg(sec);
    window.pushHistory?.('섹션 배경 이미지 적용');   // 끝 표본 — «이미지 선택» 길과 같은 까닭(위 [R1-업로드])
    window.scheduleAutoSave?.();
    e.currentTarget.dataset.cpImageFit = bgSizeToPickerFit(sec.dataset.bgSize || 'cover') || 'fill';   // #375 ◑ — 고르개는 이 (곧 떨어질) 칸을 잡고 있다 · 올린 그 열림에서 맞춤만 바꿔도 fitOnly 가 가게 표식(다시 그린 칸은 그릴 때 받음)
    showSectionProperties(sec);
  });
  { const h = document.getElementById('sec-bg-hex'), k = fillKindOfCss(bgGradCss); if (k !== 'solid') { setFillKindName(h, 'solid'); setFillKindName(h, k); } }   // 시드가 HEX 칸을 첫 정지점으로 덮어 이름칸이 사라진다 → 이름 다시(data-fill-hex = 첫 정지점)
  wireFillSection({ prefix: 'sec-fill', adapter: { hide: (on) => { setFillHiddenKey(sec, on); window.scheduleAutoSave?.(); }, commit: () => pushHistory() } });   // 217 — 눈만(− 막힘) · 그리기 = css 규칙 한 벌(색·그림 키 그대로)
  wireColorVarChips({
    container: document.getElementById('sec-bg-chips'),
    getActiveName: () => parseColorVarName(sec.dataset.bg || ''),
    onPick: (cssRef) => { _setSecBg(cssRef); pushHistory(); showSectionProperties(sec); },   /* VAR = var() 바인딩 · 최근 = 고정 hex(텍스트 Fill 관례) */
  });

  /* ★★prev-06 메시 — ★단추는 ★켜기/끄기, 색 칸 넷은 ★제자리에서 고친다.
     ★켜고 끌 때만 ★패널을 다시 그린다(칸이 생기고 사라지니까) — ⛔색을 ★고칠 때마다 다시 그리면
       ★피커 팝오버가 ★닫혀 ★한 번에 한 색만 고를 수 있게 된다. */
  document.getElementById('sec-bg-mesh')?.addEventListener('click', () => {
    if (meshColorsOf(sec.dataset.bgMesh)) delete sec.dataset.bgMesh;
    else { sec.dataset.bgMesh = meshSpecOf(MESH_DEFAULT); delete sec.dataset.bgNote; }   /* ★t3-09 — 메시와 노트는 같은 자리를 다툰다 · 켠 쪽이 이긴다 */
    delete sec.dataset.bgMeshGeo;   /* ★t4-03 — 켤 때도 지운다(옛 판이 남긴 고아 geo 가 되살아나지 않게) */
    _applySectionBg(sec);
    _syncSecGradLine(sec);
    pushHistory();
    showSectionProperties(sec);
  });
  /* ★★1013t2E2ⓑ2 — 모서리별 스톱 막대. 동작은 컬러피커 그라데이션 막대(color-picker.js _bindStopThumbDrag ·
     바 dblclick · gradStopDel)와 같다 — 손잡이를 누르면 그 스톱을 고르고(위 색 칸이 그 스톱을 보인다) 끌면 위치,
     막대 빈 데를 더블클릭하면 그 자리에 이웃 보간색 스톱, × 는 고른 스톱을 지운다(최소 2).
     ★저장은 매번 «지금 값에서 다시 읽어» 쓴다 — 네 칸이 같은 한 줄(dataset.bgMesh)을 공유한다(아래 onApply 머리말과 같은 까닭).
     ★기록: 끌기 한 번·추가·삭제 = ⌘Z 한 걸음(움직이지 않은 클릭은 기록 0 — 피커 썸과 같은 규칙). */
  const _meshSel = {};   // 모서리 → 고른 스톱 번호(위치 오름차순 기준)
  const _meshWrite = (corners) => { sec.dataset.bgMesh = meshSpecOfCorners(corners); _applySectionBg(sec); window.showMeshCorners?.(sec); };
  const _meshLerpHex = (h1, h2, t) => '#' + [1, 3, 5].map((o) => _hex2(Math.round(parseInt(h1.slice(o, o + 2), 16) * (1 - t) + parseInt(h2.slice(o, o + 2), 16) * t))).join('');
  const _meshField = (k, st) => {
    if (!st) return;
    const picker = document.getElementById(`sec-mesh-${k}-color`);
    const hexEl = document.getElementById(`sec-mesh-${k}-hex`);
    const alphaEl = document.getElementById(`sec-mesh-${k}-alpha`);
    if (picker) picker.value = st.color;
    if (hexEl) hexEl.value = st.color.slice(1).toUpperCase();
    if (alphaEl) alphaEl.value = String(Math.round(_meshAlpha(st.opacity) * 100));
    const sw = picker?.closest('.prop-color-swatch');
    if (sw) sw.style.background = st.color;
  };
  const _meshRenderBar = (k, i) => {
    const bar = document.getElementById(`sec-mesh-${k}-bar`);
    const corners = meshCornersOf(sec.dataset.bgMesh);
    if (!bar || !corners) return;
    const st = corners[i];
    const sel = Math.max(0, Math.min(st.length - 1, _meshSel[k] | 0));
    _meshSel[k] = sel;
    bar.querySelector('.goya-cp-gradient-fill').style.background = 'linear-gradient(90deg, ' + st.map(_meshStopCss).join(', ') + ')';
    bar.querySelectorAll('.goya-cp-grad-thumb').forEach((t) => t.remove());
    st.forEach((stop, j) => {
      const t = document.createElement('div');
      t.className = 'goya-cp-grad-thumb' + (j === sel ? ' is-active' : '');
      t.style.left = _meshPct(stop.pct) + '%';
      t.style.background = stop.color;
      t.title = _meshPct(stop.pct) + '%';
      t.dataset.stopIdx = String(j);
      t.addEventListener('mousedown', (e) => {
        e.preventDefault(); e.stopPropagation();
        _meshSel[k] = j;
        const work = meshCornersOf(sec.dataset.bgMesh);
        if (!work) return;
        const me = work[i][j];
        const p0 = me.pct;
        _meshRenderBar(k, i);
        _meshField(k, me);
        /* 끌기 한 번 = ⌘Z 한 걸음 — 시작 표본은 첫 움직임의 arm(), 끝 표본은 onUp 의 pushHistory(js/CLAUDE.md 「드래그는 양쪽 끝」) */
        const _hist = window.beginDragHistory?.('메시 스톱 위치');
        const x0 = e.clientX;
        let armed = false;
        const onMove = (ev) => {
          if (!armed) {
            if (Math.abs(ev.clientX - x0) < 2) return;
            armed = true;
            _hist?.arm(ev.clientX - x0, 0);
          }
          const r = bar.getBoundingClientRect();
          me.pct = _meshPct(((ev.clientX - r.left) / (r.width || 1)) * 100);
          _meshWrite(work);
          bar.querySelector(`.goya-cp-grad-thumb[data-stop-idx="${j}"]`)?.style.setProperty('left', me.pct + '%');
          bar.querySelector('.goya-cp-gradient-fill').style.background = 'linear-gradient(90deg, ' + work[i].slice().sort((x, y) => x.pct - y.pct).map(_meshStopCss).join(', ') + ')';
        };
        const onUp = () => {
          window.removeEventListener('mousemove', onMove);
          window.removeEventListener('mouseup', onUp);
          const now = meshCornersOf(sec.dataset.bgMesh);
          if (now) _meshSel[k] = Math.max(0, now[i].findIndex((x) => x.pct === me.pct && x.color === me.color && _meshAlpha(x.opacity) === _meshAlpha(me.opacity)));
          _meshRenderBar(k, i);
          if (armed && me.pct !== p0) pushHistory('메시 스톱 위치');
        };
        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onUp);
      });
      bar.appendChild(t);
    });
    const del = document.getElementById(`sec-mesh-${k}-del`);
    if (del) { del.disabled = st.length <= 2; del.title = del.disabled ? _fr("Can't remove — a gradient needs at least two stops", '스톱이 둘뿐이라 못 뺀다') : _fr('Remove', '삭제'); }
  };
  MESH_CORNERS.forEach((k, i) => {
    const bar = document.getElementById(`sec-mesh-${k}-bar`);
    if (!bar) return;
    _meshSel[k] = 0;
    _meshRenderBar(k, i);
    bar.addEventListener('dblclick', (e) => {
      if (e.target.closest('.goya-cp-grad-thumb')) return;
      const corners = meshCornersOf(sec.dataset.bgMesh);
      if (!corners) return;
      const r = bar.getBoundingClientRect();
      const pct = _meshPct(((e.clientX - r.left) / (r.width || 1)) * 100);
      const st = corners[i];
      /* 이웃 둘을 보간한 색·투명도(피커 바 dblclick 과 같은 식) — 범위 밖이면 가까운 끝 스톱 */
      let color = st[0].color, opacity = st[0].opacity;
      if (pct >= st[st.length - 1].pct) ({ color, opacity } = st[st.length - 1]);
      for (let q = 0; q < st.length - 1; q++) {
        if (pct >= st[q].pct && pct <= st[q + 1].pct) {
          const span = st[q + 1].pct - st[q].pct;
          const t = span > 1e-6 ? (pct - st[q].pct) / span : 0;
          color = _meshLerpHex(st[q].color, st[q + 1].color, t);
          opacity = _meshAlpha(st[q].opacity + (st[q + 1].opacity - st[q].opacity) * t);
          break;
        }
      }
      const added = { color, pct, opacity };
      st.push(added);
      st.sort((x, y) => x.pct - y.pct);
      _meshSel[k] = st.indexOf(added);
      _meshWrite(corners);
      _meshRenderBar(k, i);
      _meshField(k, added);
      pushHistory();
    });
    document.getElementById(`sec-mesh-${k}-del`)?.addEventListener('click', () => {
      const corners = meshCornersOf(sec.dataset.bgMesh);
      if (!corners || corners[i].length <= 2) return;
      corners[i].splice(_meshSel[k] | 0, 1);
      _meshSel[k] = Math.min(_meshSel[k] | 0, corners[i].length - 1);
      _meshWrite(corners);
      _meshRenderBar(k, i);
      _meshField(k, corners[i][_meshSel[k]]);
      pushHistory();
    });
  });
  MESH_CORNERS.forEach((k, i) => {
    wireColorField(`sec-mesh-${k}`, {
      onApply: (c) => {
        /* ★지금 값에서 ★다시 읽는다 — ⛔패널 그릴 때의 `meshCols` 를 ★닫아 쓰면 ★다른 모서리의
           ★먼저 고친 값을 ★되돌린다(★네 칸이 ★같은 한 줄을 공유한다).
           ★1013t2E2ⓑ2 — 이 칸은 그 모서리의 «고른 스톱»을 고친다(기본 = 첫 스톱 = 예전의 «모서리 색»).
             옛 꼴(두 스톱 · 바깥이 같은 색 알파 0)인 채 첫 스톱 색만 바꾸면 바깥 스톱도 같은 색으로 따라간다
             = 예전 동작 그대로(저장도 `#rrggbb` 한 칸 그대로). 투명도 칸도 그 스톱의 투명도다. */
        const corners = meshCornersOf(sec.dataset.bgMesh);
        if (!corners) return;
        const m = /^#([0-9a-f]{6})$/i.exec(c) || null;
        const r = m ? null : /^rgba?\((\d{1,3}),\s*(\d{1,3}),\s*(\d{1,3})(?:,\s*([\d.]+))?\)$/i.exec(String(c));
        if (!m && !r) return;
        const color = m ? '#' + m[1].toLowerCase() : '#' + _hex2(+r[1]) + _hex2(+r[2]) + _hex2(+r[3]);
        /* hex 만 오면(색·hex 칸) 투명도는 «그 칸에 지금 보이는 값»이다 — 고른 스톱을 바꾸면 _meshField 가 그 칸을
           그 스톱의 투명도로 채운다(색 칸이 기억하는 첫 값이 아니라). */
        const aIn = parseFloat(document.getElementById(`sec-mesh-${k}-alpha`)?.value);
        const opacity = m ? (Number.isFinite(aIn) ? _meshAlpha(aIn / 100) : 1) : (r[4] == null ? 1 : _meshAlpha(r[4]));
        const st = corners[i];
        const j = Math.max(0, Math.min(st.length - 1, _meshSel[k] | 0));
        const legacy = _meshCornerToken(st) === st[0].color;
        st[j].color = color;
        st[j].opacity = opacity;
        if (legacy && j === 0 && opacity === 1) st[1].color = color;
        _meshWrite(corners);
        _meshRenderBar(k, i);
      },
      onCommit: () => pushHistory(),
    });
  });

  /* ★t3-09 노트 무늬 — 켜기/끄기·종류는 패널을 다시 그린다(칸·이름이 바뀐다) · 수·색은 제자리(피커가 안 닫히게 — 메시와 같은 까닭).
     ★매번 «지금 값»에서 다시 읽어 쓴다(칸 넷이 dataset.bgNote 한 줄을 공유한다). 끌기는 change 에서 ⌘Z 한 걸음. */
  const _noteWrite = (patch) => {
    const cur = noteParse(sec.dataset.bgNote);
    if (!cur) return;
    sec.dataset.bgNote = noteSpecOf({ ...cur, ...patch });
    _applySectionBg(sec);
  };
  document.getElementById('sec-bg-note')?.addEventListener('click', () => {
    if (noteParse(sec.dataset.bgNote)) delete sec.dataset.bgNote;
    else { sec.dataset.bgNote = NOTE_DEFAULT; delete sec.dataset.bgMesh; delete sec.dataset.bgMeshGeo; }
    _applySectionBg(sec);
    _syncSecGradLine(sec);
    pushHistory();
    showSectionProperties(sec);
  });
  document.getElementById('sec-note-kind')?.addEventListener('change', (e) => {
    _noteWrite({ kind: e.target.value });
    pushHistory();
    showSectionProperties(sec);
  });
  /* std128-w6 — 슬라이더 걷음 · 표준 슬롯 배선(input = 그림 · change = 잘라 그림 + pushHistory 한 번 · 라벨 끌기) */
  ['gap', 'width', 'opacity'].forEach((key) => {
    const [min, max] = NOTE_RANGE[key];
    wireLayoutSection({ w: { numberId: `sec-note-${key}-number`, min, max, apply: (v) => _noteWrite({ [key]: v }) }, commit: () => pushHistory() });
  });
  wireColorField('sec-note', {
    onApply: (c) => {
      const m = /^#([0-9a-f]{6})$/i.exec(c);
      const r = m ? null : /^rgba?\((\d{1,3}),\s*(\d{1,3}),\s*(\d{1,3})/i.exec(String(c));
      if (!m && !r) return;
      _noteWrite({ color: m ? '#' + m[1] : '#' + _hex2(+r[1]) + _hex2(+r[2]) + _hex2(+r[3]) });   /* 투명도는 «투명도» 칸이 주인 */
    },
    onCommit: () => pushHistory(),
  });

  /* ★1013t2E1 — 고르면(패널이 서면) 배경 그라데이션의 캔버스 바를 띄운다(배너02 showBanner02Properties 끝 두 줄과 같은 자리 · 같은 일) */
  _syncSecGradLine(sec);

  /* ★16:42 ⑫(현빈 QA · 261126) — 섹션 너비 = 읽기 전용 꼴: 회색(css/editor-props.css aria-readonly 칸) · 누르면 까닭(토스트) · 머물면 같은 글(title). 칸은 _layout-section 부품 그대로(readonly) */
  { const wIn = document.getElementById('sec-width-value'), box = wIn?.closest('.prop-icon-input');
    if (box) { box.title = SEC_W_WHY(); box.addEventListener('click', () => window.showToast?.(SEC_W_WHY())); } }
  // 배경 이미지 이벤트
  const bgImgBtn    = document.getElementById('sec-bg-img-btn');
  const bgImgInput  = document.getElementById('sec-bg-img-input');
  const bgSizeEl    = document.getElementById('sec-bg-size');
  const bgImgRemove = document.getElementById('sec-bg-img-remove');
  /* C2 역방향 — ⛔style.backgroundImage 로 읽지 마라: lazy 로 내려간 섹션은 'none' 이다(io/lazy-sections.js).
     정본 dataset.bgImg 를 보낸다. 스크래치는 캔버스 히스토리 밖이라 기록 없음(우클릭 「스크래치로 보내기」와 같다). */
  document.getElementById('sec-bg-to-scratch')?.addEventListener('click', async () => {
    const src = sec.dataset.bgImg;
    if (!src) { window.showToast?.('⚠️ 배경 이미지가 없습니다'); return; }
    try {
      await window._scratchAddAndSave?.(src, 40, 40, 400);
      window.showToast?.('📋 배경 이미지를 스크래치로 보냈어요 (배경은 그대로)');
    } catch (err) {
      window.showToast?.('❌ 실패: ' + (err?.message || err));
    }
  });
  const bgPosBtnEl  = document.getElementById('sec-bg-pos-btn');
  // 「배경이미지 편집」(2026-10-10 현빈 지시로 ★이름 변경 · 옛 이름 「위치 편집」)
  //   = 에셋 더블클릭 편집기를 섹션 배경에 붙인 모드(토글).
  // ★★2026-10-10 (현빈 ③) — ★이 줄이 ★거짓이 되었다. ⛔지우지 않고 ★다시 적는다:
  //   ★옛 `enterBgPosDragMode`(%-기반 ★위치만 · ★크기 축 없음)는 ★프레임 쪽에 ★★더 이상 ★안 쓰인다.
  //   ★프레임도 ★이제 ★같은 본문을 탄다 — `window.enterFrameBgEditMode` (`js/image-handling.js`).
  if (bgPosBtnEl) bgPosBtnEl.addEventListener('click', () => {
    if (sec._secBgEditing) window.exitSectionBgEditMode?.(sec);
    else                   window.enterSectionBgEditMode?.(sec);
  });

  if (bgImgBtn && bgImgInput) {
    bgImgBtn.addEventListener('click', () => bgImgInput.click());
    bgImgInput.addEventListener('change', () => {
      const file = bgImgInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async (e) => {
        const dataUrl = await window.grdAssetSrcFor(sec, e.target.result); if (!dataUrl) return; /* BIG-IMAGE-INSERT-RENDERER-OOM-01 — data URL 이면 표본마다 그림이 실린다. 칸 입구와 같은 몸통 · 저장 실패면 data URL. */
        window.pushHistory?.('섹션 배경 이미지');
        sec.dataset.bgImg = dataUrl;
        sec.dataset.bgSize = 'cover';
        delete sec.dataset.bgImgEmpty;   // ★진짜 그림이 오면 «자리표시»는 물러난다
        _applySectionBg(sec);
        /* ★[R1-업로드 · 2026-09-22] «끝 표본» — 바로 위 pushHistory 는 push-before 다(찍고 «나서» 바꾼다).
           ⚠️정정(2026-09-22): 이 자리를 한때 「찍고 → 비동기로 반영」(js/image-handling.js 꼴)으로
             분류했는데 «틀렸다» — 그 pushHistory 는 FileReader.onload «안»에 있어서 적용과 같은
             동기 구간이다. 곧 평범한 push-before 고, 고쳐야 하는 까닭도 평범한 그것이다:
           앞 동작이 push-after 였으면 이 push-before 가 꼭대기와 «같은 상태»를 찍어
           js/history.js 의 무변화 차단에 먹힌다 ⇒ 「업로드의 결과」가 스택에 한 번도 안 남는다.
           그러면 업로드 뒤에 편집이 하나만 더 와도 ⌘Z 한 번이 둘을 같이 먹는다.
           ⇒ 반영이 «끝난» 여기서 한 번 더 찍는다. ⛔옮기기가 아니라 더하기다.
           ★같은 «규칙»의 선례: js/image-handling.js · js/props/asset-video-trim.js (③).
             (규칙은 같다 — 「모든 동작이 끝 표본을 남긴다」. 기전이 같다는 뜻은 아니다.) */
        window.pushHistory?.('섹션 배경 이미지 적용');
        window.scheduleAutoSave?.();
        showSectionProperties(sec);
      };
      reader.readAsDataURL(file);
    });
  }
  /* 체크 배경 [라이트 | 다크](PRS-04) — 누르면 그 톤으로 켬 · 켜진 쪽을 다시 누르면 끔. 쓰는 키 = 옛 두 문(bgImgEmpty · checkerTone) 그대로 ·
     ⛔checkerTone 을 끌 때 같이 지우지 않는 규약은 옛 단추와 같다(다시 켜면 «라이트/다크»가 그 단추로 정해지니 남아도 무해) */
  let _chkQuiet = false;   // 409① 고르개 칩이 부를 때 = 패널 다시 그리지 않음(254 — 고르개 칸이 떨어지지 않게) · _chk 꼴은 그대로(prop-push-after 앵커)
  const _chk = (dark) => {
    const on = sec.dataset.bgImgEmpty === '1', curDark = sec.dataset.checkerTone === 'dark';
    const turnOff = on && curDark === dark;
    if (turnOff) delete sec.dataset.bgImgEmpty;
    else { sec.dataset.bgImgEmpty = '1'; if (dark) sec.dataset.checkerTone = 'dark'; else delete sec.dataset.checkerTone; }
    _applySectionBg(sec);
    syncSectionCheckerTextTone(sec);   /* T6 — 섹션 안 글자 밝기(옛 톤 라디오가 부르던 그 한 자리) */
    window.pushHistory?.(turnOff ? '섹션 체크 배경 끄기' : (dark ? '섹션 체크 배경 다크' : '섹션 체크 배경 라이트'));
    window.scheduleAutoSave?.();
    if (_chkQuiet) _chkSync(); else showSectionProperties(sec);
  };
  /* 409① 패널 [라이트 | 다크] 단추 · 고르개 칸 톤 표식을 지금 키로 맞춤(다시 그리기 없이) */
  function _chkSync() {
    const on = sec.dataset.bgImgEmpty === '1', tone = on ? (sec.dataset.checkerTone === 'dark' ? 'dark' : 'light') : '';
    for (const t of ['light', 'dark']) { const b = document.getElementById('sec-bg-chk-' + t); if (b) { b.classList.toggle('active', tone === t); b.setAttribute('aria-pressed', String(tone === t)); } }
    const ci = document.getElementById('sec-bg-color'); if (ci) ci.dataset.cpImageTone = tone;
    const tb = document.getElementById('sec-checker-tone-on'); if (tb) { tb.classList.toggle('active', tone === 'dark'); tb.setAttribute('aria-pressed', String(tone === 'dark')); }   // #194
  }
  document.getElementById('sec-bg-chk-light')?.addEventListener('click', () => _chk(false));
  document.getElementById('sec-bg-img-empty')?.addEventListener('click', () => _chk(sec.dataset.checkerTone === 'dark'));   // #394 체커 줄 Show/Hide = 지금 톤 그대로(켜진 채 = 끔·톤 둠 · 꺼진 채 = 그 톤으로 켬 · 프레임 ss-bg-img-empty 꼴) · 12777 R8 라이트 갈래 그대로
  document.getElementById('sec-bg-chk-dark')?.addEventListener('click', () => _chk(true));
  /* #194 톤 엔드슬롯 — 체커 켬 = _chk 다크↔라이트(글 톤 같이) · 꺼진 채 = 톤 키만(체커 안 켬 · 프레임 ss-checker-tone-on 꼴 · 네갭·탑 판) */
  document.getElementById('sec-checker-tone-on')?.addEventListener('click', () => {
    const dark = sec.dataset.checkerTone !== 'dark';
    if (sec.dataset.bgImgEmpty === '1') { _chk(dark); return; }
    if (dark) sec.dataset.checkerTone = 'dark'; else delete sec.dataset.checkerTone;
    _chkSync();
    window.pushHistory?.(dark ? '섹션 체커 어둡게' : '섹션 체커 밝게');
    window.scheduleAutoSave?.();
  });
  /* 파티클 세그먼트(켜짐) → 카드 머리의 끄기(#sec-fxpart-toggle · wireSecParticles 의 off) 그대로 */
  document.getElementById('sec-fxpart-seg')?.addEventListener('click', () => document.getElementById('sec-fxpart-toggle')?.click());
  document.getElementById('sec-fx-select')?.addEventListener('change', (e) => {
    const want = e.target.value, bs = [...document.querySelectorAll('#sec-fx-seg .prop-type-btn')].map((b) => [b, b.getAttribute('aria-pressed') === 'true']);
    bs.forEach(([b, on]) => { if (on && b.id !== want) b.click(); });
    bs.forEach(([b, on]) => { if (!on && b.id === want) b.click(); });
  });
  if (bgSizeEl) {
    bgSizeEl.addEventListener('change', () => {
      sec.dataset.bgSize = bgSizeEl.value; delete sec.dataset.bgRepeat;   // #374 — Size 고르기 = 옛 꼴(반복 없음)
      // 키워드 사이즈로 되돌리면 px 위치는 의미가 달라진다 → 중앙으로 리셋
      if (!/px/.test(bgSizeEl.value)) delete sec.dataset.bgPos;
      _applySectionBg(sec);
      window.pushHistory?.('섹션 배경 크기');
      window.scheduleAutoSave?.();
    });
  }
  if (bgImgRemove) {
    bgImgRemove.addEventListener('click', () => {
      delete sec.dataset.bgImg;
      delete sec.dataset.bgSize; delete sec.dataset.bgRepeat;
      delete sec.dataset.bgPos;
      _applySectionBg(sec);
      window.pushHistory?.('섹션 배경 이미지 제거');
      window.scheduleAutoSave?.();
      showSectionProperties(sec);
    });
  }

  /* ★파티클 배선 — 그리개(위 Background 절의 한 줄)와 ★한 쌍이다. ⛔둘 중 하나만 옮기지 마라.
     ★다시 그리기로 showSectionProperties 를 넘긴다 — 켜기·프리셋·모양은 ★칸의 «꼴»을 바꾼다. */
  window.wireSecParticles?.(sec, () => showSectionProperties(sec));

  // Preset 드롭다운 이벤트
  const presetSelect = document.getElementById('sec-preset');
  if (presetSelect) {
    presetSelect.addEventListener('change', () => {
      applyPreset(sec, presetSelect.value);
      showSectionProperties(sec);
    });
  }

  // 텍스트 컬러 이벤트
  _wireTxtColors();

  // 일괄 정렬
  ['left','center','right'].forEach(align => {
    const btn = document.getElementById(`sec-align-${align}`);
    if (!btn) return;
    btn.addEventListener('click', () => {
      /* ★대상은 «누를 때» 다시 센다. 예전엔 패널을 그릴 때 한 번 모아 뒀는데,
         패널을 연 뒤 블록을 더 넣으면 그 블록은 영영 안 움직였다(낡은 목록). */
      /* ★범위T 308(지디 287 정본 «정렬 사슬 = 직계만») — 사슬 켬이어도 글은 섹션 «직계»만(글 틀 text-frame 말고 다른 프레임 안 글 = 안 따라감) · 블럭 정렬(비글)은 옛 그대로 · 모으기(collectBulkAlignTargets)는 손 0 */
      const directText = (el) => !sec.contains(el.parentElement?.closest('.frame-block:not([data-text-frame])') || null);
      collectBulkAlignTargets(sec).filter(el => !el.classList.contains('text-block') || (ALIGN_TEXT_CHAIN.on && directText(el))).forEach(el => alignFlowBlock(el, align));   // 0.9.14.1 사슬 끔 = 글 블럭 글자 정렬 그대로 · 켬 = 옛 그대로
      propPanel.querySelectorAll('#sec-align-left,#sec-align-center,#sec-align-right')
        .forEach(b => b.classList.toggle('active', b === btn));
      window.pushHistory?.('섹션 일괄 정렬');   // 한 번만 — ⌘Z 한 방에 되돌아간다
      window.scheduleAutoSave?.();
    });
  });

  // (메모 textarea 핸들러 제거됨 — 메모 UI는 prop 패널이 아닌 섹션 툴바 📝 popover(section-memo.js)로 일원화.
  //  과거 #sec-memo 블록은 패널에 해당 HTML이 없어 항상 null이던 dead-code였음.)

  // 내보내기 / 템플릿 저장
  _bindSectionExport(sec);
  _bindSectionTemplate(sec);
  _bindSectionPin(sec);

  // 이스터에그: badge 섹션이면 전용 컨트롤 추가
  window.enhanceBadgePropPanel?.(sec);
}

/* ⑦ 섹션 높이 핀 — 📌 토글 · 전체 보기 · 핀 해제 (모델·규칙은 js/section-pin.js 한 곳) */
function _bindSectionPin(sec) {
  /* 표준 Layout 크기 줄 칸에 옛 표식 — section-height.js(cell.dataset.secId) · section-pin.js refreshPanel(btn.dataset.secId) · 빈 값 커밋 가드(data-empty) */
  const _hv = document.getElementById('sec-height-value'), _pb = document.getElementById('sec-pin-btn');
  if (_hv) { _hv.dataset.secId = sec.id || ''; _hv.placeholder = '—'; _hv.dataset.empty = 'invalid'; }
  if (_pb) _pb.dataset.secId = sec.id || '';
  wireNumberScrub(document.getElementById('sec-height-value-scrub'), _hv, { min: 1, max: 5000 });   // 325 상한 5000(section-pin MAX_H) · 끌기 = 놓을 때 change 한 번 → 아래 setHeight(핀)
  const P = window.sectionPin;
  if (!P) return;
  document.getElementById('sec-pin-btn')?.addEventListener('click', () => { P.isPinned(sec) ? P.unpin(sec) : P.pin(sec); P.refreshPanel(sec); });
  document.getElementById('sec-pin-peek-btn')?.addEventListener('click', () => { P.peek(sec, !sec.classList.contains(P.PEEK)); P.refreshPanel(sec); });
  document.getElementById('sec-pin-off-btn')?.addEventListener('click', () => { P.unpin(sec); P.refreshPanel(sec); });
  /* 숫자칸 — change(blur·Enter·스핀) 로 확정 · Esc 는 되돌린다 · 범위로 깎인 수를 칸에 바로 보인다(포커스 중엔 section-height.js 가 안 덮는다) */
  const hIn = document.getElementById('sec-height-value');
  const curH = () => String(window.measureSectionHeight?.(sec) ?? '');
  let cancelled = false;   // Esc 의 blur 가 일으키는 change 는 버린다(안 버리면 꺼진 섹션이 «지금 높이»로 핀된다)
  hIn?.addEventListener('change', () => {
    if (cancelled) return;
    const h = hIn.value ? P.setHeight(sec, hIn.value) : null;   // 빈 값은 커밋 가드가 되돌린다(data-empty="invalid") — 여긴 안전망
    hIn.value = h == null ? curH() : String(h);
    P.refreshPanel(sec);
  });
  hIn?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); hIn.blur(); }
    else if (e.key === 'Escape') { cancelled = true; hIn.value = curH(); hIn.blur(); cancelled = false; }
  });
  P.refreshPanel(sec);
}

/* 섹션 내보내기 이벤트 바인딩 — showSectionProperties에서 분리 */
function _bindSectionExport(sec) {
  const secExportBtn = document.getElementById('sec-export-btn');
  if (!secExportBtn) return;
  /* ★t13C-03 — 썸네일 섹션은 1280 (유튜브) · JPG 가 기본(현빈 Q3 권장안 · 2MB 한도) */
  if (sec.dataset.thumb === 'youtube') {
    document.getElementById('sec-export-width').value = '1280';
    document.getElementById('sec-export-format').value = 'jpg';
  }
  document.getElementById('sec-yt-preview-btn')?.addEventListener('click', () => window.openYtThumbPreview?.(sec));
  secExportBtn.addEventListener('click', async () => {
    const fmt = document.getElementById('sec-export-format').value;
    const w   = parseInt(document.getElementById('sec-export-width').value) || 860;
    secExportBtn.disabled = true;
    // GIF 애니메이션은 frame 캡처 + 인코딩으로 시간이 오래 걸림 → 안내문 분리
    secExportBtn.textContent = isAnimFormat(fmt) ? _fr('Creating GIF...', 'GIF 생성 중...') : _fr('Exporting...', '내보내는 중...');
    /* ★한 섹션이어도 «스피너»를 띄운다 — 버튼 글자만 바뀌면 어디까지 왔는지도, 멈춘 건지도 모른다.
     * 전체 내보내기와 «같은 창»을 쓴다(현빈: 스피너가 돌다가 끝나면 결과). 검사까지 하므로 체감이 2배다. */
    window.showExportProgress?.(1, { format: fmt, width: w });
    window.stepExportProgress?.(1, 1, sec._name || sec.dataset?.name || '');
    try {
      const r = await window.exportSection(sec, fmt, w);
      // 단일 섹션 — «같으면» 토스트 한 줄, 그 외엔 결과 모달(전체 내보내기와 같은 창).
      window.showExportResultOne?.(r, { format: fmt, width: w });
    } finally {
      window.closeExportProgress?.();   // ★결과 모달이 스스로 닫지만, 토스트 경로·예외에서도 남지 않게
      secExportBtn.disabled = false;
      secExportBtn.textContent = 'Export this section';
    }
  });
}

/* 섹션 템플릿 저장 이벤트 바인딩 — showSectionProperties에서 분리 */
/* ★역할별 «추천 태그» 칩 — 현빈 2026-09-28.
 *   「지금처럼 타이핑 할수도 있지만 어떤걸 선택하느냐에 따라서 밑에 태그추천이 뜨게」
 * ⛔칩은 «보조»다: 입력칸은 자유 그대로고, 칩에 없는 태그도 그대로 저장된다.
 * ★명부는 js/panels/template-roles.js 하나다 — 여기에 태그를 «또» 적지 않는다. */
function _tplRenderTagRecos() {
  const box = document.getElementById('sec-tpl-tag-recos');
  const sel = document.getElementById('sec-tpl-cat');
  const inp = document.getElementById('sec-tpl-tags');
  if (!box || !sel) return;
  const tags = (window.tplRoleTags ? window.tplRoleTags(sel.value) : []) || [];
  if (!tags.length) { box.innerHTML = ''; return; }
  /* 이미 넣은 태그는 «눌린 꼴»로 — 두 번 더해지는 걸 눈으로 막는다. */
  const have = new Set(String(inp?.value || '').split(',').map(t => t.trim()).filter(Boolean));
  box.innerHTML = (window.dstdApply?.FAMILY?.frame ? '' : `<div class="tpl-reco-label">${_fr('Suggested tags', '추천 태그')}</div>`)   // 켬 = 카탈로그 줄 이름표(tpl-tag-recos)가 섬 → 앱 이름표 안 그림(두 번 보임 막음 · 대성 bc1a9b60) · 끔 = 옛 바이트
    + tags.map(t => `<button type="button" class="tpl-reco-chip${have.has(t) ? ' on' : ''}" data-tag="${t}">${t}</button>`).join('');
}
function _tplBindTagRecos() {
  const box = document.getElementById('sec-tpl-tag-recos');
  const sel = document.getElementById('sec-tpl-cat');
  const inp = document.getElementById('sec-tpl-tags');
  if (!box || !sel || !inp) return;
  sel.addEventListener('change', _tplRenderTagRecos);
  inp.addEventListener('input', _tplRenderTagRecos);
  box.addEventListener('click', (e) => {
    const chip = e.target.closest('.tpl-reco-chip');
    if (!chip) return;
    e.preventDefault();
    const tag = chip.dataset.tag;
    const cur = String(inp.value || '').split(',').map(t => t.trim()).filter(Boolean);
    const at = cur.indexOf(tag);
    if (at >= 0) cur.splice(at, 1);      // 한 번 더 누르면 뺀다(토글)
    else cur.push(tag);
    inp.value = cur.join(', ');
    _tplRenderTagRecos();
  });
  _tplRenderTagRecos();                   // 첫 그림
}

function _bindSectionTemplate(sec) {
  const tplFolderSel = document.getElementById('sec-tpl-folder');
  const tplFolderNew = document.getElementById('sec-tpl-folder-new');
  if (tplFolderSel && tplFolderNew) {
    tplFolderSel.addEventListener('change', () => {
      tplFolderNew.style.display = tplFolderSel.value === '__new__' ? 'block' : 'none';
    });
  }

  _tplBindTagRecos();

  const tplSaveBtn = document.getElementById('sec-tpl-save-btn');
  if (!tplSaveBtn) return;
  tplSaveBtn.addEventListener('click', () => {
    const name = document.getElementById('sec-tpl-name').value.trim();
    if (!name) { document.getElementById('sec-tpl-name').focus(); return; }
    const category = document.getElementById('sec-tpl-cat').value;
    let folder = tplFolderSel ? tplFolderSel.value : '기타';
    if (folder === '__new__') {
      folder = (tplFolderNew ? tplFolderNew.value.trim() : '') || '기타';
    }
    const tagsRaw = document.getElementById('sec-tpl-tags')?.value || '';
    const tags = tagsRaw.split(',').map(t => t.trim()).filter(Boolean);
    window.saveAsTemplate?.(sec, name, folder, category, tags);
    document.getElementById('sec-tpl-name').value = '';
    const tagsEl = document.getElementById('sec-tpl-tags');
    if (tagsEl) tagsEl.value = '';
    tplSaveBtn.textContent = _fr('Saved ✓', '저장됨 ✓');
    tplSaveBtn.disabled = true;
    setTimeout(() => {
      if (tplSaveBtn) { tplSaveBtn.textContent = _fr('Save as template', '템플릿으로 저장'); tplSaveBtn.disabled = false; }
    }, 1500);
  });
}

/* ★1013t2E1 — 섹션 배경 그라데이션의 캔버스 바(js/gradient-line-overlay.js · 어댑터 = gradient-model.js section-block).
   그라데이션이면 띄우고(배너02·비교·도형과 같은 showGradientLine + bindGradientLinePicker 두 줄), 아니면 거둔다
   (단색·메시로 바꾼 뒤 옛 바가 남으면 «끌어도 안 바뀌는» 바가 된다 — prop-shape.js 가 같은 이유로 hideGradientLine 을 부른다). */
let _applyingSecGradExternal = false;
function _syncSecGradLine(sec) {
  if (window.getGradientTarget?.(sec)) {
    window.showGradientLine?.(sec);
    window.bindGradientLinePicker?.(sec, document.getElementById('sec-bg-color'));
  } else {
    window.hideGradientLine?.(sec);
  }
  window.showMeshCorners?.(sec);   // ★t4-03 — 메시면 캔버스 모서리 점(아니면 스스로 거둔다)
}
/* 캔버스에서 바를 끌면(source==='canvas') 패널 스와치만 따라간다 — 쓰기·칠하기는 어댑터 set() 이 이미 했다(배너02 와 같은 규약). */
document.addEventListener('gradient-line:change', (e) => {
  if (e.detail?.source !== 'canvas') return;
  const sec = e.target?.closest?.('.section-block');
  if (!sec || e.target !== sec || !e.detail?.css) return;
  _applyingSecGradExternal = true;
  try {
    const sw = document.getElementById('sec-bg-color')?.closest('.prop-color-swatch');
    if (sw) sw.style.background = e.detail.css;
  } finally { _applyingSecGradExternal = false; }
});

/* 블록이 선택된 상태에서 소속 섹션만 하이라이트 (deselectAll 없이) */
function syncSection(sec) {
  document.querySelectorAll('.section-block').forEach(s => s.classList.remove('selected'));
  sec.classList.add('selected');
  window.syncLayerActive(sec);
}

export { applyPreset, setRpIdBadge, showSectionProperties, syncSection };

window.applyPreset           = applyPreset;
window.setRpIdBadge          = setRpIdBadge;
window.showSectionProperties = showSectionProperties;
window.applySectionBg = _applySectionBg;   // image-handling.js(섹션 배경이미지 편집) 커밋용
window.syncSection           = syncSection;
