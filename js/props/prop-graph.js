import '../graph-limits.js';   // side-effect import — window.GRAPH_LIMITS 를 «이 모듈보다 먼저» 싣는다(하네스·앱 같은 길, 로드 순서 의존 없음)
import { propPanel, state } from '../globals.js';
import { positionSectionHTML, positionHeadToolsHTML } from './_position-section.js';   // C8 13073 P1 — 표준 Position 공용(몸·머리)
import { blockHeaderHTML, escHtml, checkHTML } from './_helpers.js';
import { wireFloatToggle, wireFloatPosition, isFloat } from '../overlay-float.js';   // 234 IAL — 공용 꼴(prop-cert 와 같은 길)
import { renderPanel, sec, expandSection, selectionColorsSectionHTML, compTabInScope } from './_panel-frame.js';
import { buildTypographySectionHtml } from './_typo-section.js';   // 표준 Typography 절(시트 221) — 크기칸 둘(라벨·숫자)
import { layoutSizeRowHTML, layoutPadSlotHTML, layoutGapSlotHTML, layoutSlotNumberHTML, wireLayoutSection } from './_layout-section.js';   // 표준 Layout(L2~L4 · C1)
import { appearanceSectionHTML, appearanceHeadToolsHTML, wireAppearanceSection } from './_appearance-section.js';   // 표준 Appearance(A4 Opacity)
import { colorFieldHTML, wireColorField, parseAlphaFromColor, swatchHex } from './color-picker.js';
import { strokeSectionHTML, wireStrokeSection } from './_stroke-section.js';
import { fillSectionHTML, wireFillSection, fillHiddenOf, setFillHiddenKey } from './_fill-section.js';   // 표준 Fill 칠 줄(미카사 18판 220)
import { isBlurIntoPanel, parkEditing } from './_text-selection.js';
import { graphFieldShown } from '../canvas-contrast.js';   // E149 — 색 칸 «보일 값»의 한 자리
import '../graph-radial.js';   // 프로토 Z6-B — 「방사형」 유형의 렌더 · 패널 절(window.renderGraphRadial · graphRadialSectionHTML · wireGraphRadialSection)
import { FX_SHADOW_DEFAULTS, FX_SHADOW_RANGES } from '../effects-shadow.js';   // 1017t1f4 — 그림자 x/y/blur 값·범위의 임자(⛔새 수 0 — 그 쪽을 그대로 읽는다)
import { fxAddOffHTML } from '../effects-registry.js';   // 224 — 붙일 효과 없음 = 비활성 «효과 추가…» 머리
import { effectRowHTML } from './_effects-section.js';   // 표준 Effects 줄(0.9.14 224)
const _fc = (en, ko) => (window.dstdApply?.FAMILY?.chart ? en : ko);   // 차트 켬 영어(대성 WORDS-ctab-ANSWER 1e3be3c5 ㉯ · 지디 판) — 켬만 · 끔 = 옛 한글 그대로(바이트 0) · 깃발은 그릴 때 읽음(실릴 때 한 번 읽기 0)
/* 표준 Typography 크기칸 하나(챗 선례 prop-chat.js) — 부위 이름은 칸 위 field-label. 숫자칸 id = <p>-size-number(부품 계약 _typo-section.js:216) */
const _typoSize = (p, label, size, sizeMin, sizeMax) => `
      <span class="prop-field-label">${label}</span>${buildTypographySectionHtml({
        p, bare: true, size, sizeMin, sizeMax,
        showFont: false, showWeight: false, showStyleGroup: false,
        showLetterSpacing: false, showLineHeight: false, showHighlight: false,
        omitHidden: true,
      })}`;

const { BAR_THICKNESS_MIN, BAR_THICKNESS_MAX, BAR_THICKNESS_DEFAULT, BAR_THICKNESS_V_MAX, LABEL_SIZE_DEFAULT, LABEL_SIZE_MIN, LINE_PADX_DEFAULT, PCT_SIZE_FACTOR, PIE_HOLE_MIN, PIE_HOLE_MAX, PIE_HOLE_DEFAULT, PIE_GAP, PIE_GAP_MIN, PIE_GAP_MAX, PIE_START_MIN, PIE_START_MAX, PIE_GROW_MAX, PIE_PULL_MAX, PIE_LEG_GAP_MIN, PIE_LEG_GAP_MAX, PIE_LEG_GAP_DEFAULT, SHAPE_SVG_MAX, SHAPE_FILL_MAX_DEFAULT, SHAPE_TRACK_OPACITY, SEG_GAP_DEFAULT, SEG_GAP_MIN, SEG_GAP_MAX } = window.GRAPH_LIMITS;   // js/graph-limits.js — 두께 한계의 한 자리
/* ★표준 128 W2 — 늘 보이던 슬라이더 줄 → 표준 숫자 슬롯(layoutSlotNumberHTML · 옛 숫자칸 id·범위 그대로). 옛 줄의 설명 title 은 슬롯 줄에 그대로 단다. */
const _numSlot = (o, title = '') => { const h = layoutSlotNumberHTML(o); return title ? h.replace('data-slot="number"', `data-slot="number" title="${title}"`) : h; };

/* Bar Settings 절 — bar-h·bar-v·bar-pair 가 «한 마크업»을 공유한다(사본 금지, B7).
 * bar-pair 는 «바 색상» 줄을 뺀다 — Pair Settings 의 «색상 A»가 이미 id grb-bar 를 쓴다(중복 id 방지). */
/* GR2·GR3 — bar-v 전용 토글 셋(현빈 「눈금과 가로 격자선은 따로」 + 꺾은선 별도). 묶지 않는다.
 * 켜면 dataset 키 '1', 끄면 키를 «지운다» — 셋 다 꺼진 블럭은 한 번도 안 건드린 블럭과 같은 꼴(렌더 바이트 동일 · GR-W0). */
const GR_OVERLAY_TOGGLES = [
  { key: 'showAxis', id: 'grb-show-axis', label: 'Show axis',     title: 'Left scale (0 to a round max, steps of 1·2·5)' },
  { key: 'showGrid', id: 'grb-show-grid', label: 'Show grid', title: 'Faint horizontal line at each scale step' },
  { key: 'showLine', id: 'grb-show-line', label: 'Line overlay',   title: 'Line and dots joining the bar tops (same values as the bars)' },
];
function overlayTogglesHTML(block) {
  return GR_OVERLAY_TOGGLES.map(t => `
      <div class="prop-row" title="${t.title}">
        ${checkHTML({ id: `${t.id}`, label: `${t.label}`, checked: block.dataset[t.key] === '1' })}
      </div>`).join('');   // 격자선 색 줄(gridColorRowHTML)은 Fill 절로(right-panel-unify U5)
}
/* H7(현빈 2026-10-05) — 격자선 색 칸. 비어 있으면(키 없음) «지금 그려진» 색 = 블럭 글자색(currentColor) · 투명도 20(렌더 기본 그대로).
   ⛔기본값을 새로 박지 않는다 — 렌더(drag-utils.js _barVPlotGeom)가 키 없을 때 currentColor×0.2 를 그리고, 칸은 그 계산값을 보인다. */
function _gridColorShown(block) {
  if (block.dataset.gridColor) return { c: block.dataset.gridColor, a: parseAlphaFromColor(block.dataset.gridColor) };
  /* E149 — 격자층의 글자색(파생 전). 옛: .grb-ov 의 계산값 = 어두운 바탕에선 H6 가 밝힌 잉크라 #111 위 7C7C7C ↔ 그려진 흰 0.33(실측). */
  return { c: graphFieldShown(block, 'grid'), a: 20 };
}
function gridColorRowHTML(block) {
  const g = _gridColorShown(block);
  return `
      <div class="prop-row" title="Grid line color (empty = block text color · 20% opacity)">
        <span class="prop-label">Grid line color</span>
        ${colorFieldHTML({ idPrefix: 'grb-grid', hex: g.c, alpha: g.a })}
      </div>`;
}

/* right-panel-unify U5 — 옛 「Bar Settings」 한 절을 속성의 절로 나눠 «조각»을 돌려준다(정본 순서는 renderPanel 이 세운다):
 *   size = 두께 · padding = 좌우 패딩 · layout = 항목 간격(+마디 간격·경계 물결) · typography = 숫자 크기 · fill = 바 색상(bar-pair 는 없음 — Pair 의 #grb-bar 하나).
 * 1012t1G2 — hideThickness: 모양(실루엣)이 켜지면 «두께» 줄을 뺀다(폭은 실루엣의 비가 정한다 — 두께 키는 안 지운다). */
function barSettingsHTML({ chartType, barThickness, thicknessMax = BAR_THICKNESS_MAX, padX, itemGap, pctSize, pctMin, barColor, barAlpha, hideThickness = false, segGap = null, segWave = false }) {
  return {
    /* ★표준 Layout L2~L4(현빈 261124 L-4 · 시안 #mkp-layoutstd) — 옛 두께·좌우패딩·항목 간격·마디 간격 슬라이더 걷음 · 숫자 칸 id·키·범위 무변
       두께·마디 간격 = 블럭 슬롯 숫자(layoutSlotNumberHTML) · 좌우패딩 = 패딩 슬롯 x 만 · 항목 간격 = 표준 Gap 슬롯 */
    size: hideThickness ? '' : layoutSlotNumberHTML({ id: 'grb-bar-thickness-number', label: 'Thickness', min: BAR_THICKNESS_MIN, max: thicknessMax, value: barThickness }),
    padding: layoutPadSlotHTML({ xId: 'grb-padx-number', x: padX, max: 80 }),
    layout: `${layoutGapSlotHTML({ id: 'grb-item-gap-number', value: itemGap, min: 8, max: 80 })}${segGap == null ? '' : `
      ${layoutSlotNumberHTML({ id: 'grb-seg-gap-number', label: 'Segment gap', min: SEG_GAP_MIN, max: SEG_GAP_MAX, value: segGap })}
      <div class="prop-row" title="Wavy segment edges (the white gap waves at the same width)">
        ${checkHTML({ id: 'grb-seg-wave-toggle', label: 'Wavy edge', checked: segWave })}
      </div>`}
`,
    typography: _typoSize('grb-pct', 'Number', pctSize, pctMin, 120),   // 접두 grb-pct ⇒ 숫자칸 id grb-pct-size-number 옛 그대로 · 옛 슬라이더 걷음

    fill: chartType === 'bar-pair' ? '' : `
      <div class="prop-row">
        <span class="prop-label">Bar color</span>
        ${colorFieldHTML({ idPrefix: 'grb-bar', hex: barColor, alpha: barAlpha })}
      </div>
      `,
  };
}

const _isGrad = (c) => typeof c === 'string' && /gradient\(/i.test(c);
/* GR1 — 항목(막대)마다 색 칸 = colorFieldHTML(단색·그라데이션). 「미지정 = 프리셋 색」은 예전 스와치처럼 체커(.swatch-none)
 * + hex 칸 비움(placeholder 「프리셋」)으로 보인다 — 모델(item.color 없음)은 손대지 않는다. 고르는 순간에만 item.color 가 생긴다. */
/* 1012t1G1 — solidOnly(원형·도넛 조각): 단색 전용. 막대에서 넘어온 그라데이션 item.color 는 «미지정»으로 보인다(렌더 _renderPie 와 같은 판정 · 모델은 안 지운다). */
function itemColorFieldHTML(item, i, { solidOnly = false, idPrefix = 'grb-data-color-' + i, title = '' } = {}) {
  const c = (solidOnly && _isGrad(item.color)) ? '' : (item.color || '');
  return `<div class="grb-data-color" title="${title || (solidOnly ? 'Slice color (empty = preset color)' : 'Bar color (empty = preset color · gradient applies per bar)')}">${colorFieldHTML({
    idPrefix,
    hex: c && !_isGrad(c) ? c : '#4dabf7',
    alpha: c && !_isGrad(c) ? parseAlphaFromColor(c) : 100,
    placeholder: c ? '' : 'Preset',
    gradientCss: _isGrad(c) ? c : '',
  })}</div>`;
}

/* E149 — 그래프 색 칸 배선 한 자리. 칸이 «정해지지 않음»(Mix · 그려진 색을 못 읽음)이면 hex 를 비우고 안내(Mix/—)를 보이며,
 * «투명도만» 고친 입력은 색을 안 쓴다(어느 색에 투명도를 줄지 없다 — Mix 에서 한 색으로 덮으면 파란 값 라벨이 회색이 되는 같은 병).
 * hex·피커로 색을 고르는 순간 정해진다. ⛔칸마다 따로 짜지 않는다. */
function _wireGraphColor(prefix, { unset = false, mixed = false, dflt = false, ...opts } = {}) {   // dflt = 키 없는 기본(두 기본색 달라도 «Default» · 지디 07:4x)
  const hex = document.getElementById(prefix + '-hex'), alpha = document.getElementById(prefix + '-alpha');
  let pending = unset, alphaEvt = false;
  if (unset && hex) { hex.value = ''; hex.placeholder = mixed ? (dflt ? 'Default' : 'Mix') : '—'; }
  /* wireColorField 의 alpha 리스너보다 «먼저» 건다(같은 이벤트 안에서 이 깃발을 보고 onApply 가 갈린다).
     ⚠️내리기는 setTimeout — 사용자 이벤트는 «리스너 사이»에 마이크로태스크가 돈다(queueMicrotask 면 다음 리스너 전에 내려가 투명도만이 색을 썼다 · C3 실측). */
  alpha?.addEventListener('input', () => { alphaEvt = true; setTimeout(() => { alphaEvt = false; }, 0); });
  const onApply = opts.onApply;
  return wireColorField(prefix, { ...opts, onApply: (c) => { if (pending && alphaEvt) return; pending = false; onApply?.(c); } });
}

/* 1012t1G1 — 그래프 유형 표 «한 자리»: 버튼(마크업)과 배선(클릭)이 같은 표를 돈다. 새 유형은 여기 한 줄 + drag-utils.js GRAPH_RENDERERS 한 줄.
 * 기존 넷의 id 는 그대로(검사·자동화가 id 로 누른다). 버튼은 3칸 두 줄 — 기존 «프리셋 버튼이 섞인 유형 그룹» 그리드를 탄다(prop-asset 6버튼과 같은 꼴 · 새 CSS 0줄). */
const GRAPH_TYPES = [
  { type: 'bar-v',    id: 'grb-type-v',     label: 'Column' },
  { type: 'bar-h',    id: 'grb-type-h',     label: 'Bar' },
  { type: 'line',     id: 'grb-type-line',  label: 'Line' },
  { type: 'bar-pair', id: 'grb-type-pair',  label: 'Paired' },
  { type: 'pie',      id: 'grb-type-pie',   label: 'Pie' },
  { type: 'radial',   id: 'grb-type-radial', label: 'Radial' },   // 프로토 Z6-B — 그리는 것 · 패널 절은 js/graph-radial.js
];
/* 1013t1C1 — 유형 버튼은 ★여섯(「원형」 하나 ＋ ★261020 `b8055ada` 방사형 이식으로 +1). 도넛은 Pie Settings 의 「도너츠」 토글(dataset.pieDonut '1' · 끄면 키 삭제)이다.
 * 옛 유형 'donut' 은 «읽을 때» 영구 별칭 — 열기·패널 열기·다른 칸 조작은 chartType 을 안 건드린다(옛 저장본 바이트 무변).
 *   'donut' 을 'pie' + pieDonut 로 옮겨 쓰는 자리는 둘뿐: 유형 버튼 클릭 · 도너츠 토글. */
const _isPieType = (t) => t === 'pie' || t === 'donut';
const _isDonut = (ds) => ds.chartType === 'donut' || (ds.chartType === 'pie' && ds.pieDonut === '1');   // 렌더(drag-utils.js _renderPie)와 같은 뜻

/* 1012t1G2 — Shape 절(세로 막대 전용): 막대를 SVG 실루엣으로. 쓰는 길은 window.setGraphShape «하나»(js/graph-shape.js — 소독·한도·키 삭제가 거기 산다).
 * 목록 = 기본 막대 + 내장 실루엣(GRAPH_SHAPE_PRESETS 표 그대로) + 사용자 SVG. 파일은 숨은 input 하나를 블럭 모양·항목 모양이 같이 쓴다. */
const SHAPE_FAIL_TOAST = { TOO_LARGE: '⚠️ SVG가 너무 큽니다', NOT_SVG: '⚠️ 유효한 SVG가 아닙니다', EMPTY: '⚠️ 그릴 도형이 없는 SVG입니다', NO_SIZE: '⚠️ SVG에 크기(viewBox)가 없습니다', TOO_COMPLEX: '⚠️ SVG가 너무 복잡합니다(겹쳐 쓴 use)' };
/* 항목 줄의 작은 버튼 아이콘 — 블럭 헤더 아이콘과 같은 꼴(12 격자 · 선 1.3 · 채움 없음) */
const ITEM_SHAPE_ICON = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8V2M3.5 4.5 6 2l2.5 2.5M2 10h8"/></svg>';
/* 1013t1C4 — 원형 «조각 고르기»의 패널 쪽. 고른 조각 = 캔버스 표식 하나(drag-utils.js grbPieSelected — 패널은 따로 안 든다).
 *   · Data 절 항목 줄의 작은 버튼(.grb-data-icon-btn[data-slice-index]) = 그 조각 고르기/풀기(캔버스에서 조각을 누르는 것과 같은 일).
 *   · Slice 절 = 고른 조각이 있을 때만 Pie Settings 뒤에. 머리 줄 「n번 · 라벨」 + 조각별 설정 줄(pieSliceRowsHTML — 「크기」 · 뒤로 밀어내기 · 라벨이 여기 붙는다).
 *   패널 쪽 클래스 이름에 selected 를 쓰지 않는다(켜짐 = 기존 .active) — 선택 마커 센서스가 캔버스 마커만 세게. */
const ITEM_SLICE_ICON = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="4.5"/><path d="M6 1.5V6l3.2 3.2"/></svg>';
const _sliceName = (items, i) => `#${i + 1} · ${(items[i] && items[i].label) || ''}`;
/* 조각(항목) 수준 키 — items[i] 에 산다. 패널이 항목을 다시 짤 때(syncItems) 모델에서 옮겨 보존한다(graph-shape.js carryItemExtras 도 같은 셋을 옮긴다). */
const PIE_ITEM_KEYS = ['pieGrow', 'piePull', 'pieTag'];
const _slicePct = (v, hi) => { const n = parseInt(v); return Number.isFinite(n) ? Math.min(hi, Math.max(0, n)) : 0; };   // 렌더(_renderPie)와 «같은 식»
function pieSliceRowsHTML(item) {   // 조각별 설정 줄 — 줄을 더하면 아래 배선(_wireSliceInt)도 한 줄
  const grow = _slicePct(item.pieGrow, PIE_GROW_MAX);
  const pull = _slicePct(item.piePull, PIE_PULL_MAX);
  const tag = (item.pieTag === 'on' || item.pieTag === 'off') ? item.pieTag : '';
  const tagOpt = (v, label) => `<option value="${v}" ${tag === v ? 'selected' : ''}>${label}</option>`;
  return `
      ${_numSlot({ id: 'grb-pie-grow-number', label: 'Size', min: 0, max: PIE_GROW_MAX, value: grow }, 'Enlarge only this slice outward (% of outer radius)')}
      ${_numSlot({ id: 'grb-pie-pull-number', label: 'Pull out', min: 0, max: PIE_PULL_MAX, value: pull }, 'Push only this slice out from the center (% of outer radius)')}
      <div class="prop-row" title="Rank and name label inside this slice. Auto = shown only when the slice has room (Show rank / Show name in Pie must be on)">
        <span class="prop-label">Label</span>
        <select class="prop-select" id="grb-pie-tag-select">
          ${tagOpt('', 'Auto')}${tagOpt('on', 'Always')}${tagOpt('off', 'Hidden')}
        </select>
      </div>`;
}
/* 1013t1C7 — Shadow 절(원형 전용): 없음 / 부드럽게 / 강하게. 모달(prop-modal.js mdl-drop-group)·확대블럭과 같은 꼴 · 같은 키(dataset.dropShadow).
 *   칠하는 일은 CSS 가 한다(css/editor-graph.css `.graph-block[data-drop-shadow] .grb-pie-svg`) — 여기는 키만 쓴다. 없음 = 키 삭제(안 만진 블럭과 같은 꼴). */
const PIE_DROP_OPTS = [['none', 'None'], ['soft', 'Soft'], ['strong', 'Strong']];   // S1 덧(지디): 그림자 세기 값 = cert SHADOW_LABEL 과 같은 영어
const _pieDropOf = (ds) => (ds.dropShadow === 'soft' || ds.dropShadow === 'strong') ? ds.dropShadow : 'none';
/* 1017t1f4 — 그림자 세기(soft/strong) 위에 x/y/blur/색상을 더 얹는다. x/y/blur 값·범위 = js/effects-shadow.js FX_SHADOW_DEFAULTS/RANGES 그대로(⛔새 수 0).
   색상은 colorFieldHTML/wireColorField(알파 내장 — 새 「불투명도」 글자 0) 로 배선한다 — 키가 없을 때 보일 기본값은 지금 켠 세기의 틴트
   (soft 0.25 · strong 0.55 · css/editor-graph.css:310-311 과 같은 수)라 오버레이를 처음 켜도 그림이 안 튄다. */
const PIE_SH_PRESET_ALPHA = { soft: 0.25, strong: 0.55 };
const _pieShR = () => window.__grbPieShRange || FX_SHADOW_RANGES;   // r20 넓힘 — 원형 칸·클램프 범위 = 렌더(drag-utils.js _PIE_SH_RANGE)와 같은 사본 · 없으면 공용 범위
const _pieShOf = (ds) => {
  const preset = _pieDropOf(ds);
  const a0 = PIE_SH_PRESET_ALPHA[preset] ?? 0.25;
  const curColor = ds.pieShadowColor || `rgba(0,0,0,${a0})`;
  const P = window.__grbPieShPreset?.[preset] || FX_SHADOW_DEFAULTS;   // r20(미카사 20판 B) — 키 없는 칸 = 화면에 «보이는» 프리셋 수(drag-utils.js _PIE_SH_PRESET = editor-graph.css:328-329) · 옛 = 2·2·4(안 보이는 수)
  return {
    x: (n => Number.isFinite(n) ? Math.min(_pieShR().x[1], Math.max(_pieShR().x[0], n)) : P.x)(parseInt(ds.pieShadowX)),
    y: (n => Number.isFinite(n) ? Math.min(_pieShR().y[1], Math.max(_pieShR().y[0], n)) : P.y)(parseInt(ds.pieShadowY)),
    blur: (n => Number.isFinite(n) ? Math.min(_pieShR().blur[1], Math.max(_pieShR().blur[0], n)) : P.blur)(parseInt(ds.pieShadowBlur)),
    color: swatchHex(curColor, FX_SHADOW_DEFAULTS.color),
    alpha: ds.pieShadowColor ? parseAlphaFromColor(curColor) : Math.round(a0 * 100),
  };
};
function pieShadowSectionHTML(ds) {
  const cur = _pieDropOf(ds);
  const sh = _pieShOf(ds);
  return `
      <div class="prop-row">
        <span class="prop-label">Shadow</span>   <!-- S1 덧(지디 · 범위 빠짐): 줄 라벨 영어 · cert 와 같은 꼴 -->
        <div class="prop-align-group" id="grb-drop-group">
          ${PIE_DROP_OPTS.map(([v, label]) => `<button class="prop-align-btn${cur === v ? ' active' : ''}" data-val="${v}">${label}</button>`).join('\n          ')}
        </div>
      </div>${cur !== 'none' ? `
      ${_numSlot({ id: 'grb-pie-sh-x-number', label: 'X', min: _pieShR().x[0], max: _pieShR().x[1], value: sh.x })}
      ${_numSlot({ id: 'grb-pie-sh-y-number', label: 'Y', min: _pieShR().y[0], max: _pieShR().y[1], value: sh.y })}
      ${_numSlot({ id: 'grb-pie-sh-blur-number', label: 'Blur', min: _pieShR().blur[0], max: _pieShR().blur[1], value: sh.blur })}
      <div class="prop-row">
        <span class="prop-label">Color</span>
        ${colorFieldHTML({ idPrefix: 'grb-pie-sh', hex: sh.color, alpha: sh.alpha })}
      </div>` : ''}`;   // Effects 절 몸통(right-panel-unify U5) — 절 껍데기는 renderPanel
}
/* 1013t1C4 고침 2 — 조각 표식이 걷혔는데 패널이 다시 안 그려지는 길(같은 블럭을 ⌘클릭해 푼 때 — editor.js toggleBlockSelect 의 해제 가지는 어느 블럭 종류든 패널을 그대로 둔다)에서
 *   Slice 절이 남아 «풀린 블럭»에 썼다. 두 겹으로 막는다:
 *   ① 걷기 — 표식을 걷는 자(toggleBlockSelect)가 window.grbPieDropSlicePanel() 을 부른다: Slice 절을 지우고 데이터 줄의 조각 버튼을 끈다(패널의 나머지는 안 건드린다).
 *   ② 쓰기 가드 — Slice 절의 칸(크기 · 밀어내기 · 라벨)은 쓰기 전에 «그 조각이 지금도 고른 조각인가»(grbPieSelected(block) === 색인 · 블럭이 문서에 붙어 있다)를 본다.
 *      아니면 절을 걷고 아무것도 안 쓴다(히스토리도 안 찍는다) — 표식이 걷히는 다른 길이 생겨도 여기서 걸린다. */
function dropPieSlicePanel() {
  document.getElementById('grb-pie-slice-section')?.remove();
  document.querySelectorAll('#grb-data-list .grb-data-icon-btn[data-slice-index].active').forEach(b => { b.classList.remove('active'); b.title = 'Select this slice (per-slice settings)'; });
}
const _pieSliceLive = (block, i) => !!block && block.isConnected && i >= 0 && window.grbPieSelected?.(block) === i;
/* 1013t1C4 고침 2 — 그려지는 조각이 «하나»(온 원)면 「크기」·「밀어내기」는 그림에 안 먹는다(렌더가 온 원은 안 키우고 안 민다 — graph-pie-geom.js piePaths).
 *   ⇒ 두 줄의 칸을 비활성으로(이웃 패널의 disabled 꼴 — prop-modal.js 의 폭·높이 칸) + 까닭은 그 칸의 title(★표준 128 — 옛 prop-hint 줄 걷음). 값은 안 지운다(조각이 다시 여럿이 되면 그대로 먹는다).
 *   판정 = 렌더와 같은 기하(piePaths 의 shares): 값 > 0 인 조각이 고른 조각 하나뿐. 패널을 그린 뒤와 항목 값을 칠 때마다 부른다(패널을 다시 안 그린다). */
const PIE_SOLO_HINT = "Doesn't apply with only one slice";
function _syncPieSliceSolo(items, sel) {
  const sec = document.getElementById('grb-pie-slice-section');
  if (!sec || !(sel >= 0)) return;
  const shares = window.GRAPH_PIE_GEOM?.piePaths?.((Array.isArray(items) ? items : []).map(it => it && it.value), 0, 0)?.shares || [];
  const solo = shares[sel] > 0 && shares.filter(v => v > 0).length === 1;
  /* ★표준 128 W2 — 옛 안내 줄(prop-hint grb-pie-slice-hint) 걷음 · 까닭 = 막힌 칸의 title */
  const _dC = !!window.dstdApply?.FAMILY?.chart;   // U403 지디 261227 — 깃발 chart 켬 = 조각 하나면 두 줄을 막지 않고 숨김(꺼진 칸 0 · 조각 둘 이상이면 다시 보임 · 값 칠 때마다 이 함수) · 끔 = 옛 막힘 그대로
  ['grb-pie-grow-number', 'grb-pie-pull-number'].map(id => document.getElementById(id)).filter(Boolean).forEach(el => {
    if (_dC) { const row = el.closest('.prop-std [data-rid]') || el.closest('.prop-row'); if (row && row.hidden !== solo) row.hidden = solo; return; }
    if (el.disabled !== solo) el.disabled = solo;
    if (solo) el.title = PIE_SOLO_HINT; else el.removeAttribute('title');
  });
}
function pieSliceSectionHTML(items, sel) {
  if (!(sel >= 0 && sel < items.length)) return '';
  return `
      <div class="prop-row" title="Selected slice — the settings below apply to it only">
        <span class="prop-label">Slice</span>
        <span class="prop-value-text grb-slice-name" id="grb-pie-slice-name">${escHtml(_sliceName(items, sel))}</span>
      </div>${pieSliceRowsHTML(items[sel] || {})}`;   // 몸통만 — 절(special 「Slice」 · id grb-pie-slice-section · data-slice)은 showGraphProperties 가 세운다
}

/* 1012t1G4 — 마디(막대·실루엣을 비율별로 나눈 조각) 편집 줄. 항목 줄 아래 같은 꼴의 줄(라벨 · 값 · ✕ · 색) + 「+ 마디 추가」.
 * 0번이 맨 아래 마디다. 마디가 있으면 그 항목의 값 칸은 읽기 전용(합) — 합을 쓰는 자는 graph-shape.js segSum 한 곳. 세로 막대에서만 나온다.
 * ★다른 유형(가로·꺾은선·비교·원형)에선 마디 줄도, 읽기 전용도, «합으로 되쓰기»도 없다 — 마디는 모델에 «보존만» 하고 값 칸은 자유롭다.
 *   거기서 값을 확정(change)하면 마디를 그 값에 같은 비율로 맞춘다(값이 이긴다 · carryItemExtras 규칙 그대로). 세로 막대로 돌아올 때 한 번 더 맞춘다(reconcileItems)
 *   ⇒ 세로 막대에선 늘 item.value === 마디 합. 값 0 은 비율을 담을 수 없어 마디를 그대로 두고, 돌아오면 값이 마디 합으로 선다. */
const _segsOf = (item) => (item && Array.isArray(item.segments)) ? item.segments : [];
const _segSum = (segs) => window.GRAPH_SHAPE.segSum(segs);
function segListHTML(item, i) {
  const segs = _segsOf(item);
  return `
          <div class="grb-data-list grb-seg-list" data-item="${i}" data-sec-item>
            ${segs.map((sg, j) => `
            <div class="grb-data-item grb-seg-item" data-item="${i}" data-seg="${j}">
              <input type="text" class="grb-data-label-input" value="${escHtml(sg && sg.label)}" placeholder="Segment label">
              <input type="number" class="grb-data-val-input" value="${Number(sg && sg.value) || 0}" min="0" max="9999">
              <button type="button" class="prop-icon-btn grb-data-del-btn" data-item="${i}" data-seg="${j}" title="${_fc('Remove', '삭제')}" aria-label="${_fc('Remove', '삭제')}">−</button>
              ${itemColorFieldHTML(sg || {}, j, { solidOnly: true, idPrefix: 'grb-seg-color-' + i + '-' + j, title: 'Segment color (empty = bar color, lighter toward the top)' })}
            </div>`).join('')}
            <button class="prop-btn-full grb-seg-add" data-item="${i}" title="Split this item into proportional segments (stacked from the bottom)">+ Add segment</button>
          </div>`;
}

/* 1012t1G3 — 트랙(안 찬 부분) 색 칸의 «보일 값». 키가 없으면 «지금 그려진» 색 = 채움과 같은 색 · 투명도 = SHAPE_TRACK_OPACITY(렌더 기본 그대로 — 격자선 색 칸과 같은 꼴). */
const FILL_MAX_LIMIT = 9999;   // 항목 값 칸의 위 끝과 같다
function _trackColorShown(block) {
  if (block.dataset.trackColor) return { c: block.dataset.trackColor, a: parseAlphaFromColor(block.dataset.trackColor) };
  return { c: graphFieldShown(block, 'track'), a: Math.round(SHAPE_TRACK_OPACITY * 100) };
}
function shapeSectionHTML(block) {
  const cur = block.dataset.barShape || '';
  const fm = parseFloat(block.dataset.fillMax);
  const tk = _trackColorShown(block);
  const presets = window.GRAPH_SHAPE.GRAPH_SHAPE_PRESETS;
  const opt = (v, label) => `<option value="${v}" ${cur === v ? 'selected' : ''}>${label}</option>`;
  /* right-panel-unify U5 — 실루엣 고르기·파일·최대값 = Type 절 · 트랙 색 = Fill 절 */
  return { kind: `
      <div class="prop-row" title="Turn the bars into a silhouette that fills from the bottom by value">
        <span class="prop-label">Silhouette</span>
        <select class="prop-select" id="grb-shape-select">
          ${opt('', 'Default bar')}${Object.keys(presets).map(k => opt(k, presets[k].label)).join('')}${opt('custom', 'Custom SVG')}
        </select>
      </div>
      <div class="prop-row" title="Use an SVG file as the silhouette (color follows the graph color)">
        <span class="prop-label">File</span>
        <button class="prop-btn-sm" id="grb-shape-file-btn">Load SVG</button>
        <input type="file" id="grb-shape-file-input" accept=".svg,image/svg+xml" hidden>
      </div>${cur ? `
      <div class="prop-row" title="Value at which the silhouette is full. Empty = ${SHAPE_FILL_MAX_DEFAULT}">
        <span class="prop-label">Max value</span>
        <input type="number" class="prop-number" id="grb-fillmax-number" min="1" max="${FILL_MAX_LIMIT}" placeholder="${SHAPE_FILL_MAX_DEFAULT}" value="${fm > 0 ? fm : ''}">
      </div>` : ''}`, fill: cur ? `
      <div class="prop-row" title="Color of the unfilled part (empty = fill color · ${Math.round(SHAPE_TRACK_OPACITY * 100)}% opacity)">
        <span class="prop-label">Track color</span>
        ${colorFieldHTML({ idPrefix: 'grb-track', hex: tk.c, alpha: tk.a })}
      </div>` : '' };
}

/* 1013t1C3 고침 2 — Pie Settings 「이름 표시」 줄 아래의 안내 한 줄: 「좁아서 이름 n개 숨김」. n = 라벨을 잰 쪽(drag-utils.js grbPieFitTags)이 센 수(window.grbPieHiddenNames —
   이름 표시가 켜져 있는데 조각이 좁아 이름이 안 보이는 조각 · 사용자가 「숨김」으로 둔 조각과 값 0 조각은 안 센다). 0 이면 줄 자체가 없다.
   패널이 열린 채 블럭 크기·글자가 바뀌면 재는 쪽이 블럭에서 grb-pie-fit 을 올린다 ⇒ 문서에 건 듣는 자 «하나»가 지금 패널의 블럭일 때만 숫자를 고친다(패널을 다시 그릴 때마다 듣는 자가 쌓이지 않는다). */
let _pieHintBlock = null;
function _syncPieNameHint(block) {
  const row = document.getElementById('grb-pie-name-toggle')?.closest('.prop-row');
  if (!row || !block) return;
  const n = (block.isConnected && block.dataset.pieName === '1') ? (window.grbPieHiddenNames?.(block) || 0) : 0;
  /* ★표준 128 W2 — 옛 안내 줄(prop-hint grb-pie-name-hint) 걷음 · 숫자 = 그 토글의 title(줄의 설명 title 보다 안쪽이라 먼저 보인다) */
  const tg = document.getElementById('grb-pie-name-toggle'), el = tg.closest('label') || tg;
  if (!(n > 0)) { el.removeAttribute('title'); return; }
  const txt = `${n} names hidden (too narrow)`;
  if (el.title !== txt) el.title = txt;
}
if (typeof document !== 'undefined') document.addEventListener('grb-pie-fit', (e) => {
  const b = _pieHintBlock, t = e.target;
  if (b && t && (t === b || (b.id && t.id === b.id))) { _syncPieNameHint(t); _syncPieTagPhSoon(t); }   // ★t4-17 X1 — 다시 잰 뒤 «좁아서 n» 도 고친다(한 프레임 한 번)
});
/* ★t4-17 ⓑ — 조각 안 순위·이름의 «글자» 줄(크기 · 굵기 · 기울임). 키·한계 읽기는 drag-utils.js grbPieTagTypo «한 자리»(렌더와 같은 함수).
 *   키가 없으면 기본(배지 = 라벨 크기 × --grb-pie-rank-em · 이름 = 라벨 크기 — css/editor-graph.css)이고 그 값을 placeholder 로 보인다(아래 _pieTagFsShown).
 *   빈 칸 = 키 삭제 = 기본 복귀(placeholder 가 그 뜻을 선언한다 — numfield 규약). 좁은 조각은 그 기본이 줄어 그려진다(설계) ⇒ placeholder 가 「20(좁아서 8)」로 알린다.
 *   ★t4-17 X7 — 오타(「1e」 = type=number 가 '' 로 준다)는 거절하고 이전 값으로: 공용 가드의 badInput 갈래(prop-number-commit-guard.js isBadInput)가 한다.
 *     옛: placeholder 가 «빈 값 = 뜻»으로 읽혀 오타도 커밋 → 키 삭제(30 → 20 조용히).
 *     ⛔이 핸들러에 빈 값·무효 처리를 따로 적지 마라(규약 사본).
 *   굵기 「기본」 = 키 없음(덧층의 semibold 그대로). 그 표시 토글이 꺼져 있으면 줄을 숨긴다(정할 것이 없다 — 토글 배선이 같이 켜고 끈다). */
const PIE_TAG_TYPO_LABEL = { rank: 'Rank', name: 'Name' };
const PIE_TAG_FW = [['', 'Default'], ['400', 'Regular'], ['500', 'Medium'], ['600', 'Semibold'], ['700', 'Bold'], ['800', 'Extrabold'], ['900', 'Black']];
/* ★t4-17 X1·X4 — 크기 칸 placeholder 의 «한 자리»(HTML 을 그릴 때 · 라벨 크기를 바꿀 때 · 다시 잰 뒤(grb-pie-fit) 모두 이 함수).
 *   X4 옛: 라벨 크기 배선(applyLabelSize)이 이 줄을 다시 안 달아 28 로 바꿔도 20/14 로 남았다(다시 그린 패널은 맞았다) ⇒ 배선에서 부른다.
 *   기본 = 키가 없을 때의 크기: 이름 = 라벨 크기(덧층 글자 1em) · 배지 = 그 × css 의 --grb-pie-rank-em(배지 font-size 가 읽는 그 변수 — ⛔0.7 을 여기 다시 적지 마라).
 *   X1 — 좁은 조각은 grbPieFitTags(drag-utils.js)가 덧층 글자를 단계로 줄인다(--grb-pie-tag-fs · 끝 단계 8 = 라벨 20 × 0.4) — 설계다.
 *     그런데 placeholder 가 «20» 만 보이면 칸을 비운 뒤 좁은 조각이 8 로 그려질 때 칸이 거짓말을 한다 ⇒ 보이는 조각 중 가장 작게 적용된 값(min)을 같이 낸다.
 *   배지가 안 그려진 판(순위 표시 끔)은 비를 못 잰다 ⇒ '' (그 줄은 숨어 있고, 켜면 토글 배선이 다시 부른다). */
function _pieTagFsShown(block, part) {
  const ls = parseInt(block.dataset.labelSize) || LABEL_SIZE_DEFAULT;   // 렌더러·패널(showGraphProperties labelSize)과 같은 식
  let em = 1;
  if (part === 'rank') {
    const r = block.querySelector('.grb-pie-rank');
    em = r ? parseFloat(getComputedStyle(r).getPropertyValue('--grb-pie-rank-em')) : NaN;
    if (!Number.isFinite(em)) return null;
  }
  const base = Math.round(ls * em);
  let min = base;
  /* ★3라운드(틱 비용) — 조각마다 getComputedStyle ×3(레이아웃 강제)을 걷고 «재는 쪽이 이미 적은 값»을 읽는다:
       grbPieFitTags(drag-utils.js)가 쓰는 인라인 변수 = 그림의 출처 그 자체(css: font-size var(--grb-pie-tag-fs, inherit) · inherit = 라벨 크기).
       숨김 = 렌더의 display:none(사용자 숨김·자리 없음) · --grb-pie-tag-d:none(재서 숨김) · 이름 --grb-pie-name-d:none · 빈 배지(:empty).
       변수 이름은 canvas-contrast.js GRAPH_PIE_FIT_VARS 한 벌에서 읽는다(재는 쪽과 같은 자리). 재는 자 = fix5-t417-x X1d(그려진 computedStyle 과 대조). */
  const V = window.__gdTextTone?.GRAPH_PIE_FIT_VARS || [];
  const [, , VD, VND, , VFS] = V;
  const off = (st, v) => !!v && st.getPropertyValue(v).trim() === 'none';
  for (const tag of block.querySelectorAll('.grb-pie-tag')) {   // 보이는 조각 라벨만(숨긴 라벨 · 좁아서 숨긴 이름 · 빈 배지는 안 센다)
    const el = tag.querySelector(part === 'rank' ? '.grb-pie-rank' : '.grb-pie-name');
    if (!el || tag.style.display === 'none' || off(tag.style, VD)) continue;
    if (part === 'rank' ? !el.textContent : off(el.style, VND)) continue;
    const f = VFS ? parseFloat(tag.style.getPropertyValue(VFS)) : NaN;
    min = Math.min(min, Math.round((f > 0 ? f : ls) * em));
  }
  return { base, min };
}
/* 보이는 글자 — 지디 갈래 ㉡ «줄었음을 알린다»(권고). ㉠ «지금 적용될 값»으로 바꾸려면 이 한 줄을 `String(v.min)` 으로. */
const _pieTagPhText = (v) => !v ? '' : (v.min < v.base ? `${v.base} (narrow ${v.min})` : String(v.base));
function _pieTagFsPh(block, part) { return _pieTagPhText(_pieTagFsShown(block, part)); }
/** 패널이 열린 채 라벨 크기·순위 표시가 바뀌거나 다시 재면 placeholder 를 다시 단다(다시 그리기 없이) — 같은 함수 하나. */
function _syncPieTagPh(block) {
  for (const part of (window.GRB_PIE_TAG_PARTS || [])) {
    const el = document.getElementById(`grb-pie-${part}-fs`);
    if (el) { const t = _pieTagFsPh(block, part); if (el.placeholder !== t) el.placeholder = t; }
  }
}
/* ★3라운드(틱 비용 · 앱 실측 슬라이더 8틱) — 틱마다 sync 가 «두 번» 돌았다(applyLabelSize + grb-pie-fit 듣개).
   ⇒ 부르는 자리(배선 셋)는 전부 이것 하나를 부르고, 실제 계산은 한 프레임에 한 번(rAF). 패널 HTML 을 그릴 때만 바로 계산한다.
   그 프레임에 패널이 다른 블럭으로 바뀌었으면 안 쓴다(칸 id 가 같아 남의 칸에 쓴다). */
let _pieTagPhRaf = 0, _pieTagPhFor = null;
function _syncPieTagPhSoon(block) {
  _pieTagPhFor = block;
  if (_pieTagPhRaf) return;
  _pieTagPhRaf = requestAnimationFrame(() => {
    _pieTagPhRaf = 0;
    const b = _pieTagPhFor; _pieTagPhFor = null;
    if (b && b === _pieHintBlock && b.isConnected) _syncPieTagPh(b);
  });
}
function pieTagTypoRowsHTML(block) {
  if (!window.grbPieTagTypo) return '';   // 렌더러(drag-utils.js)가 안 실린 판(패널만 싣는 하네스) — 줄이 없다
  const { VLABEL_FS_MIN, VLABEL_FS_MAX } = window.GRAPH_LIMITS;
  const d = block.dataset;
  return window.GRB_PIE_TAG_PARTS.map((part) => {
    const t = window.grbPieTagTypo(d, part);
    const ph = _pieTagFsPh(block, part);
    return `      <div class="prop-row" id="grb-pie-${part}-typo-row" title="${PIE_TAG_TYPO_LABEL[part]} text inside slices — size (px · empty = default) · weight · italic. Narrow slices shrink it proportionally"${d[t.key] === '1' ? '' : ' style="display:none"'}>
        <span class="prop-label">${PIE_TAG_TYPO_LABEL[part]} text</span>
        <input type="number" class="prop-number" id="grb-pie-${part}-fs" min="${VLABEL_FS_MIN}" max="${VLABEL_FS_MAX}" value="${t.fs ?? ''}" placeholder="${ph}" data-empty="auto" style="flex:1;min-width:0" aria-label="${PIE_TAG_TYPO_LABEL[part]} text size">
        <select class="prop-select" id="grb-pie-${part}-fw" style="flex:1;min-width:0" aria-label="${PIE_TAG_TYPO_LABEL[part]} weight">${PIE_TAG_FW.map(([v, n]) => `<option value="${v}"${t.fw === v ? ' selected' : ''}>${n}</option>`).join('')}</select>
        <div class="prop-style-group"><button type="button" class="prop-style-btn${t.it ? ' active' : ''}" id="grb-pie-${part}-it" title="Italic"><i>I</i></button></div>
      </div>
`;
  }).join('');
}
export function showGraphProperties(block) {
  const _vKey = (hKey, vKey) => (block.dataset.chartType === 'bar-v' || block.dataset.chartType === 'bar-pair') ? vKey : hKey;
  const chartType    = block.dataset.chartType    || 'bar-v';
  /* ★1020t2c2 — 「Preset」 절(우측 패널)을 ★지웠다(현빈 2026-10-20 「우측 프로퍼티에 프리셋 절은 없어도 될듯」).
     ★★기능은 ★안 지웠다 — ★절(UI)만 지웠다. `data-preset` 를 ★쓰는 자리가 ★그대로 남아 있다:
       ㉠ css/editor-graph.css  `.graph-block[data-preset="…"]`  ← ★그림을 주는 자리(저장본이 이걸로 그려진다)
       ㉡ js/block-factory.js   `const PRESETS = [...]` ＋ `grb.dataset.preset = 'default'`
       ㉢ js/io/export-design-json.js  `preset: el.dataset.preset || 'default'`
       ㉣ main/claude-pm/mcp-server.js  add_graph_block·update_graph_block 의 `enum` ★3곳 — ★PM/MCP 로는 ★여전히 걸 수 있다
     ⇒ ★`dark`/`minimal`/`colorful` 로 저장된 그래프는 ★열 때 모습이 ★그대로다(고아가 안 된다).
       ★잃은 것 하나: ★패널에서 ★되돌릴 UI 가 없다(MCP 로는 가능) — ★지디 판정 ⑷에서 ★받아들였다.
     ★지키는 자: tests/unit/graph-preset-roster.test.mjs (GP1·GP2·★GP4 래칫) ＋ tests/dom/graph-saved-preset-applies.dom.spec.js
     ⛔`dataset.preset` 은 ★임자가 셋인 ★공용 이름이다(그래프 / 에셋 logo·a4 / 섹션 디자인시스템) —
       ★이름 grep 으로 지우지 마라. ★`.graph-block[data-preset=` 로 ★한정해야 한다. */
  const items        = JSON.parse(block.dataset.items || '[]');
  const chartH       = parseInt(block.dataset.chartHeight)  || (chartType === 'radial' ? 520 : 240);   // 방사형은 키가 없으면 520 으로 그린다(js/graph-radial.js 와 같은 값)
  const labelSize    = parseInt(block.dataset.labelSize)    || LABEL_SIZE_DEFAULT;   // E105 = 13≠20 — 렌더러와 같은 한 자리(옛 13 은 그려지는 20 과 달랐다)
  // B7r: bar-v·bar-pair 는 «자기 키»(vXxx)만 읽고 쓴다 — bar-h 키(itemGap·barThickness·padX·pctSize·barColor)와 겹치면
  //      타입 전환 때 단위가 다른 값이 딸려 온다(가로 숫자 크기 60 ↔ 세로 값 글자 21 …).
  const _vOnly = chartType === 'bar-v' || chartType === 'bar-pair';
  const barThickness = parseInt(block.dataset[_vOnly ? 'vBarThickness' : 'barThickness']) || BAR_THICKNESS_DEFAULT;   // 렌더(drag-utils.js)와 «같은 값»
  /* H1 — 세로·비교 막대 두께의 위 끝 = «그 막대가 선 칸의 폭»(GRAPH_LIMITS.BAR_THICKNESS_V_MAX 'column'). 막대의 max-width:100% 가 재는 그 상자
     (막대의 부모 = 막대 칸 · 비교는 시리즈 칸)의 «그려진» 폭이다. 못 재면(막대 0) 옛 상한. 가로 막대는 60 그대로. */
  const _thkMax = (() => {
    if (!(_vOnly && BAR_THICKNESS_V_MAX === 'column')) return BAR_THICKNESS_MAX;
    const f = block.querySelector('.grb-bar-fill');
    const col = block.querySelector('.grb-shape-wrap') || (f && f.parentElement);   // 마디 쌓기(1012t1G4)에선 막대의 부모가 마디라 칸을 직접 잰다
    const w = col ? Math.floor(col.clientWidth) : 0;
    return w > BAR_THICKNESS_MIN ? w : BAR_THICKNESS_MAX;
  })();
  const padX         = parseInt(block.dataset[_vOnly ? 'vPadX' : 'padX'])         || (chartType === 'line' ? LINE_PADX_DEFAULT : 0);   // E106 — 꺾은선은 렌더 16(막대는 0 그대로)
  /* ★E149(2026-10-05 · 지디 ⒝) — 색 칸의 «보일 값» = 데이터 값, 없으면 «그려진 파생 전» 색(canvas-contrast graphFieldShown 표 한 자리).
     옛: 칸마다 #222222·#4dabf7·#888888·#3b82f6 을 박아 19 칸 중 18 이 그려진 색과 달랐고(실측 $S/e149/census.json),
     «투명도만» 고쳐도 그 틀린 hex 로 명시 색이 굳었다(꺾은선: 파랑 → rgba(34,34,34,.5) · #111 위 26,26,26). */
  const _shown = (f) => graphFieldShown(block, f);
  const barColor     = (chartType === 'line' ? (block.dataset.lineColor || block.dataset.barColor) : block.dataset.barColor) || _shown('bar');
  const barAlpha     = parseAlphaFromColor(barColor);
  const itemGap      = _vOnly ? (parseInt(block.dataset.vItemGap) || 10) : (parseInt(block.dataset.itemGap) || 24);
  const pctSize      = parseInt(block.dataset.pctSize)      || Math.round(labelSize * PCT_SIZE_FACTOR);   // E110 — 렌더러와 같은 식(옛 60 = 라벨 20 일 때만 맞았다)
  // 숫자 크기 — bar-h 는 기존 기본 60·최소 20, bar-v·pair 는 렌더가 쓰는 값 라벨 크기(valSize)·8~120
  const _isBarH      = chartType === 'bar-h';
  const barPctMin    = _isBarH ? 20 : 8;
  const barPctSize   = _isBarH ? pctSize
    : (parseInt(block.dataset.vPctSize) || Math.round((parseInt(block.dataset.labelSize) || LABEL_SIZE_DEFAULT) * 1.07));
  const _barSetColor = chartType === 'bar-v' ? (block.dataset.vBarColor || _shown('bar')) : barColor;   // E149
  const strokeWidth  = parseInt(block.dataset.strokeWidth)  || 3;
  const pointRadius  = parseInt(block.dataset.pointRadius)  || 5;
  const fillArea     = block.dataset.fillArea === '1';
  const fillAlpha    = Math.round((parseFloat(block.dataset.fillAlpha) || 0.18) * 100);
  const _lblShown    = _shown('label');   // { c, mixed } — 값·카테고리 두 색이 다르면 Mix
  const labelColor   = block.dataset.labelColor || _lblShown.c;
  const _labelUnset  = !block.dataset.labelColor && (_lblShown.mixed || !_lblShown.c);
  const _vlabelShown = block.dataset.vlabelColor || block.dataset.labelColor || _shown('vlabel');
  const _xlabelShown = block.dataset.xlabelColor || block.dataset.labelColor || _shown('xlabel');
  const _bar2Shown   = block.dataset.barColor2 || _shown('bar2');
  const labelAlpha   = parseAlphaFromColor(labelColor);
  const fillColor    = block.dataset.fillColor || block.dataset.barColor || _shown('fill');   // E149
  const fillColorAlpha = parseAlphaFromColor(fillColor);
  const showVLabel   = block.dataset.showVLabel !== '0';
  const showXLabel   = block.dataset.showXLabel !== '0';
  const _isPie       = _isPieType(chartType);
  const _rd          = chartType === 'radial';   // 프로토 Z6-B — 방사형이 안 쓰는 칸(값 색상 · 값 표시 · Data 값)은 «안 그린다»(R16 현빈 261123 · 옛날엔 display:none 으로 DOM 에 남겼다) · 배선은 getElementById 가드 · syncItems 는 값 칸이 없으면 모델 값을 보존
  const _donut       = _isDonut(block.dataset);   // 1013t1C1 — 옛 'donut' 또는 'pie' + pieDonut
  const _pieInt      = (raw, lo, hi, dflt) => { const n = parseInt(raw); return Math.min(hi, Math.max(lo, (raw !== undefined && Number.isFinite(n)) ? n : dflt)); };   // 렌더(_renderPie)와 «같은 식» — 키 없음·NaN = 기본
  const pieGap       = _pieInt(block.dataset.pieGap, PIE_GAP_MIN, PIE_GAP_MAX, PIE_GAP);
  const _sliceSel    = _isPie ? (i => (i >= 0 && i < items.length) ? i : -1)(window.grbPieSelected?.(block) ?? -1) : -1;   // 1013t1C4 — 고른 조각(없으면 −1)
  const pieStart     = (s => Number.isFinite(s) ? ((s % 360) + 360) % 360 : 0)(parseInt(block.dataset.pieStart));   // 렌더와 같은 식(360 으로 접는다)
  const _shapeOn     = chartType === 'bar-v' && window.GRAPH_SHAPE.shapeOn(block.dataset);   // 1012t1G2 — 실루엣이 «실제로» 켜졌나(세로 막대에서만 · 모르는 이름은 꺼진 것)
  const _segOn       = chartType === 'bar-v';   // 1012t1G4 — 마디 편집(줄 · 읽기 전용 합 · 합으로 되쓰기)은 세로 막대에서만
  const pieHole      = (h => Math.min(PIE_HOLE_MAX, Math.max(PIE_HOLE_MIN, Number.isFinite(h) ? h : PIE_HOLE_DEFAULT)))(parseInt(block.dataset.pieHole));   // 렌더(drag-utils.js _renderPie)와 «같은 식»
  const pieLegGap    = (g => Number.isFinite(g) ? Math.min(PIE_LEG_GAP_MAX, Math.max(PIE_LEG_GAP_MIN, g)) : PIE_LEG_GAP_DEFAULT)(parseInt(block.dataset.pieLegendGap));   // 1017t1f1

  /* right-panel-unify U5 — 옛 절(Size · Chart Type · Shape · Pair/Line/Pie Settings · Slice · Shadow · Bar Settings · Data)을 정본 절로.
     유형 단추·실루엣 → Type · 값/카테고리 표시·축/격자/꺾은선 토글·시리즈 이름·Data → Content · 높이·두께 → Size · 항목/마디 간격 → Layout ·
     좌우 패딩 → Padding · 라벨/숫자 크기 → Typography · 모든 색(라벨·막대·시리즈·선·면·격자·트랙) → Fill · 선 두께 → Stroke · 원형 그림자 → Effects ·
     꺾은선 점(Line) · 원형(Pie) · 고른 조각(Slice) · 방사형(Radial) = special. 막대 조각은 barSettingsHTML 이 절별로 돌려준다. */
  const _isBar = chartType === 'bar-h' || chartType === 'bar-v' || chartType === 'bar-pair';
  const _bar = _isBar ? barSettingsHTML({ chartType, barThickness, thicknessMax: _thkMax, padX, itemGap, pctSize: barPctSize, pctMin: barPctMin, barColor: _barSetColor, barAlpha: parseAlphaFromColor(_barSetColor), hideThickness: _shapeOn,
      /* 1020t2g1ⓐ — 마디는 세로 막대에서만 산다(_segOn) ⇒ 그때만 «마디 간격» 줄 */
      segGap: _segOn ? (g => Number.isFinite(g) ? Math.min(SEG_GAP_MAX, Math.max(SEG_GAP_MIN, g)) : SEG_GAP_DEFAULT)(parseInt(block.dataset.segGap)) : null,
      segWave: block.dataset.segWave === '1' }) : {};
  const _shape = chartType === 'bar-v' ? shapeSectionHTML(block) : {};
  /* 프로토 Z6-B — 방사형 절은 js/graph-radial.js 가 «옛 꼴»(prop-section + 제목)로 낸다 — 껍데기만 벗겨 special 몸통으로(그 파일은 안 건드린다). */
  const _radial = chartType === 'radial' ? (window.graphRadialSectionHTML?.(block) || '')
    .replace('<div class="prop-section" id="grb-radial-section">', '<div id="grb-radial-section">')
    .replace(/\s*<div class="prop-section-title">Radial Settings<\/div>/, '') : '';
  const _f6 = compTabInScope(block), _fd = _f6 ? { fold: 'open' } : {};   // ⑥ F6-c — 묶음 깃발(COMP_TAB_FAMILY.f6) 켬 = 표준 절 꼴(머리 공용 접기 · Appearance 한 줄 · 부위 색 = Component) · 끔 = 옛 바이트
  renderPanel(block, {
    header: blockHeaderHTML({
      icon: `          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#888" stroke-width="1.3">
            <rect x="1" y="5" width="2" height="6" rx="0.5"/>
            <rect x="5" y="2" width="2" height="9" rx="0.5"/>
            <rect x="9" y="4" width="2" height="7" rx="0.5"/>
          </svg>`,
      name: block.dataset.layerName,
      defaultName: 'Graph Block',
      crumb: window.getBlockBreadcrumb(block),
      id: block.id,
    }),
    sections: [
      sec('position', positionSectionHTML({ prefix: 'grb', flowAlign6: compTabInScope(block), posEl: block }), { headTools: positionHeadToolsHTML({ ialId: 'grb-float-toggle', ialOn: isFloat(block) }) }),   // 234 IAL — 흐름 = X/Y disabled · 떠 있음 = 정렬·X/Y
      sec('kind', `
      <div class="prop-type-group">
        ${GRAPH_TYPES.map(t => `<button class="prop-preset-btn prop-type-btn ${(chartType === t.type || (t.type === 'pie' && chartType === 'donut')) ? 'active' : ''}" id="${t.id}">${t.label}</button>`).join('\n        ')}
      </div>`),
      sec('content', `
${_rd ? '' : `      <div class="prop-row">
        ${checkHTML({ id: 'grb-show-vlabel', label: 'Show values', checked: showVLabel })}
      </div>`}
      <div class="prop-row">
        ${checkHTML({ id: 'grb-show-xlabel', label: 'Show categories', checked: showXLabel })}
      </div>${chartType === 'bar-v' ? overlayTogglesHTML(block) : ''}
    ${chartType === 'bar-pair' ? `
      <div class="prop-row">
        <span class="prop-label">Series A</span>
        <input type="text" class="prop-input" id="grb-series-a" value="${(block.dataset.seriesA || '').replace(/"/g, '&quot;')}" placeholder="e.g. Us" style="flex:1;min-width:0">
      </div>
      <div class="prop-row">
        <span class="prop-label">Series B</span>
        <input type="text" class="prop-input" id="grb-series-b" value="${(block.dataset.seriesB || '').replace(/"/g, '&quot;')}" placeholder="e.g. Company A" style="flex:1;min-width:0">
      </div>
` : ''}
      <div class="grb-data-list" id="grb-data-list">
        ${items.map((item, i) => `
          <div class="grb-data-item" data-index="${i}" data-sec-item>
            <input type="text" class="grb-data-label-input" value="${escHtml(item.label)}" placeholder="Label">
            ${_rd ? '' : `<input type="number" class="grb-data-val-input" value="${_segOn && _segsOf(item).length ? _segSum(item.segments) : escHtml(item.value)}" min="0" max="9999"${_segOn && _segsOf(item).length ? ' readonly title="Sum of segment values"' : ''}>`}
            ${chartType === 'bar-pair' ? `<input type="number" class="grb-data-val-input grb-data-val2-input" value="${escHtml(item.value2 ?? 0)}" min="0" max="9999" title="Series B value">` : ''}
            <button type="button" class="prop-icon-btn grb-data-del-btn" data-index="${i}" title="${_fc('Remove', '삭제')}" aria-label="${_fc('Remove', '삭제')}">−</button>
            ${_isPie ? `<button class="grb-data-icon-btn ${_sliceSel === i ? 'active' : ''}" data-slice-index="${i}" title="${_sliceSel === i ? 'Deselect slice' : 'Select this slice (per-slice settings)'}">${ITEM_SLICE_ICON}</button>` : ''}
            ${_shapeOn ? `<button class="grb-data-icon-btn ${item.shape ? 'active' : ''}" data-shape-index="${i}" title="${item.shape ? 'Clear this item\'s shape (use the block shape)' : 'Load SVG for this item only'}">${ITEM_SHAPE_ICON}</button>` : ''}
            ${(chartType === 'bar-v' || chartType === 'bar-h') ? itemColorFieldHTML(item, i) : (_isPie ? itemColorFieldHTML(item, i, { solidOnly: true }) : '')}
          </div>${_segOn ? segListHTML(item, i) : ''}`).join('')}
      </div>
      <button class="prop-btn-full" id="grb-add-item" data-own="content">+ Add item</button>${_bar.typography || ''}`),   // C7 13320 — 둘째 글 크기(grb-pct · 공용 크기 칸 · id·키 무변) = Content 끝   /* data-own: 항목 «추가» 단추 — 바로 앞 형제(항목 목록)에 항목 색 칸이 들어 있어 게이트의 색짝 어림이 Fill 로 끈다(_panel-sections readPanel prev.querySelector) */
      /* ★표준 Layout L2 — 옛 grb-h-slider 걷음 · H 만 = 한 칸(one · 아이콘 ↕) */
      sec('size', `${layoutSizeRowHTML({ prefix: 'grb', w: { id: 'grb-w-number', min: 80, max: 860, value: Math.round(block.offsetWidth) }, h: { id: 'grb-h-number', min: 80, max: 2000, value: chartH } })}
${_bar.size || ''}`),
      sec('layout', _bar.layout || ''),
      sec('padding', `${_bar.padding || ''}
    ${chartType === 'line' ? `
      ${layoutPadSlotHTML({ xId: 'grb-padx-number', x: padX, max: 80 })}
` : ''}`),
      sec('typography', `${_typoSize('grb-label', 'Label', labelSize, LABEL_SIZE_MIN, 28)}`, _fd),   // ★C7 13320·13073 T1 — 둘째 글 크기(숫자 grb-pct-size-number · _bar.typography) = Component Content 끝   // 라벨 숫자칸 = grb-label-size-number(옛 grb-label-number · 부품 계약) · 저장 키 labelSize 그대로
      /* rpqa g4 #9(탑 판정 0.9.14) — 값·카테고리 라벨 색 = 글 부위 색 → Fill 밖 Selection Colors(S14 · 채팅 본보기 · 칸·id·배선 그대로) · 글 아닌 부위 색(바·선·면·격자·트랙)은 지디 판정대로 Fill 부위 줄 그대로
         ★«카테고리 색상» 라벨 = .prop-label--auto(E103 U27 — 56px 에서 잘림) */
      sec(_f6 ? 'special' : 'selection', selectionColorsSectionHTML([
        ...(_rd ? [] : [{ label: 'Value color', title: 'Separate color for value labels (numbers) only', html: colorFieldHTML({ idPrefix: 'grb-vlabel', hex: _vlabelShown, alpha: parseAlphaFromColor(_vlabelShown) }) }]),
        { label: 'Category color', title: 'Separate color for category labels only', html: colorFieldHTML({ idPrefix: 'grb-xlabel', hex: _xlabelShown, alpha: parseAlphaFromColor(_xlabelShown) }) },
      ], { own: _f6 ? 'special:Graph' : 'selection' }).replace('<span class="prop-label">Category color', '<span class="prop-label prop-label--auto">Category color'), _f6 ? { title: 'Graph' } : {}),   // F6-c — 글 부위 색 = 블럭 전용 칸 → 깃발 켬 = Component «Graph»(13590 · id·배선 무변)
      /* 미카사 18판 220 — 라벨 색상 = 표준 칠 줄(눈·−) · 눈 = 숨김 키 data-fill-hidden(157 · 숨길 때만) · 아래 부위 색 줄 그대로 */
      sec('fill', `
      <span class="prop-field-label" title="Applies to both value labels (numbers) and category labels. Each can be set separately below">Label color</span>
      ${fillSectionHTML({ prefix: 'grb-fillsec', hiddenWhy: '', hidden: fillHiddenOf(block), removeWhy: block.dataset.labelColor ? '' : 'Already default', colorHtml: colorFieldHTML({ idPrefix: 'grb-label', hex: labelColor, alpha: labelAlpha }) })}
${_bar.fill || ''}
    ${chartType === 'bar-pair' ? `
      <div class="prop-row">
        <span class="prop-label">Color A</span>
        ${colorFieldHTML({ idPrefix: 'grb-bar', hex: barColor, alpha: barAlpha })}
      </div>
      <div class="prop-row">
        <span class="prop-label">Color B</span>
        ${colorFieldHTML({ idPrefix: 'grb-bar2', hex: _bar2Shown, alpha: parseAlphaFromColor(_bar2Shown) })}
      </div>` : ''}
    ${chartType === 'line' ? `
      <div class="prop-row">
        <span class="prop-label">Line color</span>
        ${colorFieldHTML({ idPrefix: 'grb-bar', hex: barColor, alpha: barAlpha })}
      </div>
      <div class="prop-row">
        ${checkHTML({ id: 'grb-fillarea-toggle', label: 'Fill area', checked: fillArea })}
      </div>
      <div class="prop-row" id="grb-fillcolor-row" style="display:${fillArea ? 'flex' : 'none'}">
        <span class="prop-label">Area color</span>
        ${colorFieldHTML({ idPrefix: 'grb-fill', hex: fillColor, alpha: fillColorAlpha })}
      </div>
      <div id="grb-fillalpha-row"${fillArea ? '' : ' style="display:none"'}>${_numSlot({ id: 'grb-fillalpha-number', label: 'Area opacity', min: 0, max: 100, value: fillAlpha })}
      </div>` : ''}${chartType === 'bar-v' ? gridColorRowHTML(block) : ''}${_shape.fill || ''}`, _fd),
      /* ★표준 Stroke 2-5(현빈 261124 ⓑ · 8910 #mkp-linestroke) — 꺾은선: 굵기만(색 = 계열마다 · Content) · ＋/− · 위치 · ⫶ 없음 · 옛 id grb-stroke-number · 1~12 그대로 */
      sec('appearance', appearanceSectionHTML({ prefix: 'grb', op: { value: window.readBlockOpacity?.(block) ?? 100 }, std366: _f6 }), { ..._fd, headTools: appearanceHeadToolsHTML({ prefix: 'grb' }) }),   // A4 Opacity 만(모서리 없음)
      sec('stroke', chartType === 'line' ? strokeSectionHTML({ prefix: 'grb-stroke', noColor: true, noAlign: true, width: strokeWidth, minWidth: 1, maxWidth: 12, widthId: 'grb-stroke-number' })
        : (_rd ? (window.graphRadialStrokeHTML?.(block) || '') : ''), _fd),   // ★0.9.14 168 방사형 연결선 = 표준 Stroke(몸·배선 = js/graph-radial.js · 새 키 radialLine* 비면 CSS 겉)
      sec('effects', _isPie ? effectRowHTML({ id: 'grb-fx-shadow', label: 'Drop shadow', body: pieShadowSectionHTML(block.dataset) }) : '', { ..._fd, headTools: _isPie || window.dstdApply?.FAMILY?.chart ? '' : fxAddOffHTML('grb', 'No effects for this chart type — shadow is for pie charts only') }),   /* U403 지디 261227 — 깃발 chart 켬 = 원 아닌 32 막힌 ＋ 안 그림(잠깐 막힘도 꺼진 칸 0 · 21·68 drop 꼴) · 원이면 다시 그림 때 효과 줄 · 끔 = 옛 바이트 */   // 224 — 빈 절도 머리(비활성 «효과 추가…»)로 선다
      /* rpqa g4 #39(탑 판정 0.9.14) — 실루엣 고르기·파일·최대값 = 막대 고유 설정 → Type 띠에서 빼 special «Shape»(원형 «Pie»·꺾은선 «Line» 과 같은 자리 · Type 띠 높이 변형마다 같음) · id·배선 그대로 */
      sec('special', _shape.kind || '', { title: 'Shape' }),
      sec('special', chartType === 'line' ? `
      ${_numSlot({ id: 'grb-point-number', label: 'Dot size', min: 0, max: 16, value: pointRadius })}
      <div class="prop-row">
        <span class="prop-label">Dot shape</span>
        <select class="prop-select" id="grb-pointstyle-select">
          <option value="" ${block.dataset.pointStyle !== 'hollow' ? 'selected' : ''}>Filled</option>
          <option value="hollow" ${block.dataset.pointStyle === 'hollow' ? 'selected' : ''}>Hollow</option>
        </select>
      </div>
      <div class="prop-row" title="Catmull-Rom interpolation — a smooth trend line">
        ${checkHTML({ id: 'grb-smooth-toggle', label: 'Smooth curve', checked: block.dataset.lineSmooth === '1' })}
      </div>
` : '', { title: 'Line' }),
      sec('special', _isPie ? `
      <div class="prop-row" title="Cut out the center for a donut shape">
        ${checkHTML({ id: 'grb-pie-donut-toggle', label: 'Donut', checked: _donut })}
      </div>${_donut ? `
      ${_numSlot({ id: 'grb-pie-hole-number', label: 'Hole size', min: PIE_HOLE_MIN, max: PIE_HOLE_MAX, value: pieHole }, 'Size of the donut hole (% of outer radius)')}` : ''}
      ${_numSlot({ id: 'grb-pie-gap-number', label: 'Slice gap', min: PIE_GAP_MIN, max: PIE_GAP_MAX, value: pieGap }, 'Width of the gap between slices (0 = touching)')}
      ${_numSlot({ id: 'grb-pie-start-number', label: 'Start angle', min: PIE_START_MIN, max: PIE_START_MAX, value: pieStart }, 'Angle where the first slice starts (12:00 = 0 · clockwise)')}
      ${_numSlot({ id: 'grb-pie-leggap-number', label: 'Legend gap', min: PIE_LEG_GAP_MIN, max: PIE_LEG_GAP_MAX, value: pieLegGap }, 'Gap between the pie and the legend (px)')}
      <div class="prop-row" title="Put a rank badge (1st, 2nd…) inside each slice. Hidden automatically on narrow slices">
        ${checkHTML({ id: 'grb-pie-rank-toggle', label: 'Show rank', checked: block.dataset.pieRank === '1' })}
      </div>
      <div class="prop-row" title="Put the item name inside each slice. Narrow slices wrap and shrink it, and hide it if it still does not fit">
        ${checkHTML({ id: 'grb-pie-name-toggle', label: 'Show name' })   /* 켬 여부는 아래 배선이 .checked 로(dataset.pieName 을 템플릿에 안 둠 · name-axes X5) */}
      </div>
${pieTagTypoRowsHTML(block)}
      <div class="prop-row" title="Show the legend (color chip + name + %) below the pie. Off = slices only — independent of rank and name inside slices">
        ${checkHTML({ id: 'grb-pie-legend-toggle', label: 'Show legend', checked: block.dataset.pieLegendOff !== '1' })}
      </div>` : '', { title: 'Pie' }),
      sec('special', _isPie ? pieSliceSectionHTML(items, _sliceSel) : '', { title: 'Slice', id: 'grb-pie-slice-section' }),
      sec('special', _radial, { title: 'Radial' }),
    ],
  });
  document.getElementById('grb-pie-slice-section')?.setAttribute('data-slice', String(_sliceSel));   // 고른 조각 색인 — 옛 절 껍데기에 있던 표식(시험·배선이 읽는다)

  if (window.setRpIdBadge) window.setRpIdBadge(block.id || null);
  if (chartType === 'radial') window.wireGraphRadialSection?.(block, () => showGraphProperties(block));   // 프로토 Z6-B

  // 타입 토글 — 유형 표를 돈다(클릭 = 유형 쓰기 → 다시 그리기 → 패널 다시 열기 · 기존 넷과 같은 꼴)
  GRAPH_TYPES.forEach(t => {
    document.getElementById(t.id).addEventListener('click', () => {
      if (block.dataset.chartType === 'donut') block.dataset.pieDonut = '1';   // 1013t1C1 — 옛 도넛이 다른 유형에 갔다 「원형」으로 돌아와도 도넛이다
      block.dataset.chartType = t.type;
      if (t.type === 'bar-v') {   // 1012t1G4 — 다른 유형에서 고친 값과 보존된 마디를 한 규칙으로 맞춘다(바뀔 때만 쓴다 — 마디 없는 블럭은 무변)
        const _raw = block.dataset.items || '[]';
        let _rec = _raw; try { _rec = JSON.stringify(window.GRAPH_SHAPE.reconcileItems(JSON.parse(_raw))); } catch (_) {}
        if (_rec !== _raw) block.dataset.items = _rec;
      }
      window.renderGraph(block);
      showGraphProperties(block);
    });
  });

  // 1012t1G2 — Shape 절. 바꾸는 길은 setGraphShape 하나 · 바꾼 «뒤» 패널을 다시 열고 히스토리를 찍는다.
  const shapeSel = document.getElementById('grb-shape-select');
  const shapeFile = document.getElementById('grb-shape-file-input');
  if (shapeSel && shapeFile) {
    let fileIndex = null;   // null = 블럭 모양 · 수 = 그 항목만
    shapeSel.addEventListener('change', () => {
      const v = shapeSel.value;
      if (v === 'custom' && !block.dataset.shapeSvg) {   // 아직 불러온 SVG 가 없다 — 고르기를 되돌리고 파일을 받는다
        shapeSel.value = block.dataset.barShape || '';
        fileIndex = null; shapeFile.click();
        return;
      }
      const r = window.setGraphShape(block, { shape: v || null });
      if (!r.ok) { shapeSel.value = block.dataset.barShape || ''; return; }
      showGraphProperties(block);
      window.pushHistory();
    });
    document.getElementById('grb-shape-file-btn').addEventListener('click', () => { fileIndex = null; shapeFile.click(); });
    shapeFile.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      const index = fileIndex;
      e.target.value = '';   // 같은 파일 재선택 허용
      if (!file) return;
      if (!(/\.svg$/i.test(file.name) || /svg/i.test(file.type))) { window.showToast?.('⚠️ SVG 파일만 지원합니다'); return; }
      if (file.size > SHAPE_SVG_MAX * 8) { window.showToast?.(SHAPE_FAIL_TOAST.TOO_LARGE); return; }
      const wasSelected = block.classList.contains('selected');
      const text = await file.text();
      if (!block.isConnected) return;   // 읽는 사이 블럭이 지워졌다
      const r = window.setGraphShape(block, index == null ? { svg: text } : { svg: text, index });
      if (!r.ok) { window.showToast?.(SHAPE_FAIL_TOAST[r.code] || ('⚠️ 불러오기 실패: ' + r.code)); return; }
      /* 읽는 사이 선택이 다른 블럭으로 옮겨 갔으면 패널을 가로채지 않는다(「부를 때는 선택돼 있었는데 지금은 아니면 접는다」 — showSectionProperties 의 await 가드와 같은 꼴) */
      if (!(wasSelected && !block.classList.contains('selected'))) showGraphProperties(block);
      window.pushHistory();
    });
    // 항목별 모양(G2 — 실루엣이 항목마다 다른 그래프): 없으면 파일을 받고, 있으면 지운다(블럭 모양으로 돌아간다)
    document.getElementById('grb-data-list').addEventListener('click', (e) => {
      const btn = e.target.closest('.grb-data-icon-btn[data-shape-index]');
      if (!btn) return;
      const i = parseInt(btn.dataset.shapeIndex);
      if (!btn.classList.contains('active')) { fileIndex = i; shapeFile.click(); return; }
      if (!window.setGraphShape(block, { index: i, shape: null }).ok) return;
      showGraphProperties(block);
      window.pushHistory();
    });
  }

  // 1012t1G3 — 최대값(채움 분모). 빈 칸·0 이하 = 키 삭제(기본 100 으로 그린다). 숫자칸 change 에 적용하고 히스토리.
  const fmNumber = document.getElementById('grb-fillmax-number');
  if (fmNumber) {
    fmNumber.addEventListener('change', () => {
      const _before = block.dataset.fillMax ?? null;
      const v = parseFloat(fmNumber.value);
      if (Number.isFinite(v) && v > 0) block.dataset.fillMax = String(Math.min(FILL_MAX_LIMIT, Math.max(1, v)));
      else delete block.dataset.fillMax;
      window.renderGraph(block);
      fmNumber.value = block.dataset.fillMax || '';
      if ((block.dataset.fillMax ?? null) !== _before) window.pushHistory();   // 값이 안 바뀌었으면 히스토리를 안 찍는다
    });
  }
  // 1012t1G3 — 트랙 색. 고르는 순간에만 키가 생긴다(안 고르면 채움색 × 기본 투명도 그대로).
  if (document.getElementById('grb-track-color')) {
    _wireGraphColor('grb-track', { unset: !_trackColorShown(block).c,
      initialAlpha: _trackColorShown(block).a,
      onApply: (c) => { block.dataset.trackColor = c; window.renderGraph(block); },
      onCommit: () => window.pushHistory(),
    });
  }

  // bar-pair: 시리즈명 + 색상 B
  const seriesA = document.getElementById('grb-series-a');
  const seriesB = document.getElementById('grb-series-b');
  if (seriesA) seriesA.addEventListener('input', () => { block.dataset.seriesA = seriesA.value; window.renderGraph(block); });
  if (seriesA) seriesA.addEventListener('change', () => window.pushHistory());
  if (seriesB) seriesB.addEventListener('input', () => { block.dataset.seriesB = seriesB.value; window.renderGraph(block); });
  if (seriesB) seriesB.addEventListener('change', () => window.pushHistory());
  if (document.getElementById('grb-bar2-color')) {
    _wireGraphColor('grb-bar2', { unset: !_bar2Shown,
      initialAlpha: parseAlphaFromColor(_bar2Shown),
      onApply: (c) => { block.dataset.barColor2 = c; window.renderGraph(block); },
      onCommit: () => window.pushHistory(),
    });
  }

  // line: 부드러운 곡선 토글
  const smoothToggle = document.getElementById('grb-smooth-toggle');
  if (smoothToggle) {
    smoothToggle.addEventListener('change', () => {
      block.dataset.lineSmooth = smoothToggle.checked ? '1' : '0';
      window.renderGraph(block);
      window.pushHistory();
    });
  }

  // 데이터 편집
  function syncItems() {
    const list = document.getElementById('grb-data-list');
    if (!list) return;
    const prevItems = JSON.parse(block.dataset.items || '[]');
    const newItems = [...list.querySelectorAll('.grb-data-item:not(.grb-seg-item)')].map((row, i) => {
      const _vIn = row.querySelector('.grb-data-val-input:not(.grb-data-val2-input)');   // 방사형은 값 칸을 안 그린다(R16) → 모델 값 보존
      const it = {
        label: row.querySelector('.grb-data-label-input').value || '',
        value: _vIn ? (parseFloat(_vIn.value) || 0) : (Number(prevItems[i] && prevItems[i].value) || 0),
      };
      // bar-pair 2번째 시리즈 — 입력이 없으면(타 차트 타입) 기존 value2 보존해 데이터 유실 방지
      const v2El = row.querySelector('.grb-data-val2-input');
      if (v2El) it.value2 = parseFloat(v2El.value) || 0;
      else if (prevItems[i] && prevItems[i].value2 !== undefined) it.value2 = prevItems[i].value2;
      // 바 개별색 — ★GR1: 색은 «모델에서만» 보존한다. 예전엔 목록의 아무 입력(라벨·값)에나 모든 항목 색을 picker.value(hex)에서
      //   다시 읽어, 그라데이션 항목이 라벨 한 글자에 #000000 이 됐다(GR-DESIGN 실측). 색을 바꾸는 길은 wireColorField 의
      //   onApply/onGradient «하나»(아래 _wireItemColor)다.
      if (prevItems[i] && prevItems[i].color) it.color = prevItems[i].color;
      // 1012t1G2·G4 — 항목 모양·마디도 «모델에서» 보존한다(라벨 한 글자에 떨어지지 않게). 마디의 라벨·값만 마디 줄에서 읽고, 색은 모델 것 그대로.
      const pv = prevItems[i] || {};
      if (pv.shape) { it.shape = pv.shape; if (pv.shapeSvg) it.shapeSvg = pv.shapeSvg; }
      if (pv.img) it.img = pv.img;   // 프로토 Z6-B — 방사형 마커 그림(샘플 키)도 모델에서 보존
      for (const k of PIE_ITEM_KEYS) if (pv[k] !== undefined) it[k] = pv[k];   // 1013t1C4 — 원형 조각별 키(크기 …)도 «모델에서» 보존한다
      if (_segsOf(pv).length && !_segOn) it.segments = pv.segments;   // 다른 유형: 마디는 «보존만»(값 칸은 자유 — 맞추기는 아래 change 와 유형 전환이 한다)
      else if (_segsOf(pv).length) {
        const segRows = [...list.querySelectorAll('.grb-seg-item[data-item="' + i + '"]')];
        it.segments = pv.segments.map((sg, j) => {
          const r = segRows[j];
          const o = r ? { label: r.querySelector('.grb-data-label-input').value || '', value: parseFloat(r.querySelector('.grb-data-val-input').value) || 0 } : { label: sg.label, value: sg.value };
          if (sg && sg.color) o.color = sg.color;
          return o;
        });
        it.value = _segSum(it.segments);
        const vEl = row.querySelector('.grb-data-val-input');
        if (vEl && document.activeElement !== vEl) vEl.value = it.value;   // 읽기 전용 합 칸을 따라 쓴다(패널을 다시 안 그린다 — 치던 칸의 포커스 유지)
      }
      return it;
    });
    block.dataset.items = JSON.stringify(newItems);
    window.renderGraph(block);
    const _sn = document.getElementById('grb-pie-slice-name');   // 1013t1C4 — Slice 절 머리의 라벨을 따라 쓴다(패널을 다시 안 그린다 — 치던 칸의 포커스 유지)
    if (_sn && _sliceSel >= 0) _sn.textContent = _sliceName(newItems, _sliceSel);
    _syncPieSliceSolo(newItems, _sliceSel);   // 1013t1C4 고침 2 — 값을 쳐서 조각이 하나가 되면(또는 다시 여럿이 되면) 「크기」·「밀어내기」 칸을 따라 잠근다/푼다
  }

  const dataList = document.getElementById('grb-data-list');
  // GR1 — 항목 색 칸 배선. 쓰는 길은 여기 «하나»: 단색 onApply · 그라데이션 onGradient → items[i].color → 렌더.
  //   미지정(체커) 표시는 처음 고를 때 걷는다(.swatch-none 의 !important 배경이 고른 색을 가리므로).
  const _wireItemColor = (i) => {
    const pre = 'grb-data-color-' + i;
    const _cur0 = (JSON.parse(block.dataset.items || '[]')[i] || {}).color || '';
    const cur = (_isPie && _isGrad(_cur0)) ? '' : _cur0;   // 원형·도넛: 그라데이션 = 미지정(체커)
    const swatch = document.getElementById(pre + '-color')?.closest('.prop-color-swatch');
    const hexEl = document.getElementById(pre + '-hex');
    if (!cur) { swatch?.classList.add('swatch-none'); if (hexEl) hexEl.value = ''; }
    const setColor = (c) => {
      const its = JSON.parse(block.dataset.items || '[]');
      if (!its[i]) return;
      its[i].color = c;
      block.dataset.items = JSON.stringify(its);
      swatch?.classList.remove('swatch-none');
      window.renderGraph(block);
    };
    wireColorField(pre, {
      initialAlpha: cur && !_isGrad(cur) ? parseAlphaFromColor(cur) : 100,
      onApply: (c) => setColor(c),
      /* 원형·도넛 조각은 단색 전용 — onGradient 를 안 넘기면 피커가 그라데이션 탭을 잠근다(color-picker cpModes 'solid') */
      ...(_isPie ? {} : { onGradient: (css, commit) => { setColor(css); if (commit) window.pushHistory(); }, gradientValue: _isGrad(cur) ? cur : '' }),
      onCommit: () => window.pushHistory(),
    });
  };
  if (chartType === 'bar-v' || chartType === 'bar-h' || _isPie) items.forEach((_, i) => _wireItemColor(i));
  dataList.addEventListener('input', syncItems);
  dataList.addEventListener('click', e => {
    const btn = e.target.closest('.grb-data-del-btn');
    if (!btn) return;
    if (btn.dataset.seg !== undefined) return;   // 마디 ✕ 는 아래 마디 핸들러가 맡는다(항목을 지우지 않는다)
    const curItems = JSON.parse(block.dataset.items || '[]');
    if (curItems.length <= 1) return;
    curItems.splice(parseInt(btn.dataset.index), 1);
    block.dataset.items = JSON.stringify(curItems);
    window.grbPieSelect?.(block, null);   // 1013t1C4 — 항목 수가 바뀌면 조각 선택을 푼다(색인이 다른 조각을 가리키지 않게)
    window.grbVLabelPick?.(block, null);   // ★1017t1f5 — 같은 까닭(값 라벨 고르기도 색인이 다른 항목을 가리키지 않게)
    window.renderGraph(block);
    showGraphProperties(block);
    window.pushHistory();   // GRAPH-ITEM-HISTORY-MERGE-01 — 지움 = 이력 한 칸(마디 ＋/✕ :844 꼴)
  });

  // 1013t1C4 — 항목 줄의 조각 버튼: 그 조각을 고르거나(꺼져 있으면) 푼다(켜져 있으면). 캔버스 표식을 쓰고 패널을 다시 연다.
  if (_isPie) dataList.addEventListener('click', e => {
    const btn = e.target.closest('.grb-data-icon-btn[data-slice-index]');
    if (!btn) return;
    window.grbPieSelect?.(block, btn.classList.contains('active') ? null : parseInt(btn.dataset.sliceIndex));
    showGraphProperties(block);
  });

  // 1012t1G4 — 마디: 추가 · 삭제 · 색. 전부 «바꾼 뒤» 패널을 다시 열고 히스토리를 찍는다. 값·라벨 타이핑은 위 syncItems 가 받고 change 에 히스토리.
  const _editSegs = (i, fn) => {
    const its = JSON.parse(block.dataset.items || '[]');
    if (!its[i]) return false;
    const segs = fn(_segsOf(its[i]).slice(), its[i]);
    if (segs.length) { its[i].segments = segs; its[i].value = _segSum(segs); } else delete its[i].segments;   // 마지막 마디를 지우면 보통 막대로(값은 마지막 합 그대로)
    block.dataset.items = JSON.stringify(its);
    window.renderGraph(block);
    return true;
  };
  dataList.addEventListener('click', e => {
    const add = e.target.closest('.grb-seg-add');
    const del = add ? null : e.target.closest('.grb-data-del-btn[data-seg]');
    if (!add && !del) return;
    const i = parseInt((add || del).dataset.item);
    const ok = add
      /* 첫 마디는 그 항목의 값을 통째로 받는다(막대 높이가 안 변한다) · 그 뒤로는 10 씩 */
      ? _editSegs(i, (segs, it) => segs.concat([{ label: '마디 ' + (segs.length + 1), value: segs.length ? 10 : (parseFloat(it.value) > 0 ? parseFloat(it.value) : 10) }]))
      : _editSegs(i, (segs) => { segs.splice(parseInt(del.dataset.seg), 1); return segs; });
    if (!ok) return;
    showGraphProperties(block);
    window.pushHistory();
  });
  dataList.addEventListener('change', e => {
    if (e.target.closest('.grb-seg-item') && e.target.matches('.grb-data-label-input, .grb-data-val-input')) window.pushHistory();
  });
  // 1012t1G4 — 다른 유형에서 값 칸을 «확정»하면 보존된 마디를 그 값에 같은 비율로 맞춘다(타이핑 중간값마다 맞추면 반올림이 쌓여 비율이 틀어진다 ⇒ change 에 한 번).
  if (!_segOn) dataList.addEventListener('change', e => {
    if (!e.target.matches('.grb-data-val-input:not(.grb-data-val2-input)')) return;
    const row = e.target.closest('.grb-data-item');
    const i = [...dataList.querySelectorAll('.grb-data-item:not(.grb-seg-item)')].indexOf(row);
    const its = JSON.parse(block.dataset.items || '[]');
    if (i < 0 || !_segsOf(its[i]).length || !(parseFloat(its[i].value) > 0)) return;   // 값 0 은 마디를 그대로 둔다(비율 보존)
    const { segments: _old, ...rest } = its[i];
    its[i] = window.GRAPH_SHAPE.carryItemExtras(rest, its[i], null);
    block.dataset.items = JSON.stringify(its);
  });
  const _wireSegColor = (i, j) => {
    const pre = 'grb-seg-color-' + i + '-' + j;
    if (!document.getElementById(pre + '-color')) return;
    const cur = (_segsOf(JSON.parse(block.dataset.items || '[]')[i])[j] || {}).color || '';
    const swatch = document.getElementById(pre + '-color')?.closest('.prop-color-swatch');
    const hexEl = document.getElementById(pre + '-hex');
    if (!cur || _isGrad(cur)) { swatch?.classList.add('swatch-none'); if (hexEl) hexEl.value = ''; }
    wireColorField(pre, {
      initialAlpha: cur && !_isGrad(cur) ? parseAlphaFromColor(cur) : 100,
      onApply: (c) => {
        const its = JSON.parse(block.dataset.items || '[]');
        const sg = _segsOf(its[i])[j];
        if (!sg) return;
        sg.color = c;
        block.dataset.items = JSON.stringify(its);
        swatch?.classList.remove('swatch-none');
        window.renderGraph(block);
      },
      onCommit: () => window.pushHistory(),
    });
  };
  if (_segOn) items.forEach((it, i) => _segsOf(it).forEach((_, j) => _wireSegColor(i, j)));

  document.getElementById('grb-add-item').addEventListener('click', () => {
    expandSection('content');   // 새 항목은 Content 절에 생긴다 — 접혀 있으면 펼쳐 보인다(U5 · 틀 expandSection)
    const curItems = JSON.parse(block.dataset.items || '[]');
    curItems.push({ label: '항목 ' + (curItems.length + 1), value: 50 });
    block.dataset.items = JSON.stringify(curItems);
    window.grbPieSelect?.(block, null);   // 1013t1C4 — 위 삭제와 같은 까닭
    window.grbVLabelPick?.(block, null);   // ★1017t1f5 — 위 삭제와 같은 까닭
    window.renderGraph(block);
    showGraphProperties(block);
    window.pushHistory();   // GRAPH-ITEM-HISTORY-MERGE-01 — 더함 = 이력 한 칸(마디 ＋/✕ :844 꼴)
  });

  /* 표준 Layout 배선(부품) — input = 범위 안이면 바로 · change = 잘라 + 이력 한 번 · 빈 칸 = 옛 값 되돌림 · 라벨 끌기 · 칸 없으면(차트 종류) 아무 일 없음 */
  const lay = (numberId, min, max, apply) => wireLayoutSection({ w: { numberId, min, max, apply: (v) => { apply(v); window.renderGraph(block); } } });
  // 차트 높이
  lay('grb-h-number', 80, 2000, (v) => { block.dataset.chartHeight = v; });
  // #260 — 폭(W) = 블럭 style.width(에셋 손잡이 끌기와 같은 자리 · 새 저장 키 0)
  lay('grb-w-number', 80, 860, (v) => { block.style.width = v + 'px'; });
  // 항목 간격 (bar-h·bar-v·bar-pair)
  lay('grb-item-gap-number', 8, 80, (v) => { block.dataset[_vKey('itemGap','vItemGap')] = v; });
  // 1020t2g1ⓐ — 마디 간격(세로 막대). 기본값(SEG_GAP_DEFAULT)과 같으면 키를 지운다(범례 간격 1017t1f1 과 같은 «없음 = 키 없음» — 옛 저장본 바이트 그대로)
  lay('grb-seg-gap-number', SEG_GAP_MIN, SEG_GAP_MAX, (v) => { if (v === SEG_GAP_DEFAULT) delete block.dataset.segGap; else block.dataset.segGap = v; });

  // 1020t2g1ⓑ — 마디 경계 물결(세로 막대). 끄면 키를 지운다(옛 저장본과 같은 바이트 · 직선 경계).
  document.getElementById('grb-seg-wave-toggle')?.addEventListener('change', e => {
    if (e.target.checked) block.dataset.segWave = '1'; else delete block.dataset.segWave;
    window.renderGraph(block);
    window.pushHistory();
  });

  // 숫자 크기 (bar-h·bar-v·bar-pair)
  const psNumber = document.getElementById('grb-pct-size-number');
  if (psNumber) {
    const applyPctSize = v => {
      v = Math.min(120, Math.max((block.dataset.chartType === 'bar-h' ? 20 : 8), v));
      block.dataset[_vKey('pctSize','vPctSize')] = v;
      window.renderGraph(block);
    };
    /* input = 바로 그림(화살표 스텝·Enter 합성 input — prop-number-commit-guard.js) · change = 이력 한 번 */
    psNumber.addEventListener('input',  () => applyPctSize(parseInt(psNumber.value)));
    psNumber.addEventListener('change', () => { applyPctSize(parseInt(psNumber.value)); window.pushHistory(); });   // 옛 숫자칸 꼴: change 도 값을 먹인다
  }

  // 바 두께 (bar-h·bar-v·bar-pair) — H1 상한 = 세로·비교는 칸 폭까지(가로는 60)
  lay('grb-bar-thickness-number', BAR_THICKNESS_MIN, _thkMax, (v) => { block.dataset[_vKey('barThickness','vBarThickness')] = v; });
  // 좌우 패딩 (bar-h·bar-v·bar-pair · line)
  lay('grb-padx-number', 0, 80, (v) => { block.dataset[_vKey('padX','vPadX')] = v; });
  wireAppearanceSection({ op: { numberId: 'grb-opacity', apply: (v) => window.setBlockOpacity?.(block, v) } });   // A4 — 계약(갈래 E) 없으면 그리기 0

  // 색상 — line 차트는 선 색상(lineColor)에, bar 차트는 막대 색상(barColor)에 적용
  if (document.getElementById('grb-bar-color')) {
    _wireGraphColor('grb-bar', { unset: !(chartType === 'bar-v' ? _barSetColor : barColor),
      initialAlpha: chartType === 'bar-v' ? parseAlphaFromColor(_barSetColor) : barAlpha,
      onApply: (c) => {
        if (block.dataset.chartType === 'line') block.dataset.lineColor = c;
        else if (block.dataset.chartType === 'bar-v') block.dataset.vBarColor = c;
        else block.dataset.barColor = c;
        window.renderGraph(block);
      },
      onCommit: () => window.pushHistory(),
    });
  }

  // 선 두께 (line 전용)
  /* 표준 Stroke 2-5 — 부품 배선(어댑터 = 옛 applyStroke 그대로: dataset.strokeWidth · renderGraph · change = 이력 한 칸) */
  if (document.getElementById('grb-stroke-number')) wireStrokeSection({ prefix: 'grb-stroke', widthId: 'grb-stroke-number', minWidth: 1, maxWidth: 12, noColor: true,
    adapter: { width: (v) => { block.dataset.strokeWidth = Math.min(12, Math.max(1, v)); window.renderGraph(block); }, commit: () => window.pushHistory() } });

  // 도너츠 토글 (원형 전용 · 1013t1C1) — 켜면 pieDonut '1', 끄면 키 삭제. 옛 유형 'donut' 은 여기서 'pie' 로 옮겨 쓴다(구멍 값 pieHole 은 꺼도 남는다).
  const pdToggle = document.getElementById('grb-pie-donut-toggle');
  if (pdToggle) {
    pdToggle.addEventListener('change', () => {
      block.dataset.chartType = 'pie';
      if (pdToggle.checked) block.dataset.pieDonut = '1'; else delete block.dataset.pieDonut;
      window.renderGraph(block);
      window.pushHistory();
      showGraphProperties(block);
    });
  }

  /* ★표준 128 W2 — 원형·꺾은선·그림자의 정수 칸 = 표준 숫자 슬롯 배선(부품: 범위 안 input 즉시 · change 잘라 + 이력 한 번 · 빈 칸 = 옛 값 되돌림 · 아이콘 끌기).
     옛 슬라이더 걷음 · 키·범위·쓰는 식 그대로(apply = 옛 apply 에서 슬라이더 되쓰기만 뺐다). 칸 없으면(유형) 아무 일 없음. */
  const _num = (numberId, lo, hi, apply, commit = () => window.pushHistory()) => wireLayoutSection({ commit, w: { numberId, min: lo, max: hi, apply } });
  // 구멍 크기 (도너츠 전용 · 1012t1G1)
  _num('grb-pie-hole-number', PIE_HOLE_MIN, PIE_HOLE_MAX, (v) => { block.dataset.pieHole = v; window.renderGraph(block); });
  // 1013t1C6 · C2 — 원형의 블럭 수준 정수 칸(조각 간격 · 시작 각도)
  _num('grb-pie-gap-number', PIE_GAP_MIN, PIE_GAP_MAX, (v) => { block.dataset.pieGap = v; window.renderGraph(block); });
  _num('grb-pie-start-number', PIE_START_MIN, PIE_START_MAX, (v) => { block.dataset.pieStart = v; window.renderGraph(block); });
  // 1017t1f1 — 범례 간격. 기본값(PIE_LEG_GAP_DEFAULT)과 같으면 키를 지운다(「없음 = 키 없음」 — 그래야 G0 골든이 안 흔들린다).
  _num('grb-pie-leggap-number', PIE_LEG_GAP_MIN, PIE_LEG_GAP_MAX, (v) => {
    if (v === PIE_LEG_GAP_DEFAULT) delete block.dataset.pieLegendGap; else block.dataset.pieLegendGap = v;
    window.renderGraph(block);
  });
  // 1013t1C4 — Slice 절의 조각별 정수 칸(0~hi %). 고른 조각(items[_sliceSel])의 키를 쓴다 · 0 이면 키를 지운다(안 만진 항목과 같은 꼴).
  const _wireSliceInt = (pre, key, hi) => {
    if (_sliceSel < 0) return;
    _num(pre + '-number', 0, hi, (v) => {
      if (!_pieSliceLive(block, _sliceSel)) { dropPieSlicePanel(); return; }   // 고침 2 — 그 조각이 더는 고른 조각이 아니면 절을 걷고 안 쓴다
      const its = JSON.parse(block.dataset.items || '[]');
      if (!its[_sliceSel]) return;
      if (v > 0) its[_sliceSel][key] = v; else delete its[_sliceSel][key];
      block.dataset.items = JSON.stringify(its);
      window.renderGraph(block);
    }, () => { if (_pieSliceLive(block, _sliceSel)) window.pushHistory(); else dropPieSlicePanel(); });   // 안 썼으면 이력 0
  };
  _wireSliceInt('grb-pie-grow', 'pieGrow', PIE_GROW_MAX);
  _wireSliceInt('grb-pie-pull', 'piePull', PIE_PULL_MAX);   // 1013t1C5
  if (_isPie) _syncPieSliceSolo(items, _sliceSel);   // 1013t1C4 고침 2 — 온 원이면 두 칸을 잠근다
  // 1013t1C3 — 조각 안 라벨: 블럭 수준 토글 둘(순위 · 이름 — 켜면 '1', 끄면 키 삭제) + 고른 조각의 「라벨」(자동 = 키 없음 · 항상 'on' · 숨김 'off').
  /* ★t4-18 — 셋째 칸 `inv` = ★극성. `pieLegendOff` 는 ★키 없음 = ★켜짐이라(옛 저장본 무변) ★거꾸로 쓴다.
     ⛔범례 토글을 ★이 명부 밖에 ★따로 달지 마라 — ★자리가 둘이 된다(재는 자 = pie-legend-toggle.test.mjs T1). */
  for (const [tid, key, inv] of [['grb-pie-rank-toggle', 'pieRank'], ['grb-pie-name-toggle', 'pieName'], ['grb-pie-legend-toggle', 'pieLegendOff', true]]) {
    const tg = document.getElementById(tid);
    if (tg) tg.checked = (block.dataset[key] === '1') !== !!inv;   // 처음 켬 여부 — DOM 속성으로(템플릿의 checked 와 같은 판정)
    if (tg) tg.addEventListener('change', () => {
      if (tg.checked !== !!inv) block.dataset[key] = '1'; else delete block.dataset[key];
      const _typoRow = document.getElementById(tid.replace('-toggle', '-typo-row'));   // ★t4-17 ⓑ — 그 표시의 «글자» 줄(범례엔 없다)
      if (_typoRow) _typoRow.style.display = block.dataset[key] === '1' ? '' : 'none';
      window.renderGraph(block);
      _syncPieTagPhSoon(block);  // ★t4-17 X4 — 순위를 켜면 그제야 배지가 그려져 배지 기본값을 잰다
      _syncPieNameHint(block);   // 덧층이 사라지면(둘 다 끔) 재는 쪽이 안 돈다 ⇒ 여기서 한 번 걷는다
      window.pushHistory();
    });
  }
  /* ★t4-17 ⓑ — 조각 안 순위·이름 글자. 값 = 블럭 dataset(저장) · 바꾸면 다시 그리고 pushHistory 한 번(패널 push-after 규약 ⇒ ⌘Z 한 번).
     같은 값이면 아무 것도 안 한다(히스토리에 빈 칸을 안 쌓는다 — 그림자 줄과 같다). */
  for (const part of ((_isPie && window.grbPieTagTypo) ? window.GRB_PIE_TAG_PARTS : [])) {
    const { key } = window.grbPieTagTypo(block.dataset, part);
    const put = (k, v) => {
      if ((block.dataset[k] ?? '') === v) return;
      if (v) block.dataset[k] = v; else delete block.dataset[k];
      window.renderGraph(block);
      window.pushHistory('그래프 원형 라벨 글자');
      window.scheduleAutoSave?.();
    };
    const fs = document.getElementById(`grb-pie-${part}-fs`), fw = document.getElementById(`grb-pie-${part}-fw`), it = document.getElementById(`grb-pie-${part}-it`);
    /* 크기 — Number 로 읽는다(parseInt 는 '1e3' 을 1 로 읽는다) · 한계는 grbPieTagTypo 가 거는 그 한 자리 · 칸엔 «저장된 값»을 되쓴다(표시 = 실제).
       빈 값 = '' → 키 삭제(기본 복귀 · 칸의 data-empty="auto" — placeholder 가 '' 가 되는 판(배지 0개)에도 «빈 값 = 기본»이 안 바뀐다) ·
       오타는 공용 가드 badInput 갈래가 되돌린다(X7) — ⚠️편집 키 없이 들어온 글자(NUMFIELD-SESSION-NO-EDITKEY-01)는 가드 밖이라 여기 '' 로 와 키를 지운다. */
    fs?.addEventListener('change', () => {
      const raw = fs.value.trim(), n = Number(raw);
      const v = (raw !== '' && Number.isFinite(n)) ? String(window.grbPieTagTypo({ [key + 'Fs']: String(Math.round(n)) }, part).fs) : '';
      put(key + 'Fs', v);
      fs.value = block.dataset[key + 'Fs'] ?? '';
    });
    fw?.addEventListener('change', () => put(key + 'Fw', /^[1-9]00$/.test(fw.value) ? fw.value : ''));   // 렌더와 같은 화이트리스트 — 그 밖은 「기본」(키 삭제)
    it?.addEventListener('click', () => { it.classList.toggle('active'); put(key + 'It', it.classList.contains('active') ? '1' : ''); });
  }
  // 1013t1C7 — 그림자. 값이 같으면 아무 것도 안 한다(히스토리에 빈 칸을 안 쌓는다 — 모달·확대블럭과 같다).
  propPanel.querySelectorAll('#grb-drop-group .prop-align-btn').forEach(btn => btn.addEventListener('click', () => {
    const next = btn.dataset.val;
    /* 1013t1C7 고침 — 키에 쓰레기 값('abc')이 있으면 «없음»으로 보이지만 키는 남아 있다 ⇒ 「없음」을 누르면 그 키를 지운다(같은 값이라고 돌아가지 않는다). */
    const _junk = block.dataset.dropShadow !== undefined && _pieDropOf(block.dataset) === 'none';
    if (_pieDropOf(block.dataset) === next && !(_junk && next === 'none')) return;
    propPanel.querySelectorAll('#grb-drop-group .prop-align-btn').forEach(b => b.classList.toggle('active', b === btn));
    if (next === 'soft' || next === 'strong') block.dataset.dropShadow = next; else delete block.dataset.dropShadow;
    /* 1017t1f4 — 세기를 끄면 x/y/blur/색상 오버라이드도 함께 지운다(고아 방지). 세기가 바뀌면(켜짐 포함) 다시 그려 인라인 filter 를 최신 상태로 — 같은 데이터의 재계산이라 바이트는 그대로다(K1 「그림 무변」은 함수를 안 부르는 것이 아니라 «같은 결과»를 뜻한다). */
    if (next === 'none') { ['pieShadowX', 'pieShadowY', 'pieShadowBlur', 'pieShadowColor'].forEach(k => { delete block.dataset[k]; }); }
    window.renderGraph(block);
    window.pushHistory();
    showGraphProperties(block);   // x/y/blur/색상 칸의 보임/숨김을 다시 그린다
  }));
  // 1017t1f4 — 그림자 x/y/blur(세기가 켜진 때만 패널에 보인다) — 표준 숫자 슬롯 배선(★표준 128 · 위 _num)
  for (const [pre, key, R] of [
    ['grb-pie-sh-x', 'pieShadowX', _pieShR().x],
    ['grb-pie-sh-y', 'pieShadowY', _pieShR().y],
    ['grb-pie-sh-blur', 'pieShadowBlur', _pieShR().blur],
  ]) _num(pre + '-number', R[0], R[1], (v) => { block.dataset[key] = v; window.renderGraph(block); });
  if (_isPie && _pieDropOf(block.dataset) !== 'none') {
    wireColorField('grb-pie-sh', {
      initialAlpha: _pieShOf(block.dataset).alpha,
      onApply: (c) => { block.dataset.pieShadowColor = c; window.renderGraph(block); },
      onCommit: () => window.pushHistory(),
    });
  }
  _pieHintBlock = _isPie ? block : null;   // 1013t1C3 고침 2 — 「좁아서 이름 n개 숨김」 안내 줄(아래 _syncPieNameHint). 라벨을 다시 잴 때마다(grb-pie-fit) 숫자를 고친다
  if (_isPie) _syncPieNameHint(block);
  const tagSel = document.getElementById('grb-pie-tag-select');
  if (tagSel && _sliceSel >= 0) tagSel.addEventListener('change', () => {
    if (!_pieSliceLive(block, _sliceSel)) { dropPieSlicePanel(); return; }   // 1013t1C4 고침 2 — 위 _wireSliceInt 와 같은 가드
    const its = JSON.parse(block.dataset.items || '[]');
    if (!its[_sliceSel]) return;
    if (tagSel.value === 'on' || tagSel.value === 'off') its[_sliceSel].pieTag = tagSel.value; else delete its[_sliceSel].pieTag;
    block.dataset.items = JSON.stringify(its);
    window.renderGraph(block);
    window.pushHistory();
  });

  // 점 크기 (line 전용) — 표준 숫자 슬롯(★표준 128 · 옛 슬라이더 걷음)
  _num('grb-point-number', 0, 16, (v) => { block.dataset.pointRadius = v; window.renderGraph(block); });

  // K6: 점 모양 (line 전용) — 채움 = 키 없음(종전 바이트 그대로) · 속빈 = dataset.pointStyle 'hollow' (구멍 색은 canvas-contrast syncGraphTone)
  const ptStyleSel = document.getElementById('grb-pointstyle-select');
  if (ptStyleSel) {
    ptStyleSel.addEventListener('change', () => {
      if (ptStyleSel.value === 'hollow') block.dataset.pointStyle = 'hollow';
      else delete block.dataset.pointStyle;
      window.renderGraph(block);
      window.pushHistory();
    });
  }

  // T10: 면 채우기 토글 + 색상 + 알파 (line 전용)
  const fillToggle  = document.getElementById('grb-fillarea-toggle');
  const fillRow     = document.getElementById('grb-fillalpha-row');
  const fillColorRow = document.getElementById('grb-fillcolor-row');
  if (fillToggle) {
    fillToggle.addEventListener('change', () => {
      const on = fillToggle.checked;
      block.dataset.fillArea = on ? '1' : '0';
      if (fillRow) fillRow.style.display = on ? '' : 'none';   // 슬롯 감싸개(★표준 128) — 켜면 제 꼴
      if (fillColorRow) fillColorRow.style.display = on ? 'flex' : 'none';
      window.renderGraph(block);
      window.pushHistory();
      /* E149 — 면은 켜야 그려진다 → 그 전엔 칸이 읽을 «그려진 면»이 없었다. 데이터 색이 없으면 켠 뒤 패널을 다시 열어 칸을 그려진 면 색으로. */
      if (on && !block.dataset.fillColor && !block.dataset.barColor) showGraphProperties(block);
    });
  }
  // 면 색상 picker
  if (document.getElementById('grb-fill-color')) {
    _wireGraphColor('grb-fill', { unset: !fillColor,
      initialAlpha: fillColorAlpha,
      onApply: (c) => { block.dataset.fillColor = c; window.renderGraph(block); },
      onCommit: () => window.pushHistory(),
    });
  }
  // 면 투명도 — 표준 숫자 슬롯(★표준 128 · 옛 슬라이더 걷음 · 키 fillAlpha = 0~1 소수 두 자리 그대로)
  _num('grb-fillalpha-number', 0, 100, (v) => { block.dataset.fillAlpha = (v / 100).toFixed(2); window.renderGraph(block); });

  // 라벨 크기
  const lNumber = document.getElementById('grb-label-size-number');
  const applyLabelSize = v => {
    v = Math.min(28, Math.max(LABEL_SIZE_MIN, v));
    block.dataset.labelSize = v;
    window.renderGraph(block);
    _syncPieTagPhSoon(block);   // ★t4-17 X4 — 원형 순위·이름 크기 칸의 기본값(placeholder)이 라벨 크기를 따른다(한 프레임 한 번)
  };
  lNumber?.addEventListener('input',  () => applyLabelSize(parseInt(lNumber.value)));   // 화살표 스텝·Enter 합성 input(prop-number-commit-guard.js)
  lNumber?.addEventListener('change', () => { applyLabelSize(parseInt(lNumber.value)); window.pushHistory(); });   // 옛 숫자칸 꼴: change 도 값을 먹인다

  // 라벨 색상
  if (document.getElementById('grb-vlabel-color')) {
    _wireGraphColor('grb-vlabel', { unset: !_vlabelShown,
      initialAlpha: parseAlphaFromColor(_vlabelShown),
      onApply: (c) => { block.dataset.vlabelColor = c; window.renderGraph(block); },
      onCommit: () => window.pushHistory(),
    });
  }
  if (document.getElementById('grb-xlabel-color')) {
    _wireGraphColor('grb-xlabel', { unset: !_xlabelShown,
      initialAlpha: parseAlphaFromColor(_xlabelShown),
      onApply: (c) => { block.dataset.xlabelColor = c; window.renderGraph(block); },
      onCommit: () => window.pushHistory(),
    });
  }
  if (document.getElementById('grb-label-color')) {
    _wireGraphColor('grb-label', { unset: _labelUnset, mixed: _lblShown.mixed && !block.dataset.labelColor,
      dflt: !block.dataset.vlabelColor && !block.dataset.xlabelColor,   // 진짜 섞임(값·카테고리 색을 따로 고름) = Mix 그대로
      initialAlpha: labelAlpha,
      onApply: (c) => { block.dataset.labelColor = c; window.renderGraph(block); },
      /* #187 — 색 확정 뒤 − 가 그릴 때 막힌 채(Already default · 배선 0)면 패널 다시 그림 → − 산 단추(아래 none 갈래와 같은 꼴 · 0.9.14 «색 고른 뒤 − = 지워짐») */
      onCommit: () => { window.pushHistory(); if (block.dataset.labelColor && document.getElementById('grb-fillsec-remove')?.getAttribute('aria-disabled') === 'true') showGraphProperties(block); },
    });
  }

  /* 미카사 19판 C 220 — − = 칠 지우기: labelColor 키 지움(키 없음 = 렌더러 기본 · 새 키 0) · 이력 한 칸 · 눈 = 157 숨김 키 */
  wireFillSection({ prefix: 'grb-fillsec', adapter: { hide: (on) => { setFillHiddenKey(block, on); window.renderGraph(block); }, none: () => { delete block.dataset.labelColor; window.renderGraph(block); showGraphProperties(block); }, commit: () => window.pushHistory() } });

  // 값 라벨 표시 toggle
  const showVL = document.getElementById('grb-show-vlabel');
  if (showVL) {
    showVL.addEventListener('change', () => {
      block.dataset.showVLabel = showVL.checked ? '1' : '0';
      window.renderGraph(block);
      window.pushHistory();
    });
  }
  // H7 — 격자선 색(bar-v). 고르는 순간에만 키가 생긴다(안 고르면 옛 꼴 그대로).
  if (document.getElementById('grb-grid-color')) {
    _wireGraphColor('grb-grid', { unset: !_gridColorShown(block).c,
      initialAlpha: _gridColorShown(block).a,
      onApply: (c) => { block.dataset.gridColor = c; window.renderGraph(block); },
      onCommit: () => window.pushHistory(),
    });
  }
  // GR2·GR3 — 축·격자선·꺾은선 토글(bar-v). 켜면 '1', 끄면 키 삭제.
  GR_OVERLAY_TOGGLES.forEach(t => {
    const el = document.getElementById(t.id);
    if (!el) return;
    el.addEventListener('change', () => {
      if (el.checked) block.dataset[t.key] = '1'; else delete block.dataset[t.key];
      window.renderGraph(block);
      window.pushHistory();
    });
  });
  // 카테고리 라벨 표시 toggle
  const showXL = document.getElementById('grb-show-xlabel');
  if (showXL) {
    showXL.addEventListener('change', () => {
      block.dataset.showXLabel = showXL.checked ? '1' : '0';
      window.renderGraph(block);
      window.pushHistory();
    });
  }
  wireFloatToggle({ block, buttonId: 'grb-float-toggle', rerender: () => { showGraphProperties(block); window.showHandlesFor?.(block); } });   // 234 IAL
  wireFloatPosition({ block, xId: 'grb-x-number', yId: 'grb-y-number' });
}


window.showGraphProperties = showGraphProperties;
window.grbPieDropSlicePanel = dropPieSlicePanel;   // 1013t1C4 고침 2 — 조각 표식을 걷는데 패널을 다시 안 그리는 자리(editor.js toggleBlockSelect)가 부른다

/* ⒥⒝(지디 2026-10-05) — 카테고리 라벨 편집(K8⒤ 더블클릭)에 들어가면 패널의 «기존» 두 줄(라벨 크기 · 카테고리 색상)로 데려간다.
 *   새 절 0 · 새 키 0 · 옮김 0. 강조 = 섹션 검색 «깜빡임»(ss-flash-pulse 0.7s ×3)과 같은 박자 · 선택 채움 토큰 --sel-color-fill.
 *   park = 패널로 가는 blur 면 편집을 세운다(drag-utils 는 _text-selection 을 직접 import 하지 않는다 — 모듈 하네스가 drag-utils 의 named import 를 404 로 준다). */
function _revealGraphLabelRows() {
  const rows = ['grb-label-size-number', 'grb-xlabel-color'].map(id => document.getElementById(id)?.closest('.prop-row, .prop-color-row')).filter(Boolean);   // #9 — 카테고리 색상 줄 = Selection Colors 의 .prop-color-row
  if (!rows.length) return;
  rows[rows.length - 1].scrollIntoView({ block: 'nearest' }); rows[0].scrollIntoView({ block: 'nearest' });   // 두 줄 다 — 첫 줄만 데려가면 둘째 줄은 패널 길이에 따라 화면 밖(234 Position 절이 패널을 늘려 R3 가 맞음)
  const fill = getComputedStyle(document.documentElement).getPropertyValue('--sel-color-fill').trim() || 'rgba(74, 158, 255, 0.12)';
  rows.forEach(r => r.animate?.([{ backgroundColor: 'transparent' }, { backgroundColor: fill, offset: 0.4 }, { backgroundColor: fill, offset: 0.7 }, { backgroundColor: 'transparent' }], { duration: 700, iterations: 3, easing: 'ease-in-out' }));
}
window.__grbLabelEdit = {
  reveal: _revealGraphLabelRows,
  park(ev, host, end, flush) { if (!isBlurIntoPanel(ev)) return false; parkEditing(host, end, { flush }); return true; },
};
