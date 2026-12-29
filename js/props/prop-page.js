/* ═══════════════════════════════════
   PROPERTIES PANEL
═══════════════════════════════════ */
import { propPanel, canvasEl, state } from '../globals.js';   /* ★canvasWrap 은 뺐다 — 깔때기(applyCanvasBackground)만 쓰므로 «바인딩 자체»를 없앤다(직접 대입 재유입 방지) */
import { exportFormatOptionsHTML } from '../io/export-formats.js';   /* ★t6-01 — 꼴 명부 정본 한 자리 */
import { renderPanel, sec } from './_panel-frame.js';
import { checkHTML, blockHeaderHTML } from './_helpers.js';
import { layoutPadSlotHTML, layoutGapSlotHTML, wireLayoutSection, LAY_ALL_ICON } from './_layout-section.js';   // 표준 Layout(L3 슬롯 · C3)
import { NOT_HIDDEN_VARIATION } from '../variation-visibility.js';   /* 숨긴 A/B 시안은 세지 않는다 — export-image.js exportableSections 와 같은 셈 */
import { applyCanvasBackground } from '../canvas-contrast.js';   /* 캔버스 배경은 «이 문 하나»로만 칠한다(검사 B1) */
import { wireHexText, parseHex6, formatHex6, alphaFromText, noticeAlphaText, colorFieldHTML, wireColorField } from './color-picker.js';
/* 색 코드 칸 배선은 «한 자리»에서만 온다(유닛 colorhex) */

/* ── 헬퍼: ab의 effective usePadx 결정 ──
   'true' / 'false' 명시 → 그 값 (개별 오버라이드)
   미설정 → 글로벌 디폴트(pageSettings.padXExcludesAsset)
*/
function getEffectiveUsePadx(ab) {
  if (ab.dataset.usePadx === 'true') return true;
  if (ab.dataset.usePadx === 'false') return false;
  return !!state.pageSettings.padXExcludesAsset;
}
window.getEffectiveUsePadx = getEffectiveUsePadx;

/* ── 패딩 비주얼(좌우 패딩 힌트) 켜짐 여부 — «단일 진실원» ──────────────
   그리는 쪽: css/editor-canvas.css `body.gdt-pad-on .section-inner::before`
   켜는 쪽:   js/props/prop-section.js `_showPadXHint`
   ⇒ 두 곳이 각자 localStorage 를 읽으면 «기본값»이 갈린다. 읽고 쓰는 문을 여기 하나로 둔다.

   ★기본은 «켜짐». 현빈이 시안을 보고 「이걸로 하자」고 한 것이 그 동작이다 —
     끄는 건 «빼는 선택»이지 기본이 아니다. ⇒ 키가 «없으면» true, «있으면» 그 값.
     ⛔`!!pref.on` 로 쓰지 마라(그리드는 기본 꺼짐이라 그게 맞지만 여기선 반대다).
   ★키는 GRID_KEY(gdt.gridGuide)와 «따로» 둔다 — 한 키에 섞으면 한쪽 저장이 다른 쪽을 지운다
     (같은 이유로 EXPORT_KEY 도 따로다).
   ⛔프로젝트에 저장하지 않는다 — 「보기」 설정이지 문서가 아니다(그리드와 같은 논리).
   ★모듈 최상위다 — 페이지 패널을 «한 번도 안 열어도» prop-section 이 읽을 수 있어야 한다. */
const PAD_HINT_KEY = 'gdt.padHint';
function readPadHintOn() {
  try {
    const raw = localStorage.getItem(PAD_HINT_KEY);
    if (raw === null) return true;                       // 키가 없다 = 아직 아무도 안 껐다 = 켜짐
    const o = JSON.parse(raw);
    return o && typeof o.on === 'boolean' ? o.on : true; // 깨진 값도 «켜짐»으로 — 기능이 사라지는 쪽보다 낫다
  } catch (_) { return true; }
}
function savePadHintOn(on) {
  try { localStorage.setItem(PAD_HINT_KEY, JSON.stringify({ on: !!on })); } catch (_) {}
}
window.readPadHintOn = readPadHintOn;
window.savePadHintOn = savePadHintOn;

/* ── 패딩 띠 인라인 변수의 «거두기» — ★쓸는 문을 «한 곳»에 ────────────────────
   ⛔좌우(prop-section.js _showPadXHint)·아래(_showPadBHint)·끔 라디오·세척이 각자
     변수 «이름 명부»를 적으면 ★네 벌이 된다 — 새 변수가 늘 때 한쪽만 고쳐진다
     (2026-10-07: --gdt-pad-b 를 더하며 실제로 그 네 자리가 드러났다).
   ★그래서 «이름»이 아니라 ★접두사로 쓴다. `--gdt-pad-` 로 시작하는 인라인 커스텀
     속성이면 ★어느 요소에 붙어 있든 걷는다 — 좌우는 .section-inner/.frame-block 에,
     아래는 ★.section-block 에 붙으므로 «요소 명부»도 같이 없어진다.
     (js/io/section-serialize.js 의 파생변수 세척이 쓰는 그 꼴 — 「블럭 종류도 묻지 않는다」.)
   ⚠️★사용자가 고른 «색»은 이 접두사에 ★들어가면 안 된다 — 그래서 이름이
     `--gdt-padhint-color` 다(⛔`--gdt-pad-color` 가 아니다). ★한 글자 차이라
     tests/unit/pad-hint.test.js 가 「색이 쓸기를 ★살아남나」를 ★따로 잰다.
   ⛔라이브 DOM 을 건드린다. 저장 경로(클론)의 몫은 section-serialize.js 가 ★따로 진다 —
     「거두기가 못 도는 창」을 막는 두 겹이다(그 파일 머리말). */
export const PAD_HINT_VAR_PREFIX = '--gdt-pad-';
export function sweepPadHintVars(root = document) {
  root.querySelectorAll('[style*="' + PAD_HINT_VAR_PREFIX + '"]').forEach(el => {
    const st = el.style;
    /* ★뒤에서 앞으로 — removeProperty 가 인덱스를 당기므로 앞에서 돌면 건너뛴다. */
    for (let i = st.length - 1; i >= 0; i--) {
      const name = st[i];
      if (name.startsWith(PAD_HINT_VAR_PREFIX)) st.removeProperty(name);
    }
  });
}
window.sweepPadHintVars = sweepPadHintVars;

/* ── 띠·그리드의 «색» — 사용자가 고른다 (2026-10-07 현빈 ②) ────────────────────
   > 「★패딩 조절할때 보이는 영역이 ★그리드 가이드와 ★색이 비슷해서 ★둘의 색을 구분해줘.
      ★틸계열이어야할까 패딩은? ★혹은 프로퍼티패널에서 ★컬러피커를 넣어서 ★사용자 선택가능하게 해줘.」
   ★키를 «또 따로» 둔다 — on/off 키(PAD_HINT_KEY·GRID_KEY)에 ⛔섞지 않는다.
     까닭은 그 두 키를 가른 까닭과 «같다»: savePadHintOn·saveGridPref 는 객체를 ★통째로
     덮어쓰므로, 색을 그 안에 넣으면 ★토글 한 번이 색을 지운다. ⇒ 축이 다르면 키도 다르다.
   ★기본값은 «지금 화면 그대로»다(핑크 10% · 빨강 10% — CSS 폴백과 같은 값).
     ⛔기본을 틸로 바꾸지 ★않았다: tests/dom/pad-hint.dom.spec.js D1(:129)이 색 ★문자열을,
       D11(:542 PINK_ON_BLUE)이 ★픽셀을 박아 놨다 — 기본을 바꾸면 그 둘이 빨강이다.
       바꿀 일이면 그 두 기대값을 «같이» 고치는 ★별건이다(2026-10-07 측정).
   ★알파는 .10 «고정»이다 — 이 기능은 「아래가 보이는 채로」 패딩을 가리키는 것이라,
     불투명해지면 D11 이 재는 「풀블리드 에셋 ★위에 얹힌다」가 뜻을 잃는다. 사용자는 ★색상만 고른다.
   ⛔프로젝트에 저장하지 않는다 — 「보기」 설정이다(위 PAD_HINT_KEY·GRID_KEY 와 같은 논리). */
const PAD_HINT_COLOR_KEY = 'gdt.padHintColor';
const GRID_COLOR_KEY     = 'gdt.gridColor';
/* ★패딩 띠 기본색 — ★정본은 ★CSS 다(css/editor-base.css :root `--gdt-padhint-hex`).
   ★왜 읽는가 — 같은 색이 CSS 와 JS 두 곳에 있으면 ★조용히 갈라진다(js/checker-tokens.js 머리말의 그 까닭).
   ⚠️아래 상수는 ★«읽기 실패 폴백»이고 ★사본이 아니다 — 그래서 ★tests/unit/pad-hint.test.js T16 이
     ★「CSS 토큰 == 이 폴백」을 ★견준다(T12 가 두 접두사를 견주는 것과 ★같은 꼴).
     ⛔이 둘이 갈리면 ★빨강이다. 고칠 때 ★둘을 같이 고쳐라. */
const PAD_HINT_HEX_TOKEN = '--gdt-padhint-hex';
const PAD_HINT_COLOR_FALLBACK = '#00d6ff';
function _cssTokenHex(name) {
  if (typeof document === 'undefined' || !document.documentElement || typeof getComputedStyle !== 'function') return null;
  try { return parseHex6(getComputedStyle(document.documentElement).getPropertyValue(name).trim()); } catch (_) { return null; }
}
const PAD_HINT_COLOR_DEFAULT = () => _cssTokenHex(PAD_HINT_HEX_TOKEN) || PAD_HINT_COLOR_FALLBACK;
const GRID_COLOR_DEFAULT     = '#ff0000';
const HINT_ALPHA = 0.1;   /* ★이 수가 곧 D1 이 기대하는 문자열의 끝자리(`…, 0.1)`)다 */

function _readColorPref(key, dflt) {
  try { return parseHex6(localStorage.getItem(key)) || dflt; } catch (_) { return dflt; }
}
function _saveColorPref(key, hex) {
  try { localStorage.setItem(key, parseHex6(hex) || ''); } catch (_) {}
}
export const readPadHintColor = () => _readColorPref(PAD_HINT_COLOR_KEY, PAD_HINT_COLOR_DEFAULT());
export const readGridColor    = () => _readColorPref(GRID_COLOR_KEY, GRID_COLOR_DEFAULT);
/* ★불투명도(현빈 QA 1642 ⑥ «색 코드 + 불투명도») — 키를 또 따로(색 키에 섞으면 색 저장이 투명도를 지운다 · 위 머리말 같은 까닭).
   ★키가 없으면 옛 고정값 HINT_ALPHA(10%) — 안 만진 사람의 화면은 한 픽셀도 안 바뀐다(D1·D11 기대 그대로). 0~100 정수. */
const PAD_HINT_ALPHA_KEY = 'gdt.padHintAlpha';
const GRID_ALPHA_KEY     = 'gdt.gridAlpha';
function _readAlphaPref(key) {
  try { const v = localStorage.getItem(key); const n = v == null ? null : alphaFromText(v); return n == null ? Math.round(HINT_ALPHA * 100) : n; } catch (_) { return Math.round(HINT_ALPHA * 100); }
}
function _saveAlphaPref(key, a) { try { localStorage.setItem(key, String(a)); } catch (_) {} }
export const readPadHintAlpha = () => _readAlphaPref(PAD_HINT_ALPHA_KEY);
export const readGridAlpha    = () => _readAlphaPref(GRID_ALPHA_KEY);

function _hexToRgba(hex, dflt, a) {
  const n = parseInt((parseHex6(hex) || dflt).slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}
/* ★칠하는 문도 «하나»다 — 쓰는 자리가 둘(패널 열 때 · 피커 만질 때)이라 식이 갈리기 쉽다. */
export function applyPadHintColor(hex, alpha = readPadHintAlpha()) {
  document.documentElement.style.setProperty('--gdt-padhint-color',
    _hexToRgba(hex, PAD_HINT_COLOR_DEFAULT(), alpha / 100));
}
export function applyGridColor(hex, alpha = readGridAlpha()) {
  document.documentElement.style.setProperty('--gdt-grid-color',
    _hexToRgba(hex, GRID_COLOR_DEFAULT, alpha / 100));
}
/* ★모듈을 ★싣는 순간 칠한다 — 페이지 패널을 «한 번도 안 열어도» 섹션 슬라이더는 띠를 띄운다
   (바로 위 readPadHintOn 머리말이 같은 까닭으로 모듈 최상위에 있다). */
applyPadHintColor(readPadHintColor());
applyGridColor(readGridColor());

/* ── 헬퍼: ab의 «패딩 제외(full-bleed)» 폭 문자열 ──
   패딩제외 상태면 `calc(100% + 2*padX px)`, 아니면 '' (= inline width 제거).
   ⚠️ 리사이즈/슬라이더/MCP가 최대폭에서 width를 ''로 지우면 calc()가 사라져 «패딩제외가 영구히 풀린다»
   (현빈 08-27 제보: 우측하단 핸들로 줄였다 늘리면 패딩제외 안 먹음). 그 세 곳이 이 헬퍼를 공유한다.
   padX 출처 규약은 applyPadXToSection(아래)·prop-row.applyPadX·block-factory.applyExcludePadX와 동일. */
function assetFullBleedWidth(ab) {
  if (!ab || !getEffectiveUsePadx(ab)) return '';
  /* ★preset 고정폭(logo·a4 등)은 그 사이즈를 지켜야 한다 — 에셋 «전용» 가드라 여기 남는다.
     ⚠️`preset !== 'logo'` 만으론 a4 가 안 걸린다(2026-08-27 태양 지적). */
  if (window.ASSET_PRESETS?.[ab.dataset.preset]?.width) return '';
  /* ★[0929 통합] 뺄 padX 는 «공용 한 곳»에서 온다 — js/drag-utils.js effectiveSectionPadX.
     ~~예전엔 여기에 같은 계산이 한 벌 더 있었다~~(row 의 패딩 키가 두 가지인 함정까지 똑같이 적어서).
     ⇒ 실제로 갈렸다: 0928 에 공용 쪽 프레임 가드를 「둥근 프레임만 자른다」로 고쳤는데
       이쪽은 「프레임이면 무조건 0」으로 남아 있었다. 두 벌의 해악이 그대로 난 자리다.
     ★프레임 가드를 여기서 «뺀다» — 공용 함수가 그 판정을 갖고, 지금 자르는 것은 둥근 프레임뿐이다
       (0928 현빈 지시로 .frame-block 의 overflow 를 visible 로 풀었다).
       옛 주석의 까닭 「프레임 밖으로 나가는 폭은 어떤 계산으로도 안 보이고 잘리기만」은 죽었다. */
  const padX = window.effectiveSectionPadX?.(ab) ?? 0;
  return padX > 0 ? `calc(100% + ${padX * 2}px)` : '';
}
window.assetFullBleedWidth = assetFullBleedWidth;

/* ── 헬퍼: 패딩제외 폭을 «마진과 세트로» 적용 ──
   ⚠️ width 만 쓰면 폭은 커지는데 위치가 안 밀려 «우측 padX 만큼 섹션 밖으로 넘쳐 잘린다»
   (`.section-inner{overflow-x:hidden}`). 정본 3곳(applyPadXToSection·prop-row.applyPadX·
   block-factory.applyExcludePadX)이 전부 width+marginLeft+marginRight 를 «항상 세트로» 쓰는 이유다.
   2026-08-27 회귀: 신설 경로만 width 단독이라, «음수마진이 없는» usePadx 에셋을 최대폭으로 키우면
   실데이터 15개 중 4개가 잘렸다. 호출부가 이 함수를 쓰면 세트 규약을 못 어긴다.
   반환: 적용한 width 문자열(패딩제외 아니면 ''). */
function applyAssetFullBleed(ab) {
  const w = assetFullBleedWidth(ab);
  ab.style.width = w;
  if (w) {
    const m = w.match(/\+\s*(\d+(?:\.\d+)?)px/);
    const padX = m ? parseFloat(m[1]) / 2 : 0;
    if (padX > 0) { ab.style.marginLeft = -padX + 'px'; ab.style.marginRight = -padX + 'px'; }
  }
  // w === '' 이면 마진은 «건드리지 않는다» — usePadx=false 경로가 이미 각자 정리한다(회귀 0).
  return w;
}
window.applyAssetFullBleed = applyAssetFullBleed;

/* ── 헬퍼: 에셋 폭을 «세트 규약대로» 정한다 (2026-09-20, int/0920b QA 반영) ──────────────
   ⚠️위 applyAssetFullBleed 는 「폭을 «최대»로 되돌릴 때」의 세트만 지켰다. 반대쪽 —
     «최대 미만으로 줄일 때» — 은 호출부 두 곳이 각자 `style.width = px` «단독»으로 썼고
     (prop-asset.js 슬라이더/숫자칸 · overlay-handles.js 에셋 리사이즈) 풀블리드가 심어 둔
     음수마진(-padX)을 «안 걷어냈다». 그래서 풀블리드 에셋을 400px 로 줄이면
     width=400px + margin -72px 라는 «반쪽 세트»가 DOM·저장본에 굳는다 —
     실측(줌 40%): align=left 면 좌로 72 로컬px, align=right 면 우로 +72 어긋나고
     center 만 상쇄돼 0. PNG·Figma·HTML 산출물에 그대로 실린다.
   ⇒ 「폭과 마진은 언제나 세트」를 «양방향»으로 한 곳에서 지킨다. 호출부는 이 함수만 부른다.
   ⛔`ab.style.width = v + 'px'` 를 새로 쓰지 마라 — 그게 이 함수가 없앤 결함이다. */
function applyAssetWidth(ab, px) {
  if (!ab) return '';
  const max = 860;
  if (!(px < max)) return applyAssetFullBleed(ab);   // 최대폭 = 풀블리드 세트(폭+음수마진) 복원
  ab.style.width = px + 'px';
  /* 풀블리드가 넣어 둔 음수마진을 «같이» 거둔다. 빈 문자열로 지워 CSS 기본값으로 돌린다
     (0px 를 «명시»하면 오버레이 이탈의 _unfreezeMargins 가 「우리가 넣은 0px 이 그대로다」로
      오인해 옛 풀블리드 마진을 되살린다 — js/overlay-float.js 그 함수의 판정과 한 벌이다). */
  ab.style.marginLeft = '';
  ab.style.marginRight = '';
  return ab.style.width;
}
window.applyAssetWidth = applyAssetWidth;

/* ── 헬퍼: section-inner 하나에 padX 적용 ── */
function applyPadXToSection(inner, padX) {
  inner.style.paddingLeft  = padX ? padX + 'px' : '';
  inner.style.paddingRight = padX ? padX + 'px' : '';
  window.syncMergedPartMargins?.(inner.closest('.section-block'), { applyPadding: true });
  // section-inner의 '직접' 자식 ab만 처리 — row 안의 ab는 row 핸들러가 관리
  inner.querySelectorAll(':scope > .asset-block').forEach(ab => {
    if (getEffectiveUsePadx(ab) && padX > 0) {
      ab.style.marginLeft  = -padX + 'px';
      ab.style.marginRight = -padX + 'px';
      ab.style.width = `calc(100% + ${padX * 2}px)`;
    } else {
      ab.style.marginLeft  = '';
      ab.style.marginRight = '';
      // calc()는 full-bleed 모드가 설정한 값 → 제거
      // px 값은 사용자가 직접 지정한 너비 → 보존
      if (!ab.style.width || ab.style.width.includes('calc')) ab.style.width = '';
    }
  });
  /* ★그리드 블록 — «좌우 패딩 제외»(전폭) (그리드 티켓 ⑥ · 2026-09-28 · 0929 통합)
     ~~[0928 초판] dataset.usePadx ＋ 이 파일의 gridEffectivePadX 로 «따로» 구현했다.~~
     ⇒ [0929] 같은 일을 하는 부품이 이미 있었다(drag-utils 의 fullBleed 한 벌 — 에셋·카드·채팅·
       배너2·프레임). 두 벌이면 계산 규칙이 바뀔 때 한쪽만 고쳐진다. 그래서 그 한 벌로 옮겼다.
     ⛔자손 전부를 건다 — 그리드는 기본적으로 row «안»에 생긴다(실측). `:scope >` 로 좁히면
       스위치가 거의 늘 안 먹는다. */
  inner.querySelectorAll('.grid-block').forEach(gd => {
    /* ★window 경유 — 이 파일의 기존 관행이다(아래 189줄 canvas-block 도 같은 꼴). */
    if (gd.dataset.fullBleed === 'true') window.applyBlockFullBleed?.(gd);
    else window.clearBlockFullBleed?.(gd);
  });
  // gradient-block은 항상 패딩 제외 (usePadx='true' 고정) — 섹션/row 내부 모두 처리
  inner.querySelectorAll('.gradient-block').forEach(gb => {
    /* ★t5-08 — 자유배치 프레임(그룹) «안»의 그라데이션은 좌표로 산다(absolute · dataset.x) ⇒ full-bleed 가 뜻이 없다
       (js/blocks/outer-pad.js 머리말의 같은 가드 · 에셋 applyExcludePadX 와 같은 규약). 안 거르면 복원(⌘Z·리로드)마다
       margin −padX 가 x 위에 «한 번 더» 얹혀 그룹 안 그라데이션이 padX 만큼 왼쪽으로 튄다(실측 −72 → 화면 −29 @40%). */
    if (gb.parentElement?.closest('.frame-block[data-free-layout]')) return;
    if (padX > 0) {
      gb.style.marginLeft  = -padX + 'px';
      gb.style.marginRight = -padX + 'px';
      gb.style.width = `calc(100% + ${padX * 2}px)`;
    } else {
      gb.style.marginLeft  = '';
      gb.style.marginRight = '';
      if (!gb.style.width || gb.style.width.includes('calc')) gb.style.width = '100%';
    }
  });
  // bridge-block도 항상 full-bleed(섹션 너비 고정) — gradient와 동일 정책 (b3-2)
  inner.querySelectorAll('.bridge-block').forEach(brg => {
    if (brg.closest('.frame-block')) return;   // 프레임 안은 섹션 패딩 맥락이 없다 — applyBridgeFullBleed 와 같은 가드
    if (padX > 0) {
      brg.style.marginLeft  = -padX + 'px';
      brg.style.marginRight = -padX + 'px';
      brg.style.width = `calc(100% + ${padX * 2}px)`;
    } else {
      brg.style.marginLeft  = '';
      brg.style.marginRight = '';
      if (!brg.style.width || brg.style.width.includes('calc')) brg.style.width = '100%';
    }
  });
  // full-bleed 카드(canvas-block)는 width/margin을 직접 박지 않고 renderCanvas에 위임
  // (renderCanvas가 effective 섹션 padX를 읽어 calc 확장폭/음수마진을 통합 계산).
  inner.querySelectorAll('.canvas-block[data-full-bleed="true"]').forEach(cvb => {
    window.renderCanvas?.(cvb);
  });
  /* ★그 밖의 「패딩 제외」 블록 — ⛔여기에 «블록 이름 명부»를 만들지 마라.
     `data-full-bleed="true"` 라는 «표식» 하나로 성질 판정한다(2026-09-10). 새 블록이
     그 표식을 쓰면 padX 를 바꿔도 저절로 따라온다. 위 canvas 는 제 렌더에 위임하므로 뺀다. */
  inner.querySelectorAll('[data-full-bleed="true"]:not(.canvas-block)').forEach(el => {
    /* ★★`applyBlockFullBleed` 는 ★«켜는 자»다 — ★`drag-utils.js:223` 이 ★`padX <= 0` 에서 ★★«아무것도 안 하고» 돌아간다.
       ⇒ ★★«자르는 프레임 안»(effectiveSectionPadX = 0)에서는 ★★원본 문서의 ★`calc(100% + …)` 가 ★★남았다.
       ★실측(2026-10-11 · T2·T5): ★원본 padX 48 템플릿을 ★문서 padX 20 에 넣으면 ★`sub-frameFB`·`sub-chatFB` 가
         ★`-48px / calc(100% + 96px)` 를 ★안고 갔다(★섹션 길·서브섹션 길 ★둘 다).
       ★★이 갈래는 ★★새 꼴이 ★아니다 — ★`.grid-block` 루프가 ★이미 ★`else clearBlockFullBleed`,
         ★`.gradient-block`·`.bridge-block` 루프도 ★이미 ★제 손으로 ★걷는다(★그 셋이 ★선례다).
       ⛔`applyBlockFullBleed` 를 ★0 에서 ★걷게 ★고치지 ★마라 — ★«켜는 자»의 ★뜻이 바뀌고 ★그 함수를 읽는 ★전부에 닿는다.
       ⛔`if (dataset.fullBleed === 'true') … else …` 로 적으면 ★★죽은 코드다(★위 선택자가 ★이미 걸렀다).
         ⇒ ★판정은 ★★«그 자가 ★실제로 ★걸었나»로 — ★그 함수는 ★적용한 padX 를 돌려주고 ★안 했으면 ★0 이다. */
    if (window.applyBlockFullBleed?.(el) === 0) window.clearBlockFullBleed?.(el);
  });
}

/* ── 페이지 전체 padX 일괄 적용 (섹션 개별 override 제외) ── */
function applyPagePadX(padX) {
  document.querySelectorAll('.section-block').forEach(sec => {
    const inner = sec.querySelector('.section-inner');
    if (!inner) return;
    // 섹션 자체 override가 있으면 건너뜀
    if (inner.dataset.paddingX !== '' && inner.dataset.paddingX !== undefined) return;
    applyPadXToSection(inner, padX);
  });
}

// save-load.js 등 외부에서 호출 가능하도록 export
window.applyPagePadX = applyPagePadX;
window.applyPadXToSection = applyPadXToSection;

/* ★켬/끔 «라디오 쌍» 헬퍼 — 체크박스에서 옮겨 오며 생긴 함정 둘을 여기 한 곳에서 막는다.
 *   ⛔함정①: change 는 «선택된 쪽»에서만 난다. 켬 라디오에만 리스너를 걸면
 *            사용자가 «끔»을 눌렀을 때 아무 일도 안 일어난다(체크박스는 한 요소라 이 문제가 없었다).
 *   ⛔함정②: 라디오는 `.checked = false` 로 끌 수 없다 — 그러면 «둘 다 안 켜진» 상태가 된다.
 *            끄려면 «끔 쪽을 켜야» 한다.
 *   ⇒ 읽기는 기존대로 `onEl.checked` 가 그대로 통한다(id 를 켬 쪽에 남겨 뒀다). */

/* 현빈 QA 1642 ⑧ — 페이지 Export = 섹션 Export 와 같은 머리 ＋/− 접기(prop-section.js _wireSecFold 꼴 · 저장 0 — 패널 표시만).
   shortcut: prop-section.js 가 이 파일을 import 해서 거꾸로 가져오면 순환 — 두 벌(6줄) · 공용 _helpers 로 올릴 때 하나로. */
const _P8 = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M3 4.5 6 7.5l3-3"/></svg>';   // ★현빈 12777(탑 ③) — 머리 여닫이 그림 = 셰브론(접힘 아래 · 펼침 위 · prop-grid _GRD_FOLD_DN/UP · _helpers _FOLD_P/M 와 같은 바이트)
const _M8 = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M3 7.5 6 4.5l3 3"/></svg>';
function _wireExportFold() {
  const tog = document.getElementById('page-export-toggle'), form = document.getElementById('page-export-form');
  if (!tog || !form) return;
  tog.addEventListener('click', () => {
    const open = form.hidden; form.hidden = !open;
    tog.innerHTML = open ? _M8 : _P8; tog.setAttribute('aria-expanded', String(open)); tog.title = open ? 'Collapse export' : 'Expand export';
  });
}

/* layoutguide_v1.4 «칼럼 · 거터» 줄 여닫이 — 패널 다시 그려도 같은 판 안에선 이어짐 · 문서·localStorage 저장 0(새 키 0 · 13664) · 처음 = 닫힘(8910 v1.4 꼴) */
let _gridOptsOpen = false;
/* U403 75 칼럼·거터 (ㄴ)(지디 261227) — 깃발 켬 = 다리가 칸을 표준 줄로 흩음(덮개 id 뗌) → 여닫이 = 표준 줄째 hidden · 프리셋 = 무리 고유 data-page-grid-preset · 끔 = 옛 바이트·옛 길 */
const _dstd = () => !!window.dstdApply?.FAMILY?.misc;
const _presetBtns = () => [...document.querySelectorAll('#page-grid-col-presets .prop-preset-btn, [data-page-grid-preset]')];
const _setOptsHidden = (h) => { const o = document.getElementById('page-grid-opts'); if (o) o.hidden = h; if (_dstd()) for (const el of [document.getElementById('page-grid-cols'), document.getElementById('page-grid-gut'), ..._presetBtns()]) { const r = el?.closest('.prop-std [data-rid]'); if (r) r.hidden = h; } };
export function showPageProperties() {
  if (window.setRpIdBadge) window.setRpIdBadge(null);
  // T-059 4라운드: 페이지 «재선택»(빈 곳 클릭) = 도형 패널 재구성과 같은 시점 — DS 바탕색 칸을 state 로 다시 맞춘다
  seedPageBgGradientPicker();
  const { bg, gap, padX, padY, padXExcludesAsset } = state.pageSettings;
  const bgAlpha = state.pageSettings.bgAlpha ?? 100;
  const bgHexUp = (bg || '#000000').replace('#','').toUpperCase();
  /* ★보기 설정의 «색» — 정본은 위 모듈 최상위 한 곳(readPadHintColor·readGridColor). */
  const padHintColorHex = readPadHintColor();
  const gridColorHex    = readGridColor();
  /* ★U3(right-panel-unify) — 절은 틀(_panel-frame.js)에 등록. 옛 Layout 의 패딩 셋 = Padding · 섹션 간격 = Layout(Bulk Align 걷음 · 현빈 12635) ·
     옛 Grid 절(그리드 가이드 + 패딩 비주얼 + 칼럼/거터 — 「편집 보조」 한 절, 현빈 ②) = special Grid 그대로 · 참고 이미지 = Layout Guide 끝(현빈 12662 · 옛 Export 안 §2-1).
     ⚠️Grid 절의 색 피커·패딩 비주얼 라디오는 소유 표(OWNERSHIP)로는 Fill/Padding 이라 게이트 면제가 필요하다(U0 OWNERSHIP_EXEMPT 요청). */
  renderPanel(null, { page: true,   // 0.9.14 탭 줄 범위 75 페이지(_panel-frame.js COMP_TAB_SCOPE)
    header: blockHeaderHTML({ name: 'Page', icon: `          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path fill="#888" fill-rule="evenodd" d="M5.5 3a.5.5 0 0 1 .5.5V5h4V3.5a.5.5 0 0 1 1 0V5h1.5a.5.5 0 0 1 0 1H11v4h1.5a.5.5 0 0 1 0 1H11v1.5a.5.5 0 0 1-1 0V11H6v1.5a.5.5 0 0 1-1 0V11H3.5a.5.5 0 0 1 0-1H5V6H3.5a.5.5 0 0 1 0-1H5V3.5a.5.5 0 0 1 .5-.5m4.5 7V6H6v4z" clip-rule="evenodd"/>
          </svg>` }) + '\n',   // PANEL-HEAD-NAME-PAGE-01(현빈 12578 · 366) — 공용 머리 부품(41 패널과 같은 꼴) · 아이콘 = 옛 페이지 아이콘 그대로
    sections: [
      sec('layout', `
      ${layoutGapSlotHTML({ id: 'section-gap-number', value: gap, max: 200, label: 'Section gap', tip: 'Gap between sections', vertical: true, std: true })}   <!-- ★표준 Layout(현빈 261124 L-4/7 · C3) — 섹션 간격 · 옛 슬라이더 걷음 · id·범위 무변 · 335 라벨 «Section gap»(블럭 «Gap» = 항목 사이와 가름 · title 전문 = FigCraft 문장 꼴) · 336 그림 = 세로 간격(섹션은 위아래로 쌓임) -->
      <!-- 「Background」 안내 절은 제거했다(현빈 2026-09-05) — 캔버스 바탕색은 왼쪽 Design System 패널. -->
`, { std: true }),   // 409 ③ 표준 꼴(지디 · data-std-form)
      sec('padding', `
      ${layoutPadSlotHTML({ xId: 'page-padx-number', yId: 'page-pady-number', x: padX, y: padY, max: 200, std: true })}   <!-- ★표준 Layout 패딩 슬롯(C3) — 옛 슬라이더 둘 걷음 · id·범위 무변 -->
      <div class="prop-row">   <!-- ★지디 확정(현빈 OK live 75 · 12601 «표준 개념(Padding) = Design» · Figma 페이지 패널 Component 없음) — «에셋블록 제외» = Padding 곁 · 페이지 Content 절 0 -->
        ${checkHTML({ id: 'page-padx-asset', label: 'Exclude asset blocks', checked: padXExcludesAsset })}   <!-- 현빈 261123 «온/오프 = 체크» -->
      </div>
`, { std: true }),
      sec('special', `
      <!-- data-own=special:Layout Guide: 그리드 가이드 «보기 보조» 켬/끔·색 — 칠하는 색(Fill)이 아니다(현빈 ② Grid 한 절) -->
      <div data-own="special:Layout Guide">   <!-- data-own: 그리드 가이드 «보기 보조» 켬/끔·색 — 칠하는 색(Fill)이 아니다(현빈 ② Grid 한 절) -->
      <div class="prop-row">   <!-- ★305 ⓑ 현빈 11-30 — 체크 줄 + 색 줄 → 한 줄 [체크 + 라벨] … [색 칸](오른쪽 끝 · hex 숨김 = css [data-own="special:Layout Guide"]) · id 무변 -->
        ${checkHTML({ id: 'page-grid-on', label: 'Grid guide' })}   <!-- 현빈 261123 «온/오프 = 체크» -->
        ${colorFieldHTML({ idPrefix: 'page-grid', hex: gridColorHex, alpha: readGridAlpha() })}
        <button type="button" class="prop-chain-btn${_gridOptsOpen ? ' active' : ''}" id="page-grid-opts-btn" data-part="end-slot" aria-pressed="${_gridOptsOpen}" aria-controls="page-grid-opts" aria-label="Columns and gutter" title="Columns">${LAY_ALL_ICON}</button>   <!-- ★layoutguide_v1.4(현빈 12702 · 8910 8de8ac0f5) — «그리드 가이드» 줄 끝 엔드슬롯 = «칼럼 · 거터» 줄 여닫이(Individual padding 단추와 같은 그림) · 체크 = 켜고 끄기만 · 여닫이 = 메모리(저장 0 · 13664) -->
      </div>
      <!-- (옛 색 줄 자리 · 305 에서 위 줄로) 307 — 표준 줄에 담아 아래 틈 6(색 칸만 따로면 0) -->   <!-- 현빈 QA 1642 ⑥ — 색 코드 + 불투명도(표준 colorField · Fill 줄 꼴) · 옛 스와치 줄 대신(체크 줄엔 hex·% 칸이 안 든다 211px) · id page-grid-color 그대로 -->
      <!-- ★칼럼·거터 «한 줄»(2026-09-08 현빈) · 거터 슬라이더 버림(숫자칸이 같은 값) · 프리셋 [6][12] 는 현빈 스케치. 307 뒤 = 절 몸 폭 안에서 라벨 내용폭 + 숫자칸 둘이 남는 폭 나눔(넘침 0 · 옛 끝 칼럼 쓰기 걷음) -->
      <div class="prop-row" id="page-grid-opts">   <!-- 306 그리드 가이드 «바로 밑»(패딩 비주얼 밑이면 패딩 것처럼 보였다) · 꺼짐이면 숨김(syncGridDisabled) · 307 절 몸 폭(183) — 라벨 내용폭 · 숫자칸이 남는 폭 나눔(css #page-grid-opts) -->
        <span class="prop-label prop-label--narrow">Columns</span>
        <div class="prop-type-group" id="page-grid-col-presets">
          <button class="prop-preset-btn prop-type-btn" data-cols="6"${_dstd() ? ' data-page-grid-preset' : ''}>6</button>
          <button class="prop-preset-btn prop-type-btn" data-cols="12"${_dstd() ? ' data-page-grid-preset' : ''}>12</button>
        </div>
        <input type="number" class="prop-number" id="page-grid-cols" min="2" max="24" value="12" title="Number of columns (2–24)">
        <span class="prop-label prop-label--narrow">Gutter</span>
        <input type="number" class="prop-number" id="page-grid-gut" min="0" max="80" value="10" title="Gap between columns (px)">
      </div>
      </div>
      <!-- ★패딩 비주얼 — 그리드 가이드 «바로 아래». 둘 다 「편집 보조」라 같은 절이 맞다.
           ⚠️어휘를 «섞지» 않는다: 이 절은 이미 체크박스를 쓴다. 옆에 라디오를 놓으면 한 절에 두 어휘가 된다.
             (줌 패널은 라디오가 강제된 자리지만 — zoom-block.test.js ⓑ-14 — 그건 prop-zoom.js 전용이고
              이 패널엔 그런 제약이 없다. 실제로 바로 위 줄이 체크박스다.) -->
      <!-- data-own=special:Layout Guide: 패딩 «보기 보조» 켬/끔·색 — 패딩 값(Padding)이 아니다(현빈 ② Grid 한 절) -->
      <div data-own="special:Layout Guide">   <!-- data-own: 패딩 «보기 보조» 켬/끔·색 — 패딩 값(Padding)이 아니다 -->
      <div class="prop-row">   <!-- ★305 ⓑ — 위와 같은 한 줄 -->
        ${checkHTML({ id: 'page-pad-hint-on', label: 'Padding guide' })}   <!-- 현빈 261123 «온/오프 = 체크» -->
        ${colorFieldHTML({ idPrefix: 'page-pad-hint', hex: padHintColorHex, alpha: readPadHintAlpha() })}
      </div>
      <!-- (옛 색 줄 자리 · 305 에서 위 줄로) 현빈 QA 1642 ⑥ — 위와 같은 꼴 · id page-pad-hint-color 그대로 -->
      </div>
      <div class="prop-row">   <!-- ★현빈 12662 — 참고 이미지 줄 = Export 폼 → Layout Guide 절 끝(보기 보조 · id spl-*·배선 그대로 · 저장 0) · 현빈 QA 1642 ③④ — 라벨 · 숫자 뱃지 · [접기][펼치기] 한 줄(옛 «연결된 참고 이미지 N개» 줄 걷음) -->
        <span class="prop-label prop-label--auto">Reference images</span>
        <span class="tb-badge tb-badge--pill" id="spl-link-count" title="Linked reference images">0</span>
        <span class="prop-row-fill" style="flex:1" aria-hidden="true"></span>
        <button class="prop-icon-btn" id="spl-collapse-all" title="Collapse all" aria-label="Collapse all"><svg width="12" height="12" viewBox="0 0 8 8" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M1 5.5l3-3 3 3"/></svg></button>${/* #428 — 공용 아이콘 단추 · 글리프 = 앱의 «전부 접기» 단추(#ocr-collapse-all) 위 쉐브론 · 펼치기 = 같은 꼴 뒤집음 */ ''}
        <button class="prop-icon-btn" id="spl-expand-all" title="Expand all" aria-label="Expand all"><svg width="12" height="12" viewBox="0 0 8 8" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M1 2.5l3 3 3-3"/></svg></button>
      </div>
`, { title: 'Layout Guide', tab: 'design', std: true, fold: 'open' }),   /* ★layoutguide_v1.3(현빈 12385 «모든 절 엔드슬롯 접기») — 머리 끝 공용 접기 · 처음 펼침 · 상태 = wireFolds 메모리(저장 0) */   /* ★옛 «Grid» → «Layout Guide»(현빈 9510 · 0.9.13 214행 · 시안 «[Special] Layout guide» 등록 누락 · 표기 = 낱말 대문자 규칙(지디 261124 (가)) · id·키 무변) */
      sec('export', `
      <div id="page-export-form" hidden>   <!-- 현빈 QA 1642 ⑧ — 섹션 Export 와 같은 꼴(처음 머리만 · ＋ → 몸) -->
      <div class="prop-row" style="margin-bottom:4px;">   <!-- std128-w6 — 섹션 Export(prop-section.js 꼴·폭 한 줄)와 같은 꼴 · 옛 «형식»«폭» 라벨 줄 걷음(뜻 = aria-label) · id 그대로 -->
        <select class="prop-select" id="page-export-format" style="flex:1;min-width:0;" aria-label="Format">
          ${/* ★t6-01 — ★꼴 명부 정본 한 자리에서 파생. ⛔selected 를 여기서 주지 않는다 —
               ★아래 _saveExportPref 둘레가 `expFmtSel.value = p.fmt` 로 ★복원한다(옛 규약 그대로). */''}
          ${exportFormatOptionsHTML()}
        </select>
        <select class="prop-select" id="page-export-width" style="flex:2;min-width:0;" aria-label="Width">
          <option value="860">860px (default)</option>
          <option value="780">780px (Coupang)</option>
          <option value="1000">1000px</option>
        </select>
      </div>
      <button class="prop-export-btn" id="page-export-all-btn">${window.dstdApply?.FAMILY?.misc ? 'Export all sections' : '전체 섹션 내보내기'}</button>
      </div>
`, { headTools: `<button type="button" class="prop-chain-btn" id="page-export-toggle" title="Expand export" aria-expanded="false" aria-controls="page-export-form">${_P8}</button>` }),
    ],
    panel: 'page',   /* _section-spec SECTION_ORDER_EXCEPT.page — Export 가 Layout Guide(special) 아래(현빈 16:42 ⑧ · 탑 261126 OK) */
  });
  _wireExportFold();


  wireLayoutSection({ w: { numberId: 'section-gap-number', max: 200, apply: (v) => { state.pageSettings.gap = v; canvasEl.style.gap = v + 'px'; } } });   // commit = pushHistory + autoSave(옛 숫자 칸 그대로)

  /* ── 그리드 가이드 (편집 보조) ────────────────────────────────────────
     ★★DOM 도 인라인 스타일도 «안» 건드린다 — 고디터는 캔버스 DOM 을 그대로 직렬화해 저장하므로
       오버레이 요소나 inner.style 을 쓰면 프로젝트 파일과 내보낸 이미지에 그리드가 섞인다.
     ⇒ body 클래스 + «문서 단위 CSS 변수»로만 그린다(css/editor-canvas.css).
     ⇒ 칼럼 폭은 «섹션 콘텐츠 폭»에서 계산한다. 좌우 패딩이 바뀌면 다시 계산해야 하므로
       applyPagePadX 뒤에서도 부른다.
     ⛔프로젝트에 저장하지 않는다 — 이건 «보기» 설정이지 문서의 일부가 아니다.
       다른 사람이 그 프로젝트를 열었을 때 내 가이드가 켜져 있으면 그게 더 이상하다. */
  /* ── 패딩 비주얼 체크박스 배선 ──
     ★읽고 쓰는 것은 «모듈 최상위»의 readPadHintOn/savePadHintOn 하나뿐이다(위 단일 진실원).
       여기서 localStorage 를 다시 읽지 마라 — 기본값이 두 벌이 되는 순간 갈린다.
     ★끄면 «즉시» 걷는다 — 슬라이더를 만지던 중에 껐다면 400ms 를 기다릴 이유가 없다. */
  const padHintOn = document.getElementById('page-pad-hint-on');
  if (padHintOn) {
    padHintOn.checked = !!readPadHintOn();   // 현빈 261123 «온/오프 = 체크» — 옛 라디오 짝(끔 쪽 켜기) 대신 체크 하나
    padHintOn.addEventListener('change', () => {
      savePadHintOn(padHintOn.checked);
      if (!padHintOn.checked) {
        document.body.classList.remove('gdt-pad-on');
        /* ★이름·요소 명부를 여기 적지 않는다 — 쓸기 한 벌(sweepPadHintVars)이 접두사로 걷는다.
           ⚠️예전엔 `.section-inner` 만 돌아서, 아래 패딩 띠가 붙는 .section-block 과
             프레임(.frame-block)의 변수는 ★이 문으로 안 걷혔다(2026-10-07). */
        sweepPadHintVars();
      }
    });
  }

  /* ── 색 피커 둘 — ★쓰는 식은 applyPadHintColor·applyGridColor «한 곳»에서만 온다 ──
     ★저장은 즉시다(보기 설정이라 pushHistory·autoSave 대상이 아니다 — 위 키 머리말).
     ★스와치 배경도 같이 맞춘다 — 안 맞추면 피커를 닫은 뒤 «고른 색이 안 보인다». */
  for (const [pre, saveHex, saveA, apply, dflt] of [
    ['page-pad-hint', (h) => _saveColorPref(PAD_HINT_COLOR_KEY, h), (a) => _saveAlphaPref(PAD_HINT_ALPHA_KEY, a), applyPadHintColor, PAD_HINT_COLOR_DEFAULT()],
    ['page-grid',     (h) => _saveColorPref(GRID_COLOR_KEY, h),     (a) => _saveAlphaPref(GRID_ALPHA_KEY, a),     applyGridColor,     GRID_COLOR_DEFAULT],
  ]) {
    const pick = document.getElementById(`${pre}-color`), alphaEl = document.getElementById(`${pre}-alpha`);
    if (!pick || !alphaEl) continue;
    /* 표준 colorField 배선(hex 칸·% 칸·피커 한 길) — 값은 «보기 설정»이라 즉시 저장 · pushHistory·autoSave 0 */
    wireColorField(pre, { initialAlpha: alphaFromText(alphaEl.value) ?? 10, onApply: () => {
      const hex = parseHex6(pick.value) || dflt, a = alphaFromText(alphaEl.value);
      saveHex(hex);
      if (a != null) saveA(a);
      apply(hex, a ?? undefined);
    } });
  }

  /* ⛔S1 «체커 어둡게» 전역 라디오는 2026-10-06 에 ★걷어냈다 — 현빈 「일괄이 아니라 섹션마다」(R1).
     켜고 끄는 문은 ★섹션 배경 절 하나다(js/props/prop-section.js · sec.dataset.checkerTone).
     ⛔여기에 되살리지 마라 — 같은 것을 두 군데서 정하게 된다. */

  const gridOn   = document.getElementById('page-grid-on');
  const gridCols = document.getElementById('page-grid-cols');
  const gridGut  = document.getElementById('page-grid-gut');
  const gridColPresets = document.getElementById('page-grid-col-presets');

  /* ★클램프는 «한 벌»만 둔다 — refreshGrid 가 쓰는 식과 되쓰기가 갈리면
       화면엔 999 가 남는데 실제 그리드는 24인 «거짓말» 상태가 생긴다. */
  /* ⚠️빈 칸·0 은 min(2) 이 아니라 «기본값 12» 로 간다 — `|| 12` 가 먼저 걸리기 때문이고, 그게 맞다.
       빈 칸은 「지우는 중」이지 「0을 원한다」가 아니다. 버그로 보고 고치지 마라. */
  const clampCols = (v) => Math.min(24, Math.max(2, parseInt(v) || 12));
  /* ⚠️★거터도 «빈 칸 = 지우는 중»이다 — 위 clampCols 와 같은 규약인데 여기만 0 으로 떨어졌다
       (2026-09-09 현빈 실측: 「거터는 10으로 해달라고 했음 기본」인데 0 이 되어 있었다).
     ⛔그렇다고 `|| 10` 으로 쓰면 «0 을 못 친다» — 0 이 falsy 라 10 으로 튕긴다.
       거터는 «0 이 정당한 값»이다(칼럼과 다른 점). ⇒ 「빈 칸/숫자 아님」과 「0」을 갈라야 한다. */
  const GUT_DEFAULT = 10;
  const clampGut  = (v) => {
    const n = parseInt(v);
    return Number.isFinite(n) ? Math.min(80, Math.max(0, n)) : GUT_DEFAULT;
  };

  const GRID_KEY = 'gdt.gridGuide';
  const readGridPref = () => {
    try { return JSON.parse(localStorage.getItem(GRID_KEY) || '{}') || {}; } catch (_) { return {}; }
  };
  const saveGridPref = (o) => { try { localStorage.setItem(GRID_KEY, JSON.stringify(o)); } catch (_) {} };

  /* 프리셋 [6]/[12] — 「직접입력 칸」을 없애지 않는다(2~24 를 프리셋 둘로 못 덮는다).
     ★.active 는 «현재 값이 정확히 그 값일 때만» — 8을 쳐 놓고 버튼이 눌려 있으면 거짓말이다. */
  function syncColPresets() {
    if (!gridColPresets) return;
    const cur = parseInt(gridCols?.value);
    _presetBtns().forEach(b =>
      b.classList.toggle('active', cur === parseInt(b.dataset.cols)));
  }

  /* ★체크박스 게이트(display:none) 제거 — 줄은 «늘 보이고» 조작만 잠근다.
     근거: 우리 가이드는 언제나 하나뿐이라(추가·삭제 UI 없음) 「없음」 상태가 아예 없다.
     ⇒ 체크박스는 순수 「꺼짐」이고, 끈다고 설정이 사라질 이유가 없다(피그마의 눈 아이콘과 같은 층). */
  document.getElementById('page-grid-opts-btn')?.addEventListener('click', (e) => {   // layoutguide_v1.4 엔드슬롯 — 열고 닫기만(값·이력·저장 0)
    _gridOptsOpen = !_gridOptsOpen; const b = e.currentTarget;
    b.setAttribute('aria-pressed', String(_gridOptsOpen)); b.classList.toggle('active', _gridOptsOpen);
    _setOptsHidden(!_gridOptsOpen);
  });
  function syncGridDisabled() {
    const on = !!(gridOn && gridOn.checked);
    [gridCols, gridGut].forEach(el => { if (el) el.disabled = !on; });
    _presetBtns().forEach(b => { b.disabled = !on; });
    _setOptsHidden(!_gridOptsOpen);   // ★layoutguide_v1.4(현빈 12702) — 줄 여닫이 = 엔드슬롯(체크는 켜고 끄기만 · 꺼짐이면 칸 흐림 = 위 disabled) · 옛 306: 체크 꺼짐 = 숨김
  }

  function refreshGrid() {
    const on = !!(gridOn && gridOn.checked);
    document.body.classList.toggle('gdt-grid-on', on);
    syncGridDisabled();
    syncColPresets();
    const n = clampCols(gridCols?.value);
    const g = clampGut(gridGut?.value);
    /* ★끈 상태도 «기억»한다 — 예전엔 여기서 바로 return 해서 on:false 가 저장되지 않았고,
         꺼 놓고 패널을 다시 열면 가이드가 되살아났다. */
    saveGridPref({ on, n, g });
    if (!on) return;
    /* ★L1(2026-10-04) — 칼럼 «폭»은 여기서 재지 않는다. CSS 가 섹션마다 자기 내용 상자에서 «%»로 푼다(css/editor-canvas.css).
       옛 길: 첫 섹션 하나의 내용 폭을 재 --gdt-grid-col 에 박았다 ⇒ 섹션별 패딩이면 그 섹션이 +96px 어긋났고,
       섹션 패널 패딩 조작은 이 함수를 안 불러 첫 섹션도 어긋났다(측정 L1-DESIGN.md). 이제 문서 변수는 «수»만 든다. */
    const root = document.documentElement.style;
    root.setProperty('--gdt-grid-n', String(n));
    root.setProperty('--gdt-grid-gut', g + 'px');
    root.removeProperty('--gdt-grid-col');   // 옛 변수 — 남겨 두면 읽는 쪽이 있는 줄 안다
  }
  /* 페이지 패딩 핸들러가 부른다(applyPadX). ★L1 뒤로는 폭을 CSS 가 풀어 «패딩 때문에» 부를 필요는 없다 — 남은 일은 수·거터 다시 쓰기뿐이라 무해하다. */
  window.__gdtRefreshGrid = refreshGrid;

  if (gridOn) {
    const pref = readGridPref();
    gridOn.checked = !!pref.on;
    if (gridCols && pref.n) gridCols.value = pref.n;
    if (gridGut && pref.g != null) gridGut.value = pref.g;
    /* ⛔이 배열에 gridOff 를 «넣지 마라» — tests/unit/grid-guide-tidy.test.js 의 runInit 이
         `[gridOn, gridCols, gridGut]` 를 «끝 닻»으로 초기화 구간을 떠낸다(그 파일이 「손대지 마라」고
         적어 뒀고, 내가 한 번 어겨서 T-G6 셋이 «아무것도 안 쟀다»로 터졌다).
       ★그리고 넣을 «이유»도 없다 — 라디오의 켬/끔은 아래 _radioPairOn(…, 'change') 가 «양쪽» 다 받는다. */
    [gridOn, gridCols, gridGut].forEach(el =>
      el && el.addEventListener('input', refreshGrid));
    /* ★끔 라디오는 «여기서» 맞춘다 — 위 초기화 구간 «안»이 아니라.
       ⛔tests/unit/grid-guide-tidy.test.js 의 runInit 이 `const pref = readGridPref();` ~
         `[gridOn, gridCols, gridGut]` 사이를 «떠내서 실행»한다. 그 조각은 «자족적»이어야 해서
         조각 밖 식별자(gridOff·헬퍼)를 쓰면 ReferenceError 로 터진다 — 내가 두 번 그렇게 깨뜨렸다.
       ⇒ 조각은 한 글자도 안 건드리고, 끔 쪽은 «닻 뒤»에서 켠다. 결과는 같다. */
    gridOn.addEventListener('change', refreshGrid);   // 현빈 261123 «온/오프 = 체크» — 체크 하나(옛 라디오 짝 · 끔 쪽 맞추기 없음)
    /* ★클램프 되쓰기는 «change 에만» 건다.
       ⛔input 에 걸면 min=2 라 `1` 을 치는 순간 2로 튀어서 `12` 를 못 친다. */
    if (gridCols) gridCols.addEventListener('change', () => { gridCols.value = clampCols(gridCols.value); refreshGrid(); });
    if (gridGut)  gridGut .addEventListener('change', () => { gridGut.value  = clampGut(gridGut.value);   refreshGrid(); });
    const onPreset = (b) => { if (!b || b.disabled || !gridCols) return; gridCols.value = clampCols(b.dataset.cols); refreshGrid(); };
    if (_dstd()) _presetBtns().forEach((pb) => pb.addEventListener('click', (e) => onPreset(e.currentTarget)));   // 깃발 켬 = 단추마다(흩어진 단추는 무리 위임 밖)
    else if (gridColPresets) gridColPresets.addEventListener('click', (e) => onPreset(e.target.closest('.prop-preset-btn')));   // 끔 = 옛 위임 그대로(지디 261227)
    refreshGrid();
  }

  const padxAsset  = document.getElementById('page-padx-asset');

  const applyPadX = (v) => {
    state.pageSettings.padX = v;
    /* ★322(현빈 11577 · 지디 261201 Figma 기준 «일괄이 덮고 override 지움»): 섹션 패딩을 먼저 만진 섹션(inner data-padding-x)은 applyPagePadX 가 건너뛰어
       페이지 일괄이 그 섹션만 안 바뀌었다 ⇒ 페이지 패널에서 바꿀 때만 섹션 override 를 지우고 다 덮음. 열기 때 applyPagePadX(override 존중)는 그대로. */
    document.querySelectorAll('.section-block > .section-inner[data-padding-x]').forEach((inner) => { delete inner.dataset.paddingX; });
    applyPagePadX(v);
    window.__gdtRefreshGrid?.();   /* ★그리드는 «패딩 안쪽»에 그려진다 — 같이 다시 재야 한다 */
    /* ★321(현빈 11577): 패딩 비주얼 켠 채 페이지 패딩을 만지는 «동안» 띠가 안 보였다 — 섹션·프레임 슬라이더만 _showPadXHint 를 불렀다.
       ⇒ 이 값을 받은 섹션마다 같은 띠 한 벌(켬/끔 게이트·400ms 거두기는 그 함수 안). 열기 때 부르는 applyPagePadX 는 그대로(띠 0). */
    document.querySelectorAll('.section-block > .section-inner').forEach((inner) => {
      if (inner.dataset.paddingX === '' || inner.dataset.paddingX === undefined) window._showPadXHint?.(inner, v);
    });
  };

  wireLayoutSection({ w: { numberId: 'page-padx-number', max: 200, apply: applyPadX } });

  padxAsset.addEventListener('change', e => {
    state.pageSettings.padXExcludesAsset = e.target.checked;
    document.querySelectorAll('.section-block').forEach(sec => {
      const inner = sec.querySelector('.section-inner');
      if (!inner) return;
      const hasOverride = inner.dataset.paddingX !== '' && inner.dataset.paddingX !== undefined;
      const px = hasOverride ? parseInt(inner.dataset.paddingX) : state.pageSettings.padX;
      applyPadXToSection(inner, px || 0);
    });
    window.pushHistory?.();   // push-after(0.9.14 94행) — tests/unit/prop-push-after PA-9
    window.scheduleAutoSave?.();
  });

  const applyPadY = (v) => {
    state.pageSettings.padY = v;
    canvasEl.style.setProperty('--page-pady', v + 'px');
    window._showPadTHint?.(canvasEl, v);   // 197번 — 만지는 동안 위·아래 띠(X 의 _showPadXHint 와 같은 문·거두기)
  };
  wireLayoutSection({ w: { numberId: 'page-pady-number', max: 200, apply: applyPadY } });

  /* ── 참고 이미지 일괄 접기/펼치기 ──────────────────────────────────────
     ★「연결 N개」를 «먼저» 보여준다 — 0개면 눌러도 아무 일이 안 나는데, 숫자가 없으면
       사용자는 「고장났다」로 읽는다. 0개면 버튼을 아예 비활성으로 두고 title 로 이유를 말한다.
     ★버튼은 «둘»이다(토글 아님) — 일부만 접힌 «혼합» 상태가 있어서 토글은 현재 상태를 못 정한다.
     ⛔절 이름에 「스크래치」를 쓰지 않는다 — 이미 있는 toggleScratchHideAll(«숨기기»)과 헷갈린다.
       이건 숨기는 게 아니라 연결된 참고 이미지를 «접는» 것이다. */
  const splCount     = document.getElementById('spl-link-count');
  const splCollapse  = document.getElementById('spl-collapse-all');
  const splExpand    = document.getElementById('spl-expand-all');
  if (splCount && splCollapse && splExpand) {
    /* ★제자리 갱신 — showPageProperties() 를 다시 부르면 슬라이더 포커스·패널 스크롤이 튄다
         (사용자가 다른 값을 만지던 중일 수 있다). 텍스트와 disabled 속성만 건드린다. */
    const _splSync = () => {
      /* ★판정 근거는 «데이터»(allLinks) 하나로 통일한다 — DOM 으로 세면 고아 링크에 흔들려
           숫자와 버튼 상태가 서로 다른 말을 한다. */
      const links = window.SPLink?.allLinks?.() ?? [];
      const t = links.length;
      const c = links.filter(l => l.collapsed).length;
      splCount.textContent = String(t);   // ④ 뱃지 = 숫자만
      const none = t === 0;
      for (const b of [splCollapse, splExpand]) {
        b.disabled = none;
        b.title = none ? 'No linked reference images' : b.getAttribute('aria-label');   // #428 아이콘 단추 = 이름은 title 로
      }
      /* ★혼합(일부만 접힘)이면 «둘 다» 불을 끈다 — 라디오처럼 생긴 버튼이 한쪽만 켜져 있으면
           「전부 접혀 있다」는 거짓말이 된다. c===t 접기 / c===0 펼치기 / 그 사이는 무표시. */
      splCollapse.classList.toggle('active', !none && c === t);
      splExpand  .classList.toggle('active', !none && c === 0);
      splCollapse.setAttribute('aria-pressed', String(!none && c === t));   // #428 — .prop-icon-btn 켬 꼴은 aria-pressed
      splExpand  .setAttribute('aria-pressed', String(!none && c === 0));
    };
    const _splRun = (val, doneMsg, noopMsg) => {
      const r = window.SPLink?.setCollapsedAll?.(val);
      if (!r) return;
      // ★changed 0 도 «말한다» — 조용히 아무 일도 안 하면 고장으로 읽힌다.
      window.showToast?.(r.changed ? `${doneMsg} (${r.changed}개)` : noopMsg);
      /* ★일부러 이중이다 — setCollapsedAll 이 이미 'gdt:spl-changed' 를 쏴서 _splSync 가 한 번 돌았다.
           멱등이라 두 번 돌아도 결과가 같고, 이벤트가 죽어도 «버튼 동작만은» 살아 있게 남긴다. */
      _splSync();
    };
    splCollapse.addEventListener('click', () => _splRun(true,  '참고 이미지를 접었습니다', '이미 전부 접혀 있습니다'));
    splExpand  .addEventListener('click', () => _splRun(false, '참고 이미지를 펼쳤습니다', '이미 전부 펼쳐져 있습니다'));
    /* ★패널 밖에서 링크가 바뀌어도 여기 표시가 따라와야 한다 — 스크래치 아이템의 개별 ＋/－ 로
         접든, 링크를 새로 걸거나 끊든(개수가 바뀐다) 마찬가지다.
         .active 가 생긴 순간부터 «낡은 표시 = 틀린 정보» 다(A-5 클램프 되쓰기와 같은 종류의 결함).
         진실의 출처는 js/scratchpad-link.js 이고 거기서 'gdt:spl-changed' 를 쏜다.
       ⛔리스너를 쌓지 «않는다» — 패널을 여닫을수록 늘어나면 그것도 결함이다.
         ⑴이전 패널이 걸어둔 것을 먼저 떼고 ⑵다른 패널로 바뀌어 노드가 떨어지면 스스로 떨어진다. */
    const _splOnChange = () => {
      if (!splCount.isConnected) { window.removeEventListener('gdt:spl-changed', _splOnChange); return; }
      _splSync();
    };
    if (window.__gdtSplHook) window.removeEventListener('gdt:spl-changed', window.__gdtSplHook);
    window.__gdtSplHook = _splOnChange;
    window.addEventListener('gdt:spl-changed', _splOnChange);
    _splSync();
  }

  /* ── Export 선택 기억 ────────────────────────────────────────────────
     ⛔프로젝트 데이터에 저장하지 «않는다» — 「형식·폭」은 내 컴퓨터의 도구 설정이지 문서가 아니다.
       프로젝트에 넣으면 남의 프로젝트를 열 때 내 폭이 따라간다(그리드 설정과 같은 논리).
     ★키는 GRID_KEY(gdt.gridGuide)와 «따로» 둔다 — 한 키에 섞으면 한쪽 저장이 다른 쪽을 지운다. */
  const EXPORT_KEY = 'gdt.pageExport';
  const expFmtSel = document.getElementById('page-export-format');
  const expWSel   = document.getElementById('page-export-width');
  if (expFmtSel && expWSel) {
    try {
      const p = JSON.parse(localStorage.getItem(EXPORT_KEY) || '{}') || {};
      /* 없어진 옵션이 저장돼 있으면 «무시»한다 — value 를 그냥 넣으면 select 가 빈 값이 된다 */
      if (p.fmt && [...expFmtSel.options].some(o => o.value === p.fmt)) expFmtSel.value = p.fmt;
      if (p.w != null && [...expWSel.options].some(o => o.value === String(p.w))) expWSel.value = String(p.w);
    } catch (_) {}
    const _saveExportPref = () => {
      try {
        localStorage.setItem(EXPORT_KEY, JSON.stringify({
          fmt: expFmtSel.value,
          w: parseInt(expWSel.value) || 860,
        }));
      } catch (_) {}
    };
    expFmtSel.addEventListener('change', _saveExportPref);
    expWSel  .addEventListener('change', _saveExportPref);
  }

  /* ── 전체 내보내기 ───────────────────────────────────────────────────────
     ★2026-09-21 사용자관점훑기 exportvisual — 「섹션이 0개인데 버튼이 파랗게 활성이고
       『전체 0개 섹션을 내보냅니다』를 묻는다」(실측: New Design 직후 disabled=false,
       background rgb(45,111,232), title='' · confirm 문구 그대로 발화).
       버튼 마크업에 disabled 도 상태 바인딩도 «처음부터» 없었다 — 아래 secCount 는 confirm
       문구에만 쓰였고 렌더 시점엔 계산조차 안 됐다.
     ★선례를 그대로 쓴다 — 같은 파일 위쪽 _splSync(「연결된 참고 이미지」 버튼): 개수를 다시
       세서 disabled+title 을 걸고, 패널이 열려 있는 동안도 이벤트로 따라가며,
       window.__gdt*Hook 으로 이전 리스너를 떼어 누수를 막는다.
     ⛔섹션이 늘고 주는 «경로»를 손으로 나열하지 않는다(추가·삭제·붙여넣기·undo/redo·템플릿
       삽입·복제…). 그런 목록은 반드시 늙는다. 대신 캔버스의 DOM 변화를 MutationObserver 로
       본다 — js/io/save-load.js 의 autosave 가 이미 쓰는 그 방식이다. */
  const pageExportBtn = document.getElementById('page-export-all-btn');
  if (pageExportBtn) {
    /* ★t13C-03 Q4 — 유튜브 썸네일 섹션은 전체 내보내기에서 빠진다(export-image.js exportAllTargets 와 같은 셈) */
    const _secCount = () => canvasEl.querySelectorAll('.section-block:not([data-ghost]):not([data-thumb="youtube"])' + NOT_HIDDEN_VARIATION).length;
    /* ★내보내는 «동안»은 동기화를 멈춘다 — export 경로가 캔버스를 만진다
       (materializeAllSections 가 lazy 언로드 섹션을 라이브 DOM 에 되살린다) ⇒ 옵저버가 깨어나
       「섹션이 있으니 활성」으로 되돌려 버튼이 «내보내는 중»에 다시 눌린다. */
    let _exporting = false;
    const _exportSync = () => {
      if (_exporting) return;
      const n = _secCount();
      pageExportBtn.disabled = n === 0;
      pageExportBtn.title = window.dstdApply?.FAMILY?.misc ? (n === 0 ? 'No sections to export' : n === 1 ? 'Export 1 section' : `Export all ${n} sections`) : n === 0 ? '내보낼 섹션이 없습니다' : `전체 ${n}개 섹션을 내보냅니다`;   // 켬만(대성 답 · «Export all N sections» · 하나 = «Export 1 section»(srv-탑·대성 답))
    };
    /* ★패널은 innerHTML 로 통째로 다시 그려진다 — 옵저버가 쌓이면 그것도 결함이다.
       ⑴이전 패널이 걸어둔 것을 먼저 끊고 ⑵버튼 노드가 패널에서 떨어지면 스스로 끊는다
         (_splOnChange 의 isConnected 가드와 같은 꼴). */
    if (window.__gdtPageExportObs) { try { window.__gdtPageExportObs.disconnect(); } catch (_) {} }
    const _obs = new MutationObserver(() => {
      if (!pageExportBtn.isConnected) { _obs.disconnect(); if (window.__gdtPageExportObs === _obs) window.__gdtPageExportObs = null; return; }
      _exportSync();
    });
    try { _obs.observe(canvasEl, { childList: true, subtree: true }); window.__gdtPageExportObs = _obs; } catch (_) {}
    _exportSync();

    pageExportBtn.addEventListener('click', async () => {
      const fmt = document.getElementById('page-export-format').value;
      const w   = parseInt(document.getElementById('page-export-width').value) || 860;
      const secCount = _secCount();
      /* ★이중 안전장치 — 버튼이 어떤 이유로든 낡은 채 활성으로 남아도 «0개를 내보냅니다»를
         묻지는 않는다. 조용히 끝내지 않고 이유를 말한다. */
      if (secCount === 0) { _exportSync(); window.showToast?.('내보낼 섹션이 없습니다'); return; }
      /* ⛔네이티브 confirm() 금지 — 렌더러가 멈춘다(EXPORT-ALL-SECTIONS-NATIVE-CONFIRM-FREEZE-01 · 현빈 261115).
         묻지 않고 바로 시작하고, 진행은 앱 안 스피너 모달(export-result-modal.js — 섹션·Export 메뉴와 같은 창)로 보인다. */
      _exporting = true;
      pageExportBtn.disabled = true;
      pageExportBtn.textContent = '내보내는 중...';
      window.showExportProgress?.(secCount, { format: fmt, width: w });
      try {
        const res = await window.exportAllSections(fmt, w, (i, total, sec) => {
          pageExportBtn.textContent = `내보내는 중... (${i}/${total})`;
          window.stepExportProgress?.(i, total, sec?._name || sec?.dataset?.name || '');
        });
        // ★결과는 «모달 하나»로만 말한다(현빈 「결과 모달도 떠야」).
        //   2초짜리 토스트에 「어느 섹션이 왜」를 담을 수 없다 — 담으면 사라진 뒤 행동이 안 남는다.
        window.showExportResultModal?.(res, { format: fmt, width: w });
      } catch (err) {
        console.error('[export] 전체 내보내기 실패:', err);
        window.showToast?.('⚠️ 내보내기 실패: ' + (err?.message || err));
      } finally {
        window.closeExportProgress?.();   // 결과 모달이 스스로 닫지만, 예외·결과 모달 부재에서도 스피너를 남기지 않는다
        pageExportBtn.textContent = window.dstdApply?.FAMILY?.misc ? 'Export all sections' : '전체 섹션 내보내기';
        _exporting = false;
        _exportSync();   // ★«무조건 false» 로 되돌리지 않는다 — 내보내는 사이 섹션이 다 지워졌을 수 있다
      }
    });
  }
}

// Backward compat: classic scripts call this via window.*
/* ── 캔버스 바탕색 — 왼쪽 Design System 패널의 컨트롤을 «한 번만» 배선한다.
   ★2026-09-03 현빈 지시로 우측 「페이지」 패널에서 옮겨 왔다.
     거기 「배경색」이라고 있으니 «섹션 배경»인 줄 알고 눌러 캔버스 전체 바탕이 바뀌는 일이 잦았다.
   ★마크업(id·.prop-color-swatch 구조)은 «그대로» 옮겼다 — 커스텀 컬러피커의 그라데이션 탭이
     그 구조에 붙기 때문에(color-picker.js openPicker), 모양을 바꾸면 그 기능이 조용히 사라진다.
   ★요소가 DS 패널에 «상주»하므로 패널을 열 때마다 다시 걸 필요가 없다 — 중복 배선 가드. */
/* ★T-054 후속 — 저장된 그라데이션이 있으면 스와치·재오픈 씨앗(dataset.cpGradient)을 채운다.
   goya-cp:gradient가 최소 한 번 발화하기 전까지 이 값이 비어 있으면 첫 재오픈이 «솔리드+
   기본 2스톱»으로 리셋된다(save-load.js _bgCss가 읽는 값과 같은 state.pageSettings.bgGradient
   — 같은 JSON을 그대로 시드로 쓴다).
   ★applyPageSettings()가 매번 이 함수를 부른다(save-load.js) — wireCanvasBgControl() 한 번만
   불러선 부족했다: 실측(2026-09-16)으로 부팅 직후 첫 호출 시점엔 state.pageSettings 가 아직
   프로젝트 파일에서 채워지기 전이라(레이스) 시드가 비어버렸다. applyPageSettings()는 그 뒤
   실제 프로젝트가 열릴 때(switchPage 등)도 항상 다시 불리므로 거기 얹으면 레이스가 없다. */
/* ★T-059 4라운드 QA(페이지 바탕 Solid 복귀 색) — 칸(picker/hex/alpha)을 «state 에서» 다시 채운다.
   index.html 의 칸 초기값(#ACACAC)은 실제 바탕(state.pageSettings.bg = PAGE_BG_DEFAULT #777777)과 따로 놀았고,
   0918 «탭 = 즉시 적용» 이후엔 그 어긋남이 데이터 변경이 됐다: 그라데이션 탭 = #acacac 100%→0%, Solid = bg '#acacac'.
   피커는 열 때 native input 의 value 를 «지금 색»으로 읽으므로(color-picker.js openPicker) 이 칸이 곧 진실이어야 한다.
     · 단색 페이지 → 칸 = state.bg / bgAlpha
     · 그라데이션 페이지 → 칸 = «보이는» 첫 스탑(재선택 후 Solid 복귀 = 첫 스탑 — 도형 wireColorField 와 같은 규칙 ③)
   ⛔여기선 state 를 쓰지 않는다(열기·재선택만으로 문서 불변). */
export function seedPageBgGradientPicker() {
  // ⚠️헬퍼는 «안쪽»에 둔다 — 유닛 테스트(page-bg-gradient-reload)가 이 함수 본문만 잘라 vm 에서 돈다.
  function _pageBgFirstVisibleStop(model) {
    if (!model || !Array.isArray(model.stops) || !model.stops.length) return null;
    const _op = s => Math.max(0, Math.min(1, s.opacity == null ? 1 : Number(s.opacity)));
    const sorted = model.stops.slice().sort((a, b) => (Number(a.offset) || 0) - (Number(b.offset) || 0));
    const first = sorted.find(s => _op(s) > 0) || sorted[0];
    const m = /^#?([0-9a-f]{6})$/i.exec(String(first.color || '').trim());
    return m ? '#' + m[1].toLowerCase() : null;
  }
  function _syncPageBgFields(bgPicker, colorHex) {
    const bgHex = document.getElementById('page-bg-hex');
    const bgAlphaInp = document.getElementById('page-bg-alpha-input');
    const m = /^#?([0-9a-f]{6})$/i.exec(String(colorHex || '').trim());
    if (!m) return;
    const h = '#' + m[1].toLowerCase();
    bgPicker.value = h;
    if (bgHex && document.activeElement !== bgHex) bgHex.value = m[1].toUpperCase();
    if (bgAlphaInp && document.activeElement !== bgAlphaInp) bgAlphaInp.value = String(state.pageSettings.bgAlpha ?? 100);
  }
  const bgPicker = document.getElementById('page-bg-color');
  if (!bgPicker) return;   // 아직 DOM 미구성(초초기 부팅) — 다음 applyPageSettings에서 다시 시도된다
  const bgSwatch = bgPicker.closest('.prop-color-swatch');
  if (!bgSwatch) return;
  const _solid = () => {
    delete bgPicker.dataset.cpGradient;   // 솔리드로 복귀한 프로젝트에 옛 그라데이션 씨앗이 안 남게
    _syncPageBgFields(bgPicker, state.pageSettings.bg);
    const h = (state.pageSettings.bg || '').replace('#', '');
    if (/^[0-9a-f]{6}$/i.test(h)) {
      const a = Math.max(0, Math.min(1, (state.pageSettings.bgAlpha ?? 100) / 100));
      bgSwatch.style.background = `rgba(${parseInt(h.slice(0,2),16)},${parseInt(h.slice(2,4),16)},${parseInt(h.slice(4,6),16)},${a})`;
    }
  };
  if (!state.pageSettings.bgGradient) { _solid(); return; }
  try {
    const model = JSON.parse(state.pageSettings.bgGradient);
    const css = window.GradientModel?.toCss?.(model);
    if (css) {
      bgPicker.dataset.cpGradient = state.pageSettings.bgGradient;
      bgSwatch.style.background = css;
      _syncPageBgFields(bgPicker, _pageBgFirstVisibleStop(model) || state.pageSettings.bg);
    } else _solid();
  } catch (_) { _solid(); /* 깨진 JSON — 캔버스도 솔리드로 칠한다(save-load _bgCss 폴백과 같게) */ }
}
window.seedPageBgGradientPicker = seedPageBgGradientPicker;

export function wireCanvasBgControl() {
  const _probe = document.getElementById('page-bg-color');
  if (!_probe || _probe._canvasBgWired) return;
  _probe._canvasBgWired = true;
  const bgPicker   = document.getElementById('page-bg-color');
  const bgHex      = document.getElementById('page-bg-hex');
  const bgAlphaInp = document.getElementById('page-bg-alpha-input');
  const bgSwatch   = bgPicker.closest('.prop-color-swatch');
  // 탭 능력 선언(0918 picker) — 페이지 바탕은 단색·그라데이션만 받는다(이미지 탭은 막힘)
  bgPicker.dataset.cpModes = 'solid,gradient';

  seedPageBgGradientPicker();

  const _bgToRgba = () => {
    const h = (state.pageSettings.bg || '#000000').replace('#','');
    const r = parseInt(h.slice(0,2), 16);
    const g = parseInt(h.slice(2,4), 16);
    const b = parseInt(h.slice(4,6), 16);
    const a = Math.max(0, Math.min(1, (state.pageSettings.bgAlpha ?? 100) / 100));
    return `rgba(${r},${g},${b},${a})`;
  };
  const _applyBg = () => {
    const rgba = _bgToRgba();
    applyCanvasBackground(rgba);          /* 배경 + 연결선 대비 재산출을 «같이» 한다 */
    bgSwatch.style.background = rgba;
  };

  bgPicker.addEventListener('input', () => {
    state.pageSettings.bg = bgPicker.value;
    bgHex.value = bgPicker.value.replace('#','').toUpperCase();
    // 솔리드 색 선택 시 그라데이션 해제(잔상 방지) — 솔리드로 복귀
    delete state.pageSettings.bgGradient;
    // 재오픈 시드도 같이 — 안 지우면 솔리드로 돌아간 뒤 다시 열 때 그라데이션 탭이 뜬다(0918 picker)
    delete bgPicker.dataset.cpGradient;
    _applyBg();
  });
  bgPicker.addEventListener('change', () => {
    window.pushHistory?.();
    window.scheduleAutoSave?.();
  });
  /* 바탕색 hex — 배선은 color-picker.js 의 wireHexText 한 자리(2026-09-21 픽스 라운드).
     ★여기만 손사본으로 남아 있었다: maxlength=6 이라 `#00FF00` 을 붙여 넣으면 «7번째 글자가 잘려»
       `#00FF0` 이 되고, 그 무효값은 말없이 무시됐다(다른 40여 칸은 maxlength=7 로 # 을 받는다).
       = 신고 원문(「자리마다 # 규칙이 다르다 + 틀리면 말없이 무시」)이 이 칸에 그대로 남아 있던 것. */
  wireHexText(bgHex, {
    parse: parseHex6,
    format: formatHex6,
    getCurrent: () => state.pageSettings.bg || '#000000',
    onApply: (v) => {
      state.pageSettings.bg = v;
      bgPicker.value = v;
      _applyBg();
    },
    onCommit: () => { window.pushHistory?.(); window.scheduleAutoSave?.(); },
  });
  bgAlphaInp.addEventListener('input', () => {
    const p = alphaFromText(bgAlphaInp.value);
    if (p === null) return;
    state.pageSettings.bgAlpha = p;
    _applyBg();
  });
  bgAlphaInp.addEventListener('change', () => {
    noticeAlphaText(bgAlphaInp.value, state.pageSettings.bgAlpha ?? 100);
    window.pushHistory?.();
    window.scheduleAutoSave?.();
  });
  bgAlphaInp.addEventListener('blur', () => {
    bgAlphaInp.value = String(state.pageSettings.bgAlpha ?? 100);
  });

  // ── 페이지 배경 그라데이션 수신 (color-picker gradient 탭) ──
  // prop-shape.js 그라데이션 패턴 미러. goya-cp:gradient = 라이브 미리보기(매 프레임),
  // goya-cp:gradient-commit = 사용자 확정(마우스업·select 변경) → pushHistory.
  // NOTE(B6): export-html/export-image는 아직 solid bg만 읽으므로 내보내기엔 그라데이션 미반영(후속).
  const _applyBgGradient = (css) => {
    applyCanvasBackground(css);           /* 그라데이션도 같은 문 — 대비는 «최악 stop» 으로 잰다 */
    bgSwatch.style.background = css;
  };
  if (!bgPicker._gradWired) {
    bgPicker._gradWired = true;
    bgPicker.addEventListener('goya-cp:gradient', (e) => {
      if (!e.detail || !e.detail.css) return;
      state.pageSettings.bgGradient = JSON.stringify({
        type: e.detail.type,
        angle: e.detail.angle,
        stops: e.detail.stops,
      });
      // ★재오픈 시드 — color-picker.js openPicker가 이 dataset을 보고 gradient 탭/스톱을
      //   복원한다. 적대적 QA(qa-adversarial-gradient) 발견: 없으면 재오픈마다 solid+기본
      //   2스톱으로 리셋(값은 state.pageSettings.bgGradient에 이미 맞게 저장돼 있었음).
      bgPicker.dataset.cpGradient = state.pageSettings.bgGradient;
      _applyBgGradient(e.detail.css);
      // ★기록은 gradient-commit 한 곳에서만 — 여기서도 하면 커밋 1번에 기록 2개(0918 picker)
      window.scheduleAutoSave?.();
    });
    bgPicker.addEventListener('goya-cp:gradient-commit', () => {
      window.pushHistory?.();
      window.scheduleAutoSave?.();
    });
  }
}

window.showPageProperties = showPageProperties;

window.wireCanvasBgControl = wireCanvasBgControl;
