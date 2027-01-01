/* ══════════════════════════════════════
   PROP-FRAME — Frame 속성 패널 (frame-block)
══════════════════════════════════════ */
import { propPanel } from '../globals.js';
import { syncFrameBgVars, frameBgSize, applyFrameBgImageInline, setFrameBgOpacity, syncFrameBgRepeat, pickerFitToBgSize, bgSizeToPickerFit } from '../frame-bg.js';
import { clipsContent } from '../clip-content.js';   /* ★★켬 판정의 ★단 한 자리(2026-10-10 c2 · 지디 ㉠) */   /* ★프레임 배경 ★먹이는 한 자리(2026-10-10 ③) */
import { colorFieldHTML, wireColorField, parseAlphaFromColor } from './color-picker.js';
import { strokeSectionHTML, strokeHeadToolsHTML, wireStrokeSection, STROKE_STYLES_CSS, STROKE_POP_WHY } from './_stroke-section.js';
import { fillSectionHTML, fillHeadToolsHTML, checkerToneEndSlotHTML, wireFillSection, setFillKindName, fillLast, fillKindOfCss, fillHiddenOf, setFillHiddenKey } from './_fill-section.js';
import { hasSides, readSides, writeSides, cssSideWidths, sidesMixed } from '../stroke-look.js';
import { wireColorVarChips, parseColorVarName } from './color-var-chips.js';   // ① 195 VAR — 섹션 배경과 같은 벌(prop-section.js:10·938)
import { appearanceSectionHTML, appearanceHeadToolsHTML, wireAppearanceSection } from './_appearance-section.js';   // 표준 Appearance(A1 · 첫 소비자)
/* 모서리 따로(7-3) — js/corner-radii.js 는 index.html 이 한 번 싣는다(window.cornerRadii) · 여기선 늦게 부름(단위 하네스 사본엔 없어도 옛 한 값 그대로) */
const readCorners = (...a) => globalThis.cornerRadii?.readCorners(...a) ?? null;
const writeCorners = (...a) => globalThis.cornerRadii?.writeCorners(...a);
const writeStyleCorners = (...a) => globalThis.cornerRadii?.writeStyleCorners(...a);
import { bindSlider, alignBtn, blockHeaderHTML, overlayToggleBtnHTML, wireRotRow, wireCheck, sliderRowHTML, animGifBtnHTML, wireAnimGifBtn, discSecOpen, discSecToggle, RESET_ICON_SVG } from './_helpers.js';   // 뒤 = 9470 새 그리드(간격 줄·GIF · C7c merge) · 칸 수 피커 접기 기억(#198) · checkHTML 은 S0 가 걷음(패딩 제외·Clip = layoutPadExcludeClipHTML)
import { gridPickerHeadHTML, wireGridPicker } from './_grid-picker.js';   // #198 공용 Grid picker 부품
import { positionSectionHTML, positionHeadToolsHTML, wirePositionSection } from './_position-section.js';   // 표준 Position 절(0.9.14 73행 P3)
import { applyFrameTransform, frameAlignOffset, framePadding, applyFrameHAlignToChild } from '../frame-geometry.js';
import { isShapeFrame as _isShapeFrameEl } from '../shape-frame.js';
/* 버즈(1012t1Z5) — 버즈 표식 프레임이면 머리 바로 뒤에 「Buzz」 절을 그린다(절의 마크업 · 배선은 그 파일의 것). */
import { isBuzzFrame, buzzIconSvg } from '../blocks/buzz-mark.js';
import { buzzSectionHTML, buzzKindRowHTML, wireBuzzSection, refitBuzzOnResize } from './prop-frame-buzz.js';
/* ★window.* 가 아니라 «import» 로 잡는다 — 로드 순서가 바뀌어도 토글이 조용히 사라지지 않는다. */
import { effectiveSectionPadX, applyBlockFullBleed, clearBlockFullBleed, framePadXData, isInlineAbsolute } from '../drag-utils.js';
import { panelRenderedPx } from './_panel-rendered.js';
import { renderPanel, sec, compTabInScope } from './_panel-frame.js';
import { layoutSizeRowHTML, layoutPadSlotHTML, layoutSlotNumberHTML, layoutAlignHTML, layoutPadExcludeClipHTML, wireLayoutSection, ratioLockOn, setRatioLock, LAY_FULLW_WHY } from './_layout-section.js';   // 표준 Layout L2·L3
const _frEn = () => !!window.dstdApply?.FAMILY?.frame;   // 우측패널 프레임 몫 영어(켬 = 영어 · 끔 = 옛 한글 그대로 · 부를 때마다 고름 · 미카사 261230 · 표 rp-frame-en-table-mikasa · 낱말 대성 9180b141)
/* Template 절 머리 여닫이 그림(셰브론 · 현빈 12777) — _panel-frame.js _P8/_M8 과 같은 그림(그쪽은 안 내보냄 · 공용 손 0) */
const _TPL_P = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M3 4.5 6 7.5l3-3"/></svg>';   // ★현빈 12777(탑 ③) — 머리 여닫이 그림 = 셰브론(접힘 아래 · 펼침 위 · prop-grid _GRD_FOLD_DN/UP · _helpers _FOLD_P/M 와 같은 바이트)
const _TPL_M = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M3 7.5 6 4.5l3 3"/></svg>';

/* ★★2026-10-10 (현빈 ③) — ★★옛 `enterBgPosDragMode`(%-기반 ★위치만 · ★크기 축 ★없음)에서
     ★★`enterFrameBgEditMode`(대리 → 에셋 편집기 · ★위치 px ＋ ★★크기 px)로 ★갈았다.
   ★현빈 원문 「★에셋블럭처럼 프레임블럭의 배경도 ★면 프레임안에서 이미지 ★위치나 ★크기 조절되게」
   ★★섹션과 ★같은 꼴로 ★토글이다 — ★선례 = `js/props/prop-section.js:574~577`.
   ⛔`enterBgPosDragMode` 로 ★되돌리지 ★마라: ★그 모드엔 ★★크기 축이 ★아예 ★없어 ★③ 이 ★다시 열린다. */
const _frameBgEdit = (el) => {
  if (el._secBgEditing) window.exitFrameBgEditMode?.(el);
  else                  window.enterFrameBgEditMode?.(el);
};

function rgbToHex(rgb) {
  if (!rgb || rgb === 'transparent') return '#ffffff';
  if (/^#/.test(rgb)) return rgb;
  const m = rgb.match(/\d+/g);
  if (!m || m.length < 3) return '#ffffff';
  return '#' + m.slice(0, 3).map(n => parseInt(n).toString(16).padStart(2, '0')).join('');
}

/* ── shape 타입별 아이콘 SVG ── */
const _SHAPE_ICONS = {
  star:      `<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><polygon points="8,2 9.8,6.2 14.5,6.2 10.8,8.9 12.2,13.5 8,10.8 3.8,13.5 5.2,8.9 1.5,6.2 6.2,6.2" fill="#888"/></svg>`,
  rectangle: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="2" y="4" width="12" height="8" rx="1" stroke="#888" stroke-width="1.4" fill="none"/></svg>`,
  ellipse:   `<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6" stroke="#888" stroke-width="1.4" fill="none"/></svg>`,
  line:      `<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><line x1="2" y1="14" x2="14" y2="2" stroke="#888" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  arrow:     `<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><line x1="2" y1="14" x2="14" y2="2" stroke="#888" stroke-width="1.6" stroke-linecap="round"/><polyline points="8,2 14,2 14,8" stroke="#888" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  polygon:   `<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><polygon points="8,2 14,12 2,12" stroke="#888" stroke-width="1.4" fill="none" stroke-linejoin="round"/></svg>`,
};
const _FRAME_ICON = `<svg width="16" height="16" viewBox="1.5 1.5 13 13" fill="none"><path fill="#888" fill-rule="evenodd" d="M5.5 3a.5.5 0 0 1 .5.5V5h4V3.5a.5.5 0 0 1 1 0V5h1.5a.5.5 0 0 1 0 1H11v4h1.5a.5.5 0 0 1 0 1H11v1.5a.5.5 0 0 1-1 0V11H6v1.5a.5.5 0 0 1-1 0V11H3.5a.5.5 0 0 1 0-1H5V6H3.5a.5.5 0 0 1 0-1H5V3.5a.5.5 0 0 1 .5-.5m4.5 7V6H6v4z" clip-rule="evenodd"/></svg>`;
const _BANNER_ICON = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#888" stroke-width="1.4"><rect x="2" y="4" width="12" height="8" rx="1.5"/><line x1="2" y1="7.5" x2="9" y2="7.5"/></svg>`;

/* ── 공통 헤더: Frame 이름 + 모드 토글 ── */
function _headerHTML(el, mode) {
  const id = el.id || '';
  // showFrameProperties는 frame-block 전용 패널.
  // banner-preset 변형은 컴포넌트 단위 — Banner 아이콘 + 'Banner' 라벨 사용.
  const isBanner = !!el.dataset.bannerPreset;
  /* 버즈(1012t1Z5) — 버즈 표식 프레임은 「Buzz」 + 전용 아이콘(이웃 모달 머리와 같은 꼴: 12px · viewBox 12 · 선 1.3 · #888).
     레이어 줄(js/panels/layer-panel-items.js)과 같은 판정 · 같은 그림을 쓴다(js/blocks/buzz-mark.js). 배너가 먼저다. */
  const isBuzz = !isBanner && isBuzzFrame(el);
  const icon = isBanner ? _BANNER_ICON : (isBuzz ? buzzIconSvg({ size: 12, stroke: '#888' }) : _FRAME_ICON);
  const defaultName = isBanner ? 'Banner' : (isBuzz ? 'Buzz' : 'Frame');
  return blockHeaderHTML({
      icon: `          ${icon}`,
      name: el.dataset.gridCell === 'true' && window.frameGridCellDisplayName ? window.frameGridCellDisplayName(el) : el.dataset.layerName,   // 13249 ⑪ — 새 그리드 칸 = 레이어 줄과 같은 이름(A•2 · 바꾼 이름은 그대로 · layer-panel-items.js:903)
      defaultName: defaultName,
      id: id,
    });
}

/* ════════════════════════════════════════
   AUTO 모드 (frame-block)
════════════════════════════════════════ */
/* ── 자유배치 자식 행 그루핑 (Step 1: 분석만) ── */
/* 프레임 폭 — style 값은 «px 일 때만» 믿는다(아래 ★수지④ 와 같은 뜻). ⌘G 틀·fullWidth 틀은 100% 라 parseInt 가 100 을 돌려줘 도형 150 이 stack 에서 716 으로 늘고 패딩 50 에서 폭이 풀렸다. */
function _framePxW(ss) {
  return (/^[\d.]+px$/.test(ss.style.width) ? parseInt(ss.style.width) : 0) || ss.offsetWidth || parseInt(ss.dataset.width) || 0;
}

function _analyzeFreeLayoutChildren(ss) {
  const directChildren = Array.from(ss.children).filter(c =>
    c.style.position === 'absolute' && c.id
  );
  const items = directChildren.map(c => {
    const left   = parseInt(c.style.left)   || 0;
    const top    = parseFloat(c.style.top)  || 0;   // 소수 그대로 — 정수로 읽으면 왕복마다 간격이 1px 씩 는다(자리·아래 이웃이 밀린다)
    /* ★수지④(2026-10-08) — style 값은 «px 일 때만» 믿는다. 글자 래퍼는 폭이 「100%」라 parseInt 가 100 을 돌려줘
       스택 변환이 그 글자를 100px 로 박았다(실측: 860→100 · 한 줄→세 줄). %·auto·빈 값이면 그려진 크기(offset*). */
    const _px = (v) => (/^-?[\d.]+px$/.test(v || '') ? Math.round(parseFloat(v)) : 0);
    const width  = _px(c.style.width)  || c.offsetWidth  || 0;
    const height = parseFloat(getComputedStyle(c).height) || c.offsetHeight || 0;
    return { el: c, id: c.id, left, top, width, height, bottom: top + height, right: left + width };
  });
  const rows = [];
  for (const it of [...items].sort((a, b) => a.top - b.top)) {
    /* 1px 겹침은 나란함이 아니다 — 소수 자리(57.59)를 정수로 읽으면 위 자식 밑변 58 · 아래 자식 위 57 로 겹쳐 읽혀, 간격 없이 붙은 자식이 왕복에서 «나란히» 로 막혔다 */
    const row = rows.find(r => it.top < r.maxBottom - 1 && it.bottom > r.minTop + 1);
    if (row) {
      row.items.push(it);
      row.maxBottom = Math.max(row.maxBottom, it.bottom);
      row.minTop    = Math.min(row.minTop, it.top);
    } else {
      rows.push({ items: [it], minTop: it.top, maxBottom: it.bottom });
    }
  }
  rows.forEach(r => r.items.sort((a, b) => a.left - b.left));
  rows.sort((a, b) => a.minTop - b.minTop);
  const vGaps = [];
  for (let i = 1; i < rows.length; i++) {
    vGaps.push(Math.round(rows[i].minTop - rows[i - 1].maxBottom));
  }
  const frameH = parseFloat(ss.style.height) || parseInt(ss.dataset.height) || ss.offsetHeight || 0;
  const frameW = _framePxW(ss);
  const padTop = rows.length ? Math.round(rows[0].minTop) : 0;
  const padBot = rows.length ? Math.max(0, Math.round(frameH - rows[rows.length - 1].maxBottom)) : 0;
  return { rows, vGaps, padTop, padBot, frameH, frameW };
}

function _logAnalysis(ss) {
  // (FIX-4) 이스터에그 게이팅 — off면 콘솔 디버그 함수 동작 차단
  if (window.isEasterEggEnabled && !window.isEasterEggEnabled('freeLayoutAnalyze')) return;
  const a = _analyzeFreeLayoutChildren(ss);
  const lines = [];
  lines.push(`프레임: ${ss.id} (${a.frameW}×${a.frameH})`);
  lines.push(`상단 여백: ${a.padTop}px / 하단 여백: ${a.padBot}px`);
  lines.push(`행 ${a.rows.length}개:`);
  a.rows.forEach((r, i) => {
    const desc = r.items.map(it => `${it.id} (X${it.left} W${it.width})`).join(', ');
    const tag  = r.items.length > 1 ? ` [가로 ${r.items.length}개]` : '';
    lines.push(`  행${i + 1} [Y${r.minTop}~${r.maxBottom}]${tag}: ${desc}`);
  });
  if (a.vGaps.length) lines.push(`세로 갭: ${a.vGaps.join(', ')}px`);
  console.log('[스택 변환 분석]\n' + lines.join('\n'));
  return a;
}
window.__analyzeFreeLayoutFrame = _logAnalysis;

/* ── Banner 외곽 자식 좌우 미러링 ──
   absolute 자식: style.left + dataset.offsetX 갱신
   normal flow 자식: style.marginLeft 갱신 (margin-right로 흡수)
   공식: newX = bannerWidth − x − childWidth */
function _swapBannerChildren(ss) {
  if (!ss?.dataset?.bannerPreset) return;
  // 줌 영향을 받지 않도록 inline style / dataset 픽셀값을 우선 사용
  const bannerWidth = parseInt(ss.style.width) || parseInt(ss.dataset.width) || 0;
  if (!bannerWidth) return;
  Array.from(ss.children).forEach(child => {
    const cw = parseInt(child.style.width) || parseInt(child.dataset.width) || 0;
    if (!cw) return;
    if (child.style.position === 'absolute') {
      const curX = parseFloat(child.style.left) || 0;
      const newX = bannerWidth - curX - cw;
      child.style.left = newX + 'px';
      if (child.dataset.offsetX !== undefined) child.dataset.offsetX = newX;
    } else {
      const curML = parseFloat(child.style.marginLeft) || 0;
      const newML = bannerWidth - curML - cw;
      child.style.marginLeft = newML + 'px';
    }
  });
  window.pushHistory?.();
  window.scheduleAutoSave?.();
}

/* ── 자유배치 → 스택 변환 (Step 2: 단일 자식 행만) ── */
/* ★★스택 프레임 ★자식의 ★«그려지는 폭»을 ★★«한 자리»에서 ★파생한다 (★①-가 · 현빈 2026-10-11)
 *  ★현빈: 「프레임 안에서 ★스택모드 일때 프레임블럭 안에서 ★좌우패딩이 ★먹히게 바란거였거든?」
 *
 *  ★★무엇이 문제였나(실측 2026-10-11 · t3frame):
 *    자유배치→스택 변환이 자식에 ★`style.width = it.width + 'px'` 를 박고 ★`alignSelf: center` 를 남긴다.
 *    그 둘이 함께면 ★★프레임 좌우 패딩이 ★★«항등식으로» ★소거된다 —
 *      틈 = pad + (전체폭 − 2·pad − 고른폭)/2 = (전체폭 − 고른폭)/2  ⇒ ★pad 가 ★사라진다
 *      ★잰 값: 860 프레임 · 고른폭 688 ⇒ pad 0·24·48·100 ★전부 ★틈 ★86 (대칭)
 *    ⇒ ★그래서 ★패딩 슬라이더를 ★아무리 올려도 ★★안쪽 블럭이 ★★안 들어왔다.
 *
 *  ★★왜 이 꼴인가 — ★«뜻»을 저장하고 ★«그림»을 ★파생시킨다(★지디 판정 ㉢):
 *    ★`dataset.stackW` = ★★«사용자가 ★자유배치에서 ★정한 폭» ⇒ ★★pad 와 ★무관한 ★참값. ★한 번만 박는다.
 *    ★`style.width`   = ★★«그려지는 폭» = ★★파생값(stackW − 2·pad) ⇒ ★★참값이 ★아니다.
 *    ⛔변환 쪽과 ★패딩 쪽 ★두 곳에서 ★각각 ★`style.width` 를 ★박으면 ★★그것이 ★★«둘째 명부»다 —
 *      ★pad 가 바뀔 때 ★한쪽만 ★고쳐져 ★두 값이 ★갈린다. ⇒ ★그래서 ★★부르는 자가 ★둘이어도 ★★계산은 ★이 함수 ★하나다.
 *
 *  ★★하한 — ⛔상수를 ★박지 ★않는다. ★남의 상수(그리드의 GRID_WIDTH_MIN)도 ★끌지 ★않는다(★뜻이 ★다르다).
 *    ★파생폭이 ★0 이하면 ★★«보존을 ★포기»하고 ★`style.width` 를 ★비운다 ⇒ ★내용이 ★칸을 ★채운다.
 *    ★까닭: ★패딩이 ★폭을 ★다 먹었으면 ★«고른 폭»을 ★지킬 ★자리가 ★없다. ★1px 로 ★남기면
 *      ★사람은 ★★«사라졌다»로 ★읽는다 — ★이 레포가 ★막아 둔 ★「보이는데 ★없는 것」의 ★사촌이다.
 *
 *  ★★정렬은 ★안 건드린다 — ★`alignSelf: center` 는 ★그대로다. ★실측(그 회차):
 *    ★네 패딩 ★전부에서 ★★틈이 ★대칭이고 ★`_renderedHAlign`(아래)의 ★답이 ★★`ss-align-hcenter` ★유지였다.
 *    ＋ ★정렬 단추를 ★진짜 눌러도 ★`applyFrameHAlignToChild` 는 ★`alignSelf` 만 바꾸고 ★이 폭을 ★안 덮었다. */
/* ★★«이 요소가 ★보이는 폭으로 ★가질 수 있는 ★최솟값» — ★★이 레포의 ★유일한 문장을 ★★한 자리로.
   ★원본은 ★`_renderAutoPanel` 의 ★폭 슬라이더 하한이었다(★`minWidth = isShapeFrame ? Math.min(width,20) : 200`).
   ★★2026-10-11(①-가): ★스택 파생폭의 ★하한도 ★★같은 문장을 ★써야 해서 ★뽑았다 —
     ⛔주석으로 「둘을 맞춰라」라 ★쓰지 ★않는다. ★★명부가 둘이면 ★경고로 ★못 막는다 ⇒ ★★파생시켜 ★하나로.
   ★부르는 자 ★둘: ⑴ 폭 슬라이더(`minWidth`) ⑵ `_applyStackChildWidths` 의 ★클램프.
   ⚠️★두 자리의 ★«주어»가 ★다르다 — ⑴ 은 ★프레임 자신, ⑵ 는 ★그 자식. ★그래서 ★요소와 폭을 ★★받는다.
   ⛔수(20·200)를 ★여기 밖에서 ★다시 적지 ★마라. ★높이 축(`minHeight` · :870)은 ★다른 자다 — ★안 묶었다. */
function minVisibleWidth(el, width) {
  return _isShapeFrameEl(el) ? Math.min(width, 20) : 200;
}
/* ★★«합친 것을 ★재는 자»를 위해 ★내놓는다 — ★부르는 둘이 ★같은 `el` 에 ★같은 답을 받나를
   ★검사가 ★직접 ★물어볼 수 있게(★`tests/dom/stack-padx-works` P5). ⛔제품 코드는 ★이걸 ★안 쓴다. */
if (typeof window !== 'undefined') window.__minVisibleWidth = minVisibleWidth;

/* ★★파생식 — ★★«클램프»다: ★`w = min( max(stackW − 2·pad, 하한), ★안쪽폭 )`  (★2026-10-11 지디 판정)
   ★★이 자리는 ★오늘 ★식을 ★세 번 ★갈았다. ★★고른 까닭을 ★수로 남긴다 — ⛔«그때 그렇게 정했다»로 두지 않는다.
   ⑴ ★★처음: ★`stackW − 2·pad`(★계수 1) ⇒ ★★깨졌다. ★`stackW < 2·pad` 면 ★하한이 ★무엇이든 ★계수 1 이 ★불가능하고,
      ★★실측으로 ★도형 기본 ★100px 자식이 ★pad 48 ⇒ ★4px, ★pad 50 ⇒ ★★760px 로 ★«튀었다»(걸음 ★한 칸 사이).
   ⑵ ★★다음: ★비율 `stackW × 안쪽/frameW` ⇒ ★튐은 ★사라졌으나 ★★«먹히는 양»이 ★작았다.
      ★★틈 이동(pad 0→100 · 프레임 860) — ★비율 vs ★클램프:
        ★grid 688  ＋80  vs ★★＋100      ★글자틀 339 ＋39 vs ★＋69
        ★도형 100  ＋11  vs ★★＋40       ★캔버스 360 ＋42 vs ★＋80
      ⇒ ★★도형에서 ★pad ★100 을 줬는데 ★★＋9px 였다(★비율) — ★현빈 문장(「좌우패딩이 먹히게」)이 ★그 종에서 ★거짓이다.
   ⑶ ★★그래서 ★클램프. ★하한은 ★`minVisibleWidth` ★하나에서 오고(★위 머리말), ★★«수를 ★고르지 ★않았다».
   ★★하한에 ★닿는 자식(프레임 860 · 패딩칸 0~100 ★전수): ★도형 100 ⇒ pad ★42 · ★글자틀 339 ⇒ pad ★72 ·
     ★캔버스 360 ⇒ pad ★82 · ★grid 688 ⇒ ★★안 닿는다.
   ★★그 «닿음»이 ★★좋은 쪽이라는 것도 ★쟀다 — ★하한을 ★0 으로 두면 ★★글자틀이 ★pad 100 에서 ★139px 로 좁아져
     ★★줄이 ★2 → ★★4 로 ★늘고 ★높이가 ★115 → ★230 이 된다(= ★수지④ 증상). ★하한이 ★있으면 ★200px·★줄 2 로 ★멈춘다.
   ★★가둠 ★둘 — ★둘 다 ★«수»가 아니라 ★제약에서 나온다:
     ⒜ ★`Math.min(base, …)` — ★자식이 ★하한보다 ★이미 ★좁으면(비도형 180px 등) ★★pad 0 에서 ★넓어진다(★주 단언 ⒜ 가 깨진다)
     ⒝ ★`Math.min(…, inner)` — ★자식은 ★자기 상자보다 ★넓을 수 ★없다. ★없으면 ★프레임 400＋pad 100 에서 ★그리드가
        ★488px 로 남아 ★패딩 상자를 ★144px/쪽 ★침범하고 ★프레임을 ★44px/쪽 ★벗어난다(★실측 · overflow:hidden 이라 ★잘린다)
   ⛔`frameW` 를 ★변환 시점 값으로 ★굳히지 ★마라 — ★굳히면 ★둘째 명부가 된다. ★«지금» 값을 ★읽고 ★꼴은 ★`:100` 과 같다.
   ★★부르는 자 ★셋: ★변환 끝 · ★`applyPadX` · ★`applyWidth`. ⛔셋 중 하나라도 빠지면 ★값이 ★조용히 ★머문다
     (★실측: ★`applyWidth` 가 빠진 판에서 ★pad 100 고정 · 너비 400→860 일 때 ★그리드가 ★344 에 ★머물렀다). */
function _stackDrawnW(c, base, frameW, pad) {
  /* ★62 IAL-FRAME-SIZE-PAD-01(지디 11505 = Figma) — 위 클램프(현빈 10-11)를 걷었다: ★Fixed 자식(stackW = 사용자가 정한 폭)은
     ★패딩·프레임 폭에 안 깎인다(실측: 사각 100 이 pad 20 → 60 · pad 60 → 20). 패딩은 «내용 칸»만 줄이고, 그 칸에 맞추는 건
     ★Fill 자식(stackW 없음 · 폭 빈칸)이다 — CSS 가 하므로 이 함수에 안 온다(10-11 «패딩이 먹는다»는 Fill 에서 그대로).
     넘친 부분은 부모 clip 규칙 몫. 부르는 자·서명은 그대로(변환 왕복 비교 :297 도 이 답을 쓴다). */
  return base;
}
function _applyStackChildWidths(ss) {
  if (!ss || ss.dataset.freeLayout === 'true') return 0;
  const pad = parseFloat(getComputedStyle(ss).paddingLeft) || 0;
  const frameW = _framePxW(ss);
  const inner = frameW - 2 * pad;
  let n = 0;
  for (const c of ss.children) {
    const base = parseFloat(c.dataset && c.dataset.stackW);
    if (!Number.isFinite(base)) continue;
    /* ★안쪽 폭이 ★0 이하면 ★그릴 칸이 ★없다 ⇒ ★보존을 포기한다(거기서는 ★그것이 ★뜻이다) */
    if (!(frameW > 0) || !(inner > 0)) { c.style.width = ''; n++; continue; }
    c.style.width = _stackDrawnW(c, base, frameW, pad) + 'px';
    n++;
  }
  return n;
}
if (typeof window !== 'undefined') window._applyStackChildWidths = _applyStackChildWidths;

function _convertFreeLayoutToStack(ss) {
  // (FIX-4) 이스터에그 게이팅 — off면 콘솔 디버그 변환 함수 동작 차단
  if (window.isEasterEggEnabled && !window.isEasterEggEnabled('freeLayoutAnalyze')) return false;
  const a = _analyzeFreeLayoutChildren(ss);
  const multiRows = a.rows.filter(r => r.items.length > 1);
  if (multiRows.length > 0) {
    window.showToast?.('나란히 놓인 자식이 있으면 stack 으로 바꿀 수 없습니다. 위아래로 옮긴 뒤 다시 눌러 주세요.');   // 네이티브 alert 은 렌더러를 얼리고 CDP 도 막는다
    return false;
  }
  if (a.rows.length === 0) {   // 지디 2-1 ⓑ — 빈 프레임도 모드 값만 바꿈(옛: 토스트로 막음) · 아래 끝 줄과 같은 꼴 · 이력 한 칸(push-after)
    window.pushHistory?.();
    const h0 = Math.round(ss.offsetHeight);   // 빈 프레임 높이 승계(지디 · 현빈 0.9.15) — 옛 Free 높이 = Stack min-height(스택 바 손잡이 overlay-handles.js _onStackBarDown 과 같은 꼴 · height 비움)
    delete ss.dataset.freeLayout;
    ss.dataset.fullWidth = 'true';
    ss.style.height = '';
    if (h0 > 0) { ss.style.minHeight = h0 + 'px'; ss.dataset.height = String(h0); } else { ss.style.minHeight = ''; delete ss.dataset.height; }
    window.pushHistory?.('stack 으로 전환');
    window.scheduleAutoSave?.();
    window.buildLayerPanel?.();
    window.showFrameProperties?.(ss);
    return true;
  }

  window.pushHistory?.();

  const parentW = a.frameW;
  const orderedItems = a.rows.map(r => r.items[0]);

  for (const it of orderedItems) {
    const c = it.el;
    c.style.position = '';
    c.style.left = '';
    c.style.top = '';
    c.style.flexShrink = '0';
    if (it.width < parentW) {
      /* ★«뜻»만 박는다 — ★그려지는 폭은 ★`_applyStackChildWidths` 가 ★파생한다(그 머리말의 까닭) */
      /* stack→free 가 남긴 뜻이 지금 폭을 그대로 내면 그 뜻을 쓴다 — 지금 폭을 뜻으로 박으면 왕복마다 2·pad 씩 준다(636→556→476). free 에서 폭을 바꿨으면 안 맞아 아래 줄로 간다. */
      const kept = parseFloat(c.dataset.stackW), pad = parseFloat(getComputedStyle(ss).paddingLeft) || 0;
      if (!(Number.isFinite(kept) && Math.round(_stackDrawnW(c, kept, parentW, pad)) === it.width)) c.dataset.stackW = String(it.width);
      c.style.alignSelf = 'center';
      if (c.dataset.textFrame === 'true') delete c.dataset.align;   // 326 덧 ③ — 글 흐름 정렬 키 = alignSelf 짝 · 여기서 다시 쓰면 키는 걷는다(낡은 키 0)
    } else {
      /* ★보존 «안 함» 갈래 — ★`stackW` 를 ★떼고 ★폭도 ★여기서 ★비운다.
         ⛔이것이 ★«둘째 명부»가 ★아니다: ★`_applyStackChildWidths` 는 ★`stackW` 가 ★없는 자식을
         ★★건너뛰므로(★그 함수의 `continue`) ★★이 자리에서 ★비우지 않으면 ★옛 폭이 ★남는다.
         ⇒ ★★«파생값을 ★계산하는 자»는 ★여전히 ★그 함수 ★하나이고, ★여기는 ★★«뜻을 ★지우는 자»다. */
      delete c.dataset.stackW;
      c.style.width = '';
      c.style.alignSelf = '';
      if (c.dataset.textFrame === 'true') delete c.dataset.align;   // 326 덧 ③ — 위와 같음
    }
  }

  orderedItems.forEach(it => it.el.remove());

  const insertGap = (h) => {
    if (h <= 0) return;
    const gb = window.makeGapBlock();
    gb.style.height = h + 'px';
    gb.dataset.h = h;
    ss.appendChild(gb);
    window.bindBlock?.(gb);
  };

  if (a.padTop > 0) insertGap(a.padTop);
  for (let i = 0; i < orderedItems.length; i++) {
    ss.appendChild(orderedItems[i].el);
    if (i < a.vGaps.length) insertGap(a.vGaps[i]);
  }
  if (a.padBot > 0) insertGap(a.padBot);

  delete ss.dataset.freeLayout;
  delete ss.dataset.height;
  ss.dataset.fullWidth = 'true';
  ss.style.height = '';
  ss.style.minHeight = '';
  /* ★스택이 «된 뒤»에 파생한다 — 그 함수가 `freeLayout` 을 보고 비켜 가므로 순서가 뜻을 가른다 */
  _applyStackChildWidths(ss);
  orderedItems.forEach(it => window.rebirthFlowUnit?.(it.el));   // absolute 때 묶인 처리기(드롭 자리 없음·옛 좌표 끌기)를 버리고 다시 연 판과 같게 묶는다 — S3 B-5 · S6 ④⑤
  _applyStackChildWidths(ss);   // 위 다시 묶기가 다시 그리며 캔버스 등의 폭을 모델 값으로 되쓴다 ⇒ 파생 폭을 다시 놓는다(P7)

  window.pushHistory?.('stack 으로 전환');   // 지디 2-1 ⓐ — 끝 표본(push-after) · 앞 표본(위 push-before)은 그대로 · Stack→Free «전/후» 짝과 같은 꼴
  window.scheduleAutoSave?.();
  window.buildLayerPanel?.();
  window.showFrameProperties?.(ss);
  return true;
}
window.__convertFreeLayoutToStack = _convertFreeLayoutToStack;

/* 현빈 0.9.10 FRAME-STACK-TO-FREE-NO-WAY-BACK-01 — 피그마 Remove auto layout: 자식이 지금 자리·크기 그대로 좌표로 고정된다. 이 프레임 한 층만, 옛 free 좌표는 안 되살린다.
   자리는 다른 자식을 빼기 «전»에 전부 읽어야 흐름이 안 밀린다. 소수까지 그대로 박는다(흐름 자리 111.59 를 112 로 고정하면 0.41px 튄다).
   투명한 간격 블럭은 걷는다 — 흐름에서 자리를 벌리는 일만 하고, 좌표에선 할 일이 없으며 남기면 다시 stack 으로 갈 때 자식으로 세어진다.
   시험: tests/dom/frame-stack-to-free-296.dom.spec.js */
function _convertStackToFree(ss) {
  window.pushHistory?.('free 로 전환 전');
  /* 회전이 끼면 rect 가 회전 상자라 배율·폭·소수 자리를 못 믿는다(줄 폭 716→660 · 0.41px 튐) — 재는 동안만 이 프레임·조상·자식의 transform 을 풀고 끝에서 그대로 돌린다. 칠하기 전이라 화면엔 안 나온다. */
  const flowKids = [...ss.children].filter(c => c.style.position !== 'absolute');
  const bare = [...flowKids, ...flowKids.flatMap(c => c.classList.contains('row') ? [...c.children] : [])];
  for (let e = ss; e && !e.classList.contains('section-block'); e = e.parentElement) bare.push(e);
  const transforms = bare.map(e => [e, e.style.transform]);
  bare.forEach(e => { e.style.transform = 'none'; });
  const fr = ss.getBoundingClientRect(), k = (fr.width / ss.offsetWidth) || 1;
  const offsetIn = (el) => {
    let x = 0, y = 0; for (let e = el; e && e !== ss; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; }
    const q = el.getBoundingClientRect(), fx = (q.left - fr.left) / k - ss.clientLeft, fy = (q.top - fr.top) / k - ss.clientTop;
    return [Math.abs(fx - x) < 1 ? +fx.toFixed(2) : x, Math.abs(fy - y) < 1 ? +fy.toFixed(2) : y];
  };
  const isSpacer = (c) => { if (!c.classList.contains('gap-block')) return false; const cs = getComputedStyle(c); return cs.backgroundImage === 'none' && /^(transparent|rgba\(0, 0, 0, 0\))$/.test(cs.backgroundColor); };
  const flow = [...ss.children].filter(c => c.style.position !== 'absolute' && !c.classList.contains('frame-resize-handle') && !c.classList.contains('drop-indicator'));
  const spots = flow.filter(c => !isSpacer(c)).map(c => {
    const kids = c.classList.contains('row') ? [...c.children].filter(k => !k.classList.contains('drop-indicator')) : [];
    const [x, y] = offsetIn(c);
    const grids = [c, ...kids].filter(g => g.classList.contains('grid-block')).map(g => [g, Math.round(parseFloat(getComputedStyle(g).width))]);
    return { c, x: kids.length ? Math.min(...kids.map(k => offsetIn(k)[0])) : x, y, w: getComputedStyle(c).width, grids };
  });
  const { width: frameW, height: frameH } = getComputedStyle(ss);   // 소수 그대로 — 반올림하면 아래 이웃이 1px 밀린다
  ss.dataset.freeLayout = 'true';
  delete ss.dataset.fullWidth;
  ss.dataset.width = String(Math.round(parseFloat(frameW))); ss.dataset.height = String(Math.round(parseFloat(frameH)));
  ss.style.width = frameW; ss.style.height = frameH; ss.style.minHeight = frameH;
  flow.filter(isSpacer).forEach(c => c.remove());
  const padX = parseFloat(getComputedStyle(ss).paddingLeft) || 0;
  for (const { c, x, y, w, grids } of spots) {
    if (!padX) delete c.dataset.stackW;
    grids.forEach(([g, gw]) => window.fitGridWidthToFreeFrame?.(g, ss, gw));   // 지금 폭을 키에 — 안 적으면 settleRowInFreeFrame 이 프레임의 80% 로 줄인다(716→573)
    c.style.alignSelf = ''; c.style.flexShrink = ''; c.style.margin = '0';
    if (c.dataset.textFrame === 'true') delete c.dataset.align;   // 326-r2 ③ — 글 흐름 정렬 키 = alignSelf 짝 · 같이 걷음(⌘Z 한 번에 돌아옴)
    if (!window.settleRowInFreeFrame?.(ss, c, 'inplace') && !/px$/.test(c.style.width)) c.style.width = w;   // 줄·패널 블럭의 폭은 그 문이 정한다
    c.style.position = 'absolute'; c.style.left = x + 'px'; c.style.top = y + 'px';
    c.dataset.offsetX = String(Math.round(x)); c.dataset.offsetY = String(Math.round(y));
    if (c.dataset.textFrame === 'true') c.dataset.width = String(Math.round(parseFloat(c.style.width)));
    if (padX && !c.dataset.stackW) c.dataset.stackW = String((/px$/.test(c.style.width) ? Math.round(parseFloat(c.style.width)) : c.offsetWidth) + 2 * padX);   // 패딩을 먹기 전 폭 = stackW 의 뜻 — 다시 stack 으로 갈 때 _convertFreeLayoutToStack 이 읽는다
    if (c.hasAttribute('draggable')) c.setAttribute('draggable', 'false');
  }
  transforms.forEach(([e, t]) => { e.style.transform = t; });
  spots.forEach(({ c }) => c._bindAbsCellDrag?.());   // 흐름으로 묶인 자식 프레임에 좌표 끌기만 — 안 걸면 free 로 바꾼 뒤 안 움직인다
  window.pushHistory?.('free 로 전환');
  window.scheduleAutoSave?.();
  window.buildLayerPanel?.();
  window.showFrameProperties?.(ss);
}

function _renderAutoPanel(ss) {
  const isShapeFrame = _isShapeFrameEl(ss);   // ★직속 판정 SSOT(자손 검색 ✗, 0918)
  /* 142 SLIDE-CELL-PANEL-PARITY-02(ⓐ) — 슬라이드 칸이면 «슬라이드 칸» 조각(prop-slide slideCellPanelParts) · 그 밖 프레임은 null = 아래 칸 갈래 전부 안 탐(일반 프레임 패널 무변) */
  const _cellParts = ss.dataset.sldCell === '1' ? (window.slideCellPanelParts?.(ss) || null) : null;
  const isFreeLayout = ss.dataset.freeLayout === 'true';
  /* 그리드 호스트(frame-grid.js) — Layout 절의 자유/스택 바꾸기 대신 «열·행 수 + 열/행 간격»(P2 ② · D6 «같은 패널»: 옛 그리드 칸 수·간격).
     자유/스택 바꾸기는 호스트를 깨므로 안 보인다. 정렬 3×2 는 «모든 칸»에 건다(D3 · 아래 _setAlign). */
  const _gm = ss.dataset.layout === 'grid' ? (window.readFrameGrid?.(ss) || null) : null;
  /* P2 D4 칸 선 한 벌(호스트 data-grid-lines) — 칸 테두리 · 열/행 사이 줄 · 바깥 선. 굵기 0 = 끔.
     shortcut: 줄은 «모든 경계» 한 벌만 — 경계별 켬(on[])은 API(frameGridSetLines)로만, 패널 경계별 단추가 필요해지면 그때. */
  const _glHtml = (m) => {
    const row = (k, label, a, extra) => `
      <div class="prop-row" style="gap:var(--ui-space-1);flex-wrap:wrap;">
        <span class="prop-label">${label}</span>
        <input type="number" class="prop-number" id="ss-gl-${k}-w" min="0" max="20" value="${a?.w || 0}" title="${_frEn() ? `${label} weight (px · 0 = off)` : `${label} 굵기(px · 0 = 끔)`}" style="width:calc(var(--ui-input-h) + var(--ui-space-4) + var(--ui-space-1));">
        <input type="text" class="prop-input" id="ss-gl-${k}-color" value="${a?.color || ''}" placeholder="#d1d5db" title="${_frEn() ? `${label} color` : `${label} 색`}" style="width:calc(var(--ui-input-h) * 3);font-size:var(--ui-fs-base);height:var(--ui-input-h);">
        ${extra}
      </div>`;
    const sty = (k, v) => `<select class="prop-select" id="ss-gl-${k}-style" title="${_frEn() ? 'Style' : '종류'}" style="height:var(--ui-input-h);font-size:var(--ui-fs-base);">${['solid', 'dashed', 'dotted'].map(o => `<option value="${o}"${(v || 'solid') === o ? ' selected' : ''}>${o}</option>`).join('')}</select>`;
    const rule = (k, a) => `<input type="number" class="prop-number" id="ss-gl-${k}-inset" min="0" max="400" value="${a?.inset || 0}" title="${_frEn() ? 'Inset (px)' : '들임(px)'}" style="width:calc(var(--ui-input-h) + var(--ui-space-4) + var(--ui-space-1));"><select class="prop-select" id="ss-gl-${k}-span" title="${_frEn() ? 'Span' : '이어짐'}" style="height:var(--ui-input-h);font-size:var(--ui-fs-base);"><option value="cell"${a?.span !== 'through' ? ' selected' : ''}>Per cell</option><option value="through"${a?.span === 'through' ? ' selected' : ''}>Continuous</option></select>`;
    const sd = m.outer?.sides || [true, true, true, true];
    return `<div class="prop-sub-label" style="margin-top:var(--ui-space-1_5);font-size:var(--ui-fs-base);color:var(--ui-text-muted);">Cell lines</div>`
      + row('box', 'Cell border', m.box, sty('box', m.box?.style))
      + row('col', 'Column gap', m.col, rule('col', m.col))
      + row('row', 'Row gap', m.row, rule('row', m.row))
      + row('outer', 'Outer border', m.outer, sty('outer', m.outer?.style) + ['Top', 'Right', 'Bottom', 'Left'].map((t, i) => `<label style="font-size:var(--ui-fs-base);display:inline-flex;align-items:center;gap:var(--ui-space-0_5);"><input type="checkbox" id="ss-gl-outer-s${i}"${sd[i] ? ' checked' : ''}>${t}</label>`).join(''));
  };
  /* 12818 ⓒ(현빈 · 대성 261207) — 탭 없이 «고른 것 따라»: 머리띠를 고르면 그 열 비율 / 그 행 높이 하나만(옛 data-scope col·row 줄) · 그 밖(그리드 고름) = 블록 칸 */
  const _band = _gm && window.frameGridBandSel?.()?.host === ss ? window.frameGridBandSel() : null;
  const _bandHtml = !_band ? '' : _band.axis === 'col' ? `
      <div class="prop-row" style="gap:var(--ui-space-1_5);">
        <span class="prop-label" id="ss-grid-band-lab">Column ${_band.i + 1} ratio</span><input type="number" class="prop-number" id="ss-grid-band-colw" min="0.1" max="100" step="0.1" value="${parseFloat(_gm.cols[_band.i]) || 1}" title="${_frEn() ? "This column's width ratio (fr · other columns stay)" : '이 열의 너비 비율(fr · 다른 열은 그대로)'}">
      </div>` : `
      <div class="prop-row" style="gap:var(--ui-space-1_5);">
        <span class="prop-label" id="ss-grid-band-lab">Row ${_band.i + 1} height</span><input type="number" class="prop-number" id="ss-grid-band-rowh" min="0" max="3000" placeholder="auto" value="${_gm.rows[_band.i] === 'auto' ? '' : parseFloat(_gm.rows[_band.i])}" title="${_frEn() ? 'Minimum height of this row (px · empty = auto)' : '이 행 최소 높이(px · 비우면 auto)'}">
      </div>`;
  const _pickR = _gm ? window.frameGridPickedRange?.(ss) : null;   // 현빈 13168 106 ② — 끌어 고른 칸 범위(둘 이상)면 맨 위에 «칸 합치기»(범위 통째)
  const _bbgOn = _gm && !!window.isGridBbgWrap?.(ss.parentElement);
  const _bbgNo = _gm && !_bbgOn ? (window.frameGridBlockBgBlocked?.(ss) || '') : '';
  const _bbgClip = _bbgOn && clipsContent(ss.parentElement);   // #255 — 바깥 틀 자름 판정(술어 한 자리)
  const _bbgSelf = !!window.isGridBbgWrap?.(ss);   // 감싼 틀 자기 패널에도 끄는 문(지디 105 리뷰 2차 ③)
  const _bbgSelfHtml = _bbgSelf ? `
      <div class="prop-row"><button type="button" class="prop-action-btn secondary" id="ss-grid-bbg-off-self" style="flex:1 1 0;" title="${_frEn() ? 'Remove only the outer frame and keep the grid and its blocks in place (deleting this frame deletes the grid too)' : '바깥 프레임만 걷고 그리드·안 블럭은 제자리로(이 틀을 지우면 그리드까지 지워져요)'}">Remove block background</button></div>` : '';
  /* C7c merge · 탑 판정(13427 ③ «남는 차이 = Component 탭» · 13108 G1 표준 L4 «Dimensions > Padding > 그리드 피커 > Gap») — 칸 수 피커·칸 간격 = Layout(Padding 절 아래) · 그 밖(블럭 배경·칸 합치기·열 비율·행 높이·칸 선·머리띠 판) = Component(special) · 마크업·id·배선 무변 */
  const _gridLayoutHtml = _gm && !_band ? `
      ${gridPickerHeadHTML({ id: 'ss-grid', cols: _gm.cols.length, rows: _gm.rows.length, open: discSecOpen(ss, 'gridpicker', true) })}   <!-- #198 — 공용 Grid picker 부품(_grid-picker.js · PART-grid-picker-13671) · id ss-grid-cols/rows/picker 무변 · 접기 기억 = discSec(저장 0) -->
      ${sliderRowHTML('Column gap', 'ss-grid-colgap-slider', 'ss-grid-colgap', { min: -50, max: 200, step: 2, value: _gm.colGap })}
      ${sliderRowHTML('Row gap', 'ss-grid-rowgap-slider', 'ss-grid-rowgap', { min: -50, max: 200, step: 2, value: _gm.rowGap })}
` : '';
  const _gridHostHtml = _band ? _bandHtml : _gm ? `
      <div class="prop-row"><button type="button" class="prop-action-btn secondary" id="ss-grid-bbg-toggle" style="flex:1 1 0;"${_bbgNo ? ' disabled' : ''} title="${_bbgNo || (_frEn() ? 'Outer frame around the grid — background · padding · corners · shadow · stroke' : '그리드를 감싼 바깥 프레임 — 배경·여백·모서리·그림자·선')}">${_bbgOn ? 'Select block background' : 'Add block background'}</button>${_bbgOn ? `<button type="button" class="prop-action-btn secondary" id="ss-grid-bbg-off" style="flex:1 1 0;" title="${_frEn() ? 'Remove the outer frame and put the grid back' : '바깥 프레임을 걷고 그리드를 제자리로'}">Remove block background</button>${/* #255·#326(지디 판) — 엔드슬롯 = 바깥 틀 표준 Clip content(data-clip-content · 새 키 0) · 켬 = 넓힌 그리드가 배경 밖이면 자름 */ ''}<button type="button" class="prop-chain-btn${_bbgClip ? ' active' : ''}" id="ss-grid-bbg-clip" data-part="end-slot" aria-pressed="${_bbgClip}" aria-label="Clip content" title="${_bbgClip ? (_frEn() ? 'Clipping the grid outside the background — click to show it' : '배경 밖 그리드 자르는 중 — 눌러서 밖으로 보이게') : (_frEn() ? 'Clip the grid outside the background (Clip content)' : '배경 밖으로 나간 그리드 자르기(Clip content)')}"><svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><rect x="2.5" y="2.5" width="7" height="7" rx="1"/><path d="M1 4.5h1.5M9.5 7.5H11M4.5 1v1.5M7.5 9.5V11"/></svg></button>` : ''}</div>${_pickR ? `
      <div class="prop-row"><button type="button" class="prop-action-btn" id="ss-grid-merge-range" style="flex:1 1 0;">Merge cells (${_pickR.n})</button></div>` : ''}
      <div class="prop-row" style="gap:var(--ui-space-1_5);">
        <span class="prop-label">Column ratio</span><input type="text" class="prop-input" id="ss-grid-ratio" placeholder="1:1" title="${_frEn() ? 'e.g. 1:2:1 → 25/50/25% (one per column · fr)' : '예: 1:2:1 → 25/50/25% (열 수와 같은 개수 · fr)'}" value="${_gm.cols.map(t => (/fr$/.test(t) ? parseFloat(t) : t)).join(':')}" style="flex:1 1 0;min-width:0;font-size:var(--ui-fs-base);height:var(--ui-input-h);">
      <button type="button" class="prop-icon-btn" data-part="end-slot" id="ss-grid-ratio-reset" title="Even column widths" aria-label="Even column widths">${RESET_ICON_SVG}</button>
      </div>
      <div class="prop-row" style="gap:var(--ui-space-1);flex-wrap:wrap;">
        <span class="prop-label">Row height</span>${_gm.rows.map((t, r) => `<input type="number" class="prop-number" id="ss-grid-rowh-${r}" min="0" max="3000" placeholder="auto" title="${_frEn() ? `Minimum height of row ${r + 1} (px · empty = auto)` : `${r + 1}행 최소 높이(px · 비우면 auto)`}" value="${t === 'auto' ? '' : parseFloat(t)}" style="width:calc(var(--ui-input-h) + var(--ui-space-4) + var(--ui-space-3));">`).join('')}
      </div>${_glHtml(window.readFrameGridLines?.(ss) || {})}` : '';
  /* 그리드 칸 — Layout 절의 자유/스택 바꾸기(칸을 깨는 것) 대신 «칸 머리»(자리·span) + 합치기/풀기(옛 그리드 우클릭 합치기 · 대조표 C·F · P2 B2) */
  const _gcell = ss.dataset.gridCell === 'true' && ss.parentElement?.dataset?.layout === 'grid' ? { r: +ss.dataset.gr || 0, c: +ss.dataset.gc || 0, rs: +ss.dataset.grs || 1, cs: +ss.dataset.gcs || 1, g: window.readFrameGrid?.(ss.parentElement) } : null;
  /* 현빈 13624 — 패널 «오른쪽과/아래와 합치기» = 옆 칸이 같은 행/열 크기일 때만(걸치면 frameGridMerge 가 넓힘 → 막음 · 범위 «칸 합치기»·⌘M 은 13617 그대로) · 이웃 없음/빠진 자리도 막음 · 판정 = readFrameGrid 칸 셈 한 자리 */
  const _gNb = (dr, dc) => { const g = _gcell?.g; if (!g) return null; const r = _gcell.r + dr, c = _gcell.c + dc; return g.cells.find((k) => k.r <= r && r < k.r + k.rs && k.c <= c && c < k.c + k.cs) || null; };
  const _gRightNo = _gcell ? (() => { const n = _gNb(0, _gcell.cs); return !n || n.r !== _gcell.r || n.rs !== _gcell.rs ? (n ? 'span' : 'end') : ''; })() : '';
  const _gDownNo = _gcell ? (() => { const n = _gNb(_gcell.rs, 0); return !n || n.c !== _gcell.c || n.cs !== _gcell.cs ? (n ? 'span' : 'end') : ''; })() : '';
  const _gcellHtml = _gcell ? `
      <div class="prop-row" style="gap:var(--ui-space-1_5);">
        <span id="ss-gcell-at" style="font-size:var(--ui-fs-base);font-weight:500;flex:1;">Cell ${_gcell.r + 1}·${_gcell.c + 1}</span>
        <span id="ss-gcell-span" style="font-size:var(--ui-fs-base);color:var(--ui-text-muted);">${_gcell.rs > 1 || _gcell.cs > 1 ? `${_gcell.rs}×${_gcell.cs} merged` : ''}</span>
      </div>
      <div class="prop-row" style="gap:4px;">
        <button class="prop-action-btn secondary" id="ss-gcell-merge-right" style="height:var(--ui-input-h);padding:0 var(--ui-space-2);font-size:var(--ui-fs-base);flex:1 1 0;"${_gRightNo ? ` disabled title="${_gRightNo === 'span' ? (_frEn() ? "Can't merge with a cell of a different size" : '크기가 다른 칸과는 합칠 수 없어요') : (_frEn() ? 'No cell to the right to merge' : '오른쪽에 합칠 칸이 없어요')}"` : ''}>Merge right</button>
        <button class="prop-action-btn secondary" id="ss-gcell-merge-down" style="height:var(--ui-input-h);padding:0 var(--ui-space-2);font-size:var(--ui-fs-base);flex:1 1 0;"${_gDownNo ? ` disabled title="${_gDownNo === 'span' ? (_frEn() ? "Can't merge with a cell of a different size" : '크기가 다른 칸과는 합칠 수 없어요') : (_frEn() ? 'No cell below to merge' : '아래에 합칠 칸이 없어요')}"` : ''}>Merge down</button>
        <button class="prop-action-btn secondary" id="ss-gcell-unmerge" style="height:var(--ui-input-h);padding:0 var(--ui-space-2);font-size:var(--ui-fs-base);flex:1 1 0;"${_gcell.rs > 1 || _gcell.cs > 1 ? '' : ' disabled title="Not a merged cell — nothing to unmerge"'}>Unmerge</button>
      </div>` : '';
  const rawBg  = ss.style.backgroundColor || ss.dataset.bg || '#f5f5f5';
  // T-059 2라운드: 그라데이션 배경이면 rawBg 는 'initial'/그라데이션 문자열 → rgbToHex 가 #ffffff·쓰레기 hex 를 냈다.
  //   그 값은 스와치(단색 표시)·Solid 복귀 색이 됐다 → 그라데이션 CSS 를 따로 잡아 wireColorField(gradientValue)로 넘긴다.
  const bgGradCss = [ss.dataset.bg, ss.style.backgroundImage].find(v => /gradient\s*\(/i.test(v || '')) || '';
  const _varFb = (String(rawBg).match(/var\(\s*--color-[^,]+,\s*(#[0-9a-f]{6})/i) || [])[1];   /* ① 195 VAR 칩 바인딩(var(--color-x, #hex)) — 칸엔 fallback hex(prop-section.js:598 같은 식) */
  const hexBg  = bgGradCss ? '#ffffff' : _varFb || rgbToHex(rawBg);   // 그라데이션이면 wireColorField 가 첫 스탑 색으로 덮는다
  const bgAlpha = bgGradCss ? 100 : parseAlphaFromColor(rawBg);
  const fillOn = !!bgGradCss || rawBg !== 'transparent';   // 표준 Fill F2 — «없음» = 'transparent'(새 프레임 기본도 이 값 = 머리 ＋ 만) · 알파 0 rgba = 켬·0%(옛 바이트)
  const padY   = Math.round(panelRenderedPx(ss, 'paddingTop'));   // 묶음 B E115 — 그려진 위 여백(_frameDecorCss 는 dataset.padding+인라인 padding 으로 그린다 · 옛 표시는 dataset.padY 만 → 0)
  /* ★★2026-10-11 — ★여기 ★있던 식을 ★★`js/drag-utils.js` ★`framePadXData` 로 ★★파생시켰다.
     ⚰️★옛 줄: ★`parseInt(ss.dataset.padX) || parseInt(ss.style.paddingLeft) || 0`   // F5: 데이터 칸이 없던 옛 프레임은 인라인 padding 을 읽는다
     ★★까닭: ★`effectiveSectionPadX` 가 ★★«자르는 프레임 안»에서 ★★그 값을 ★★뚫을 패딩으로 ★쓰게 됐다(★현빈 ①)
       ⇒ ★★같은 수를 ★★두 자리가 ★따로 읽으면 ★★명부가 ★둘이다. ⇒ ★★한 자리에서 ★가져온다. */
  const padX   = framePadXData(ss);
  /* 칸 = «그려진» 크기(FRAME-WIDTH-FIELD-SHOWS-UNCLAMPED-01 · LEGACY-TPL-FRAME-PANEL-HEIGHT-SHOWS-FLOOR-01):
     data-width 는 max-width:100% 에 조여질 수 있고(860 → 716) 옛 템플릿 data-height 는 «바닥»(100 → 내용 345) — 칸이 그 값을 보이면 화면과 다르다.
     안 그려진 때(offset 0 · 유닛 vm)만 저장값.
     ★패딩 제외(full-bleed)면 그려진 폭은 그 기능(calc(100%+2·pad))이 정한다 — 칸이 움직이는 것은 «끄면 돌아갈» 저장 폭이라 칸 = 저장 폭
       (그려진 폭을 보이면 max 860 을 넘는 수가 뜨고, 그 칸을 만져도 화면 폭은 안 바뀐다).
     ★_shownW 한 자리 — applyWidth 의 «옛 폭»(자식 비율 기준)도 이것을 쓴다(U3 평가 F2: 칸=716 인데 비율이 저장 860 기준이면 자식이 ~16% 더 준다). */
  const _shownW = () => (ss.dataset.fullBleed === 'true' ? 0 : ss.offsetWidth) || parseInt(ss.dataset.width) || (isShapeFrame ? 100 : 780);
  const width  = _shownW();
  const height = ss.offsetHeight || parseInt(ss.dataset.height) || (isShapeFrame ? 100 : 520);
  const minWidth = minVisibleWidth(ss, width);   /* ★그 술어 하나에서 — ⛔여기 수를 적지 않는다 */
  /* 62 ① 현빈 11762 «(나)» — 섹션 바로 아래 프레임은 섹션 안쪽 폭에서 멈춘다(칸 = 저장 = 화면 · 숨은 큰 값 0). 손잡이 상한(overlay-handles.js maxW)과 같은 자. 프레임 안 프레임은 옛 860 그대로(부모 clip). */
  const maxWidth = (() => {
    const si = ss.parentElement?.closest('.frame-block:not([data-text-frame])') ? null : ss.closest('.section-inner');
    const cs = si && getComputedStyle(si), inner = si ? Math.round(si.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)) : 0;
    return inner > 0 ? Math.min(860, inner) : 860;
  })();
  const hasBgImg = ss.style.backgroundImage && ss.style.backgroundImage !== 'none';
  /* FRAME-BG-CHECKER-OPTIONS-01 — 섹션 배경 절의 «체크 배경»·«체커 어둡게»를 그대로(prop-section.js · 같은 키·문구·어휘 · id 만 ss-*). */
  /* #280 T5-15628-06(지디 판) — 행/열 머리띠 고른 채 Fill 체크 줄(Show checker · 톤) = 그 행/열을 덮는 칸들(합친 칸 걸치면 포함) · 머리띠 없으면 이 프레임
     켬/끔·톤 표시 = 대상 «모두» 켜졌는가 · 쓰는 키 = 칸이 이미 쓰는 bgImgEmpty·checkerTone(새 키 0) */
  const _ckT = _band ? _gm.cells.filter((k) => (_band.axis === 'col' ? k.c <= _band.i && _band.i < k.c + k.cs : k.r <= _band.i && _band.i < k.r + k.rs)).map((k) => k.el) : [];
  if (!_ckT.length) _ckT.push(ss);
  const _bgEmpty = _ckT.every((t) => t.dataset.bgImgEmpty === '1');
  const _bgTone  = _ckT.every((t) => t.dataset.checkerTone === 'dark') ? 'dark' : 'light';
  /* ★2026-10-10 ③ — ★배경 크기 칸. ★값은 ★dataset 이 정본(공용 `frameBgSize`)이고 ★여기선 ★그릴 때만 읽는다 */
  const _bgSizeNow = frameBgSize(ss);
  const _bgSizeCustom = /px/.test(_bgSizeNow);
  /* 12777 R9(현빈 12311 · 12829 · 대성 ⓑ) — 28 프레임 패널만(탭 줄 범위 COMP_TAB_SCOPE · buzz 39 · banner 48 · 슬라이드 칸 = 손 0): Fill = 8910 fill_v1.13 3줄(색 · 체커)
     잃는 셋(배경 투명도 · 사이즈 · 위치) = special «Background» 절(Component 열쇠) · 이미지 선택 = 색 칩 고르개 이미지 탭(모달 38 길 prop-modal.js:338·367) · id·배선·저장 키 그대로 */
  const _dF = !!window.dstdApply?.FAMILY?.frame;   // U403 blk(지디 261227 owner 예외) — frame 묶음 깃발 켬만 새 갈래 · 끔 = 옛 바이트
  const _std28 = compTabInScope(ss) && ss.dataset.sldCell !== '1';   // ① DESIGN §0 a — 탭 줄 범위 그대로(COMP_TAB_SCOPE 28 줄 + S0-6 깃발 f1 = 39 Buzz·48 Banner · 깃발 끔 = 옛 바이트) · 슬라이드 칸 빼고 · offToggle(486)·칩 이미지 탭(R9)이 같이 따라감 · import 늘지 않음(:26 이미 있음)
  /* 199번(T1-15360-5-2 · 판정 TRIAGE 51) — 몸 안 «블록 템플릿으로 저장» 줄 뺌 · 머리 ＋ ss-tpl-toggle(컴포넌트로 저장)만 남음 */
  const _CELL_TPL_WHY = _frEn() ? "A single cell can't be a template — select the grid" : '칸 하나는 템플릿이 되지 않아요 — 그리드를 고르세요';   // 그릴 때 고름(렌더 함수 안)
  const _BUZZ_KIND_WHY = _frEn() ? 'Buzz always runs freeform — to stack, use Buzz › Layout «Stack»' : '버즈는 자유 배치로 돌아요 — 쌓기는 Buzz 절의 배치 «스택»';   // ① 39 Type 띠 흐림 까닭(아래 wireBuzzSection 앞 주석 · 2026-10-13 실측)
  const borderWidth = hasSides(ss.dataset) ? (Number(ss.dataset.borderWidth) || 0) : Math.round(panelRenderedPx(ss, 'borderTopWidth'));   /* 단계 4-2: 면별이면 그려진 위 변 ≠ 표준 → 표준 = 저장 키 borderWidth */   // 묶음 B E114 — 그려진 테두리(쓰기 키는 dataset.borderW · 옛 표시는 dataset.borderWidth 를 읽어 늘 0)
  const borderStyle = ss.dataset.borderStyle || 'solid';
  const rawBorderColor = ss.style.borderColor || ss.dataset.borderColor || '#888888';
  const hexBorderColor = rgbToHex(rawBorderColor);
  const borderAlpha    = parseAlphaFromColor(rawBorderColor);
  const radius = parseInt(ss.dataset.radius) || 0;
  const _rMax = () => window.assetRadiusMax?.(ss.offsetWidth, ss.offsetHeight) ?? 80;   // #246 T2-15510-18 — 상한 = 에셋과 같은 한 자리(blocks/asset-width-limits.js · 짧은 변 절반 · 바닥 120) · 칠 때마다 다시 잼(prop-asset 179 와 같은 꼴) · window 로 = import 늘지 않음
  // 배경 투명도 (I2): dataset.bgOpacity는 0~1 float, UI는 0~100 표시. 미설정 = 100%.
  // I2-F3: invalid 값(NaN/범위초과)은 1(100%)로 클램프 후 표시.
  let _bgOpa = parseFloat(ss.dataset.bgOpacity);
  if (!Number.isFinite(_bgOpa) || _bgOpa < 0 || _bgOpa > 1) _bgOpa = 1;
  const bgOpacity = ss.dataset.bgOpacity !== undefined
    ? Math.round(_bgOpa * 100)
    : 100;

  /* ── 「패딩 제외(full-bleed)」 — 에셋블럭 패턴 미러 (2026-09-10 현빈 지시) ──
     ★기본 «끔»: dataset.fullBleed 가 없으면 지금 동작 그대로다(옛 프레임 무변화).
     ⚰️★2026-10-11 — ★옛 주석은 ★이렇게 ★적혀 있었고 ★★절반이 ★거짓이 됐다:
       「⛔뚫을 수 없는 자리에서는 «토글 자체를 안 보여준다» — 켜도 아무 일이 안 일어나는
         스위치는 「고장」으로 읽힌다. … · 프레임 «안»의 프레임 = `.frame-block{overflow:hidden}` 이라 잘리기만 한다」
     ★★어디가 ★거짓이 됐나 ★둘:
       ⑴ ★`.frame-block{overflow:hidden}` — ★★2026-09-28 현빈 지시로 ★`visible` 로 ★풀렸다(★자름은 ★조건부다)
       ⑵ ★★«안 보여준다» — ★★그게 ★★현빈 ①의 ★증상 ★자체였다(2026-10-11):
          ★★«사라진 칸»은 ★「고장」보다 ★더 ★나쁘다 — ★★사용자가 ★★«기능이 ★없어졌다»고 ★읽는다.
          ★현빈 원문: 「★프레임블럭의 ★패딩제외기능 ★★원래됐잖아? … ★뭐가 문제야?」
     ⇒ ★★★그래서 ★이제 ★★«언제나 ★보여주고», ★뚫을 게 ★없으면 ★★«꺼진 채» ＋ ★★까닭 ★한 줄을 ★같이 ★낸다.
       ★★까닭 줄은 ★★«있는 입구»만 ★가리킨다 — ★이 패널의 ★★«좌우 패딩» 칸(`#ss-padx-num`)이다.
         ⛔«없는 입구»를 ★가리키지 ★마라(★2026-10-11 에 ★그 꼴이 ★하루 ★셋 났다 · ★지디 ⒞).
     ★판정은 ★여전히 ★공용 부품(★`effectiveSectionPadX`)에 ★맡긴다 — ★그 자가 ★★갈래 ㉡ 을 ★안다.
     ★잠그는 자: ★`tests/dom/frame-inner-fullbleed.dom.spec.js` ★FI4. */
  const isFullBleed  = ss.dataset.fullBleed === 'true';
  const _fbPadX      = effectiveSectionPadX(ss);
  const canFullBleed = !window.isGridBbgWrap?.(ss) && (isFullBleed || _fbPadX > 0);   // 105 그리드 블럭 배경 틀 = 좌우 Padding 이 블리드를 정함(frameGridBbgBleed) → 이 스위치 끔(두 자가 갈리면 칸 폭 흔들림 · 지디 105 리뷰 · BG11)
  /* ★왜 ★꺼지나 — ★두 갈래뿐이다(★`effectiveSectionPadX` 의 ★머리말이 ★정본): ★자르는 프레임 안인데 ★그 프레임의
     ★패딩이 ★0 이거나, ★섹션 ★밖이다. ★★앞쪽이면 ★«무엇을 ★하면 ★되나»를 ★말해 줄 수 ★있다. */
  const _outerFrame  = ss.parentElement?.closest?.('.frame-block') || null;
  /* ★★★까닭이 ★셋이다 — ★★내가 ★실측으로 ★가렸다(2026-10-11 · `fi-box.log`). ⛔하나로 ★뭉치지 ★마라:
       ⑴ ★자유(free) 프레임 안 = ★자식이 ★`position:absolute` ⇒ ★★`100%` 가 ★★이미 ★끝까지 ★닿는다
          ⇒ ★★뚫을 것이 ★«없다»가 ★아니라 ★★«이미 ★다 뚫려 있다». ★사람이 ★할 일이 ★★다르다(★stack 으로 ★바꾸면 ★칸이 ★선다)
       ⑵ ★스택 프레임 안인데 ★그 프레임의 ★«좌우 패딩»이 ★0 ⇒ ★그 칸을 ★올리면 ★된다
       ⑶ ★섹션 ★밖 ⇒ ★기준이 ★없다
     ★★★가리키는 입구는 ★★«있는 것»만 쓴다 — ★`stack` 버튼(`#ss-to-stack-btn`)과 ★이 패널의 ★«좌우 패딩» 칸이다.
       ⛔«없는 입구»를 ★가리키지 ★마라(★2026-10-11 에 ★그 꼴이 ★하루 ★셋 났다 · ★지디 ⒞). */
  /* ⚰️★★★2026-10-12 — ★여기 ★첫 갈래를 ★★`isFreeLayout` 으로 ★썼다가 ★★틀렸다. ★내 검사(★FI4)가 ★잡았다:
       ★`isFreeLayout` = ★★«이 프레임이 ★제 ★자식들을 ★자유로 ★두나» 다 — ★★«이 프레임 ★자신이 ★절대배치냐»가 ★아니다.
       ★실측: ★겉을 ★stack 으로 ★바꾼 뒤에도 ★속 프레임의 ★`dataset.freeLayout` 은 ★★`"true"` 로 ★남았고
         ⇒ ★★stack 장면에 ★★«자유 배치라…»는 ★★거짓 까닭이 ★떴다.
     ⇒ ★★참 원인은 ★★«이 블럭이 ★인라인 절대배치냐»다 — ★그게 ★담는 상자를 ★패딩 상자로 ★만든다.
       ⇒ ★★`effectiveSectionPadX` 가 ★★0 을 ★돌려주는 ★그 ★조건과 ★★«같은 술어»를 ★쓴다(★`isInlineAbsolute`). */
  const _fbWhy = canFullBleed ? ''
    /* ★★★2026-10-12 ★지디 판정 ⒝ — ★권유를 ★두되 ★★«잃는 것»을 ★★같은 문장에 ★적는다.
         ⛔«있는 입구»를 ★가리키는데 ★그 입구가 ★손실을 ★내면 ★★«없는 입구»보다 ★더 ★나쁘다(★지디).
       ★★★그 손실을 ★★«소스에 적혀 있다»로 ★닫지 ★않고 ★★행위로 ★쟀다(★`run-logs/fi-loss.log`):
         ★자식 둘을 ★`left:120px/top:40px` ＋ ★`left:30px/top:180px` 로 두고 ★변환했더니
         ⇒ ★★`left`·`top` 이 ★★둘 다 ★★`""` 가 되고 ★`alignSelf:center` 가 ★붙었다(★가운데 정렬)
         ⇒ ★★폭은 ★지켰다(★`dataset.stackW` ★200·260). ⇒ ★★그래서 ★문장이 ★★«좌표만» 잃는다고 ★말한다.
       ★잠그는 자: ★`tests/dom/frame-inner-fullbleed.dom.spec.js` ★FI6(★행위로 잰다) ＋ ★FI5(★문장이 ★그걸 ★말하나). */
    : isInlineAbsolute(ss) ? (_frEn() ? 'Already reaches the frame edge because the parent is Freeform. Switching the parent to Stack enables this, but the child loses its X/Y and is centered (width is kept).' : '자유(free) 배치의 자식이라 이미 프레임 끝까지 닿아 있습니다 — 바깥 프레임을 «stack» 으로 바꾸면 이 칸이 켜지지만, 자식의 가로·세로 좌표를 잃고 가운데 정렬됩니다(폭은 지킵니다).')
    : _outerFrame          ? (_frEn() ? "The outer frame's horizontal padding is 0, so there is nothing to exclude. Select that frame and raise it." : '바깥 프레임의 «좌우패딩»이 0 이라 뚫을 것이 없습니다 — 그 프레임을 고르고 «좌우패딩»을 올리세요.')
                           : 'Not inside a section — nothing to punch through';

  const bannerPreset = ss.dataset.bannerPreset || '';
  const isBanner = !!bannerPreset;
  const bannerOptionsHTML = isBanner
    ? (window.listBannerPresets?.() || [])
        .map(p => `<option value="${p.key}" ${p.key === bannerPreset ? 'selected' : ''}>${(_frEn() && { frame_8: 'Horizontal banner (text + image)', wide_4x1: 'Wide banner 4:1 (text + image)' }[p.key]) || p.label}</option>`)
        .join('')
    : '';

  // Banner inner stack frame: 부모가 banner-preset이고 자신은 normal flow(margin 기반).
  // 사용자가 X 위치를 프로퍼티 패널로 조절할 수 있도록 슬라이더 노출.
  const isBannerInner = !!(ss.parentElement?.dataset?.bannerPreset) && ss.style.position !== 'absolute';
  const bannerInnerX = isBannerInner ? (parseInt(ss.style.marginLeft) || 0) : 0;
  const bannerOuterW = isBannerInner ? (parseInt(ss.parentElement.style.width) || parseInt(ss.parentElement.dataset?.width) || 0) : 0;
  const bannerInnerXMax = isBannerInner ? Math.max(0, bannerOuterW - (parseInt(ss.style.width) || parseInt(ss.dataset.width) || 0)) : 0;

  /* 1120b P1(현빈 261120 「Radial Arrange 관련 기능 필요없음」) — 프레임 패널의 원형 배치 절·배선 걷음.
     이미 배치된 프레임의 저장값(dataset.radial*)·좌표는 그대로(js/radial-arrange.js 모듈은 남는다 · 서클 샘플 줄도 그대로). */
  /* ★1020t2f1(현빈 「그룹설정된 블럭들도 오버레이할 수 있는 버튼」) — ⌘G 그룹(.frame-block[data-group])의 패널에도
     오버레이 단추를 단다. ★동작은 js/overlay-float.js 한 벌(wireFloatToggle → enterFloat/exitFloat) — 여기선 «겉모습»만.
     그룹을 띄울 받침은 이미 있다: posElOf(그룹) = 그룹 자신 · 떠 있는 프레임의 끌기는 block-drag.js(absolute 셀 프레임 갈래)가 건다.
     ⛔그룹 «아닌» 프레임엔 아직 안 단다 — 요청이 그룹이다(넓히려면 현빈 확인). */
  const _isGroupFrame = ss.dataset.group === 'true';
  /* ★t13D-05(0.9.13 · 현빈 «프레임 블록에도 오버레이 버튼») — 위 «그룹만»을 넓힌다: 섹션 흐름의 일반 프레임도 같은 한 벌(wireFloatToggle → enterFloat/exitFloat · posElOf(프레임) = 자신 · 자식은 프레임째 같이 간다).
     빼는 것: 도형 래퍼(블럭 하나) · 버즈(제 배치) · 슬라이드 칸 · 배너 안쪽 · 다른 프레임 «안»의 프레임(프레임 안 오버레이 = t13D-06 몫). 이미 떠 있으면 해제용으로 늘 단다. */
  const _canFloat = !isBuzzFrame(ss) && !isShapeFrame && ss.dataset.sldCell !== '1' && !isBannerInner
    && (ss.dataset.overlayBlock === 'true' || (!!ss.closest('.section-inner') && !ss.parentElement?.closest('.frame-block')));
  const _groupFloat = _canFloat && ss.dataset.overlayBlock === 'true';
  const _flow6 = !_groupFloat && ss.dataset.overlayBlock !== 'true' && !isInlineAbsolute(ss) && ss.dataset.sldCell !== '1';   // ① S0-5 지디 판정 — 흐름 프레임·버즈 «제 자리 정렬 6»(inner 6+사슬과 둘 다) · S0 d7f1ce50b(liveXY 도 six) 로 켜짐 · 떠 있음·자유 자식·슬라이드 칸 = 옛 길
  /* 12777 R9 — 옛 Fill 칸 마크업 그대로(바이트 무변) · 28 은 special «Background» 절로 · 그 밖 프레임은 옛 자리 */
  const _bgOpaHTML = `<div style="margin-top:var(--ui-space-1_5);" title="${_frEn() ? 'Opacity of the whole background (color and image) — the % above is for the color only' : '배경 전체(색·이미지)의 투명도 — 위 색 칸 % 는 색만'}">${/* g3#12 — Fill 부품 끝 줄 margin 0(공용) 뒤라 틈 0 → 줄 틈 · A2(지디 261128) 늘 보이는 슬라이더 걷고 표준 숫자 슬롯 · id·dataset.bgOpacity 무변 */ ''}${layoutSlotNumberHTML({ id: 'ss-bgopa-num', label: 'Background opacity', value: bgOpacity, max: 100 })}</div>`;
  const _bgImgRowsHTML = hasBgImg ? `
        <!-- ★★2026-10-10 (현빈 ③ 「프레임블럭의 배경도 ★면 프레임안에서 ★이미지 위치나 ★크기 조절되게」)
             ★섹션 패널의 sec-bg-size 와 ★★같은 꼴·같은 값»을 쓴다 — ⛔새 이름·새 값 ★금지.
             ★값은 ★dataset.bgSize ★한 칸이고 ★그리기는 ★공용 한 자리가 한다(수입 줄 참조).
             ⚠️★직접 조절»은 ★「배경이미지 편집」이 ★px 쌍을 ★박았을 때만 ★뜬다 — ★안 넣으면 ★select 가
               ★★Cover 로 ★거짓말을 한다(섹션 패널이 ★같은 사고를 ★먼저 겪고 ★그렇게 고쳤다). -->
        <div class="prop-row">
          <span class="prop-label">Size</span>
          <select class="prop-select" id="ss-bg-size">
            <option value="cover"   ${_bgSizeNow === 'cover'   ? 'selected' : ''}>Cover</option>
            <option value="contain" ${_bgSizeNow === 'contain' ? 'selected' : ''}>Contain</option>
            <option value="auto"    ${_bgSizeNow === 'auto'    ? 'selected' : ''}>Auto</option>
            ${_bgSizeCustom ? `<option value="${_bgSizeNow}" selected>Custom</option>` : ''}
          </select>
        </div>
        <div class="prop-row"><span class="prop-label">Position</span><button class="prop-action-btn secondary" id="ss-bg-pos-btn" style="flex:1">Edit background image</button></div>
        <!-- 1120b P3(현빈 261120) — 「이미지 제거」(#ss-bg-img-clear) 단추 걷음 -->
      ` : '';
  /* ★U3(right-panel-unify) — 절은 틀(_panel-frame.js)에 등록한다. 절 «안» 마크업·id 는 옛 그대로.
     Buzz = special · 코너(radius) = Appearance(Q2). */
  const _fx = window.fxSectionParts(ss, 'ss');   /* ★1017a7 Effects — 조각(U0b effects-registry) · #ss-fx-section 유지 · 머리 select = headTools */
  /* 142 — 칸이면 위치·크기(px)·템플릿·이펙트 목록(칸 그림자 = 3단 · Q4)을 빼고 맨 위 «슬라이드 칸»(Content) + Effects = 그림자 3단. 그 밖은 그대로 */
  /* 그리드 칸(frame-grid.js) — 크기·자리는 호스트 track·span 이 정한다 ⇒ 위치·크기(px)·템플릿 절 뺌(P2a M8 · 칸 정렬·칠·여백·모서리는 그대로) */
  const _gridCellPanel = ss.dataset.gridCell === 'true';
  /* #254·#325·#281(지디 판 (가)) — 새 그리드 호스트·칸 Dimensions 끝 = 섹션 📌 꼴(사슬 자리) · 뜻 = frame-grid.js frameGridPinToggle */
  const _fgPinEl = window.isFrameGridHost?.(ss) || (_gridCellPanel && window.isFrameGridHost?.(ss.parentElement));
  /* ⑦(goal ⑦ · DESIGN-⑦ Q2·Q3 · 지디) — 칸 = 못 받는 Position·Size·Template·회전을 «숨김» 대신 흐림 + 까닭(같은 id · 값 손 0 · 막힌 칸은 배선이 안 씀) */
  const _CELL_WHY = _frEn() ? { xy: "The grid's columns and rows set the cell position", size: 'Column width and row height set the cell size', rot: "Cells can't rotate — it would break the grid", tpl: _CELL_TPL_WHY } : { xy: '칸 자리는 그리드 열·행이 정해요', size: '칸 크기는 열 너비·행 높이로 정해요', rot: '칸은 돌릴 수 없어요 — 그리드가 깨져요', tpl: _CELL_TPL_WHY };
  const _forCell = (list) => _gridCellPanel ? (_dF ? list.filter((x) => x.key !== 'template') : list) : !_cellParts ? list
    : [sec('content', _cellParts.content), ...list.filter((x) => !['position', 'size', 'template', 'effects', 'content'].includes(x.key)), sec('effects', _cellParts.effects), ...(_cellParts.special || [])];   // special = 슬라이드 칸 인스타 하트·저장(prop-slide igSection · 없으면 빈 배열)
  /* 0.9.14.1 — 보이는 자리 = Position 정렬 줄 «자식» · 단추는 Padding 칸 줄과 «패딩 제외» 줄 사이에 숨은 채(Clip content = 절 맨 아래 줄 지킴 · 그 줄이 이것을 누름 · 제 절로 두면 빈 Layout 절 = 게이트 G1 빨) · 슬라이드 칸 = Position 절이 없어(_forCell) Layout 절에 그대로 보임 */
  const _align6 = layoutAlignHTML({ six: { id: 'ss-align-group', html: [   /* ★C8 A(layout_v1.29·v1.30 · 현빈 13077·13320) — 담는 블럭 정렬 = 공용 한 줄 6 · «Alignment» 라벨 걷음 · id·배선 무변 */
        alignBtn('object-h', 'left', { label: 'Align left', title: 'Align left', attrs: { id: 'ss-align-left' } }),
        alignBtn('object-h', 'center', { label: 'Align center', title: 'Align center', attrs: { id: 'ss-align-hcenter' } }),
        alignBtn('object-h', 'right', { label: 'Align right', title: 'Align right', attrs: { id: 'ss-align-right' } }),
        alignBtn('object-v', 'top', { label: 'Align top', title: 'Align top', attrs: { id: 'ss-align-top' } }),
        alignBtn('object-v', 'middle', { label: 'Align middle', title: 'Align middle', attrs: { id: 'ss-align-vcenter' } }),
        alignBtn('object-v', 'bottom', { label: 'Align bottom', title: 'Align bottom', attrs: { id: 'ss-align-bottom' } })
      ].join('') } });
  renderPanel(ss, {
    header: _headerHTML(ss, 'auto'),
    sections: _forCell([
      sec('kind', (isBuzzFrame(ss) ? buzzKindRowHTML(ss) + (_std28 ? `
      <div class="prop-type-group" id="ss-layout-mode" role="group" aria-label="Layout mode" title="${_BUZZ_KIND_WHY}">${/* ① 39(깃발 f1 뒤만 · 끔 = 옛 '') — 못 받는 칸 = 숨기지 말고 흐림 + 까닭(11848·12108) · id 없는 칩 = :688 변환 배선 안 붙음 */ ''}
        <button type="button" class="prop-type-btn active" aria-pressed="true" disabled aria-disabled="true" title="${_BUZZ_KIND_WHY}">Freeform</button>
        <button type="button" class="prop-type-btn" aria-pressed="false" disabled aria-disabled="true" title="${_BUZZ_KIND_WHY}">Stack</button>
      </div>` : '') : _gm || _gcell ? '' : `   <!-- 9470 — 그리드 호스트·칸은 Free/Stack 고름 없음(칸을 깨는 길 · 옛 Layout 갈래와 같은 가름 · C7c merge) -->
      <div class="prop-type-group" id="ss-layout-mode" role="group" aria-label="Layout mode">${/* A3(지디 261128 · g3#13) — 고르는 줄 = Type 띠 맨 위 · 칩 한 줄(Free | Stack) · 옛 «상태 글 + 반대 이름 단추»(Layout) 걷음 · 누를 수 있는 칩만 옛 id(ss-to-stack-btn · ss-to-free-btn) = 배선·뜻 그대로 */ ''}
        <button type="button" class="prop-type-btn${isFreeLayout ? ' active' : ''}"${isFreeLayout ? ' aria-pressed="true"' : ' id="ss-to-free-btn" aria-pressed="false"'} title="${_frEn() ? 'Freeform — children sit anywhere' : 'Freeform — 자식을 자유 자리에 둔다'}">Freeform</button>
        <button type="button" class="prop-type-btn${isFreeLayout ? '' : ' active'}"${isFreeLayout ? ' id="ss-to-stack-btn" aria-pressed="false"' : ' aria-pressed="true"'} title="${_frEn() ? 'Stack — children stack top to bottom' : 'Stack — 자식을 위에서 아래로 쌓는다'}">Stack</button>
      </div>`) + (isBanner ? `
      <select class="prop-select" id="ss-banner-preset" style="width:100%;height:28px;background:#1a1a1a;color:#e5e5e5;border:1px solid #333;border-radius:4px;padding:0 8px;font-size:11px;">
        ${bannerOptionsHTML}
      </select>
      <button class="prop-action-btn secondary" id="ss-banner-swap-btn" style="margin-top:6px;">${_frEn() ? 'Swap sides' : '좌우 바꾸기'}</button>
` : _gcell ? _gcellHtml : '')),   /* 12248 ⓒ(현빈 12248 · 지디 261203) — 칸 머리(칸 r·c · 합치기/풀기)는 머리 없는 Type 띠 맨 위 · 마크업·id·배선 그대로(C7c merge) */
      sec('position', `
      ${/* 병합(탑 261122) · 1120b P4 X/Y = 부품 liveXY 예외(값 = 떠 있으면 offset · 아니면 translate · 현빈 261121 · 261124 14:13 (나)) · Q17 · Q20(시안 v10) — 각도 칸 + 90° · 반전 한 줄(옛 id · 옛 배선 그대로) · 표준 Position P3 부품(슬라이드 모드) */
      positionSectionHTML({ prefix: 'ss', posEl: _flow6 ? ss : null, flowAlign6: _flow6, ...(_gridCellPanel ? { flowAlign: { why: _CELL_WHY.xy } } : {}), xy: false, innerAlign: { id: ss.id, noSelf: _gridCellPanel } /* C7 담는 블럭 · 0.9.14.1 나/자식 토글(칸·떠 있음·자유 자식 = 토글 0 · 자식 줄) */, liveXY: _gridCellPanel ? { xId: 'ss-pos-x', yId: 'ss-pos-y', x: 0, y: 0, xAttrs: ` readonly aria-disabled="true" title="${_CELL_WHY.xy}"`, yAttrs: ` readonly aria-disabled="true" title="${_CELL_WHY.xy}"`, title: _CELL_WHY.xy }   /* C5(14955 · W/H 와 같은 꼴) — native disabled 0 → readonly + aria-disabled + 까닭 title(W/H 칸과 같은 글) */ : { xId: 'ss-pos-x', yId: 'ss-pos-y', x: _groupFloat ? (parseInt(ss.dataset.offsetX) || 0) : (parseInt(ss.dataset.translateX) || 0), y: _groupFloat ? (parseInt(ss.dataset.offsetY) || 0) : (parseInt(ss.dataset.translateY) || 0) }, rot: { numberId: 'ss-rotate-deg', value: parseInt(ss.dataset.rotateDeg) || 0, min: -360, max: 360, flipH: ss.dataset.flipH === '1', flipV: ss.dataset.flipV === '1', ids: { r90: 'ss-rotate-90', fh: 'ss-flip-h', fv: 'ss-flip-v' }, ...(_gridCellPanel ? { why: _CELL_WHY.rot } : {}) } })}
`, {
        /* 플로팅 토글 = Position 머리 손잡이(§2-1) */
        headTools: positionHeadToolsHTML({ prefix: 'ss' }) + (_canFloat ? overlayToggleBtnHTML({ id: 'ss-float-toggle', active: _groupFloat, title: _frEn() ? 'Ignore Auto Layout — take this ' + (_isGroupFrame ? 'group' : 'frame') + ' out of auto layout and keep it in place (formerly «Overlay»). Press again to return it.' : 'Ignore Auto Layout — ' + (_isGroupFrame ? '그룹' : '프레임') + '을 자동배치에서 빼서 그 자리에 둔다(옛 «오버레이»). 다시 누르면 원래 자리로 돌아간다.' }) : ''),
      }),
      /* ★표준 Layout L2(현빈 261124 L-4 · 시안 #mkp-layoutstd) — 슬라이더 걷음 · 숫자 칸 id·범위·dataset.width/height 무변 · 비율 사슬 기본 끔 · 패딩 제외(꽉참) = 사슬 막힘 */
      sec('size', layoutSizeRowHTML({ prefix: 'ss', ...(_fgPinEl ? { end: { id: 'ss-pin-btn', on: ss.dataset.heightPin === 'true', title: _frEn() ? 'Fix height' : '높이 고정', icon: '📌' } } : {}), chain: { on: ratioLockOn(ss, false), blocked: _gridCellPanel ? _CELL_WHY.size : ss.dataset.fullBleed === 'true' ? LAY_FULLW_WHY : null },
        w: { id: 'ss-width-num', value: _gridCellPanel ? Math.round(ss.offsetWidth) : width, min: minWidth, max: maxWidth, ...(_gridCellPanel ? { why: _CELL_WHY.size } : {}) }, h: { id: 'ss-height-num', value: _gridCellPanel ? Math.round(ss.offsetHeight) : height, min: isShapeFrame ? Math.min(height, 20) : 100, max: 1200, ...(_gridCellPanel ? { why: _CELL_WHY.size } : {}) }, std: true, dims: true }), { std: true }),   // ⑦ 칸 = 그려진 칸 크기 · 흐림   // 409 ③ 표준 꼴(지디 · data-std-form)
      sec('layout', _cellParts ? _align6 : ''),   /* 1120b P2(현빈 261120) — 간격 슬라이더(#ss-gap-slider/#ss-gap-num) 걷음 · 저장된 gap(style · dataset.gap)은 그대로 */
      sec('padding', `
      ${/* ★표준 Layout L3 — 패딩 슬롯(좌우 ↔ 0~100 · 상하 ↕ 0~200) · 슬라이더 걷음 · 숫자 칸 id·dataset.padX/padY 무변 */ layoutPadSlotHTML({ xId: 'ss-padx-num', yId: 'ss-pady-num', x: padX, y: padY, xMax: 100, yMax: 200 , indivNA: _frEn() ? "Frames can't set each side's padding separately" : '프레임은 왼·오른·위·아래 패딩을 따로 못 정해요' })}${_cellParts ? '' : `
      <div hidden>${_align6}</div>` + layoutPadExcludeClipHTML({   /* ★C8 A(13320) — 패딩 제외·Clip = 공용 체크 줄 · 막힘 = aria-disabled + 까닭 title(태양 §2c · 흐림 = 공용 css · 옛 줄 opacity .55 걷음) · id·키 무변 · 옛 까닭 줄(prop-hint) 걷음 B10 */
        exclude: { id: 'ss-fullbleed-toggle', checked: isFullBleed, blockedWhy: canFullBleed ? '' : String(_fbWhy || (_frEn() ? "Exclude padding isn't available right now" : '지금은 패딩 제외를 쓸 수 없습니다')) },
        clip: { id: 'ss-clip-toggle', checked: clipsContent(ss) } })}${/* 지금 뜻 = 100/102(지디 ⓑ) 새 그리드 칸도 표 하나(frame 기본 켬 = 캔버스가 자름) · 키 없음도 켬(자름 + 자식 줄임) · 키 true = 켬(자름 · 안 줄임) · 키 false 만 끔 · 다시 켬 = 키 지움(102) · 저장 키 새로 안 씀 — ★바로 뒤 틀 안 #110 주석 = 옛 뜻이지만 끔 패널 바이트 고정본(6ecb8848a · component-tab-import ⓔ) 글자라 그대로 둠 · 새 주석은 틀 밖(지디 판 261228) */''}   <!-- #110(지디) 새 그리드 칸 = 키 있을 때만 켬(기본 안 자름+줄임) -->   <!-- ★327 — 내용 자르기 = Padding 절 맨 아래 «Clip content»(키 data-clip-content 그대로) -->
      ${_gridLayoutHtml}   <!-- C7c merge · 탑 판정(13108 G1 L4) — 새 그리드 칸 수 피커·간격 = Padding 아래 -->
`),
      sec('appearance', `
      ${appearanceSectionHTML({ prefix: 'ss', op: { value: window.readBlockOpacity?.(ss) ?? 100 }, radius: { numberId: 'ss-radius-num', value: radius, max: ss.dataset.sldCell === '1' ? 80 : Infinity, corners: readCorners(ss.dataset, 'radius', radius) }, std366: compTabInScope(ss) })}   <!-- ★표준 Appearance A1(현빈 261124 · 시안 #mkp-appstd) — 옛 «코너» 슬라이더 걷음 · 숫자 칸 id·dataset.radius 무변 -->
      <!-- ★327 — 내용 자르기 줄은 Padding 절 맨 아래로(켬 판정 참값 = js/clip-content.js 술어 하나 · 기본 = 자름 · 현빈 1009t3-②) -->
`, { fold: compTabInScope(ss) ? 'open' : undefined, headTools: appearanceHeadToolsHTML({ prefix: 'ss' }) }),
      sec('fill', `
      ${fillSectionHTML({ prefix: 'ss-fill', hiddenWhy: '', hidden: fillHiddenOf(ss), on: fillOn, kind: fillKindOfCss(bgGradCss), colorHtml: colorFieldHTML({ idPrefix: 'ss-bg', hex: hexBg, alpha: bgAlpha, gradientCss: bgGradCss }), std: true, dstd: _dF, varChips: _std28 || undefined /* ① 195 — S0-4 VAR 줄(#ss-fill-color-chips · 색 줄 바로 아래) · 28 + 깃발 f1 뒤 39·48 · 프레임 배경은 var() 받음(frame-bg --frame-bg) = 흐림 0 */ })}
      ${_std28 ? '' : _bgOpaHTML}
      <div class="ui-fill-slot" data-slot="below" data-slot-kind="${_std28 ? 'checker' : 'bg-image'}">${_std28 ? '' : `<div class="prop-row"><span class="prop-label">Image</span><button class="prop-action-btn secondary" id="ss-bg-img-btn" style="flex:1">Choose image…</button></div>
      <input type="file" id="ss-bg-img-input" accept="image/*" style="display:none">`}
      ${ss.dataset.bgImg || (_dF && _std28) ? '' : `<div id="ss-bg-empty-box">
      <div class="prop-row"><span class="prop-label">Checker</span><button class="prop-action-btn ${_bgEmpty ? 'primary' : 'secondary'}" id="ss-bg-img-empty" style="flex:1"
        title="${_frEn() ? "Reserve the spot before adding an image. The pattern isn't exported." : '이미지를 넣기 «전»에 자리만 잡아 둔다. 내보내기엔 무늬가 안 나간다'}">
        ${_bgEmpty ? 'Hide checker' : 'Show checker'}</button>${_bgEmpty && !_dF ? checkerToneEndSlotHTML({ id: 'ss-checker-tone-on', dark: _bgTone === 'dark', title: _frEn() ? "Darken only this frame's checker background — so white text shows on it. The checker is not exported." : '이 프레임의 체크 배경만 어둡게 합니다 — 흰 글자가 체커 위에서 보이게. 내보내기에는 체커가 나가지 않습니다.' }) : ''}</div>${/* rpqa g4#4 — 맨 단추 줄 → 위 «이미지» 줄과 같은 «라벨 + 단추» 줄(id·글·배선 무변) · C7 ④(현빈 13121 «프레임·섹션·에셋 같게» · 8910 fill_v1.17) — 옛 «체커 어둡게 켬/끔» 라디오 줄 → 이 줄 끝 톤 엔드슬롯(체크 배경 켰을 때만 · id ss-checker-tone-on·키 checkerTone 그대로) */ ''}</div>`}
      ${_std28 ? '' : _bgImgRowsHTML}</div>
`, { headTools: fillHeadToolsHTML({ prefix: 'ss-fill', on: fillOn, std: true, offToggle: _std28, dstd: _dF, checker: ss.dataset.bgImg ? undefined : { id: 'ss-checker-tone-on', dark: _bgTone === 'dark', title: _frEn() ? "Darken only this frame's checker background — so white text shows on it. The checker is not exported." : '이 프레임의 체크 배경만 어둡게 합니다 — 흰 글자가 체커 위에서 보이게. 내보내기에는 체커가 나가지 않습니다.' } }), std: true }),   // U403 blk — 깃발 켬 = 머리 [체커 톤 · 접기](A4 · 톤 단추 몸 → 머리 · id·배선 그대로) · ＋ = 몸 빈 줄(fillSectionHTML dstd · id ss-fill-add 그대로)   // 표준 Fill F2 — 칠 없음이면 머리 ＋ 만(이미지·투명도 줄은 그대로 = 슬롯)
      /* ★표준 Stroke 절 부품(현빈 261123 GO · 8910 strokestd2) — 색 한 줄 · [위치|굵기] · 머리 ＋/−(없음 = 굵기 0 · §4c 없음 열) · 옛 «스타일» select 는 line-style 슬롯(단계 3 팝오버에서 «스타일» 칸으로 흡수)
         위치 = 칸만 막힘: 프레임 테두리는 CSS border(box-sizing:border-box) = 안쪽 · 옛 id(ss-border-w-num · ss-border 색 · ss-border-style) 지킴 */
      sec('stroke', strokeSectionHTML({ prefix: 'ss-stroke', color: hexBorderColor, alpha: borderAlpha, width: borderWidth, maxWidth: 20, align: 'inside', canAlign: false,
        alignWhy: _frEn() ? 'Position (inside · center · outside) — coming soon · inside for now' : '위치(안쪽·가운데·바깥) — 곧 지원 · 지금은 안쪽', on: borderWidth > 0, widthId: 'ss-border-w-num', colorId: 'ss-border', bodyId: 'ss-stroke-body',
        pop: { styles: STROKE_STYLES_CSS, style: borderStyle, styleId: 'ss-border-style', why: STROKE_POP_WHY.css },
        sides: { w: hasSides(ss.dataset) ? readSides(ss.dataset, borderWidth) : null, std: borderWidth, open: hasSides(ss.dataset), mixed: sidesMixed(ss.dataset, borderWidth) } }),   // 단계 4-2 □ 면별(CSS border-width 4값)   // 단계 3-1: «스타일» = ⫶ 팝오버(옛 id ss-border-style → 옛 change 배선 그대로) · 점(dotted) 유지
        { fold: compTabInScope(ss) ? 'open' : undefined   /* 현빈 13540 ⑨ 절 늘 펼침 */, headTools: strokeHeadToolsHTML({ prefix: 'ss-stroke', on: borderWidth > 0, fold: compTabInScope(ss) }) }),
      sec('selection', _isGroupFrame ? window.textSelectionColors?.(ss, 'grp-txt')?.html || '' : ''),   // #421 ② 그룹 = 섹션 Selection Colors 한 벌(안 글 종류별 색 · 고치면 그 종류 글 전부)
      sec('effects', _fx.body, { fold: compTabInScope(ss) ? 'open' : undefined, id: _fx.id, headTools: _fx.headTools }),
      sec('special', isBuzzFrame(ss) ? buzzSectionHTML(ss) : '', { title: 'Buzz' }),
      sec('special', isBannerInner ? `<div data-own="special:Banner">
      <div class="prop-row">
        <span class="prop-label">X</span>
        <input type="range" class="prop-slider" id="ss-banner-inner-x-slider" min="0" max="${bannerInnerXMax}" step="1" value="${bannerInnerX}">
        <input type="number" class="prop-number" id="ss-banner-inner-x-num" min="0" max="${bannerInnerXMax}" value="${bannerInnerX}">
      </div>
      </div>` : '', { title: 'Banner' }),   // ① DESIGN §0 e — 배너 안쪽 X = 표준 Position 에 없는 칸 → Component(현빈 12829) · 마크업·id·배선(bindSlider) 그대로 · 슬라이더 = 0.9.15 손 0
      sec('special', _bbgSelfHtml + _gridHostHtml, { title: 'Grid' }), ...(window.cardListSections?.(ss) || []),   // 0.9.16 카드 목록(js/blocks/cardlist-block.js) — [Special] «Card» 한 절(Title·Body·Image 줄묶음 · 지디 판 261222) · 그 밖 프레임 = 빈 배열(바이트 무변)   // C7c merge · 탑 판정(13427 ③) — 새 그리드 고유(블럭 배경·칸 합치기·열 비율·행 높이·칸 선·머리띠 판 · 감싼 틀 끄기) = Component
      sec('gif', _gm ? animGifBtnHTML() : '', { id: 'ss-anim-section', ...(_gm ? { fold: 'closed' } : {}) }),   // 15 GRIDSTEP — 그리드 호스트(·머리띠) = 옛 그리드와 같은 GIF 입구 · 탑 14052 교차 — 현빈 12765 Q2 표준 GIF 절(첫 접힘 · prop-grid.js:4233 꼴) · Export 절에 GIF 0
      sec('special', _std28 ? `
      ${_bgOpaHTML}
      ${_bgImgRowsHTML && `<div data-own="special:Background">${_bgImgRowsHTML}</div>`}
` : '', { title: 'Background' }),   // 12777 R9 — 28 만 · 잃는 셋 = Component 열쇠(special) · id·배선 그대로
      sec('template', `
      ${(() => {
        const allTemplates = window.loadTemplates?.() || [];
        const folders = window.listTemplateFolders?.(allTemplates) || [];
        const folderOptions = folders.map(f => `<option value="${f.replace(/"/g,'&quot;')}">${(_frEn() && { '블록': 'Block', '레거시': 'Legacy', '내 템플릿': 'My templates' }[f]) || f.replace(/</g,'&lt;')}</option>`).join('');   // 39행 — 폴더 이름 escape(prop-section.js:807 고르개와 같은 꼴)
        const catOptions = ['Hero','Main','Feature','Detail','CTA','Event','기타'].map(c =>
          `<option value="${c}">${c === '기타' && _frEn() ? 'Other' : c}</option>`
        ).join('');
        return `
        <div class="prop-tpl-form" id="ss-tpl-form" hidden>
          <select class="prop-select" id="ss-tpl-folder" style="width:100%;margin-bottom:6px;">
            ${folderOptions}
            <option value="__new__">${_frEn() ? 'New folder...' : '새 폴더...'}</option>
          </select>
          <input type="text" id="ss-tpl-folder-new" class="tpl-name-input" placeholder="${_frEn() ? 'New folder name...' : '새 폴더 이름'}" style="display:none;margin-bottom:6px;">
          <select class="prop-select" id="ss-tpl-cat" style="width:100%;margin-bottom:6px;">
            ${catOptions}
          </select>
          <input type="text" id="ss-tpl-name" class="tpl-name-input" placeholder="${_frEn() ? 'Component name' : '컴포넌트 이름'}" style="margin-bottom:6px;">
          <button class="prop-action-btn primary" id="ss-tpl-save-btn" style="margin-top:4px;">${_frEn() ? 'Save as component' : '컴포넌트로 저장'}</button>
        </div>`;
      })()}
`, { headTools: `
        <button type="button" class="prop-chain-btn" id="ss-tpl-toggle" ${_gridCellPanel ? `disabled aria-disabled="true" title="${_CELL_WHY.tpl}"` : `title="${_frEn() ? 'Expand save as component' : '컴포넌트로 저장 — 펼치기'}"`} aria-expanded="false">${_TPL_P}</button>`, std: true }),   /* ⑦ Q2 — 칸 = 절은 보이되 펼침 단추 막힘 + 까닭(몸은 접힌 채 · 안 열림) */   // B16 — 표준 Template 절 꼴(_panel-frame blockTemplateSection 과 같은 머리 ＋ · 몸 접힘) · 단추·칸 id 그대로
    ]),
    panel: 'frame',   // ★366 L(탑 ④ · 표준절 live 58224a7 상태 28) — Alignment(layout) → Dimensions(size) = _section-spec 예외표 frame(옛 lead 와 같은 차례 · 프레임 갈래 다) · ⛔_panel-frame 에서 새 이름 import 0(comp-tab-scope S3 = 핀 64715cd95 틀로 그림)
  });

  if (window.setRpIdBadge) window.setRpIdBadge(ss.id || null);
  /* 버즈 프레임에는 Layout 절(free → stack 변환)을 안 그린다 — 버즈는 자유배치여야 돌고, 쌓기는 Buzz 절의 배치 「스택」이 한다.
     그 변환을 누르면 자리 · 높이가 풀리고 표식만 남은 보통 프레임이 된다(2026-10-13 실측) — 같은 말 「stack」이 두 뜻으로 나란히 서지 않게 한다. */
  if (isBuzzFrame(ss)) wireBuzzSection(ss);

  // ── Banner Preset 변경 ──
  const bannerSel = document.getElementById('ss-banner-preset');
  if (bannerSel) {
    bannerSel.addEventListener('change', e => {
      const newKey = e.target.value;
      const oldKey = ss.dataset.bannerPreset;
      if (newKey === oldKey) return;
      const ok = confirm('프리셋을 바꾸면 현재 배너 안의 내용이 모두 사라집니다. 계속할까요?');
      if (!ok) {
        e.target.value = oldKey;
        return;
      }
      window._applyBannerPreset?.(ss, newKey);
      window.pushHistory?.();
      window.showFrameProperties?.(ss);
    });
  }

  // ── Banner 좌우 바꾸기 ──
  document.getElementById('ss-banner-swap-btn')?.addEventListener('click', () => {
    _swapBannerChildren(ss);
  });

  // ── Banner Inner X(margin-left) 조절 ──
  if (isBannerInner) {
    const innerXSlider = document.getElementById('ss-banner-inner-x-slider');
    const innerXNum    = document.getElementById('ss-banner-inner-x-num');
    const applyInnerX = (v) => { ss.style.marginLeft = v + 'px'; };
    if (innerXSlider && innerXNum) bindSlider(innerXSlider, innerXNum, applyInnerX, { min: 0, max: bannerInnerXMax });
  }

  // ── Layout: 스택 변환 ──
  /* ★1020t2f1 — 그룹 오버레이 단추 배선(텍스트·도형·모달과 «같은 함수»). ⛔window.* 로 — 이 패널 파일은 단위 하네스가 대역으로 싣는다. */
  if (_canFloat) window.wireFloatToggle?.({ block: ss, buttonId: 'ss-float-toggle',   /* t13D-05 — 그룹만 → _canFloat */ rerender: () => { showFrameProperties(ss); window.showHandlesFor?.(ss); } });
  document.getElementById('ss-to-stack-btn')?.addEventListener('click', () => {
    _convertFreeLayoutToStack(ss);
  });
  document.getElementById('ss-to-free-btn')?.addEventListener('click', () => _convertStackToFree(ss));

  // ── 위치(X/Y) 핸들러 ──
  const _applyTransform = () => {
    // SSOT = js/frame-geometry.js. identity:'write' 는 «이 경로의 기존 규약»
    // (항등이어도 문자열을 기록)을 그대로 유지한 것. 회전 AABB 세로 마진 보정이 함께 걸린다.
    applyFrameTransform(ss, { identity: 'write' });
    window.scheduleAutoSave?.();
  };
  /* ★t13D-05 후속(현빈 261121 «X/Y 칸이 0,0 이 아니라 실제 떠 있는 좌표로»): 떠 있으면 X/Y = 자리 주인 기준 좌표(dataset.offsetX/Y · overlay-float 정본)
     — 텍스트·에셋 X/Y 와 같은 한 벌(wireFloatPosition: 넣으면 그 자리로 · change = 되돌리기 한 칸). 흐름 프레임은 옛 그대로 translate 미세 이동. */
  if (_groupFloat) window.wireFloatPosition?.({ block: ss, xId: 'ss-pos-x', yId: 'ss-pos-y' });
  else {
    document.getElementById('ss-pos-x')?.addEventListener('input', e => { ss.dataset.translateX = parseInt(e.target.value) || 0; _applyTransform(); });
    document.getElementById('ss-pos-y')?.addEventListener('input', e => { ss.dataset.translateY = parseInt(e.target.value) || 0; _applyTransform(); });
    // 드래그 커밋(change) 1회 = undo 1액션
    document.getElementById('ss-pos-x')?.addEventListener('change', () => window.pushHistory?.());
    document.getElementById('ss-pos-y')?.addEventListener('change', () => window.pushHistory?.());
  }

  // ── 자식 정렬 핸들러 ──
  const _setAlign = (alignItems, justifyContent) => {
    /* 그리드 호스트 — 호스트 자신이 아니라 «모든 칸»(칸 = 흐름 프레임 · 아래 흐름 갈래와 같은 규칙). 호스트 alignItems 를 쓰면 칸이 행 높이로 안 늘어난다(P2 ②) */
    if (_gm) {
      [...ss.children].filter((k) => k.dataset.gridCell === 'true').forEach((k) => {
        if (alignItems !== null) { k.style.alignItems = alignItems; k.dataset.alignItems = alignItems; [...k.children].forEach((c) => applyFrameHAlignToChild(c, alignItems)); }
        if (justifyContent !== null) { k.style.justifyContent = justifyContent; k.dataset.justifyContent = justifyContent; }
      });
      window.scheduleAutoSave?.();
      return;
    }
    // freeLayout(자유배치) 프레임: 자식이 절대좌표라 flex 정렬이 무효 →
    // 부모 프레임 크기 기준으로 각 자식의 left/top을 직접 재계산
    if (ss.dataset.freeLayout === 'true') {
      const ssW = ss.clientWidth, ssH = ss.clientHeight;
      const _pad = framePadding(ss);   // F5: 절대배치 자식엔 CSS padding 이 안 먹는다 → 안쪽 여백을 좌표에 반영
      const kids = [...ss.children].filter(c =>
        !c.classList.contains('frame-resize-handle') &&
        getComputedStyle(c).position === 'absolute');
      kids.forEach(c => {
        // ★«프레임 안 어디»의 정의는 frameAlignOffset 하나다 — 삽입 경로(block-factory)도 같은 걸 쓴다.
        const off = frameAlignOffset(ssW, ssH, c.offsetWidth, c.offsetHeight, alignItems, justifyContent, _pad);
        if (off.left !== null) { c.style.left = off.left + 'px'; c.dataset.offsetX = off.left; }
        if (off.top  !== null) { c.style.top  = off.top  + 'px'; c.dataset.offsetY = off.top; }
      });
      if (alignItems !== null) ss.dataset.childAlignX = alignItems;
      if (justifyContent !== null) ss.dataset.childAlignY = justifyContent;
      window.scheduleAutoSave?.();
      return;
    }
    if (alignItems !== null) {
      ss.style.alignItems = alignItems;
      ss.dataset.alignItems = alignItems;
      /* ★자식이 «자기 align-self» 를 들고 있으면 부모 align-items 는 «무시된다».
         그래서 정렬 단추가 «내용»까지 닿으려면 자식 쪽을 같이 맞춰야 한다(F4, 2026-10-03 실측):
           ① 직계 비-row 자식(text-frame·직계 에셋 — _convertFreeLayoutToStack 이 alignSelf 를 남긴다) → 같은 값
           ② row[stack] 은 폭 100% 라 row 자신이 움직여도 무변화 → «row 안 직계 자식»(에셋 등 고정폭)을 같은 값
           ③ row[flex]·레이아웃 미지정(가로로 나란히 놓인 것들) → justify-content 로 묶음 전체를 옮긴다
             (사용자가 준 space-between/around/evenly 는 «분배»라 정렬 단추가 덮지 않는다)
           ④ row[grid] 는 칸이 폭을 채우므로 손대지 않는다. 그리드 «칸 안» 글자 정렬은 칸 정렬 몫(이 단추 밖).
         asset-block 은 dataset.align 도 맞춘다 — 안 맞추면 폭을 바꿀 때 prop-asset 이 옛 정렬로 되돌린다. */
      [...ss.children].forEach(c => applyFrameHAlignToChild(c, alignItems));   // 규칙 한 벌 = frame-geometry.js ④(새로 넣는 길도 같은 것)
    }
    if (justifyContent !== null) { ss.style.justifyContent = justifyContent; ss.dataset.justifyContent = justifyContent; }
    window.scheduleAutoSave?.();
  };

  // 현재 상태 반영
  /* 그리드 칸 — 합치기/풀기(⌘Z 한 번 = 한 바꿈 · 합치기 = 엑셀 꼴 · 왼쪽 위 칸 값만 남고 나머지 지움 · 알림 0 = 현빈 13613·13617) · 바꾼 뒤 패널은 그 칸으로 다시 그린다 */
  if (_gcell) {
    const _at = document.getElementById('ss-gcell-at'); if (_at && window.frameGridCellName) _at.textContent = 'Cell ' + window.frameGridCellName(_gcell.r, _gcell.c);   // 12800 — 보이는 이름 A•1 = 글자로(마크업 틀 밖 · name-axes-to-markup X5)
    const host = ss.parentElement;
    const _do = (label, fn) => { window.ensureHistoryCheckpoint?.(label + ' 전'); const r = fn(); window.pushHistory?.(label);
      /* 레드팀 F4 — 넓어진 합치기는 누른 칸을 지우고 다른 칸(anchor · frame-grid.js frameGridMerge)이 남는다 ⇒ 남은 칸을 고르고 그 패널 · 같으면 옛 그대로 */
      const to = r && r.anchor && r.anchor !== ss && r.anchor.isConnected ? r.anchor : ss;
      if (to !== ss) {
        window.deselectAll?.();
        const sec = to.closest('.section-block'); if (sec) { sec.classList.add('selected'); window.syncLayerActive?.(sec); }
        to.classList.add('selected'); window._activeFrame = to; window.highlightBlock?.(to, to._layerItem);
      }
      showFrameProperties(to); };
    document.getElementById('ss-gcell-merge-right')?.addEventListener('click', () => _do('칸 합치기', () => window.frameGridMerge(host, _gcell.r, _gcell.c, _gcell.r + _gcell.rs - 1, _gcell.c + _gcell.cs)));
    document.getElementById('ss-gcell-merge-down')?.addEventListener('click', () => _do('칸 합치기', () => window.frameGridMerge(host, _gcell.r, _gcell.c, _gcell.r + _gcell.rs, _gcell.c + _gcell.cs - 1)));
    document.getElementById('ss-gcell-unmerge')?.addEventListener('click', () => _do('칸 풀기', () => window.frameGridUnmerge(ss)));
  }
  const _alignSrc = _gm ? ([...ss.children].find((k) => k.dataset.gridCell === 'true') || ss) : ss;   // 그리드 호스트 = 첫 칸의 정렬을 보인다
  const curAlignItems    = _alignSrc?.style.alignItems    || _alignSrc.dataset.alignItems    || 'flex-start';
  const curJustifyContent= _alignSrc?.style.justifyContent|| _alignSrc.dataset.justifyContent|| 'flex-start';
  /* 그리드 호스트 — 열·행 수 · 간격(바꾸기 «전» 체크포인트 + «뒤» 표본 = 패널 push-after 규약 · ⌘Z 한 번 = 한 바꿈) */
  if (_gm) {
    const _commit = (label, fn) => { window.ensureHistoryCheckpoint?.(label + ' 전'); fn(); window.pushHistory?.(label); };
    const _glRead = () => {
      const v = (id) => document.getElementById(id)?.value ?? '';
      const old = window.readFrameGridLines?.(ss) || {};
      const m = {
        box: { w: +v('ss-gl-box-w') || 0, color: v('ss-gl-box-color') || undefined, style: v('ss-gl-box-style') },
        outer: { w: +v('ss-gl-outer-w') || 0, color: v('ss-gl-outer-color') || undefined, style: v('ss-gl-outer-style'), sides: [0, 1, 2, 3].map(i => !!document.getElementById(`ss-gl-outer-s${i}`)?.checked) },
      };
      for (const ax of ['col', 'row']) m[ax] = { on: Array.isArray(old[ax]?.on) ? old[ax].on : true, w: +v(`ss-gl-${ax}-w`) || 0, color: v(`ss-gl-${ax}-color`) || undefined, inset: +v(`ss-gl-${ax}-inset`) || 0, span: v(`ss-gl-${ax}-span`) };
      return m;
    };
    document.querySelectorAll('[id^="ss-gl-"]').forEach(el => el.addEventListener('change', () => _commit('그리드 칸 선', () => window.frameGridSetLines?.(ss, _glRead()))));
    const _resize = (C, R) => _commit('그리드 칸 수', () => {
      const r = window.frameGridResize?.(ss, C, R);
      if (r && r.lost) window.showToast?.(`칸 ${r.lost}개의 내용이 지워졌어요 — ⌘Z 로 되돌릴 수 있어요`);
    });
    /* 12818 ⓐ 옛 피커(prop-grid.js:4205 buildGridPicker 같은 부품) · 바꾼 뒤 = [+] 와 같은 뒷정리(손잡이 다시 · 패널 다시) */
    const _after = () => { const ov = document.getElementById('ss-handles-overlay'); if (ov) { window.frameGridHandlesRemove?.(ov); window.frameGridHandlesCreate?.(ov, ss); window.frameGridHandlesPosition?.(ov, ss); } showFrameProperties(ss); };
    wireGridPicker({ id: 'ss-grid', onPick: (C, R) => { _resize(C, R); _after(); }, onToggle: () => discSecToggle(ss, 'gridpicker', true) });   // #198 숫자 칸 두 개·고르개·접기 = 부품 배선 한 벌(옛 cols/rows change 두 줄 걷음)
    /* 12818 ⓑ 균등(옛 #grd-col-ratio-reset) */
    /* 104·105 블럭 배경 — 켬 = 바깥 프레임(감쌈) · 켠 뒤 고름·패널 = 바깥 프레임(Fill·Padding·Appearance·Effects·Stroke) · 이력 한 칸 */
    document.getElementById('ss-grid-bbg-toggle')?.addEventListener('click', () => {
      let w = window.isGridBbgWrap?.(ss.parentElement) ? ss.parentElement : null;   // 이미 켬 = 고르기만(빈 이력 0 · 지디 105 리뷰)
      if (!w) { _commit('블럭 배경', () => { w = window.frameGridBlockBg?.(ss); }); }
      if (!w) return;
      window.deselectAll?.(); const sec = w.closest('.section-block'); if (sec) { sec.classList.add('selected'); window.syncLayerActive?.(sec); }
      w.classList.add('selected'); window._activeFrame = w; window.highlightBlock?.(w, w._layerItem); showFrameProperties(w); window.showFrameHandles?.(w);
    });
    document.getElementById('ss-grid-bbg-clip')?.addEventListener('click', () => {   // #255·#326 — 바깥 틀 Clip content 켬/끔 · 이력 한 칸
      const w = window.isGridBbgWrap?.(ss.parentElement) ? ss.parentElement : null; if (!w) return;
      _commit('블럭 배경 자르기', () => { w.dataset.clipContent = clipsContent(w) ? 'false' : 'true'; });
      window.scheduleAutoSave?.(); showFrameProperties(ss);
    });
    document.getElementById('ss-grid-bbg-off')?.addEventListener('click', () => {
      _commit('블럭 배경 끄기', () => { window.frameGridBlockBgOff?.(ss); });
      showFrameProperties(ss); window.showFrameHandles?.(ss);
    });
    document.getElementById('ss-grid-merge-range')?.addEventListener('click', () => { const R = window.frameGridPickedRange?.(ss); if (!R) return;
      _commit('칸 합치기', () => { window.frameGridMerge?.(ss, R.r0, R.c0, R.r1, R.c1); window.frameGridClearPicks?.(); }); _after(); });   // 106 ② 범위 통째 합침 · 이력 한 칸
    document.getElementById('ss-grid-ratio-reset')?.addEventListener('click', () => { _commit('그리드 열 비율', () => window.frameGridSetColRatio?.(ss, _gm.cols.map(() => 1).join(':'))); showFrameProperties(ss); });
    /* 12818 ⓒ 머리띠 고른 패널 — 그 열 비율 / 그 행 높이 */
    document.getElementById('ss-grid-band-colw')?.addEventListener('change', (e) => _commit('그리드 열 비율', () => {
      const w = window.readFrameGrid(ss).cols.map((t) => (/fr$/.test(t) ? parseFloat(t) : 1)); const v = parseFloat(e.target.value);
      if (_band && Number.isFinite(v) && v > 0) { w[_band.i] = v; window.frameGridSetColRatio?.(ss, w.join(':')); }
    }));
    document.getElementById('ss-grid-band-rowh')?.addEventListener('change', (e) => _commit('그리드 행 높이', () => { if (_band) window.frameGridSetRowHeight?.(ss, _band.i, e.target.value); }));
    document.getElementById('ss-grid-ratio')?.addEventListener('change', (e) => _commit('그리드 열 비율', () => {
      if (!window.frameGridSetColRatio?.(ss, e.target.value)) { e.target.value = window.readFrameGrid(ss).cols.map((t) => (/fr$/.test(t) ? parseFloat(t) : t)).join(':'); window.showToast?.('열 비율은 열 수만큼 «1:2:1» 꼴로 적어 주세요'); }
    }));
    _gm.rows.forEach((_, r) => document.getElementById(`ss-grid-rowh-${r}`)?.addEventListener('change', (e) => _commit('그리드 행 높이', () => {
      if (window.frameGridSetRowHeight?.(ss, r, e.target.value) == null) { const t = window.readFrameGrid(ss).rows[r]; e.target.value = t === 'auto' ? '' : parseFloat(t); }
    })));
    for (const ax of ['col', 'row']) {
      const sl = document.getElementById(`ss-grid-${ax}gap-slider`), nb = document.getElementById(`ss-grid-${ax}gap`);
      /* 15366 5-4 — 0 둘레 ±1 = 0 에 붙음(손만 · API 값 그대로) · 붙임 = change(숫자 칸 Enter·blur · 슬라이더 놓음)에서만 · 키·끌기 중엔 안 붙음(«15» 가 1→0→05 · 네갭 3e0688f8 · 지디 확정) */
      const put = (v, snap) => { if (snap && Math.abs(+v) <= 1) v = 0; const n = window.frameGridSetGap?.(ss, ax, v); if (sl) sl.value = n; if (nb) nb.value = n; };
      const done = (e) => { put(e.target.value, true); window.pushHistory?.('그리드 간격'); };
      sl?.addEventListener('input', (e) => put(e.target.value));
      nb?.addEventListener('input', (e) => put(e.target.value));
      sl?.addEventListener('change', done);
      nb?.addEventListener('change', done);
    }
  }
  const _markAlignActive = (id, group) => {
    group.forEach(i => document.getElementById(i)?.classList.remove('active'));
    document.getElementById(id)?.classList.add('active');
  };
  const hGroup = ['ss-align-left','ss-align-hcenter','ss-align-right'];
  const vGroup = ['ss-align-top','ss-align-vcenter','ss-align-bottom'];
  const hMap = { 'flex-start':'ss-align-left', 'center':'ss-align-hcenter', 'flex-end':'ss-align-right' };
  const vMap = { 'flex-start':'ss-align-top',  'center':'ss-align-vcenter',  'flex-end':'ss-align-bottom' };
  /* ★U6(E121 · 2026-10-05): 스택(흐름) 프레임의 가로 정렬 켜짐은 «내용이 실제로 놓인 자리»로 판정한다.
     까닭(실측 772ccadc): 자유배치→스택 변환(_convertFreeLayoutToStack)이 자식마다 align-self:center 를 남기고 프레임 align-items 는
     비워 둔다 ⇒ 옛 판정(`ss.style.alignItems || dataset || 'flex-start'`)이 «왼쪽»을 켜는데 내용은 가운데(L=258/R=258).
     스택 정렬의 수단은 자식별(align-self · row margin · row justify-content)이라 프레임 속성 하나로는 못 읽는다 —
     텍스트 패널 _alignDisplayFor(prop-text.js) 와 같은 꼴: 그려진 위치로 보고, 섞이면 «아무것도 안 켠다».
     ⛔자유배치 프레임은 이 판정 밖(자식 절대좌표 · 저장된 childAlignX 가 따로 있다). */
  const _renderedHAlign = () => {
    if (!ss || ss.dataset.freeLayout === 'true') return undefined;   // undefined = 옛 판정 그대로
    const fr = ss.getBoundingClientRect();
    const sc = (ss.offsetWidth && fr.width / ss.offsetWidth) || 1;
    const pad = framePadding(ss);
    const inL = fr.left + pad.l * sc, inR = fr.right - pad.r * sc;
    const items = [];
    const take = (el) => {
      if (!el || el.classList.contains('gap-block') || el.classList.contains('frame-resize-handle')) return;
      if (getComputedStyle(el).position === 'absolute') return;
      const r = el.getBoundingClientRect();
      if (!r.width) return;
      const l = (r.left - inL) / sc, rr = (inR - r.right) / sc;
      if (l <= 1 && rr <= 1) return;                                   // 폭을 다 채움 — 정렬을 말하지 않는다
      items.push(Math.abs(l - rr) <= 1 ? 'center' : l <= 1 ? 'flex-start' : rr <= 1 ? 'flex-end' : 'mixed');
    };
    [...ss.children].forEach(c => {
      if (c.classList.contains('row') && (c.dataset.layout === 'stack')) [...c.children].forEach(take);
      else take(c);
    });
    if (!items.length) return undefined;                                 // 말해 주는 내용이 없음 — 옛 판정
    return items.every(v => v === items[0]) && items[0] !== 'mixed' ? items[0] : null;   // null = 섞임 → 아무것도 안 켠다
  };
  const _hNow = _renderedHAlign();
  if (_hNow === null) hGroup.forEach(i => document.getElementById(i)?.classList.remove('active'));
  else _markAlignActive(hMap[_hNow !== undefined ? _hNow : curAlignItems] || 'ss-align-left', hGroup);
  _markAlignActive(vMap[curJustifyContent] || 'ss-align-top',  vGroup);
  window.markChildAlign?.();   // 0.9.14.1 — Position «자식» 줄 눌림

  document.getElementById('ss-align-left')?.addEventListener('click',    () => { _setAlign('flex-start', null); _markAlignActive('ss-align-left',    hGroup); window.pushHistory?.(); });
  document.getElementById('ss-align-hcenter')?.addEventListener('click', () => { _setAlign('center',     null); _markAlignActive('ss-align-hcenter', hGroup); window.pushHistory?.(); });
  document.getElementById('ss-align-right')?.addEventListener('click',   () => { _setAlign('flex-end',   null); _markAlignActive('ss-align-right',   hGroup); window.pushHistory?.(); });

  document.getElementById('ss-align-top')?.addEventListener('click',     () => { _setAlign(null, 'flex-start'); _markAlignActive('ss-align-top',    vGroup); window.pushHistory?.(); });
  document.getElementById('ss-align-vcenter')?.addEventListener('click', () => { _setAlign(null, 'center');     _markAlignActive('ss-align-vcenter', vGroup); window.pushHistory?.(); });
  document.getElementById('ss-align-bottom')?.addEventListener('click',  () => { _setAlign(null, 'flex-end');   _markAlignActive('ss-align-bottom',  vGroup); window.pushHistory?.(); });


  // ── 회전 / 반전 핸들러 ──
  document.getElementById('ss-rotate-deg')?.addEventListener('input', e => {
    ss.dataset.rotateDeg = parseFloat(e.target.value) || 0;
    _applyTransform();
  });
  document.getElementById('ss-rotate-deg')?.addEventListener('change', () => window.pushHistory?.());
  document.getElementById('ss-rotate-90')?.addEventListener('click', () => {
    const cur = parseFloat(ss.dataset.rotateDeg) || 0;
    const next = (cur + 90) % 360;
    ss.dataset.rotateDeg = next;
    const inp = document.getElementById('ss-rotate-deg');
    if (inp) inp.value = next;
    _applyTransform();
    window.pushHistory?.();
  });
  document.getElementById('ss-flip-h')?.addEventListener('click', () => {
    ss.dataset.flipH = ss.dataset.flipH === '1' ? '0' : '1';
    document.getElementById('ss-flip-h')?.classList.toggle('active', ss.dataset.flipH === '1');
    document.getElementById('ss-flip-h')?.setAttribute('aria-pressed', String(ss.dataset.flipH === '1'));   // QA2 — 단추 상태를 같이 말한다
    _applyTransform();
    window.pushHistory?.();
  });
  document.getElementById('ss-flip-v')?.addEventListener('click', () => {
    ss.dataset.flipV = ss.dataset.flipV === '1' ? '0' : '1';
    document.getElementById('ss-flip-v')?.classList.toggle('active', ss.dataset.flipV === '1');
    document.getElementById('ss-flip-v')?.setAttribute('aria-pressed', String(ss.dataset.flipV === '1'));
    _applyTransform();
    window.pushHistory?.();
  });
  if (_gm) wireAnimGifBtn(document.getElementById('open-anim-btn'), ss);   // 15 GRIDSTEP
  wireRotRow({ numberId: 'ss-rotate-deg', host: () => ss, scrubOnly: true });   // 아이콘 끌기만(90°·반전은 위 옛 배선) · 한 번만(지디 r1 M1 — merge 찌꺼기 둘째 줄이 change·이력·자동저장을 두 번 냈다)
  wirePositionSection({ prefix: 'ss', numberId: 'ss-rotate-deg', rerender: () => _renderAutoPanel(ss) });
  // 초기 flip 상태 반영
  if (ss.dataset.flipH === '1') document.getElementById('ss-flip-h')?.classList.add('active');
  if (ss.dataset.flipV === '1') document.getElementById('ss-flip-v')?.classList.add('active');

  // ── 배경 CSS변수 동기화 (I2) ──
  // has-bg-opacity 프레임은 배경을 ::before가 그리므로 --frame-bg / --frame-bg-img로 전달.
  // 색(--frame-bg) / 이미지·그라데이션(--frame-bg-img) / 위치(--frame-bg-pos) 3분기 모두 반영.
  /* ★★2026-10-10 (현빈 ③) — ★이 몸통을 ★공용 한 자리로 옮겼다(파일명은 아래 수입 줄).
     ★예전엔 ★같은 일을 하는 빌더가 ★★세 벌이었고(여기 · block-factory `_syncBgVars` · save-load `rebindAll`),
     ★★그 셋이 ★전부 ★«크기»를 ★안 보냈다 ⇒ ★★현빈 ③ 의 그 증상(크기를 손댈 수단이 0).
     ⛔여기에 ★제 벌을 ★다시 짓지 ★마라 — 소비자 명부 검사가 잡는다. */
  const _syncFrameBgVars = () => { syncFrameBgVars(ss); window.__gdTextTone?.syncFrameTextTone?.(ss); };   // FRAME-TEXT-AUTO-TONE ⓐ — 패널 Fill 쓰기(단색·그라데이션·그림·＋/−·크기)는 모두 이 문을 지난다 → 그 프레임 안 글

  // ── 배경 투명도(bgOpacity) 슬라이더 (I2) ──
  /* 몸통은 frame-bg.js setFrameBgOpacity 한 벌(슬라이드 칸 패널과 같이 씀 · SLIDE-CELL-PANEL-PARITY-01) · A2 숫자 슬롯 = wireLayoutSection(change = 이력 한 칸 + 저장) */
  wireLayoutSection({ w: { numberId: 'ss-bgopa-num', max: 100, apply: (v) => { setFrameBgOpacity(ss, v); window.__gdTextTone?.syncFrameTextTone?.(ss); },   /* train 7529e8f2d — 배경 투명도 바뀌면 글자 톤 다시 맞춤(슬라이더 길에 있던 것 · 숫자 슬롯에도) */ read: () => { const o = parseFloat(ss.dataset.bgOpacity); return Number.isFinite(o) && o >= 0 && o <= 1 ? Math.round(o * 100) : 100; } } });

  // 배경 이미지
  const bgImgBtn   = document.getElementById('ss-bg-img-btn');
  const bgImgInput = document.getElementById('ss-bg-img-input');
  const bgPosBtn   = document.getElementById('ss-bg-pos-btn');

  bgImgBtn?.addEventListener('click', () => bgImgInput.click());   // 12777 R9 — 28 은 단추 없음(칩 고르개 이미지 탭 · 아래 goya-cp:image)
  /* 그림 넣기 한 몸 — «이미지 선택» 파일 칸 · 28 칩 고르개 이미지 탭(12777 R9 · 모달 38 prop-modal.js:367 꼴) 둘이 같은 쓰기·같은 키(dataset.bgImg) */
  /* #370 ① — 고르개 약속: 칸 색 칩(#ss-bg-color)이 지금 맞춤(cpImageFit · 표 = pickerFitToBgSize 의 거꾸로 · 직접 px = '')과 그림(cpImageSrc)을 내놓음 → 고르개(s0fill)가 열 때 그 값으로 보임 */
  const _cpFitOf = (el) => { const v = frameBgSize(el); return v === 'contain' ? 'fit' : v === 'auto' ? 'tile' : v === 'cover' ? 'fill' : ''; };
  const _cpSeed = () => { const ci = document.getElementById('ss-bg-color'); if (!ci) return; if (ss.dataset.bgImg) ci.dataset.cpImageFit = _cpFitOf(ss); else delete ci.dataset.cpImageFit; };   /* #375 갈래 B — cpImageFit 있음 = 그림 든 칸 표식 · cpImageSrc 0(큰 data URL dataset 0 · 샤샤) */
  const _putBgImg = (src) => {
      ss.style.backgroundImage = `url('${src}')`;
      ss.style.backgroundSize = frameBgSize(ss);
      ss.style.backgroundPosition = 'center';
      syncFrameBgRepeat(ss);
      ss.dataset.bgImg = src;
      delete ss.dataset.bgImgEmpty; ss.classList.remove('sec-bg-empty');   // ★진짜 그림이 오면 «자리표시»는 물러난다(섹션과 같다)
      document.getElementById('ss-bg-empty-box')?.remove();
      _syncFrameBgVars();
      window.scheduleAutoSave?.();
      window.pushHistory?.();
      if (!bgImgBtn) { showFrameProperties(ss); return; }   // 28 = 사이즈·위치 칸이 Background 절에 새로 섬(섹션 :931 처럼 다시 그림)
      if (!document.getElementById('ss-bg-pos-btn')) {
        const posBtn = document.createElement('button');
        posBtn.id = 'ss-bg-pos-btn';
        posBtn.className = 'prop-action-btn secondary';
        posBtn.style.cssText = 'margin-top:4px;';
        posBtn.textContent = 'Edit background image';
        posBtn.addEventListener('click', () => _frameBgEdit(ss));
        bgImgBtn.after(posBtn);
      }
  };
  bgImgInput?.addEventListener('change', () => {
    const file = bgImgInput.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async e => {
      const src = await window.grdAssetSrcFor(ss, e.target.result); if (!src) return; /* BIG-IMAGE-INSERT-RENDERER-OOM-01 — data URL 이면 표본마다 그림이 실린다. 칸 입구와 같은 몸통 · 저장 실패면 data URL. */
      _putBgImg(src);
    };
    reader.readAsDataURL(file);
  });
  /* 12777 R9 — 28: 색 칩 고르개 이미지 탭 켬 · 올림(src) = 위 _putBgImg(src 는 고르개가 grdAssetSrcFor 로 이미 받음) · 탭만 누름(src 없음) = 손 0(모달 꼴) · ⛔wireColorField 보다 먼저 */
  if (_std28) { const ci = document.getElementById('ss-bg-color'); if (ci) { ci.dataset.cpModes = 'solid,gradient,image';
    /* U403 blk (지디 판 · rows 13·59·115) — 깃발 켬 = 체크 배경 켬끔 집 = 고르개 이미지 탭 [라이트 | 다크] 칩(섹션 prop-section.js:917 _chk 꼴) · 몸 Show/Hide 단추 안 그림 · 톤 = 머리 ss-checker-tone-on 그대로 */
    if (_dF) ci.dataset.cpImageTone = _bgEmpty ? _bgTone : '';
    /* 켜진 그 톤을 다시 누름 = 끔 · 아니면 그 톤으로 켬 · 켬끔 몸 = frameGridSetChecker(ss-bg-img-empty 와 같음) · 패널 다시 그리지 않음(고르개 칸이 떨어지지 않게 · 섹션 _chkQuiet 꼴) */
    const _ckChip = (dark) => {
      const on = _ckT.every((t) => t.dataset.bgImgEmpty === '1'), off = on && _ckT.every((t) => (t.dataset.checkerTone === 'dark') === dark);
      if (off || !on) window.frameGridSetChecker(_ckT);
      if (!off) for (const t of _ckT) { if (dark) t.dataset.checkerTone = 'dark'; else delete t.dataset.checkerTone; window.__gdTextTone?.syncFrameTextTone?.(t); }
      ci.dataset.cpImageTone = off ? '' : (dark ? 'dark' : 'light');
      const tb = document.getElementById('ss-checker-tone-on'); if (tb) { const dk = _ckT.every((t) => t.dataset.checkerTone === 'dark'); tb.classList.toggle('active', dk); tb.setAttribute('aria-pressed', String(dk)); }
      window.scheduleAutoSave?.();
      window.pushHistory?.(off ? '프레임 체크 배경 끄기' : (dark ? '프레임 체크 배경 다크' : '프레임 체크 배경 라이트'));
    };
    ci.addEventListener('goya-cp:image', (e) => { const _tn = (e.detail || {}).tone; if (_dF && !(e.detail || {}).src && (_tn === 'light' || _tn === 'dark')) { _ckChip(_tn === 'dark'); return; } const _ct = e.currentTarget; (window.frameGridBulkFrom || ((_, f) => f()))(ss, () => { const d = e.detail || {};   /* #104 — 고른 칸 범위면 범위 다(frame-grid 일괄 · ⌘Z 한 번) */ const _fitTo = (fit) => { const f = pickerFitToBgSize(fit); ss.dataset.bgSize = f.size; if (f.repeat === 'repeat') ss.dataset.bgRepeat = 'repeat'; else delete ss.dataset.bgRepeat; };   /* #374 새 키 꼴(값 'repeat' 만 · 없음 = no-repeat) */
    if (d.fitOnly) { if (!ss.dataset.bgImg || !ss.isConnected) return; { const f = pickerFitToBgSize(d.fit), cs = getComputedStyle(ss, ss.classList.contains('has-bg-opacity') ? '::before' : null); if (f.size === frameBgSize(ss) && (f.size === 'cover' || f.repeat === (ss.dataset.bgRepeat === 'repeat' ? 'repeat' : cs.backgroundRepeat.split(',').pop().trim()))) return; }   /* 같은 맞춤 = 손 0 · bgPos·이력 그대로 · 반복 = 보이는 값(키 없는 옛 auto 칸 = CSS 기본 repeat · 샤샤/탑-b) · cover = 타일 안 보임 */ _fitTo(d.fit); delete ss.dataset.bgPos; _syncFrameBgVars(); applyFrameBgImageInline(ss); _cpSeed(); window.scheduleAutoSave?.(); window.pushHistory?.('칸 배경 맞춤'); return; }   /* #375 갈래 B — 고르개 맞춤만 바꿈(그림 그대로 · src 없음 · !d.src 앞) */
    if (!d.src) return; if (!ss.isConnected) { window.showToast?.('⚠️ 화면이 바뀌어 그림을 넣지 못했습니다 — 다시 넣어 주세요'); return; } if (d.fit && d.fit !== _cpFitOf(ss)) _fitTo(d.fit); _ct.dataset.cpImageFit = _cpFitOf(ss) || 'fill'; _putBgImg(d.src);   /* #375 ① 덧(train e95dc3dbe 꼴 · ng 머지 풂) — 28 은 _putBgImg 가 패널 다시 그림 = 고르개가 잡은 칸(떨어진 옛 칸)에도 표식 */  _cpSeed(); }, (k) => { applyFrameBgImageInline(k); syncFrameBgVars(k); window.__gdTextTone?.syncFrameTextTone?.(k); }); }); _cpSeed(); } }   // 고르개는 칸(입력)만 grdAssetSrcFor 로 봄 — 저장 기다리는 사이 프레임이 떨어지면 옛 파일 칸 길(grdAssetSrcFor(ss))처럼 안 씀·말함
  /* #370 (가) 지디 판 — 고르개 맞춤(detail.fit)은 «지금 칸 값과 다를 때만» 크기 키에 씀(그림만 바꿈 = 맞춤 무변 · Figma 꼴) · 크기 키를 먼저 써야 _putBgImg(frameBgSize·syncFrameBgRepeat)가 먹음 */

  /* FRAME-BG-CHECKER-OPTIONS-01 — 섹션 sec-bg-img-empty·sec-checker-tone 배선과 같은 동작(js/props/prop-section.js).
     ★기록 순서만 섹션과 다르다 — 섹션은 «찍고 나서 바꾸는» 옛 꼴이다. 패널 규약 = 적용 먼저 · pushHistory 나중
       (tests/unit/prop-push-after PA-1 · 앞 편집이 push-after 면 ⌘Z 한 번에 두 편집이 같이 사라진다).
     ⛔checkerTone 은 체크 배경을 끌 때 «같이 지우지 마라» — 다시 켜면 고른 톤이 돌아와야 한다(섹션 주석 그대로). */
  document.getElementById('ss-bg-img-empty')?.addEventListener('click', () => {
    const on = !window.frameGridSetChecker(_ckT);   // #280 — 대상(_ckT) 모두 켜짐이면 끔(frame-grid.js 한 몸 · #251 칸 메뉴와 같음)
    window.scheduleAutoSave?.();
    showFrameProperties(ss);
    window.pushHistory?.(on ? '프레임 체크 배경 끄기' : '프레임 체크 배경');
  });
  const ckOn = document.getElementById('ss-checker-tone-on');
  if (ckOn) ckOn.addEventListener('click', () => {   // C7 ④ 톤 엔드슬롯(켬 = dark · 끔 = 키 지움) · 적용 먼저 · pushHistory 나중
    const dark = ckOn.getAttribute('aria-pressed') !== 'true';
    for (const t of _ckT) { if (dark) t.dataset.checkerTone = 'dark'; else delete t.dataset.checkerTone; }   // #280 — 체크 줄과 같은 대상
    ckOn.setAttribute('aria-pressed', String(dark)); ckOn.classList.toggle('active', dark);
    window.pushHistory?.(dark ? '프레임 체커 어둡게' : '프레임 체커 밝게');
    window.scheduleAutoSave?.();
  });
  /* ★★2026-10-10 (현빈 ③) — ★배경 크기 칸 배선. ★섹션(prop-section.js bgSizeEl)과 ★★같은 꼴:
       ⑴ dataset 에 ★쓰고(★정본 한 칸)  ⑵ ★두 그리는 길을 ★공용으로 ★다시 먹인다
       ⑶ pushHistory ★나중(push-after · 0.9.14 97행 — 먼저 찍으면 앞 칸이 push-after 일 때 이 변경이 제 칸을 잃는다)  ⑷ autosave
     ⚠️★키워드로 되돌리면 ★px 위치는 ★뜻이 ★달라진다 ⇒ ★섹션과 ★같이 ★위치를 ★버린다.
       ⛔이 한 줄을 ★빼면 ★「Cover 로 바꿨는데 ★그림이 ★엉뚱한 자리」가 된다(섹션이 ★먼저 겪은 사고). */
  const bgSizeSel = document.getElementById('ss-bg-size');
  if (bgSizeSel) bgSizeSel.addEventListener('change', () => {
    ss.dataset.bgSize = bgSizeSel.value; delete ss.dataset.bgRepeat; _cpSeed();   // #370 ① 칩이 바뀐 맞춤을 내놓음 · #374 Size 고르기 = 반복 없음
    if (!/px/.test(bgSizeSel.value)) delete ss.dataset.bgPos;
    _syncFrameBgVars();                 /* ::before 경로 */
    applyFrameBgImageInline(ss);        /* 본체 경로 */
    window.pushHistory?.('프레임 배경 크기');
    window.scheduleAutoSave?.();
  });
  if (bgPosBtn)   bgPosBtn.addEventListener('click', () => _frameBgEdit(ss));

  // 배경색 (solid + gradient)
  const applyBgSolid = (c) => {
    // 이전 그라데이션 제거 후 솔리드 적용
    ss.style.backgroundImage = '';
    ss.style.backgroundColor = c;
    ss.dataset.bg = c;
    if (ss.dataset.bgImg) applyFrameBgImageInline(ss);   // #449 — 위 줄은 그라데이션만 지울 뜻 · 그림 키가 있으면 그림은 색 위에 남김(apply 먼저 → 투명도 칸은 아래 sync 가 본체를 비움)
    _syncFrameBgVars();
    window.scheduleAutoSave?.();
  };
  wireColorField('ss-bg', {
    initialAlpha: bgAlpha,
    gradientValue: bgGradCss,   // T-059 2라운드: 재선택 후에도 그라데이션 탭·스탑으로 열린다
    onApply: (c) => { applyBgSolid(c); setFillKindName(document.getElementById('ss-bg-hex'), 'solid'); },
    onGradient: (css, commit) => {
      // 그라데이션은 backgroundColor가 아니라 background로 적용
      ss.style.backgroundColor = '';
      ss.style.background = css;
      ss.dataset.bg = css;
      _syncFrameBgVars();
      setFillKindName(document.getElementById('ss-bg-hex'), fillKindOfCss(css));
      window.scheduleAutoSave?.();
      if (commit) window.pushHistory?.();
    },
    onCommit: () => window.pushHistory?.(),
  });
  if (_std28) wireColorVarChips({   // ① 195 — VAR = var() 바인딩(frame-bg 가 --frame-bg 로 그대로 먹임 · 투명도 ::before 도 같은 값)
    container: document.getElementById('ss-fill-color-chips'),
    getActiveName: () => parseColorVarName(ss.dataset.bg || ''),
    onPick: (cssRef) => { applyBgSolid(cssRef); showFrameProperties(ss); window.pushHistory?.(); },   // 패널 다시 그림(캔버스 무변) 먼저 · push-after 끝(PA-1)
  });

  /* 표준 Fill F2 — − = 'transparent'(옛 단색 쓰기 길 그대로 = 그라데이션도 걷힘 · 이미지 = 슬롯이라 그대로) · ＋ = 지난 색 · 없으면 #FFFFFF(Figma 프레임 기본) */
  wireFillSection({ prefix: 'ss-fill', adapter: {
    hide: (on) => { setFillHiddenKey(ss, on); window.__gdTextTone?.syncFrameTextTone?.(ss); window.scheduleAutoSave?.(); },   // ⓐ — 칠 숨김도 바탕 바뀜   // F6-2b 숨김 — 키만(그리기 = css/editor-blocks.css 규칙 한 벌)
    none: () => { fillLast.set(ss.id, bgGradCss || hexBg); applyBgSolid('transparent'); showFrameProperties(ss); },   // 그림 다시 그림 = applyBgSolid 안(#449)
    add: () => { const c = fillLast.get(ss.id, '#ffffff'); if (/gradient\s*\(/i.test(c)) { ss.style.backgroundColor = ''; ss.style.background = c; ss.dataset.bg = c; _syncFrameBgVars(); window.scheduleAutoSave?.(); } else applyBgSolid(c); showFrameProperties(ss); },
    commit: () => window.pushHistory?.() } });

  // 보더
  const borderStyleEl  = document.getElementById('ss-border-style');
  let _borderColor = hexBorderColor, _borderW = borderWidth;
  const applyBorder = () => {
    const w = _borderW;
    const s = borderStyleEl.value;
    const c = _borderColor;
    ss.dataset.borderWidth = w; ss.dataset.borderStyle = s; ss.dataset.borderColor = c;
    ss.style.border = w > 0 ? `${w}px ${s} ${c}` : '';
    const _sw = w > 0 ? cssSideWidths(ss.dataset, w) : '';   // 단계 4-2 면별 굵기(키 있을 때만 · 없으면 옛 바이트)
    if (_sw) ss.style.borderWidth = _sw;
  };
  borderStyleEl.addEventListener('change', () => { applyBorder(); window.pushHistory?.(); window.scheduleAutoSave?.(); });
  /* 표준 Stroke 부품 배선 — 어댑터 = 위 applyBorder 그대로(저장 키 borderWidth·borderStyle·borderColor 무변) · 없음 = 굵기 0(칸 값은 그대로 → 다시 켜면 지난 굵기) */
  if (_isGroupFrame) window.textSelectionColors?.(ss, 'grp-txt')?.wire();   // #421 ② 그룹 Selection Colors 배선(섹션과 한 벌)
  wireStrokeSection({ prefix: 'ss-stroke', alpha: borderAlpha, maxWidth: 20, widthId: 'ss-border-w-num', colorId: 'ss-border', onWidth: 1,
    adapter: { color: (c) => { _borderColor = c; applyBorder(); }, width: (v) => { _borderW = v; applyBorder(); }, commit: () => { window.pushHistory?.(); window.scheduleAutoSave?.(); },
      sides: { read: () => (hasSides(ss.dataset) ? readSides(ss.dataset, _borderW) : null), write: (o) => { writeSides(ss.dataset, o, _borderW); applyBorder(); }, std: () => _borderW } } });

  // 코너
  wireAppearanceSection({ radius: { numberId: 'ss-radius-num', max: ss.dataset.sldCell === '1' ? 80 : Infinity, scrubMax: ss.dataset.sldCell === '1' ? 80 : _rMax,   // 지디 ⓒ(#307↔#246) — 쳐 넣는 값·저장 = 상한 없음(#307 · Figma · 그림은 CSS 가 짧은 변 반에서 멈춤) · 끌기(문지르기·캔버스 손잡이) 끝 = _rMax(#246 · 에셋과 같은 자) · 슬라이드 칸만 옛 80
 apply: (v) => { ss.dataset.radius = v; ss.style.borderRadius = v + 'px'; const _ct = document.getElementById('ss-clip-toggle'); if (_ct) _ct.checked = clipsContent(ss); },
      corners: { read: () => readCorners(ss.dataset, 'radius', ss.dataset.radius), apply: (a) => { writeCorners(ss.dataset, 'radius', a); writeStyleCorners(ss, a, parseInt(ss.dataset.radius) || 0); const _ct = document.getElementById('ss-clip-toggle'); if (_ct) _ct.checked = clipsContent(ss); } } },   // style = 넷 다를 때만 네 값(인라인 없던 프레임에 새로 안 씀)
    op: { numberId: 'ss-opacity', apply: (v) => window.setBlockOpacity?.(ss, v) } });   // A4 Opacity — 계약(갈래 E) 없으면 그리기 0

  // 높이
  const minHeight    = isShapeFrame ? Math.min(height, 20) : 100;   // 칸 min 도 같은 수(마크업 h.min) · 142 칸 = 크기 절 없음 → 아래 wireLayoutSection 이 없는 칸을 건너뛴다
  const applyHeight  = (v) => {
    const newH = parseInt(v);
    if (isShapeFrame) {
      const oldH = parseInt(ss.dataset.height || ss.style.minHeight || height);
      const ratio = newH / oldH;
      if (ratio !== 1) {
        ss.querySelectorAll(':scope > [style*="position: absolute"], :scope > [style*="position:absolute"]').forEach(block => {
          const curH = parseInt(block.style.height || block.offsetHeight || 0);
          if (curH) block.style.height = Math.round(curH * ratio) + 'px';
          const curW = parseInt(block.style.width || block.offsetWidth || 0);
          if (curW) block.style.width = Math.round(curW * ratio) + 'px';
          const svg = block.querySelector('svg');
          if (svg) {
            const svgH = parseInt(svg.style.height || svg.getAttribute('height') || 0);
            const svgW = parseInt(svg.style.width  || svg.getAttribute('width')  || 0);
            if (svgH) svg.style.height = Math.round(svgH * ratio) + 'px';
            if (svgW) svg.style.width  = Math.round(svgW * ratio) + 'px';
          }
        });
        // 너비도 비례 동기화
        const curW = parseInt(ss.dataset.width || ss.offsetWidth || width);
        const newW = Math.round(curW * ratio);
        ss.style.width = newW + 'px'; ss.dataset.width = newW;
        const wNum    = document.getElementById('ss-width-num');
        if (wNum)    wNum.value    = newW;
      }
    }
    if (window.isFrameGridHost?.(ss)) { ss.dataset.height = newH; window.applyFrameGrid?.(ss); }   // 지디 98 다시 — 그리드 호스트 = data-height 만(그리기 = min-height · 행 손 0)
    else { ss.dataset.height = newH; ss.style.minHeight = newH + 'px'; ss.style.height = newH + 'px'; }
    /* 버즈(1012t1Z5 D-1) — 높이를 줄여 말풍선이 밖으로 나가면 그 자리에서 안에 다시 맞춘다(안 나갔으면 무동작 · 히스토리는 이 높이 변경과 한 칸). */
    refitBuzzOnResize(ss);
  };

  // 너비
  const applyWidth  = (v, { scaleChildren = true } = {}) => {
    const oldW = _shownW();   // ★칸이 보이는 그 값(위 머리말) — 저장값 먼저면 조여진 프레임에서 자식이 엉뚱한 비율로 준다
    const newW = parseInt(v);
    /* 손잡이로 폭만 바뀐 뒤면 자식은 그 전 폭에 맞아 있다 — 기준은 그 폭(js/overlay-handles.js onMove 가 남긴다). 한 번 맞추면 지운다. */
    const ratio = scaleChildren ? newW / (parseInt(ss.dataset.childScaleW) || oldW) : 1;
    delete ss.dataset.childScaleW;
    if (ratio !== 1) {
      ss.querySelectorAll(':scope > [style*="position: absolute"], :scope > [style*="position:absolute"]').forEach(block => {
        const curLeft  = parseInt(block.style.left  || 0);
        /* ★E166(2026-10-05 lane-drag · 0.9.6) — 폭은 «px 이거나 비었을 때만» 비율로 바꾼다.
           옛 판 parseInt(style.width) 는 '100%' 를 100(px)으로 읽어 ×비율 = 78px — 폭 100% 글자가 쪼그라들어 왼쪽에 붙었다
           (실앱 base·고친 판 둘 다 516→400 에서 100% → 78px · 가운데 −64.4). %·calc·fit-content 는 이미 부모를 따라간다.
           꼴 전수: reports/lane-drag/E166-CENSUS.md(자유 프레임 직속 absolute 1038 중 % 95 · calc 10 · fit-content 3). */
        const _sw = block.style.width || '';
        const curW = (_sw === '' || /^-?[\d.]+px$/.test(_sw.trim())) ? (parseInt(_sw) || block.offsetWidth || 0) : 0;
        block.style.left = Math.round(curLeft * ratio) + 'px';
        if (curW) block.style.width = Math.round(curW * ratio) + 'px';
        if (isShapeFrame) {
          // shape frame: height도 비례 스케일
          const curH = parseInt(block.style.height || block.offsetHeight || 0);
          if (curH) block.style.height = Math.round(curH * ratio) + 'px';
          // SVG도 비례 스케일
          const svg = block.querySelector('svg');
          if (svg) {
            const svgW = parseInt(svg.style.width || svg.getAttribute('width') || 0);
            const svgH = parseInt(svg.style.height || svg.getAttribute('height') || 0);
            if (svgW) svg.style.width = Math.round(svgW * ratio) + 'px';
            if (svgH) svg.style.height = Math.round(svgH * ratio) + 'px';
          }
        }
      });
      if (isShapeFrame) {
        // inner/block/svg는 CSS height:100%로 ss를 따름 — inline 스케일 불필요
        // frame min-height 비례 스케일
        const curFrameH = parseInt(ss.dataset.height || ss.style.minHeight || 0);
        if (curFrameH) {
          const newH = Math.round(curFrameH * ratio);
          ss.style.minHeight = newH + 'px'; ss.style.height = newH + 'px';
          ss.dataset.height = newH;
          const hNum    = document.getElementById('ss-height-num');
          if (hNum)    hNum.value    = newH;
        }
      }
    }
    ss.dataset.width = newW; ss.style.width = newW + 'px';
    ss.style.margin = '0 auto'; ss.style.alignSelf = 'center';
    /* ★규약: «제 폭을 먼저 정하고» 마지막에 패딩제외를 덮는다.
       ⚠️이 한 줄이 없으면 「폭을 만지면 패딩제외가 조용히 풀린다」 — 에셋에서 실제로 났던 병
       (현빈 08-27 「리사이즈하면 패딩제외가 풀린다」)과 같은 뿌리다. 꺼져 있으면 no-op.
       ★★★2026-10-11 — ★★그 병이 ★★«둘째 입구»에서 ★다시 났다(★현빈 ★같은 말로 ★또 신고).
         ★★이 규약이 ★걸려야 할 ★입구 ★★명부(⛔한 곳만 보지 ★마라):
           ⒤ ★★이 자리 — ★패널 ★폭 슬라이더
           ⒥ ★`js/overlay-handles.js` — ★오버레이 ★리사이즈 ★핸들의 ★`onMove`
         ★★⒥ 는 ★★한 번도 ★없었다(★출처= `git log -S'applyBlockFullBleed' -- js/overlay-handles.js` = ★0커밋)
         ⇒ ★★이 주석이 ★★그때 ★이 병을 ★이름으로 ★적었는데 ★★«다른 입구»는 ★안 셌다.
         ⇒ ★★★그래서 ★명부를 ★★두 자리에 ★같이 적는다. ★★입구가 ★하나 더 생기면 ★★이 두 줄을 ★같이 늘려라.
         ★★★그리고 ★그 둘을 ★★한 검사가 ★같이 잠근다 — `tests/dom/frame-fullbleed-resize.dom.spec.js`
           ⇒ ★★`applyBlockFullBleed` 본문을 ★무력화하면 ★★두 칸이 ★★다 ★빨강이다(★소비자 수만큼). */
    applyBlockFullBleed(ss);
    /* ★★폭을 만지는 자도 ★파생을 ★다시 부른다 — ★파생이 ★`frameW` 를 ★읽으므로(그 함수 머리말).
       ⛔없으면 ★조용히 ★썩는다(실측: 프레임 400→860 으로 되돌렸는데 ★그리드가 ★400 에 ★머물렀다).
       ★위의 ★비율 스케일 묶음은 ★«absolute 자식»만 ★만지므로 ★스택 자식에는 ★닿지 않는다 —
       ★그래서 ★여기 ★한 줄이 ★필요하다. ★부르는 자 셋(변환 끝 · `applyPadX` · 여기)이 ★같은 함수다. */
    _applyStackChildWidths(ss);
  };
  /* ★표준 Layout L2 — 옛 bindSlider 두 쌍 자리(슬라이더 걷음) · 부품 배선(input = 바로 · change = 잘라 + 이력·저장 한 번 · 빈 칸 = 되돌림 · 라벨 끌기)
     비율 사슬(기본 끔 · dataset.ratioLock 다를 때만) · 막힘 = 패딩 제외 켬(꽉참 — 너비가 줄 폭) */
  const _ssLay = wireLayoutSection({
    w: { numberId: 'ss-width-num', min: minWidth, max: maxWidth, apply: (v) => applyWidth(v), read: () => parseInt(ss.dataset.width) || ss.offsetWidth },
    h: { numberId: 'ss-height-num', min: minHeight, max: 1200, apply: applyHeight, read: () => parseInt(ss.dataset.height) || ss.offsetHeight },
    chain: { id: 'ss-ratio', on: ratioLockOn(ss, false), set: (on) => setRatioLock(ss, on, false), blocked: () => (ss.dataset.fullBleed === 'true' ? LAY_FULLW_WHY : null) } });
  document.getElementById('ss-pin-btn')?.addEventListener('click', (e) => { const on = window.frameGridPinToggle?.(ss); e.currentTarget.setAttribute('aria-pressed', String(!!on)); e.currentTarget.classList.toggle('active', !!on); });   // #254 — 새 그리드 호스트·칸 📌
  /* 지디 98 2차 덧(KN4 · C7c merge 로 표준 Layout 칸 뒤에 옮겨 심음) — 그리드 호스트 높이 칸을 비우고 Enter/blur = data-height 걷음(최소 높이 없음 = 행대로).
     커밋 가드(prop-number-commit-guard.js)는 «빈 값의 뜻»을 선언한 칸만 빈 값을 커밋 → data-empty="auto" · 빈 change/합성 input 은 여기서 먹음(capture · 표준 배선의 min clamp 전) */
  const _gHNum = window.isFrameGridHost?.(ss) ? document.getElementById('ss-height-num') : null;
  if (_gHNum) {
    _gHNum.dataset.empty = 'auto';
    const _clearH = (e) => { if (_gHNum.value.trim() !== '') return; e.stopImmediatePropagation();
      if (e.type !== 'change' || !ss.dataset.height) return;
      window.ensureHistoryCheckpoint?.('그리드 높이 전'); delete ss.dataset.height; window.applyFrameGrid?.(ss); window.pushHistory?.('그리드 높이'); };
    _gHNum.addEventListener('change', _clearH, true); _gHNum.addEventListener('input', _clearH, true);
  }
  /* PARITY 36(미카사 131 · 옛 그리드 prop-grid.js:3304·3333 · grid-block.js:766 «비우면 100%») — 그리드 호스트 폭 칸 비우고 Enter/blur = data-width 걷고 100%(새로 넣은 호스트와 같은 꼴 · 새 키 0)
     KN4 와 같은 꼴(빈 값 뜻 선언 data-empty="auto" · capture 로 표준 배선의 «빈 칸 = 옛 값 되돌림» 앞에서 먹음) · 패딩 제외 켬이면 그 폭식으로 다시 */
  const _gWNum = window.isFrameGridHost?.(ss) ? document.getElementById('ss-width-num') : null;
  if (_gWNum) {
    _gWNum.dataset.empty = 'auto'; _gWNum.placeholder = '100%';
    const _clearW = (e) => { if (_gWNum.value.trim() !== '') return; e.stopImmediatePropagation();
      if (e.type !== 'change' || ss.dataset.width === undefined) return;
      window.ensureHistoryCheckpoint?.('그리드 폭 전'); delete ss.dataset.width; ss.style.width = '100%'; ss.style.margin = ''; ss.style.alignSelf = '';
      if (ss.dataset.fullBleed === 'true') applyBlockFullBleed(ss);
      window.frameGridBbgBleed?.(ss.parentElement);   // 5-7 블럭 배경 틀이 정한 폭을 따라가던 것 풂
      window.applyFrameGrid?.(ss); showFrameProperties(ss); window.pushHistory?.('그리드 폭'); };   // ⑦ UNIT9 #2(PA-1 · 지디) — 패널 다시 그림 먼저 · push-after 끝(:1161 꼴 · 이력 칸이 다시 그린 뒤 상태)
    _gWNum.addEventListener('change', _clearW, true); _gWNum.addEventListener('input', _clearW, true);
  }

  // 패딩 제외 (full-bleed) — 기본 «끔». 끄면 흔적만 지우고 제 폭을 되살린다.
  document.getElementById('ss-grid-bbg-off-self')?.addEventListener('click', () => {   // 지디 105 리뷰 2차 ③ — 감싼 틀 패널의 끄는 문
    const host = [...ss.children].find((c) => window.isFrameGridHost?.(c)); if (!host) return;
    window.ensureHistoryCheckpoint?.('블럭 배경 끄기 전'); window.frameGridBlockBgOff?.(host); window.pushHistory?.('블럭 배경 끄기');
    window.deselectAll?.(); const sec = host.closest('.section-block'); if (sec) { sec.classList.add('selected'); window.syncLayerActive?.(sec); }   // 켜기 쪽과 같은 선택 표시(지디 105 3차 덧)
    host.classList.add('selected'); window._activeFrame = host; window.highlightBlock?.(host, host._layerItem); showFrameProperties(host); window.showFrameHandles?.(host);
  });
  const fbToggle = wireCheck(document.getElementById('ss-fullbleed-toggle'));   // 막힘(aria-disabled)이면 click 을 막는다(옛 disabled 자리 · 태양 §2c)
  if (fbToggle) {
    fbToggle.addEventListener('change', e => {
      if (e.target.checked) {
        ss.dataset.fullBleed = 'true';
        applyBlockFullBleed(ss);
        if (window.isFrameGridHost?.(ss)) window.frameGridBbgBleed?.(ss.parentElement);   // 5-7 위와 같음
      } else {
        delete ss.dataset.fullBleed;
        clearBlockFullBleed(ss);
        applyWidth(parseInt(ss.dataset.width) || width, { scaleChildren: false });   // 자연 폭 복원은 호출부 몫 · 폭을 «되돌리는» 것이라 자식 비율은 안 건드린다(옛 판도 저장/저장 = 1)
      }
      /* 버즈(1013t2 D1) — 새 버즈는 이 스위치가 켜진 채로 들어온다. 끄면 프레임이 패딩만큼 좁아지므로 밖으로 나간 말풍선이 있으면
         같은 무늬번호로 안에 다시 놓는다(안 나갔으면 무동작 · 높이 칸의 그 길과 같다 · 히스토리는 아래의 한 칸에 같이 든다). */
      refitBuzzOnResize(ss);
      _ssLay.refresh();   // 패딩 제외 켬/끔 = 사슬 막힘/풂(표준 Layout)
      window.pushHistory?.('프레임 패딩 제외');   // push-after(0.9.14 94행) — tests/unit/prop-push-after PA-9
      window.scheduleAutoSave?.();
    });
  }

  // 내용 자르기 — 값은 data-clip-content 한 칸, 그리기는 CSS 한 줄(css/editor-blocks.css).
  //   저장·복사·내보내기(PNG 클론·HTML CSS 수집)가 모두 이 속성을 그대로 따라간다. push-after.
  document.getElementById('ss-clip-toggle')?.addEventListener('change', e => {
    /* ★★2026-10-10 — ★끔이 ★★«속성 삭제»였다. ★★기본이 ★`hidden` 이 된 뒤로는 ★그 꼴이면
       ★★토글을 ★끄는 것이 ★★아무 일도 ★안 한다(= ★조용한 무효화) ⇒ ★★끔을 ★★명시 `'false'` 로 쓴다.
       ★그리는 쪽: `css/editor-blocks.css` 의 `[data-clip-content="false"]` → visible
       ★판정:     ★★`js/clip-content.js` ★`clipsContent` (★계열 기본값 ＋ ★속성이 ★있을 때만 ★이긴다)
                  — ★셋이 ★한 쌍이다. ★★2026-10-10 ㈄ 에 ★`frame-geometry.js` ★`frameClipsPaint` 를 ★거기로 ★합쳤다. */
    if (e.target.checked) { if (_gridCellPanel && !ss.dataset.gfCell) ss.removeAttribute('data-clip-content'); else ss.dataset.clipContent = 'true'; }   /* 102(지디 ⓑ · Figma 잣대 = 켜고 끄기가 자식 크기 안 바꿈) — 새 칸 다시 켬 = 키 지움(키 없음 = 켬 · css :302·:309 줄임 유지) · true 면 줄임이 풀려 에셋 265→700 */
    /* 100(지디 ⓑ) — 새 칸 끔도 'false'(옛: 키 지움 = 캔버스는 계속 자르고 패널은 다시 켬으로 읽혔다) · 키는 사람이 끌 때만 생김 */
    else ss.dataset.clipContent = 'false';
    window.pushHistory?.('프레임 내용 자르기');
    window.scheduleAutoSave?.();
  });

  // 패딩
  const applyPadY  = (v) => {
    ss.dataset.padY = v; ss.style.paddingTop = v + 'px'; ss.style.paddingBottom = v + 'px';
    window._showPadTHint?.(ss, v);   // 13249 ③ B1(대성 ① 한 줄 · S0 얼림 105cc2f18 pad-band-tb-13249 B1) — 상하 패딩 띠 · 그리기만(저장 꼴 0)
  };
  /* 좌우 패딩(F5) — 섹션 «좌우 패딩» 과 같은 띠 힌트(_showPadXHint)를 쓴다(마크업 = 표준 패딩 슬롯 · L3).
     자유 프레임은 자식이 절대배치라 CSS padding 이 안 먹는다 — 정렬·삽입·끌기 죔이 framePadding 으로 이 값을 읽는다. */
  const applyPadX = (v) => {
    ss.dataset.padX = v; ss.style.paddingLeft = v + 'px'; ss.style.paddingRight = v + 'px';
    window.frameGridBbgBleed?.(ss);   // 104·105 — 그리드 블럭 배경 바깥 프레임 = 좌우 풀블리드(칸 폭 옛과 같음 · 섹션 패딩과 같으면 기존 fullBleed 키 · 다르면 data-bleed-x)
    /* ★패딩을 쓰는 자가 «폭도 같이» 다시 계산한다 ⇒ 두 값이 갈릴 수 없다(그 함수 머리말) */
    _applyStackChildWidths(ss);
    window._showPadXHint?.(ss, v);
  };
  wireLayoutSection({   // 표준 Layout L3 — 옛 bindSlider 두 쌍 자리 · 축마다 제 범위
    w: { numberId: 'ss-padx-num', min: 0, max: 100, apply: applyPadX, read: () => parseInt(ss.dataset.padX) || 0 },
    h: { numberId: 'ss-pady-num', min: 0, max: 200, apply: applyPadY, read: () => parseInt(ss.dataset.padY) || 0 } });

  // 컴포넌트 저장 — 머리 ＋/− 가 몸을 펼친다(표준 Template 절 꼴 · wireBlockTemplate 과 같은 동작)
  const ssTplTog = document.getElementById('ss-tpl-toggle'), ssTplForm = document.getElementById('ss-tpl-form');
  ssTplTog?.addEventListener('click', () => {
    const open = ssTplForm.hidden; ssTplForm.hidden = !open;
    ssTplTog.innerHTML = open ? _TPL_M : _TPL_P; ssTplTog.setAttribute('aria-expanded', String(open)); ssTplTog.title = _frEn() ? (open ? 'Collapse save as component' : 'Expand save as component') : (open ? '컴포넌트 저장 접기' : '컴포넌트로 저장 — 펼치기');
    if (open) document.getElementById('ss-tpl-name')?.focus();
  });
  const ssTplFolderSel = document.getElementById('ss-tpl-folder');
  const ssTplFolderNew = document.getElementById('ss-tpl-folder-new');
  ssTplFolderSel?.addEventListener('change', () => {
    if (ssTplFolderNew) ssTplFolderNew.style.display = ssTplFolderSel.value === '__new__' ? 'block' : 'none';
  });
  const ssTplSaveBtn = document.getElementById('ss-tpl-save-btn');
  ssTplSaveBtn?.addEventListener('click', () => {
    const name = document.getElementById('ss-tpl-name')?.value.trim();
    if (!name) { document.getElementById('ss-tpl-name')?.focus(); return; }
    const category = document.getElementById('ss-tpl-cat')?.value;
    let folder = ssTplFolderSel?.value || '기타';
    if (folder === '__new__') folder = (ssTplFolderNew?.value.trim()) || '기타';
    window.saveAsTemplate?.(ss, name, folder, category, [], 'subsection');
    document.getElementById('ss-tpl-name').value = '';
    ssTplSaveBtn.textContent = _frEn() ? 'Saved ✓' : '저장됨 ✓';
    ssTplSaveBtn.disabled = true;
    setTimeout(() => { if (ssTplSaveBtn) { ssTplSaveBtn.textContent = _frEn() ? 'Save as component' : '컴포넌트로 저장'; ssTplSaveBtn.disabled = false; } }, 1500);
  });

  /* ★1017a7 Effects — 그리개와 ★같은 자리(prop-shape.js:357 본). ⛔명부 다리는 import 하지 않고 window.* 로
     (단위 하네스가 이 패널 파일을 대역으로 싣기 때문 — js/effects-registry.js 머리말 :29). */
  if (_cellParts) { _cellParts.wire(); return; }   // 142 — 칸: 이펙트 목록 대신 그림자 3단(Q4) · 칸 줄·폭·높이·배경 켜기 배선
  window.wireFxSection?.(ss, 'ss', () => showFrameProperties(ss));
}

/* ════════════════════════════════════════
   공개 API
════════════════════════════════════════ */
export function showFrameProperties(el) {
  /* SLIDE-CELL-AS-FRAME-01 — 슬라이드 칸은 프레임 패널 대신 슬라이드 패널(그 칸) · 칸 안 블럭 누름의 «부모 프레임 고름» 갈래(block-drag 22곳)가 모두 여기로 온다(C2: 사진 꽉 찬 칸) */
  /* 142(ⓐ) — 슬라이드 칸도 «그 칸의 프레임 패널»(옛: 슬라이드 패널로 돌림 · CTL34 의 뜻이 바뀜) · 칸 갈래는 _renderAutoPanel 의 _cellParts 가 맡는다 */
  _renderAutoPanel(el);
}

window.showFrameProperties      = showFrameProperties;
window.showFrameProperties = el => showFrameProperties(el);
