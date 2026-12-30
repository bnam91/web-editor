import { propPanel } from '../globals.js';
import { blockHeaderHTML, escHtml, alignBtn, animGifBtnHTML, setFieldOff, setCtlOff, kindSelectRowHTML } from './_helpers.js';
import { wireFloatToggle, wireFloatPosition, isFloat } from '../overlay-float.js';   // 234 IAL — 공용 꼴(prop-cert 와 같은 길)
import { renderPanel, sec, selectionColorsSectionHTML } from './_panel-frame.js';
import { positionSectionHTML, positionHeadToolsHTML } from './_position-section.js';   // 표준 Position 절(시트 222 DS-POSITION-STD-REST-01)
import { colorFieldHTML, wireColorField, parseAlphaFromColor, swatchHex } from './color-picker.js';
import { fillSectionHTML, fillKindOfCss, setFillKindName, fillHeadToolsHTML, wireFillToggle } from './_fill-section.js';   // 표준 Fill(DS-FILL-STD-REST-01) — 고른 태그 배경 = 겹 줄 · 태그 글자 = 부위 줄 그대로
import { panelRenderedPx } from './_panel-rendered.js';
import {
  LABEL_BUILTIN_PRESETS, LABEL_USER_PREFIX, listLabelUserPresets, addLabelUserPreset, updateLabelUserPreset, removeLabelUserPreset,
  resolveLabelPreset, readLabelStyle, applyLabelStyleToItem, applyLabelStyleToBlock,
  TANGHULU, isTanghulu, enterTanghulu, clearTanghulu, renderTanghulu,   // #233 탕후루
} from '../label-presets.js';
import { appearanceSectionHTML, appearanceHeadToolsHTML, wireAppearanceSection } from './_appearance-section.js';   // 표준 Appearance(A3)
/* 모서리 따로(7-3) — js/corner-radii.js 는 index.html 이 한 번 싣는다(window.cornerRadii) · 여기선 늦게 부름(단위 하네스 사본엔 없어도 옛 한 값 그대로) */
const readCorners = (...a) => globalThis.cornerRadii?.readCorners(...a) ?? null;
const writeCorners = (...a) => globalThis.cornerRadii?.writeCorners(...a);
const writeStyleCorners = (...a) => globalThis.cornerRadii?.writeStyleCorners(...a);
import { layoutSizeRowHTML, layoutGapSlotHTML, layoutPadSlotHTML, layoutSlotNumberHTML, wireLayoutSection } from './_layout-section.js';   // 표준 Layout(L2~L4 · C3)
import { buildTypographySectionHtml } from './_typo-section.js';   // ★C8b 09(현빈 13544) — 04 글 블럭 절 꼴(8910 8de8ac0f5) · 못 받는 칸 = 흐림 + 까닭
import { strokeSectionHTML, strokeHeadToolsHTML, wireStrokeSection } from './_stroke-section.js';
import { fxAddOffHTML } from '../effects-registry.js';
import { typoAlignOffRowHTML } from './prop-text-template.js';

/* ★C8b 09 — 태그 묶음에 저장 키가 없는 표준 칸 = 흐림 + 까닭(새 키 0) · 절 key → 까닭 · 그린 뒤 _lgDimNA 가 그 절 칸을 막는다 */
const LG_NA_KO = {
  typography: '태그 글꼴은 크기·굵기만 저장돼요',   // #124 — 크기·굵기 = 태그 style.fontSize/fontWeight(새 키 · 없으면 CSS 26px/700 그대로)
  strokeAlign: '태그 테두리는 안쪽에만 그려져요(CSS border) — 위치는 못 바꿔요',
  gif: '태그 묶음은 아직 GIF 를 못 만들어요',
  fillBound: '모양 변수를 쓰는 중 — 끊으면 색을 고칠 수 있어요(Appearance)',
  rot: '태그 묶음은 회전·반전이 없어요',
  kind: '태그 묶음은 글 블럭 종류로 바꿀 수 없어요',
  width: '흐름 안 태그 묶음은 줄 폭을 채워요',
  padX: '태그 좌우 안쪽 여백은 저장 칸이 없어요(CSS 고정)',
};
/* 켬 영어(껍데기 title · 대성 낱말 표 shell-title-words-ds.md e25d1ac7 · 지디 판 261230) — ★깃발은 «읽을 때»(그릴 때) 본다: 모듈 맨 위에서 고르면 부팅 뒤 켠 깃발을 놓친다(prop-cert 흠) · 끔 = 옛 한글 바이트 */
const LG_NA_EN = {
  typography: 'Tags only save font size and weight',
  strokeAlign: "Tag strokes are always inside — the position can't change",
  gif: "Tag groups can't export a GIF yet",
  fillBound: 'Using a shape variable — unlink it in Appearance to edit the color',
  rot: "Tag groups can't rotate or flip",
  kind: "A tag group can't change to a text block type",
  width: 'In the layout flow, a tag group fills the row width',
  padX: 'Horizontal tag padding is fixed',
};
const LG_NA = new Proxy(LG_NA_KO, { get: (ko, k) => (globalThis.dstdApply?.FAMILY?.text && LG_NA_EN[k]) || ko[k] });
function _lgDimNA(root, q, why, keep = '') {
  root.querySelectorAll?.(`${q} :is(input, select, button, textarea):not([data-fold-for])${keep}`).forEach((el) => { if (el.matches('input:not([type]), input[type="text"], input[type="number"], textarea')) { setFieldOff(el, true); el.title = why; } else setCtlOff(el, true, why); });   // #176 disabled 0
}

/** 단일 label-item에 스타일 프리셋 적용 — 기본 4종 또는 'user:<id>'(t3-01 내 프리셋) */
function _applyPresetToItem(item, presetName) {
  const s = resolveLabelPreset(presetName);
  if (!s) return;
  // B1 — 프리셋을 «직접» 입히면 라벨 모양 변수 연결은 끊는다(값을 손으로 정한 것이 이긴다 · 변수가 나중에 덮지 않게)
  _lgUnbindShape(item);
  applyLabelStyleToItem(item, s);
}
/* B1 — 손으로 정한 값이 이긴다: 모양 변수 연결 끊음(프리셋 직접 입힘 · C8b 09 Stroke 퍼뜨림 같은 길) */
function _lgUnbindShape(item) { if (item.dataset.labelShape) { delete item.dataset.labelShape; item.style.clipPath = ''; } }
/* ★C8b 09(지디) — 표준 칸 → 안의 태그들에 퍼뜨림(옛 키: style.border · style.paddingTop/Bottom · 새 키 0) · 다르면 Mixed */
const _lgBorderW = (it) => (it.style.borderTopStyle && it.style.borderTopStyle !== 'none' ? parseFloat(it.style.borderTopWidth) || 0 : 0);
/* t3-01 — 패널을 다시 그려도 마지막에 고른 프리셋을 select 에 남긴다(저장·이름 변경 뒤 그 항목을 계속 가리키게). */
let _lgLastPreset = 'Default';

function showLabelGroupProperties(block, selectedItem) {
  const isAbsolute = block.style.position === 'absolute';
  const floating   = isFloat(block);   // 234 IAL — 떠 있으면 X/Y 는 공용 줄(offsetX/Y 가 SSOT) · 옛 절대 꼴(IAL 아님)만 옛 lg-x 손 줄
  const currentW   = parseInt(block.style.width)  || Math.round(block.offsetWidth);
  const currentX   = parseInt(block.style.left)   || 0;
  const currentY   = parseInt(block.style.top)    || 0;
  const gap        = parseInt(block.style.gap) || 10;
  const jc         = block.style.justifyContent || 'flex-start';
  const align      = jc === 'center' ? 'center' : jc === 'flex-end' ? 'right' : 'left';
  const firstItem  = block.querySelector('.label-item');
  const _items = [...block.querySelectorAll('.label-item')];
  const _sw = _items.map(_lgBorderW), strokeW = _sw[0] ?? 0, strokeMixed = _sw.some((v) => v !== strokeW), strokeOn = _sw.some((v) => v > 0);
  const _sItem = _items.find((it) => _lgBorderW(it) > 0);
  let strokeColor = _sItem?.style.borderTopColor || firstItem?.dataset.color || '';   // 테두리 없으면 글자색으로 시작(새 값 0)
  const _pv = _items.map((it) => [Math.round(panelRenderedPx(it, 'paddingTop')), Math.round(panelRenderedPx(it, 'paddingBottom'))]);
  const padY = _pv[0]?.[0] ?? 0, padMixed = _pv.some(([t, b]) => t !== padY || b !== padY);
  const _bgs = _items.map((it) => it.dataset.bg || it.style.background || ''), allBg = _bgs[0] || '', bgMixed = _bgs.some((b) => b !== allBg);
  const allBgGrad = fillKindOfCss(allBg) === 'solid' ? '' : allBg;
  const _cs = firstItem && globalThis.getComputedStyle ? getComputedStyle(firstItem) : null;   // C8b 09 Typography 보이기만(흐림 칸 값)
  /* 묶음 B E112 — 항목 높이 = «그려진» 위아래 패딩(_panel-rendered.js). 옛 `|| 4` 는 인라인이 비면 8 을 그렸다 — 실제 CSS .label-item 11+11=22(원형 20+20). */
  const allItemPadT = Math.round(panelRenderedPx(firstItem, 'paddingTop'));
  const allItemPadB = Math.round(panelRenderedPx(firstItem, 'paddingBottom'));
  const allItemH   = allItemPadT + allItemPadB;
  const itemBg     = selectedItem?.dataset.bg     || '#111111';
  const itemColor  = selectedItem?.dataset.color  || '#ffffff';
  const itemBgAlpha    = parseAlphaFromColor(itemBg);
  const itemBgGrad     = fillKindOfCss(itemBg) === 'solid' ? '' : itemBg;   // grad 2/5 — 칩·재오픈 시드(dataset.bg 글자 그대로)
  const itemColorAlpha = parseAlphaFromColor(itemColor);
  const itemRadius = parseInt(selectedItem?.dataset.radius ?? 40);
  const itemPadT   = Math.round(panelRenderedPx(selectedItem, 'paddingTop'));      // E112
  const itemPadB   = Math.round(panelRenderedPx(selectedItem, 'paddingBottom'));
  const itemH      = itemPadT + itemPadB;
  /* B1 — 라벨 «모양 변수»(좌측 Design System) — 고른 칸이 변수를 쓰면 배경·글자·모서리 대신 «변수 ‹이름› 사용 중 · 끊기 · 바꾸기» */
  const _shapes    = window.DesignSystem?.getLabelShapes?.().shapes || {};
  const _shapeNames = Object.keys(_shapes);
  const boundName  = selectedItem?.dataset.labelShape && _shapes[selectedItem.dataset.labelShape] ? selectedItem.dataset.labelShape : null;
  const _shapeOpts = (cur) => _shapeNames.map((n) => `<option value="${escHtml(n)}"${n === cur ? ' selected' : ''}>${escHtml(n)}</option>`).join('');
  const userPresets = listLabelUserPresets();
  const _tg = !!selectedItem && isTanghulu(selectedItem);
  const _dT = !!window.dstdApply?.FAMILY?.text;   // U403 text#3(지디 261227 owner 예외) — text 묶음 깃발 켬만 Fill 머리 접기 · 끔 = 옛 바이트
  const _lgFillP = selectedItem && !boundName ? 'lg-item-fill' : 'lg-fill';   // #233 — 고른 태그가 탕후루면 프리셋 select = 탕후루 · 아래 줄 넷

  /* ★U2(right-panel-unify) — 절은 틀이 그린다. 옛 「Selected Tag」 한 절을 소유대로 갈랐다(고른 태그 배경·글자 = Fill ·
     모서리 = Appearance · 높이 = Size) — 라벨에 「태그」를 붙여 «전체» 높이와 가른다. id 는 그대로. */
  renderPanel(block, {
    header: blockHeaderHTML({
      icon: `          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#888" stroke-width="1.3">
            <rect x="1" y="3" width="4" height="6" rx="3"/>
            <rect x="7" y="3" width="4" height="6" rx="3"/>
          </svg>`,
      name: block.dataset.layerName,
      defaultName: 'Text Block',   // ★C8b 09 — 8910 머리 = 04 글 블럭과 같은 이름(종류 = Component Type «Tags» 눌림)
      crumb: window.getBlockBreadcrumb?.(block) || '',
      id: block.id,
    }),
    sections: [
      sec('kind', `
${kindSelectRowHTML({ id: 'lg-kind-group', value: 'tags', extra: [['tags', 'Tags']], why: LG_NA.kind })}   <!-- #344 — 8910 09 kindRow = 공용 select 줄 · 값 Tags · 통째 흐림(바꾸기 없음) -->
      <div class="prop-row">
        <span class="prop-label">${_dT ? 'Style' : '프리셋'}</span>
        <select class="prop-select" id="lg-style-select"${selectedItem ? '' : ` title="${_dT ? 'Click a tag to apply the style to it. Set its color in Fill after selecting it' : '태그를 눌러 고르면 그 태그에 바로 입힙니다 · 색은 태그를 고른 뒤 Fill 에서'}"`}>
          <optgroup label="${_dT ? 'Built-in' : '기본'}">${Object.keys(LABEL_BUILTIN_PRESETS).map((k) => `
            <option value="${k}">${k}</option>`).join('')}
          </optgroup>
          <option value="${TANGHULU}"${_tg ? ' selected' : ''}>${_dT ? 'Tanghulu' : '탕후루'}</option>${userPresets.length ? `
          <optgroup label="${_dT ? 'My presets' : '내 프리셋'}">${userPresets.map((p) => `
            <option value="${LABEL_USER_PREFIX}${escHtml(p.id)}">★ ${escHtml(p.name)}</option>`).join('')}
          </optgroup>` : ''}
        </select>
      </div>
${_tg ? `
      <div data-lg-tanghulu>   <!-- #233 탕후루 줄 = 고른 태그가 탕후루일 때만(다른 프리셋 = 없음) · 시안 label-tanghulu v2 -->
      ${layoutSlotNumberHTML({ id: 'lg-overlap-number', label: _dT ? 'Overlap' : '겹침', value: +selectedItem.dataset.tgOverlap || 0, min: -40, max: 0 })}
      ${layoutSlotNumberHTML({ id: 'lg-tilt-number', label: 'Tilt', value: +selectedItem.dataset.tgTilt || 0, min: -45, max: 45, unit: '°' })}
      ${layoutSlotNumberHTML({ id: 'lg-oval-number', label: 'Oval', value: +selectedItem.dataset.tgOval || 100, min: 50, max: 150, unit: '%' })}
      <div class="prop-row"><span class="prop-label">${_dT ? 'Split' : '나눔'}</span><div class="prop-align-group" id="lg-tg-split" role="group" aria-label="${_dT ? 'Split' : '나눔'}">${(_dT ? [['each', 'Per character'], ['whole', 'Whole']] : [['each', '글자마다'], ['whole', '통째']]).map(([v, t]) => `<button type="button" class="prop-align-btn${(selectedItem.dataset.tgSplit || 'each') === v ? ' active' : ''}" data-tg-split="${v}" aria-pressed="${(selectedItem.dataset.tgSplit || 'each') === v}">${t}</button>`).join('')}</div></div>
      </div>` : ''}
      <div class="prop-row">
        <button class="prop-action-btn primary" id="lg-apply-all-btn">${_dT ? 'Apply to all' : '전체 적용'}</button>
        <button class="prop-action-btn secondary" id="lg-preset-save-btn" title="${_dT ? "Save the selected tag's style (or the first tag's) as my preset" : '고른 태그(없으면 첫 태그)의 꼴을 내 프리셋으로 저장'}">${_dT ? 'Save current style' : '현재 꼴 저장'}</button>
      </div>
      <div class="prop-row" id="lg-preset-user-row" style="display:none">
        <button class="prop-action-btn secondary" id="lg-preset-overwrite-btn" title="${_dT ? 'Overwrite this preset with the current style' : '이 프리셋을 지금 꼴로 덮어쓴다'}">${_dT ? 'Overwrite' : '덮어쓰기'}</button>
        <button class="prop-action-btn secondary" id="lg-preset-rename-btn">${_dT ? 'Rename' : '이름 변경'}</button>
        <button class="prop-action-btn danger" id="lg-preset-delete-btn">${_dT ? 'Remove' : '삭제'}</button>
      </div>
      <div class="prop-row" id="lg-preset-name-row" style="display:none">
        <input type="text" class="prop-text" id="lg-preset-name-input" maxlength="40" placeholder="${_dT ? 'Preset name' : '프리셋 이름'}" aria-label="${_dT ? 'Preset name' : '프리셋 이름'}">
        <button class="prop-action-btn primary" id="lg-preset-name-ok" style="flex:0 0 52px;margin-top:0">${_dT ? 'OK' : '확인'}</button>
        <button class="prop-action-btn secondary" id="lg-preset-name-cancel" style="flex:0 0 52px;margin-top:0">${_dT ? 'Cancel' : '취소'}</button>
      </div>
      <div data-own="kind">${!selectedItem ? '' : layoutSizeRowHTML({ prefix: 'lg-item-h', one: { id: 'lg-item-height-number', label: _dT ? 'Tag height' : '태그 높이', icon: 'h', min: 0, max: 120, value: itemH } })}</div>
      <div class="prop-row">   <!-- ★C8 A(layout_v1.29 · 13077 · 12829) — 태그 줄 정렬 = 블럭 전용 칸 → Component Type 끝 · Layout «Alignment» 걷음 · data-align·배선 무변 -->
        <span class="prop-label">${_dT ? 'Align' : '정렬'}</span>
        <div class="prop-align-group">${alignBtn('text', 'left', { label: _dT ? 'Align left' : '왼쪽 정렬', title: _dT ? 'Align left' : '왼쪽 정렬', active: align === 'left', attrs: { 'data-align': 'left' } })}${alignBtn('text', 'center', { label: _dT ? 'Align center' : '가운데 정렬', title: _dT ? 'Align center' : '가운데 정렬', active: align === 'center', attrs: { 'data-align': 'center' } })}${alignBtn('text', 'right', { label: _dT ? 'Align right' : '오른쪽 정렬', title: _dT ? 'Align right' : '오른쪽 정렬', active: align === 'right', attrs: { 'data-align': 'right' } })}</div>   <!-- 표준 128 — 손짠 정렬 단추 셋 → 공용 alignBtn · 그림·data-align 그대로 -->
      </div>`),   /* ★C8b 09 — 태그 높이 둘 = 블럭에만 있는 칸 → Component(Kind · 06 태그 높이와 같은 길) · id·범위·배선 무변 */
      /* 표준 Position — 옛 absolute(서브섹션 안 · IAL 아님)일 때만 X/Y = style.left/top(부품 liveXY · id·배선 무변) · 회전 = 키 없음 → 흐림(C8b 09 · 8910 Rotation 줄) */
      sec('position', positionSectionHTML({ prefix: 'lg', rot: { p: 'lg', numberId: 'lg-rot-number' }, ...((isAbsolute && !floating) ? { posEl: null, xy: false, liveXY: { xId: 'lg-x-number', yId: 'lg-y-number', x: currentX, y: currentY } } : { posEl: block }) }), { headTools: positionHeadToolsHTML({ prefix: 'lg', ialId: 'lg-float-toggle', ialOn: floating, rotCan: false }) }),   // 234 IAL — 흐름에서도 절 + 머리 IAL 단추
      /* ★C8b 09 — Layout 묶음 = 04 꼴 Dimensions(W · H Hug · 사슬 막힘) → Padding → Gap(지디 — 자동배치 간격 = Layout) · W = 늘 보임(lg-width-number) · 옛 absolute 만 산 칸 · 흐름 = 흐림 + 까닭(13544 «숨기지 말 것») */
      sec('size', layoutSizeRowHTML({ prefix: 'lg', w: isAbsolute ? { id: 'lg-width-number', min: 40, max: 860, value: currentW } : { id: 'lg-width-number', value: currentW, max: 860, why: LG_NA.width }, h: { id: 'lg-height-number', auto: true }, std: true, dims: true }) + layoutSizeRowHTML({ prefix: 'lg-all-h', one: { id: 'lg-all-height-number', label: '전체 높이', icon: 'h', min: 0, max: 120, value: allItemH } }), { std: true }),   // 탭 이사(지디 갈림 판정 · f4 5d4171189): 전체 높이 = 표준 절 Size(Design) · 칸 꼴·id·배선 그대로
      sec('padding', layoutPadSlotHTML({ xId: 'lg-padx-number', yId: 'lg-pady-number', x: '', y: padMixed ? '' : padY, max: 60, xWhy: LG_NA.padX, mixed: padMixed, indivNA: LG_NA.padX })),   // ★C8b 09 — 상하 = 안의 태그 위·아래 패딩(전체 높이와 같은 키 · 다르면 Mixed) · 좌우 = 키 없음 흐림
      sec('layout', `
      ${layoutGapSlotHTML({ id: 'lg-gap-number', value: gap, max: 60 })}`),
      /* B1(dev) — 고른 태그가 «모양 변수»를 쓰면 모서리·색 대신 «변수 사용 중 · 끊기 · 바꾸기»(모양 = Appearance) · 색 칸은 끊어야 생긴다 */
      /* A4 Opacity(블럭 · 계약 window.readBlockOpacity) — ★C8b 09 표준 한 줄 [Opacity | Corner radius | ⧉](06 태그 꼴) · 태그 안 고름·변수 = 모서리 흐림 */
      sec('appearance', ((!selectedItem || boundName)
        ? appearanceSectionHTML({ prefix: 'lg', op: { value: window.readBlockOpacity?.(block) ?? 100 }, std366: true })
        : appearanceSectionHTML({ prefix: 'lg-item', op: { value: window.readBlockOpacity?.(block) ?? 100, id: 'lg-opacity' }, radius: { numberId: 'lg-item-radius-number', value: itemRadius, max: 50, corners: readCorners(selectedItem.dataset, 'radius', selectedItem.dataset.radius) }, std366: true })) + (!selectedItem ? '' : boundName ? `
      <div class="prop-row" id="lg-shape-bound" data-shape="${escHtml(boundName)}">
        <span class="prop-label" style="flex:1" title="좌측 Design System 의 라벨 모양 변수를 쓰는 중 — 값은 거기서 고친다">모양: 변수 <b>${escHtml(boundName)}</b> 사용 중</span>   <!-- 표준 128 — prop-hint → 보통 라벨 -->
        <button class="prop-btn" id="lg-shape-unlink" style="width:auto;padding:0 8px" title="지금 모양 그대로 이 칸에 박고 변수 연결을 끊는다(끊어야 색·모서리를 따로 고칠 수 있다)">끊기</button>
      </div>
      ${_shapeNames.length > 1 ? `<div class="prop-row"><span class="prop-label">바꾸기</span><select class="prop-select" id="lg-shape-switch">${_shapeOpts(boundName)}</select></div>` : ''}` : `
      ${_shapeNames.length ? `<div class="prop-row"><span class="prop-label">모양 변수</span><select class="prop-select" id="lg-shape-link"><option value="">연결 안 함</option>${_shapeOpts('')}</select></div>` : ''}`), { fold: 'open', headTools: appearanceHeadToolsHTML({ prefix: selectedItem ? 'lg-item' : 'lg' }) }),   // 표준 128 — 머리 = 늘(블럭 Opacity 는 안 골라도 있다)
      /* ★C8b 09 — Typography = 04 공용 빌더(키 없음 → 흐림 · 값 = 첫 태그가 그려진 꼴 보이기만) + Text alignment 흐림 줄 */
      sec('typography', buildTypographySectionHtml({ p: 'lg', bare: true, fontLabel: false, font: (_cs?.fontFamily || '').split(',')[0].replace(/["']/g, ''), weight: _cs?.fontWeight || '', size: parseInt(_cs?.fontSize) || '', lh: '', ls: '', showUnderline: true, showDots: true, showGlow: true }) + typoAlignOffRowHTML(LG_NA.typography), { std: true, fold: 'open' }),
      sec('fill', !selectedItem
        ? fillSectionHTML({ prefix: 'lg-fill', kind: fillKindOfCss(allBgGrad), removeWhy: '태그 배경은 지울 수 없어요 — 투명도 0 으로 숨기세요', colorHtml: colorFieldHTML({ idPrefix: 'lg-fill', hex: swatchHex(allBg, itemBg), alpha: parseAlphaFromColor(allBg), gradientCss: allBgGrad, empty: bgMixed, placeholder: bgMixed ? 'Mixed' : '' }) })   /* ★C8b 09(지디) — 고른 태그 없음 = 안의 태그 전부 배경(dataset.bg · 옛 키) · 다르면 Mixed */
        : boundName
        ? fillSectionHTML({ prefix: 'lg-fill', colorHtml: colorFieldHTML({ idPrefix: 'lg-fill', hex: itemBgGrad ? '#111111' : itemBg, alpha: itemBgAlpha }) })   /* 모양 변수 = 흐림 칸(아래 _lgDimNA) */
        : `
      ${fillSectionHTML({ prefix: 'lg-item-fill', kind: fillKindOfCss(itemBgGrad), removeWhy: '태그 배경은 지울 수 없어요 — 투명도 0 으로 숨기세요', colorHtml: colorFieldHTML({ idPrefix: 'lg-item-bg', hex: itemBgGrad ? '#111111' : itemBg, alpha: itemBgAlpha, gradientCss: itemBgGrad }) })}`, { std: true, ...(_dT ? { headTools: fillHeadToolsHTML({ prefix: _lgFillP, on: true, std: true, dstd: true }) } : {}) }),   // U403 text#3 — 깃발 켬 = 머리 [접기](A4 dstd · frame 5258b4fa5 꼴 · − 막힘 = 칠 늘 섬 → ＋ 0)
      /* 309 LABELGROUP-TAG-TEXT-COLOR-IN-FILL-01 — 태그 글자 = Fill 밖 Selection Colors(S14 공용 부품 · 칸·id·배선 그대로) */
      sec('selection', (!selectedItem || boundName) ? '' : selectionColorsSectionHTML([
        { label: '태그 글자', html: colorFieldHTML({ idPrefix: 'lg-item-color', hex: itemColor, alpha: itemColorAlpha }) },
      ])),
      sec('stroke', strokeSectionHTML({ prefix: 'lg-stroke', bodyId: 'lg-stroke-controls', color: swatchHex(strokeColor), alpha: parseAlphaFromColor(strokeColor), width: strokeW, mixed: strokeMixed, maxWidth: 20, align: 'inside', canAlign: false, alignWhy: LG_NA.strokeAlign, on: strokeOn }), { fold: 'open'   /* 현빈 13540 ⑨ 절 늘 펼침(cea896474 꼴 · 새 태그 묶음도) */, headTools: strokeHeadToolsHTML({ prefix: 'lg-stroke', on: strokeOn, fold: true }) }),   // ★C8b 09 — 안의 태그 style.border(프리셋·모양 변수와 같은 키)에 퍼뜨림 · 굵기 다르면 Mixed
      sec('effects', '', { headTools: fxAddOffHTML('lg', '태그 묶음은 붙일 효과가 없어요') }),
      sec('gif', animGifBtnHTML(), { id: 'lg-anim-section', fold: 'closed' }),   // ★C8b 09 — 04 GIF 절 꼴 · 태그 묶음 = 흐림(LG_NA.gif)
    ],
    panel: 'itext',   // ★C8b 09 — Layout 묶음 차례 = 아이콘글과 같은 Dimensions → Padding → 고유 줄(Gap) · 틀이 +std 붙임
  });
  /* ★C8b 09 — 키 없는 표준 칸 = 흐림 + 까닭 */
  _lgDimNA(propPanel, '[data-sec="typography"]', LG_NA.typography, ':not(#lg-size-number):not(#lg-font-weight)');   // #124 크기·굵기 = 산 칸
  _lgDimNA(propPanel, '[data-sec="gif"]', LG_NA.gif);
  /* P5 덧(현빈 UX 판 · G1 P5-1 · 지디 갈음 261228) — 09 태그 묶음 GIF 절 = 블럭이 못 함(LG_NA.gif · 늘 죽은 절) → 어드민·비어드민 모두 절째 숨김(머리 «Expand gif»+글만 남던 것) · 판정·늦은 refresh 기다림 0 */
  { const _gs = document.getElementById('lg-anim-section'); if (_gs) _gs.hidden = true; }
  _lgDimNA(propPanel, '.prop-rot-row', LG_NA.rot);
  if (selectedItem && boundName) _lgDimNA(propPanel, '[data-sec="fill"]', LG_NA.fillBound, _dT ? ':not(#lg-fill-toggle)' : '');   // U403 text#3 — 접기는 산 단추(흐림 0)
  if (_dT) wireFillToggle(_lgFillP);

  if (window.setRpIdBadge) window.setRpIdBadge(block.id || null);

  // 정렬
  /* [data-align] 만 — Position 절 떠 있는 정렬 6칸(data-float-align · 같은 .prop-align-btn)을 잡으면 그 단추가 태그 정렬까지 왼쪽으로 돌렸다 */
  propPanel.querySelectorAll('.prop-align-btn[data-align]').forEach(btn => {
    btn.addEventListener('click', () => {
      const a = btn.dataset.align;
      block.style.justifyContent = a === 'center' ? 'center' : a === 'right' ? 'flex-end' : 'flex-start';
      propPanel.querySelectorAll('.prop-align-btn[data-align]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  // 간격
  wireLayoutSection({ w: { numberId: 'lg-gap-number', max: 60, apply: (v) => { block.style.gap = v + 'px'; } } });

  // 전체 태그 높이 일괄 조절
  const setAllItemH = v => {
    const half = Math.round(v / 2);
    block.querySelectorAll('.label-item').forEach(item => {
      item.style.paddingTop    = half + 'px';
      item.style.paddingBottom = half + 'px';
    });
  };
  wireLayoutSection({ w: { numberId: 'lg-all-height-number', max: 120, apply: setAllItemH } });

  // ── 스타일 프리셋 드롭다운 (C17) ───────────────────────────────────
  const styleSelect = document.getElementById('lg-style-select');
  const applyAllBtn = document.getElementById('lg-apply-all-btn');

  // 드롭다운 변경 시 선택된 태그에만 즉시 적용
  styleSelect?.addEventListener('change', () => {
    if (!selectedItem) return;
    const wasTg = isTanghulu(selectedItem), toTg = styleSelect.value === TANGHULU;   // #233 — 탕후루 = 프리셋 select 갈래(색·테두리 프리셋 아님)
    if (toTg) enterTanghulu(selectedItem); else { clearTanghulu(selectedItem); _applyPresetToItem(selectedItem, styleSelect.value); }
    window.pushHistory?.();
    if (wasTg !== toTg) { window.showLabelGroupProperties(block, selectedItem); return; }   // 탕후루 줄 넷 = 보이기/숨기기(다시 그림)
    // 컬러 픽커 동기화
    const bgPicker2 = document.getElementById('lg-item-bg-color');
    const bgHex2    = document.getElementById('lg-item-bg-hex');
    const colorPicker2 = document.getElementById('lg-item-color-color');
    const colorHex2    = document.getElementById('lg-item-color-hex');
    const p = resolveLabelPreset(styleSelect.value);
    if (p) {
      const hex6 = (v) => (/^#[0-9a-f]{6}$/i.test(v) ? v : '#ffffff');   // rgba·transparent 는 색 칸이 못 받는다(옛 동작 그대로)
      const bgVal = hex6(p.bg), colorVal = hex6(p.color);
      if (bgPicker2) bgPicker2.value = bgVal;
      if (bgHex2)    bgHex2.value    = bgVal.replace('#','').toUpperCase();
      if (colorPicker2) colorPicker2.value = colorVal;
      if (colorHex2)    colorHex2.value    = colorVal.replace('#','').toUpperCase();
    }
  });

  // C18: 전체 적용 버튼 — 캔버스 전체 label-group-block의 모든 label-item에 적용
  applyAllBtn?.addEventListener('click', () => {
    const presetName = styleSelect?.value || 'Default';
    const canvas = document.getElementById('canvas') || document.querySelector('.canvas-area') || document.body;
    canvas.querySelectorAll('.label-group-block .label-item').forEach(item => {
      if (presetName === TANGHULU) enterTanghulu(item); else { clearTanghulu(item); _applyPresetToItem(item, presetName); }   // #233
    });
    // t3-01 내 프리셋은 블럭 꼴(모양·간격)까지 — 기본 4종엔 그 키가 없어 무동작
    const userStyle = presetName.startsWith(LABEL_USER_PREFIX) ? resolveLabelPreset(presetName) : null;
    if (userStyle) canvas.querySelectorAll('.label-group-block').forEach(b => applyLabelStyleToBlock(b, userStyle));
    window.pushHistory?.();
    // CSS 변수도 업데이트 (design-system 연동) — 기본 4종만(내 프리셋은 디자인 토큰을 안 바꾼다)
    const p = LABEL_BUILTIN_PRESETS[presetName];
    if (p && window.DesignSystem) {
      const tokens = {
        '--preset-label-bg':    p.bg === 'transparent' ? 'transparent' : p.bg,
        '--preset-label-color': p.color,
      };
      document.documentElement.style.setProperty('--preset-label-bg', tokens['--preset-label-bg']);
      document.documentElement.style.setProperty('--preset-label-color', tokens['--preset-label-color']);
    }
  });

  _wireLabelUserPresets(block, selectedItem, styleSelect);
  wireFloatToggle({ block, buttonId: 'lg-float-toggle', rerender: () => { showLabelGroupProperties(block, null); window.showHandlesFor?.(block); } });   // 234 IAL — ⛔아래 «항목 없음 return» 앞(블럭 전체 패널에서도 단추가 산다)
  wireFloatPosition({ block, xId: 'lg-x-number', yId: 'lg-y-number' });

  /* ★C8b 09 — Stroke · Padding 상하 = 안의 태그 전부(옛 키 그대로 · 이력 = change 한 칸) */
  let _strokeW = strokeOn ? (strokeMixed ? Math.max(..._sw) : strokeW) : 0;
  const _paintBorder = () => _items.forEach((it) => { _lgUnbindShape(it); it.style.border = _strokeW > 0 ? `${_strokeW}px solid ${strokeColor}` : 'none'; });
  wireStrokeSection({ prefix: 'lg-stroke', maxWidth: 20, alpha: parseAlphaFromColor(strokeColor), adapter: {
    width: (v) => { _strokeW = v; _paintBorder(); },
    color: (c) => { strokeColor = c; if (_strokeW > 0) _paintBorder(); },
    commit: () => { window.pushHistory?.(); window.scheduleAutoSave?.(); },
  } });
  /* ★C8b 09(지디) — Fill = 고른 태그 없을 때 안의 태그 전부(lg-item-bg 배선과 같은 키 · background + dataset.bg) */
  const _paintBg = (c) => _items.forEach((it) => { _lgUnbindShape(it); it.style.background = c; it.dataset.bg = c; renderTanghulu(it); });   // #233 네갭 — 탕후루 알 색(--lg-tg-bg)도 같이(탕후루 아니면 손 0)
  if (!selectedItem) wireColorField('lg-fill', {
    initialAlpha: parseAlphaFromColor(allBg),
    gradientValue: allBgGrad,
    onApply: (c) => { _paintBg(c); setFillKindName(document.getElementById('lg-fill-hex'), 'solid'); },
    onGradient: (css, commit) => { _paintBg(css); setFillKindName(document.getElementById('lg-fill-hex'), fillKindOfCss(css)); if (commit) window.pushHistory?.(); },
    onCommit: () => window.pushHistory?.(),
  });
  /* #124 TAG-GROUP-TYPO-SAVE-KEY-01 — 크기·굵기 = 안의 태그 전부 style.fontSize/fontWeight(저장 = 캔버스 HTML 그대로 · 옛 문서 = 키 없음 → CSS 값 · 열 때 고치기 0) */
  const _typoCommit = () => { window.pushHistory?.(); window.scheduleAutoSave?.(); };
  wireLayoutSection({ w: { numberId: 'lg-size-number', min: 8, max: 200, apply: (v) => _items.forEach((it) => { it.style.fontSize = v + 'px'; }) }, commit: _typoCommit });
  document.getElementById('lg-font-weight')?.addEventListener('change', (e) => { _items.forEach((it) => { it.style.fontWeight = e.target.value; }); _typoCommit(); });
  wireLayoutSection({ w: { numberId: 'lg-pady-number', max: 60, apply: (v) => _items.forEach((it) => { it.style.paddingTop = v + 'px'; it.style.paddingBottom = v + 'px'; }) } });

  wireAppearanceSection({ op: { numberId: 'lg-opacity', apply: (v) => window.setBlockOpacity?.(block, v), commit: () => { window.pushHistory?.(); window.scheduleAutoSave?.(); } } });   // A4 — ★태그 안 골라도 블럭 칸(아래 «태그 없으면 return» 앞)
  if (!selectedItem) return;

  /* #233 탕후루 줄 — 값 = 고른 태그 dataset · 그림 = renderTanghulu · 이력 = 칸 change 한 칸(push-after · 프리셋 고름과 같은 길) */
  if (isTanghulu(selectedItem)) {
    const tgSet = (k) => (v) => { selectedItem.dataset[k] = String(v); renderTanghulu(selectedItem); };
    const tgCommit = () => { window.pushHistory?.(); window.scheduleAutoSave?.(); };
    wireLayoutSection({ w: { numberId: 'lg-overlap-number', min: -40, max: 0, apply: tgSet('tgOverlap') }, commit: tgCommit });
    wireLayoutSection({ w: { numberId: 'lg-tilt-number', min: -45, max: 45, apply: tgSet('tgTilt') }, commit: tgCommit });
    wireLayoutSection({ w: { numberId: 'lg-oval-number', min: 50, max: 150, apply: tgSet('tgOval') }, commit: tgCommit });
    document.getElementById('lg-tg-split')?.addEventListener('click', (e) => {
      const b = e.target.closest('[data-tg-split]'); if (!b || selectedItem.dataset.tgSplit === b.dataset.tgSplit) return;
      selectedItem.dataset.tgSplit = b.dataset.tgSplit; renderTanghulu(selectedItem); tgCommit();
      window.showLabelGroupProperties(block, selectedItem);
    });
  }

  // 아이템 배경색
  wireColorField('lg-item-bg', {
    initialAlpha: itemBgAlpha,
    gradientValue: itemBgGrad,   // grad 2/5 — 재오픈 = 그라데이션 탭·스탑
    onApply: (c) => { selectedItem.style.background = c; selectedItem.dataset.bg = c; renderTanghulu(selectedItem); setFillKindName(document.getElementById('lg-item-bg-hex'), 'solid'); },   // #233 네갭 — 알 색
    onGradient: (css, commit) => {
      selectedItem.style.background = css; selectedItem.dataset.bg = css; renderTanghulu(selectedItem);   // background — backgroundColor 는 그라데이션을 버린다 · #233 네갭 — 알 색
      setFillKindName(document.getElementById('lg-item-bg-hex'), fillKindOfCss(css));
      if (commit) window.pushHistory?.();
    },
    onCommit: () => window.pushHistory?.(),
  });

  // 아이템 글자색
  wireColorField('lg-item-color', {
    initialAlpha: itemColorAlpha,
    onApply: (c) => { selectedItem.style.color = c; selectedItem.dataset.color = c; },
    onCommit: () => window.pushHistory?.(),
  });

  // 모서리
  if (selectedItem) wireAppearanceSection({ radius: { numberId: 'lg-item-radius-number', max: 50, apply: (v) => { selectedItem.style.borderRadius = v + 'px'; selectedItem.dataset.radius = v; },
    corners: { read: () => readCorners(selectedItem.dataset, 'radius', selectedItem.dataset.radius),
      keepSingle: () => /%$/.test(selectedItem.dataset.radius || ''),   // 원형(50%) = 끌 때 % 한 값 그대로(3회차 ③)
      apply: (a) => { writeCorners(selectedItem.dataset, 'radius', a); if (!a && /%$/.test(selectedItem.dataset.radius || '')) selectedItem.style.borderRadius = selectedItem.dataset.radius; else writeStyleCorners(selectedItem, a, parseInt(selectedItem.dataset.radius) || 0); } }, commit: () => window.pushHistory?.() } });   // 표준 Appearance A3(슬라이더 걷음 · 모양 변수에 묶이면 칸 없음 = 무동작)   // 모서리 따로(7-3) — 고른 태그

  // B1 — 모양 변수 끊기·바꾸기·연결 (변수 값은 좌측 Design System 에서 고친다)
  const _rebind = (name) => {
    if (name) window.LabelShape?.bindLabelItem(selectedItem, name, _shapes[name]);
    else if (boundName) window.LabelShape?.unbindLabelItem(selectedItem, _shapes[boundName]);
    window.pushHistory?.();
    window.scheduleAutoSave?.();
    showLabelGroupProperties(block, selectedItem);
  };
  document.getElementById('lg-shape-unlink')?.addEventListener('click', () => _rebind(null));
  document.getElementById('lg-shape-switch')?.addEventListener('change', (e) => _rebind(e.target.value));
  document.getElementById('lg-shape-link')?.addEventListener('change', (e) => { if (e.target.value) _rebind(e.target.value); });

  // 태그 높이 (상하 패딩으로 조절)
  const setItemH = v => {
    const half = Math.round(v / 2);
    selectedItem.style.paddingTop    = half + 'px';
    selectedItem.style.paddingBottom = half + 'px';
  };
  if (selectedItem) wireLayoutSection({ w: { numberId: 'lg-item-height-number', max: 120, apply: setItemH } });

  // 너비 / 위치 (서브섹션 내 absolute 전용)
  if (isAbsolute) {
    wireLayoutSection({ w: { numberId: 'lg-width-number', min: 40, max: 860, apply: (v) => { block.style.width = v + 'px'; } } });

    const xNum = floating ? null : document.getElementById('lg-x-number');   // 떠 있으면 아래 wireFloatPosition 이 잡는다
    const yNum = floating ? null : document.getElementById('lg-y-number');
    xNum?.addEventListener('input', () => { block.style.left = (parseInt(xNum.value) || 0) + 'px'; });
    xNum?.addEventListener('change', () => window.pushHistory?.());
    yNum?.addEventListener('input', () => { block.style.top  = (parseInt(yNum.value) || 0) + 'px'; });
    yNum?.addEventListener('change', () => window.pushHistory?.());
  }
}

/* ── t3-01 내 프리셋: 등록·덮어쓰기·이름 변경·삭제 ─────────────────────────
 * 문서 변경이 아니라 «앱 설정» 쓰기라 pushHistory 하지 않는다(⌘Z 대상 아님) · prompt()/confirm() 금지(렌더러 멈춤) — 인라인 이름 줄 · 삭제는 두 번 눌러 확인. */
function _wireLabelUserPresets(block, selectedItem, styleSelect) {
  const $ = (id) => document.getElementById(id);
  const userRow = $('lg-preset-user-row'), nameRow = $('lg-preset-name-row'), nameInput = $('lg-preset-name-input');
  const delBtn = $('lg-preset-delete-btn');
  if (!styleSelect || !userRow || !nameRow || !nameInput) return;
  /* #233 ◑(지디) — 기억한 프리셋이 고른 태그 꼴을 덮지 않게: 탕후루 태그 = 탕후루 · 보통 태그 = 기억값이 탕후루면 안 되살림(맨 앞 기본) */
  const _want = isTanghulu(selectedItem) ? TANGHULU : (_lgLastPreset === TANGHULU ? null : _lgLastPreset);
  if (_want && [...styleSelect.options].some((o) => o.value === _want)) styleSelect.value = _want;
  const curUserId = () => (styleSelect.value.startsWith(LABEL_USER_PREFIX) ? styleSelect.value.slice(LABEL_USER_PREFIX.length) : null);
  const syncUserRow = () => {
    userRow.style.display = curUserId() ? '' : 'none';
    if (delBtn) { delBtn.textContent = window.dstdApply?.FAMILY?.text ? 'Remove' : '삭제'; delBtn.dataset.armed = ''; }   // 머리 글(:139)과 같은 갈래 · 끔 = 옛 글
  };
  syncUserRow();
  styleSelect.addEventListener('change', () => { _lgLastPreset = styleSelect.value; syncUserRow(); });

  const source = () => selectedItem || block.querySelector('.label-item');
  const rerender = (keep) => { _lgLastPreset = keep; window.showLabelGroupProperties(block, selectedItem); };
  const failToast = () => window.showToast?.('프리셋을 저장하지 못했습니다(저장소 쓰기 실패)');
  let mode = null;   // 'add' | 'rename'
  const openName = (m, value) => { mode = m; nameRow.style.display = ''; nameInput.value = value; nameInput.focus(); nameInput.select(); };
  const closeName = () => { mode = null; nameRow.style.display = 'none'; };
  const submit = () => {
    const name = nameInput.value.trim();
    if (!name) { window.showToast?.('이름을 입력하세요'); nameInput.focus(); return; }
    if (mode === 'add') {
      const it = source();
      if (!it) { window.showToast?.('태그가 없어 저장할 꼴이 없습니다'); return; }
      const p = addLabelUserPreset(name, readLabelStyle(it, block));
      if (!p) { failToast(); return; }
      window.showToast?.(`내 프리셋 «${p.name}» 저장`);
      rerender(LABEL_USER_PREFIX + p.id);
    } else if (mode === 'rename') {
      const id = curUserId();
      if (!id || !updateLabelUserPreset(id, { name })) { failToast(); return; }
      rerender(LABEL_USER_PREFIX + id);
    }
  };
  $('lg-preset-save-btn')?.addEventListener('click', () => openName('add', ''));
  $('lg-preset-rename-btn')?.addEventListener('click', () => {
    const id = curUserId();
    const cur = listLabelUserPresets().find((p) => p.id === id);
    if (cur) openName('rename', cur.name);
  });
  $('lg-preset-name-ok')?.addEventListener('click', submit);
  $('lg-preset-name-cancel')?.addEventListener('click', closeName);
  nameInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); submit(); }
    else if (e.key === 'Escape') { e.preventDefault(); closeName(); }
    e.stopPropagation();   // 이름 치는 동안 캔버스 단축키(⌫ 삭제 등)가 안 먹게
  });
  $('lg-preset-overwrite-btn')?.addEventListener('click', () => {
    const id = curUserId(); const it = source();
    if (!id || !it) return;
    if (!updateLabelUserPreset(id, { style: readLabelStyle(it, block) })) { failToast(); return; }
    window.showToast?.('내 프리셋을 지금 꼴로 덮어썼습니다');
  });
  delBtn?.addEventListener('click', () => {
    const id = curUserId();
    if (!id) return;
    if (delBtn.dataset.armed !== '1') { delBtn.dataset.armed = '1'; delBtn.textContent = window.dstdApply?.FAMILY?.text ? 'Remove?' : '삭제?'; return; }
    if (!removeLabelUserPreset(id)) { failToast(); return; }
    rerender('Default');
  });
}

window.showLabelGroupProperties = showLabelGroupProperties;
