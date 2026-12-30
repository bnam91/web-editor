/* prop-radial.js — 방사형 에셋 블럭 패널 (프로토 · 1012t1 → 1013t2A3 V4 반원).
 * 쓰기는 전부 «dataset → renderRadialBlock → (칸 구성이 바뀌면) 패널 재오픈 → pushHistory» 다(push-after · 슬라이더는 input 에 적용하고 change 에 히스토리).
 * 한도·기본값은 radial-block.js 의 RADIAL_LIMITS · RADIAL_DEFAULTS 한 표에서 온다 — 여기 리터럴로 다시 적지 않는다.
 * showRadialProperties(block, idx): idx 가 정수면 그 칸을 고른 상태로 연다(−1 = 칸 선택 없음).
 *   캔버스 클릭 길(block-drag.js 공용 루프)은 둘째 인자로 그리드 주소(대개 undefined)를 넘긴다 ⇒ 수가 아니면 블럭이 mousedown 때 적어 둔 `_rdlLastHit` 을 읽는다.
 * 칸 그림은 «샘플 키» 또는 붙여넣은 SVG(소독본)다(파일창 없음).
 * 「선택한 항목」 절: 라벨 글 · 아이콘(샘플 · 없음 · SVG 붙여넣기) · 각도(비우면 자동) · 라벨 간격(dx, dy) · 자동 배치로 되돌리기.
 *   캔버스 끌기(radial-block.js)가 끝나면 이 패널을 그 항목으로 다시 열어 숫자가 끈 값과 같아진다. */
import { propPanel } from '../globals.js';
import { colorFieldHTML, wireColorField, parseAlphaFromColor } from './color-picker.js';
import { strokeSectionHTML, wireStrokeSection, STROKE_STYLES_SVG, STROKE_POP_WHY } from './_stroke-section.js';
import { fillSectionHTML, fillHeadToolsHTML, wireFillSection, fillLast, fillHiddenOf, setFillHiddenKey } from './_fill-section.js';
import { readLook, writeLook } from '../stroke-look.js';
import { blockHeaderHTML, escHtml as _esc, stdFold } from './_helpers.js';
import { renderPanel, sec, compTabInScope } from './_panel-frame.js';
import { buildTypographySectionHtml } from './_typo-section.js';   // 표준 Typography 절(시트 221) — 크기칸 + 굵기 select(400·700 · 저장 bold/normal)
import { wireFloatToggle, wireFloatPosition, posElOf, isFloat } from '../overlay-float.js';   // 234 IAL 모든 블럭(현빈 00:57 · prop-cert 꼴)
import { positionSectionHTML, positionHeadToolsHTML } from './_position-section.js';   // 표준 Position 절(시트 222) — 234 IAL 머리 = positionHeadToolsHTML ialId(prop-cert 꼴)
import {
  radialStateOf, radialSetCount, RADIAL_LIMITS, RADIAL_DEFAULTS, RADIAL_ARC_PRESET, RADIAL_LOOK_KEYS,
  radialNormDeg, radialAutoDegs, radialItemIsManual, radialResetPlacement,
  radialSanitizeSvg, radialCenterKeys, radialCenterSvg, radialCenterLabel, RADIAL_ICON_SVG_MAX, radialSetCenterSel, radialNoteOpen,
} from '../blocks/radial-block.js';
import { appearanceSectionHTML, appearanceHeadToolsHTML, wireAppearanceSection } from './_appearance-section.js';   // 표준 Appearance(A3)
/* 모서리 따로(7-3) — js/corner-radii.js 는 index.html 이 한 번 싣는다(window.cornerRadii) · 여기선 늦게 부름(단위 하네스 사본엔 없어도 옛 한 값 그대로) */
const readCorners = (...a) => globalThis.cornerRadii?.readCorners(...a) ?? null;
const writeCorners = (...a) => globalThis.cornerRadii?.writeCorners(...a);
const cornersRedraw = (w, a) => globalThis.cornerRadii?.cornersRedraw(w, a) ?? true;
import { layoutPadSlotHTML, layoutPadExcludeClipHTML, layoutSlotNumberHTML, wireLayoutSection } from './_layout-section.js';   // 표준 Layout L3·L4

const L = RADIAL_LIMITS;

const _ICON = `          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <circle cx="8" cy="2.5" r="1.5"/><circle cx="12.8" cy="5.25" r="1.5"/><circle cx="12.8" cy="10.75" r="1.5"/>
            <circle cx="8" cy="13.5" r="1.5"/><circle cx="3.2" cy="10.75" r="1.5"/><circle cx="3.2" cy="5.25" r="1.5"/>
          </svg>`;

const _LINE_OPTS = [['none', '없음'], ['orbit', '궤도 (원)'], ['outline', '외곽선 (다각형)'], ['spoke', '중심선 (바큇살)']];
const _LABEL_OPTS = [['outside', '바깥'], ['below', '아래'], ['inside', '안'], ['none', '없음']];
const _CENTER_OPTS = [['none', '없음'], ['image', '이미지'], ['text', '텍스트']];
const _EN = () => !!window.dstdApply?.FAMILY?.shape;   // 켬만 영어(카탈로그 @lbl 낱말 · f3 Planner 14ab3515 A) · 끔 = 옛 한글 바이트
const _CENTER_EN = [['none', 'None'], ['image', 'Image'], ['text', 'Text']];
const _LINE_EN = [['none', 'None'], ['orbit', 'Orbit (circle)'], ['outline', 'Outline (polygon)'], ['spoke', 'Spokes']];   // 대성 답 ans-common-words 0fe56568
const _LABEL_EN = [['outside', 'Outside'], ['below', 'Below'], ['inside', 'Inside'], ['none', 'None']];
const _SAMPLE_EN = { leaf: 'Leaf', drop: 'Water drop', molecule: 'Molecule', pill: 'Pill', shield: 'Shield', moon: 'Moon', bottle: 'Bottle', sun: 'Sun' };   // 대성 WORDS ed99caa2 끝 덧(graph-radial.js:38 와 같은 낱말) · 없는 키 = 옛 이름
const _sampleTitle = (k, ko) => (_EN() && _SAMPLE_EN[k]) || ko;
const _POLY_EN = { 3: 'Triangle', 4: 'Square', 5: 'Pentagon', 6: 'Hexagon', 7: 'Heptagon', 8: 'Octagon' };   // @lbl-none · image · text(값 무변 · wireType 은 _CENTER_OPTS 값만 씀)

let _lastBlock = null;

/* 모양(원 ↔ 호)마다 따로 기억하는 «모습»(마커 · 라벨 자리 · 가운데 · 선 모양 · 라벨 크기/간격/폭) — dataset 에 JSON 으로 둔다.
 * 호의 기본 모습(점 + 글)이 원으로 돌아갈 때 따라가지 않고, 원의 모습(그림 칸 · 가운데)이 호로 올 때 따라오지 않는다. */
const _lookOf = (d) => JSON.stringify(Object.fromEntries(RADIAL_LOOK_KEYS.filter((k) => d[k] !== undefined).map((k) => [k, d[k]])));
function _applyLook(d, src) {
  let o = src;
  if (typeof src === 'string') { try { o = JSON.parse(src); } catch (_) { o = null; } }
  if (!o || typeof o !== 'object') return false;
  RADIAL_LOOK_KEYS.forEach((k) => { if (typeof o[k] === 'string' || typeof o[k] === 'number') d[k] = String(o[k]); });
  return true;
}

/** 스와치가 보여 줄 hex — prop-quote._swatchHex 와 같은 규칙. */
function _swatchHex(v, dflt) {
  const s = String(v || '').trim();
  const m6 = s.match(/#([0-9a-fA-F]{6})\b/);
  if (m6) return '#' + m6[1].toLowerCase();
  const m3 = s.match(/#([0-9a-fA-F]{3})\b/);
  if (m3) return '#' + m3[1].toLowerCase().split('').map((ch) => ch + ch).join('');
  const rgb = s.match(/rgba?\(([^)]+)\)/i);
  if (rgb) {
    const p = rgb[1].split(',').map((x) => parseInt(x, 10));
    const to = (n) => Math.max(0, Math.min(255, n | 0)).toString(16).padStart(2, '0');
    return '#' + to(p[0]) + to(p[1]) + to(p[2]);
  }
  return dflt;
}

/** 슬라이더＋숫자 한 쌍. */
/* ★t4-08 (2026-10-25) — ★호 모드 ★각도가 ★«처음» 값인가.
   ★★「처음」의 ★한 자리 = `RADIAL_ARC_PRESET`(radial-block.js:65) → `RADIAL_ARC_GEOM.HALF`
     (js/radial-arc-geom.js:39 · `{ startDeg: -90, endDeg: 90, … }`)
   ⛔이 파일 머리말 규율 그대로 — ★여기에 그 수를 ★리터럴로 ★다시 적지 ★않는다.
   ★잠그는 자 = tests/dom/t4-08-radial-arc-angle-reset (★A3 가 ★리터럴 0 을 ★단언한다)
   ★★⛔`disabled` 를 ★쓰지 ★않는다(261025 실측) — ★`rdl-reset-all` 은 ★항목을 ★끌면 ★`reopen()` 이
     ★돌아 ★다시 그려지지만, ★★각도는 ★숫자칸이라 ★그 길을 ★안 지난다 ⇒ ★`disabled` 가 ★★굳는다
     (★실측 : `endDeg` 는 ★30 으로 바뀌었는데 ★버튼이 ★꺼진 채 남아 ★클릭이 ★타임아웃).
   ⇒ ★★언제나 ★누를 수 있게 두고, ★이미 ★처음 값이면 ★핸들러가 ★★아무 일도 ★안 한다
     (★「★조용히 ★아무 일 없음」 = ★먹통이 아니라 ★해당 없음) — ★원문 「★초기화 버튼을 ★옆에
     넣어주면 좋을 듯해」에도 ★그 편이 ★맞다. */
const _ARC_ANGLE_KEYS = ['startDeg', 'endDeg'];
function _arcAnglesAtStart(st) {
  return _ARC_ANGLE_KEYS.every((k) => Number(st[k]) === Number(RADIAL_ARC_PRESET[k]));
}
/* 표준 Layout 블럭 슬롯 숫자(L4) — 옛 _pairRow 의 숫자 칸 id(${id}-number)·범위·step 그대로 · 슬라이더 없음 · 라벨 끌기(-number-scrub) */
const _slotNum = (id, label, val, lim) => layoutSlotNumberHTML({ id: `${id}-number`, label: _esc(label), value: val, min: lim.min, max: lim.max, step: lim.step || 1 });
function _numRow(id, label, val, lim, step = 1) {
  return `
      <div class="prop-row">
        <span class="prop-label">${_esc(label)}</span>
        <input type="number" class="prop-number" id="${id}" min="${lim.min}" max="${lim.max}" step="${step}" value="${val}">
      </div>`;
}
function _colorRow(prefix, label, val, dflt) {
  return `
      <div class="prop-row">
        <span class="prop-label">${_esc(label)}</span>
        ${colorFieldHTML({ idPrefix: prefix, hex: _swatchHex(val, dflt), alpha: parseAlphaFromColor(val) })}
      </div>`;
}
function _typeRow(label, idPrefix, opts, cur) {
  return `
      <div class="prop-row">
        <span class="prop-label">${_esc(label)}</span>
        <div class="prop-type-group" style="flex:1;margin-bottom:0">
          ${opts.map(([v, t]) => `<button class="prop-type-btn${cur === v ? ' active' : ''}" id="${idPrefix}-${v}" data-val="${v}">${_esc(t)}</button>`).join('')}
        </div>
      </div>`;
}
/** 115 — Kind 절 변형 고르기 = 라벨 + 드롭다운(시안 20 · FigCraft) · 배선은 wireType 가 select 면 change 로 받는다 */
function _selRow(label, id, opts, cur) {
  return `
      <div class="prop-row">
        <span class="prop-label">${_esc(label)}</span>
        <select class="prop-select" id="${id}">${opts.map(([v, t]) => `<option value="${v}"${cur === v ? ' selected' : ''}>${_esc(t)}</option>`).join('')}</select>
      </div>`;
}
/** 샘플 그림 스와치 줄 — withClear 면 맨 앞에 「비우기」(data-sample=""). */
function _samplesHTML(id, cur, withClear) {
  const S = window.RADIAL_SAMPLES;
  return `
      <div class="prop-row">
        <div class="rdl-samples" id="${id}">
          ${withClear ? `<button class="rdl-sample-btn${cur ? '' : ' active'}" data-sample="" title="${_EN() ? 'Clear image' : '그림 비우기'}">✕</button>` : ''}
          ${S.KEYS.map((k) => `<button class="rdl-sample-btn${cur === k ? ' active' : ''}" data-sample="${k}" title="${_esc(_sampleTitle(k, S.label(k)))}">${S.svg(k)}</button>`).join('')}
        </div>
      </div>`;
}

function _markCell(block, sel) {
  block.querySelectorAll('.rdl-item').forEach((el) => {
    el.classList.toggle('rdl-cell-selected', Number(el.dataset.rdlIdx) === sel);
  });
}

export function showRadialProperties(block, idx) {
  if (!block || !propPanel) return;
  const G = window.RADIAL_GEOM, S = window.RADIAL_SAMPLES;
  radialNoteOpen(block, idx);   // R1 — 캔버스 클릭 길이면 그리드 걸쇠를 걸고, 그 밖의 길이면 푼다(radial-block.js 머리 주석)

  // 다른 블럭으로 넘어오면 앞 블럭의 칸 선택을 지운다.
  if (_lastBlock && _lastBlock !== block) { _lastBlock._rdlSel = -1; _markCell(_lastBlock, -1); radialSetCenterSel(_lastBlock, false); }
  _lastBlock = block;

  const st = radialStateOf(block);
  let sel = Number.isInteger(idx) ? idx : (Number.isInteger(block._rdlLastHit) ? block._rdlLastHit : -1);
  block._rdlLastHit = undefined;
  if (sel < 0 || sel >= st.count) sel = -1;
  block._rdlSel = sel;
  _markCell(block, sel);
  /* t4-04b 가운데 고름 — 캔버스에서 «가운데를 눌러» 열린 길(칸 번호 없이 · mousedown 이 적은 표식)일 때만 선다. 그 밖의 길은 전부 푼다(낡은 선택 막기). */
  radialSetCenterSel(block, sel < 0 && !Number.isInteger(idx) && block._rdlLastCenterHit === true);
  block._rdlLastCenterHit = undefined;

  const isPoly = st.shape === 'poly', isArc = st.shape === 'arc', isDot = st.marker === 'dot';
  const lineOpts = _EN() ? (isArc ? [['none', 'None'], ['orbit', 'Arc'], ['spoke', 'Spokes']] : _LINE_EN) : isArc ? [['none', '없음'], ['orbit', '호'], ['spoke', '중심선 (바큇살)']] : _LINE_OPTS;
  const lineCur = (isArc && st.line === 'outline') ? 'orbit' : st.line;
  const selItem = sel >= 0 ? st.items[sel] : null;
  const anyManual = st.items.some(radialItemIsManual);
  const autoDeg = sel >= 0 ? Math.round(radialAutoDegs(st)[sel] * 10) / 10 : 0;

  /* ★t7-01 「패딩 제외」 — 배너2 패널(js/props/prop-banner02.js _bn2CanFullBleed)과 같은 판정:
     ⛔뚫을 수 없는 자리(자르는 프레임 안 등)에선 토글을 안 보인다(켜도 아무 일 없는 스위치는 「고장」으로 읽힌다). 이미 켜져 있으면 보인다. */
  const _rdlCanFB = block.dataset.fullBleed === 'true' || (window.effectiveSectionPadX?.(block) || 0) > 0;
  /* U5 — 옛 Shape·Layout·Asset·Center·Label·「선택한 항목」 → 틀 절. 모양·마커 = Type · 고른 항목 = Content · 칸/점/아이콘 크기 = Size ·
     반지름·각도·원 중심 = Layout · 좌우 패딩·패딩 제외 = Padding · 칸 모서리·자르기 = Appearance · 라벨 크기·굵기 = Typography ·
     색 전부 = Fill · 연결선 = Stroke · 가운데·라벨 자리 = special(Center · Label).
     힌트는 패널당 ≤2(게이트) — 설명 글은 그 컨트롤의 title 로 옮겼다. 남는 힌트 = 배경 투명 안내 · SVG 거부 사유(그때만). */
  const _f6 = compTabInScope(block), _fd = _f6 ? { fold: 'open' } : {}, _ud = stdFold(block);   // ⑥ F6-c — 묶음 깃발(COMP_TAB_FAMILY.f6) 켬 = 표준 절 꼴(머리 공용 접기 · Appearance 한 줄 · 부위 색 = Component) · 끔 = 옛 바이트
  renderPanel(block, {
    panel: 'padBeforeLayout',
    header: blockHeaderHTML({
      icon: _ICON,
      name: block.dataset.layerName,
      defaultName: 'Radial Block',
      crumb: window.getBlockBreadcrumb ? window.getBlockBreadcrumb(block) : '',
      id: block.id,
    }),
    sections: [
      sec('kind', `
      <div class="prop-row">
        <span class="prop-label">모양</span>
        <select class="prop-select" id="rdl-shape">${(_EN() ? [['circle', 'Circle'], ['arc', 'Arc'], ...[3, 4, 5, 6, 7, 8].map((n) => [String(n), _POLY_EN[n]])] : [['circle', '원'], ['arc', '호'], ...[3, 4, 5, 6, 7, 8].map((n) => [String(n), `${n}각`])]).map(([v, t]) => `<option value="${v}"${(isPoly ? String(st.count) : st.shape) === v ? ' selected' : ''}>${t}</option>`).join('')}</select>
      </div>
      <div class="prop-row"${isPoly ? ' title="다각형은 항목 수가 꼭짓점 수로 고정됩니다 — 위에서 각 수를 고르세요."' : ''}>
        <span class="prop-label">항목 수</span>
        <button class="prop-count-btn" id="rdl-count-minus"${isPoly ? ' disabled' : ''}>−</button>
        <span class="prop-count-val" id="rdl-count-val">${st.count}</span>
        <button class="prop-count-btn" id="rdl-count-plus"${isPoly ? ' disabled' : ''}>+</button>
      </div>
      <button class="prop-btn-full" id="rdl-reset-all" style="margin-top:6px"${_EN() ? (anyManual ? ' title="Reset all items to auto layout"' : ' disabled title="No items moved by hand — drag an item to turn this on"') : anyManual ? '' : ' disabled title="손으로 옮긴 항목이 없어요 — 항목을 끌어 옮기면 켜져요"'}>${_EN() ? 'Reset all' : '전체 자동 배치로 되돌리기'}</button>
      ${_selRow('마커', 'rdl-marker', (_EN() ? [['cell', 'Image cell'], ['dot', 'Dot']] : [['cell', '그림 칸'], ['dot', '점']]), st.marker)}
      ${isDot ? '' : _selRow('칸 모양', 'rdl-cellshape', (_EN() ? [['circle', 'Circle'], ['round', 'Rounded square']] : [['circle', '원'], ['round', '둥근사각']]), st.cellShape)}`),
      sec('content', selItem ? `
    <div id="rdl-item-section">
      <div class="prop-row" id="rdl-item-which" title="${_EN() ? 'Drag on the canvas to move the item along the arc. To move only its label, Alt-drag or use the blue handle next to the label' : '캔버스에서 끌면 호(원)를 따라 움직입니다. 라벨만 옮기려면 Alt+끌기 또는 라벨 옆 파란 손잡이를 끄세요.'}">
        <span class="prop-label">${_EN() ? 'Item' : '항목'}</span><span class="prop-value-text">${sel + 1}</span>
      </div>
      <div class="prop-row">
        <span class="prop-label">${_EN() ? 'Label' : '라벨'}</span>
        <textarea class="prop-textarea" id="rdl-item-label" rows="3" style="flex:1;min-width:0" title="${_EN() ? 'Line breaks are kept. Wrap text in **double asterisks** to make it bold' : '줄바꿈 그대로 여러 줄이 됩니다. **굵게** 처럼 별표 둘로 감싸면 그 부분만 굵어집니다.'}">${_esc(selItem.label)}</textarea>
      </div>
      <div class="prop-row">
        <span class="prop-label">각도</span>
        <input type="text" inputmode="decimal" class="prop-input" id="rdl-item-deg" value="${selItem.deg !== undefined ? selItem.deg : ''}" placeholder="${_EN() ? 'Auto' : '자동'} ${autoDeg}" title="${_EN() ? '−180 to 180 · empty = auto' : '−180~180 · 비우면 자동 배치'}" style="flex:1;min-width:0">
      </div>
      <div class="prop-row">
        <span class="prop-label">${_EN() ? 'Gap' : '라벨 간격'}</span>
        <input type="number" class="prop-number" id="rdl-item-dx" min="${L.labelDx.min}" max="${L.labelDx.max}" step="1" value="${selItem.labelDx || 0}" title="${_EN() ? 'Horizontal (dx)' : '가로(dx)'}">
        <input type="number" class="prop-number" id="rdl-item-dy" min="${L.labelDy.min}" max="${L.labelDy.max}" step="1" value="${selItem.labelDy || 0}" title="${_EN() ? 'Vertical (dy)' : '세로(dy)'}">
      </div>
      <button class="prop-btn-full" id="rdl-item-reset"${radialItemIsManual(selItem) ? '' : ' disabled'}>${_EN() ? 'Reset this item to auto layout' : '이 항목 자동 배치로 되돌리기'}</button>
      <div class="prop-row" title="${_EN() ? 'Choose a sample' : '샘플 고르기'}"><span class="prop-label">${_EN() ? (isDot ? 'Icon' : 'Cell image') : (isDot ? '아이콘' : '칸 그림')}</span>${selItem.svg ? `<span class="prop-value-text">${_EN() ? 'Pasted SVG' : '붙여넣은 SVG'}</span>` : ''}</div>
      ${_samplesHTML('rdl-item-samples', selItem.svg ? '\u0000' : selItem.img, true)}
      <div class="prop-row">
        <textarea class="prop-textarea" id="rdl-item-svg" rows="3" style="flex:1;min-width:0;font-family:monospace" maxlength="${RADIAL_ICON_SVG_MAX * 4}" placeholder="${_EN() ? 'Paste &lt;svg …&gt; code' : '&lt;svg …&gt; 코드를 붙여 넣으세요'}" title="${_EN() ? 'SVG is sanitized: scripts, event attributes and external URLs are removed. currentColor follows the label color' : 'SVG 는 소독해서 넣습니다(스크립트 · 이벤트 속성 · 외부 주소는 걸러집니다). currentColor 를 쓰면 라벨 색을 따릅니다.'}">${_esc(selItem.svg || '')}</textarea>
      </div>
      <button class="prop-btn-full" id="rdl-item-svg-apply">${_EN() ? 'Apply SVG' : 'SVG 적용'}</button>
      <div id="rdl-item-svg-msg" role="status"></div>
    </div>` : '', _ud),   // U403 F6 — Component 머리 끝 접기(section-component-46 end-slot-fold · Center·Label 같음)
      /* ★표준 Layout L4(현빈 261124 L-4 · 시안 #mkp-layoutstd «블럭 슬롯(점·칸·반지름)») — 슬라이더 걷음 → 블럭 슬롯 숫자 + 라벨 끌기 · 숫자 칸 id(${id}-number)·키·범위·step 무변 */
      sec('size', isDot ? `
      ${_slotNum('rdl-dot', _EN() ? 'Dot size' : '점 크기', st.dotSize, L.dotSize)}
      ${_slotNum('rdl-icon', _EN() ? 'Icon size' : '아이콘', st.iconSize, L.iconSize).replace('data-slot="number"', `data-slot="number" title="${_EN() ? "With dot markers, each item's sample image shows as an icon above its label" : '점 마커에서는 항목의 샘플 그림이 라벨 위 아이콘으로 섭니다.'}"`)}` : `
      ${_slotNum('rdl-cell', _EN() ? 'Cell size' : '칸 크기', st.cellSize, L.cellSize)}`),
      sec('layout', `
      ${/* data-own: 원 배치의 반지름(항목이 도는 원) — 모서리 radius 가 아니라 Layout */ _slotNum('rdl-radius', _EN() ? 'Radius' : '반지름', st.radius, L.radius).replace('data-slot="number"', 'data-slot="number" data-own="layout"')}
      ${_slotNum('rdl-start', _EN() ? 'Start angle' : '시작 각도', st.startDeg, L.startDeg)}
      ${isArc ? `
      ${_slotNum('rdl-end', '끝 각도', st.endDeg, L.endDeg)}
      ${_slotNum('rdl-cx', '원 중심 X', st.centerX, L.centerX)}
      <button class="prop-btn-full" id="rdl-angle-reset" style="margin-top:4px">각도 처음으로 되돌리기</button>
` : ''}`),
      sec('padding', `
      ${layoutPadSlotHTML({ xId: 'rdl-padx-number', x: st.padX, min: L.padX.min, max: L.padX.max })}
      ${layoutPadExcludeClipHTML({   /* C8 A(13320 · layout_v1.7) — 패딩 슬롯 → 패딩 제외 → Clip 차례 · 공용 체크 줄 · id·키 무변 */
        exclude: _rdlCanFB ? { id: 'rdl-fullbleed-toggle', checked: block.dataset.fullBleed === 'true' } : null,
        clip: isDot ? null : { id: 'rdl-clip-toggle', checked: window.clipsContent?.(block) !== false } })}`),   // ★327(지디·탑 261201) — 내용 자르기 = Padding 절 맨 아래 «Clip content» · 키 clipContent 그대로 · 칸 마커만(옛 그대로)   // 표준 Layout L3 패딩 슬롯(좌우만 · 슬라이더 걷음 · id·키·범위 무변 · step = 배선 snap)
      sec('appearance', `
      ${appearanceSectionHTML({ prefix: 'rdl', std366: _f6, op: { value: window.readBlockOpacity?.(block) ?? 100 }, radius: !isDot && st.cellShape === 'round' ? { numberId: 'rdl-cellradius-number', value: st.cellRadius, min: L.cellRadius.min, max: L.cellRadius.max, corners: readCorners(block.dataset, 'cellRadius', st.cellRadius) } : null })}   <!-- ★표준 Appearance A3(현빈 261124 · 시안 #mkp-appstd) — 옛 슬라이더 걷음 · 숫자 칸 id·키·범위 무변 -->
`, { ..._fd, headTools: appearanceHeadToolsHTML({ prefix: 'rdl' }) }),   // A4 — 점 마커도 Opacity(절이 늘 선다 · 모서리·자르기는 칸 마커만 · 옛 그대로)
      sec('typography', st.labelPos === 'none' ? '' : `
      <span class="prop-field-label">${_EN() ? 'Label' : '라벨'}</span>${/* A4(지디 261128 · g4#8) — 부위 라벨(graph «라벨/숫자» · step «제목/설명» 꼴) · 부품·id·키 무변 */ ''}${buildTypographySectionHtml({
        p: 'rdl-typo', bare: true, size: st.labelSize, sizeMin: L.labelSize.min, sizeMax: L.labelSize.max,
        weight: st.labelWeight === 'normal' ? '400' : '700',   // 위험 칸 R-1 GO(현빈 02:01) — 읽기 normal↔400 · bold↔700 · 저장은 옛 글자 그대로
        showFont: false, showWeight: true, showStyleGroup: false,
        showLetterSpacing: false, showLineHeight: false, showHighlight: false,
        omitHidden: true,   // 크기칸 #rdl-typo-size-number(옛 rdl-labelsize 쌍 · 부품 계약) · 저장 키 labelSize 그대로
      })}`, _fd),
      sec('fill', `
      ${fillSectionHTML({ prefix: 'rdl-fill', std: _f6, hiddenWhy: '', hidden: fillHiddenOf(block), on: !!st.bg && st.bg !== 'transparent', colorHtml: colorFieldHTML({ idPrefix: 'rdl-bg', hex: _swatchHex(st.bg || '#ffffff', '#ffffff'), alpha: parseAlphaFromColor(st.bg || '#ffffff') }) })}
      ${isDot ? _colorRow('rdl-dotcolor', _EN() ? 'Dot color' : '점 색', st.dotColor, RADIAL_DEFAULTS.dotColor) : _colorRow('rdl-cellfill', _EN() ? 'Cell fill' : '칸 채움', st.cellFill, RADIAL_DEFAULTS.cellFill)}
      ${st.centerMode === 'text' ? `
      ${/* 블럭 배경 꼴 — 가운데 기본값만 'transparent' 라 먼저 '' 로 바꿔 같은 빈 값 표시(#ffffff)에 닿게 한다 */ _colorRow('rdl-center-bg', _EN() ? 'Center background' : '가운데 배경', (st.centerBg === 'transparent' ? '' : st.centerBg) || '#ffffff', '#ffffff')}
      ${_colorRow('rdl-center-color', _EN() ? 'Center text' : '가운데 글자', st.centerColor, RADIAL_DEFAULTS.centerColor)}` : ''}
      ${st.labelPos === 'none' ? '' : _colorRow('rdl-labelcolor', _EN() ? 'Label color' : '라벨 색', st.labelColor, RADIAL_DEFAULTS.labelColor)}`, { headTools: fillHeadToolsHTML({ prefix: 'rdl-fill', std: _f6, on: !!st.bg && st.bg !== 'transparent' }) }),   // 표준 Fill F2-3 — 블럭 배경 = 표준 줄(없음 = bg '' = 옛 «배경 지우기 (투명)» 단추 값 · 옛 기본) · 점 색·칸 채움·가운데·라벨 = 부위 색 그대로
      /* ★표준 Stroke 부품(현빈 261123 · 8910 strokestd2 15) — 연결선 select = 표준 «위» 슬롯 · ★켬/끔 정본(지디 261123: none = 표준 몸 숨김 · 머리 ＋/− 안 그림 = 두 손잡이 금지)
         굵기 = 0.5 걸음 · 하한 0.5 유지(radial-block.js:79) · 위치 = 가운데 막힘(SVG path stroke = 경계 가운데 · radial-block.js:883 실측) · 옛 «선 모양»·«선 연장°» = 아래 슬롯 · 옛 id 지킴 */
      sec('stroke', `
      <div class="ui-stroke-slot" data-slot="above" data-slot-kind="radial-connector">
      <div class="prop-row">
        <span class="prop-label">연결선</span>
        <select class="prop-select" id="rdl-line-select">
          ${lineOpts.map(([v, t]) => `<option value="${v}"${lineCur === v ? ' selected' : ''}>${t}</option>`).join('')}
        </select>
      </div>
      </div>${strokeSectionHTML({ prefix: 'rdl-stroke', color: _swatchHex(st.lineColor, RADIAL_DEFAULTS.lineColor), alpha: parseAlphaFromColor(st.lineColor), width: st.lineWidth,
        maxWidth: L.lineWidth.max, minWidth: L.lineWidth.min, step: L.lineWidth.step, align: 'center', canAlign: false, alignWhy: _EN() ? 'Position (inside · center · outside) — coming soon · center for now' : '위치(안쪽·가운데·바깥) — 곧 지원 · 지금은 가운데',
        on: st.line !== 'none', bodyId: 'rdl-stroke-body', widthId: 'rdl-line-width', colorId: 'rdl-line',
        pop: _rdlPop(block, isArc, st.line),   // 단계 3-2: 팝오버 산다(옛 id rdl-line-style · 쓰기 = adapter.look 한 길)
        slotsBelow: isArc && lineCur === 'orbit' ? `<div class="ui-stroke-slot" data-slot="below" data-slot-kind="radial-line-extend">${_numRow('rdl-lineext-number', '선 연장°', st.lineExtend, L.lineExtend)}</div>` : '' })}`, _fd),   // F6-c 196 — 머리 = 접기만(＋/− 없음 · 켬/끔 = 연결선 select 그대로)
      sec('special', `
      ${_typeRow(_EN() ? 'Center' : '가운데', 'rdl-center', _EN() ? _CENTER_EN : _CENTER_OPTS, st.centerMode)}
      ${st.centerMode === 'none' ? '' : _slotNum('rdl-center', _EN() ? 'Size' : '크기', st.centerSize, L.centerSize)}
      ${st.centerMode === 'none' ? '' : _slotNum('rdl-centerdx', _EN() ? 'Center X' : '가로 밀기', st.centerDx, L.centerDx)}
      ${st.centerMode === 'image' ? `
      ${_typeRow(_EN() ? 'Clip' : '자르기', 'rdl-centerclip', (_EN() ? [['circle', 'Circle'], ['none', 'None (square)']] : [['circle', '원형'], ['none', '없음 (네모)']]), st.centerClip)}
      <div class="prop-row" title="${_EN() ? 'Choose a sample image' : '샘플 그림 고르기'}">
        <div class="rdl-samples" id="rdl-center-samples">
          ${radialCenterKeys().map((k) => `<button class="rdl-sample-btn${st.centerImg === k ? ' active' : ''}${S.has(k) ? '' : ' rdl-sample-btn--plain'}" data-sample="${k}" title="${_esc(_sampleTitle(k, radialCenterLabel(k)))}">${radialCenterSvg(k)}</button>`).join('')}
        </div>
      </div>` : ''}`, { ..._ud, title: 'Center' }),
      sec('special', `
      ${_typeRow(_EN() ? 'Position' : '위치', 'rdl-label', _EN() ? _LABEL_EN : _LABEL_OPTS, st.labelPos)}
      ${st.labelPos === 'none' || st.labelPos === 'inside' ? '' : _numRow('rdl-labelgap-number', '간격', st.labelGap, L.labelGap)}
      ${st.labelPos === 'outside' ? _numRow('rdl-labelwidth-number', _EN() ? 'Max width' : '최대 폭', st.labelWidth, L.labelWidth) : ''}`, { ..._ud, title: 'Label' }),
      sec('position', positionSectionHTML({ prefix: 'rdl', flowAlign6: compTabInScope(block), posEl: posElOf(block) }), { headTools: positionHeadToolsHTML({ prefix: 'rdl', ialId: 'rdl-float-toggle', ialOn: isFloat(posElOf(block)), rotCan: false }) }),   // 234 IAL — 표준 Position 절(dev 꼴) + IAL 단추
    ],
  });

  if (window.setRpIdBadge) window.setRpIdBadge(block.id || null);
  wireFloatToggle({ block: block, buttonId: 'rdl-float-toggle', rerender: () => { showRadialProperties(block, block._rdlSel ?? -1); window.showHandlesFor?.(block); } });   // 234 IAL
  wireFloatPosition({ block: block, xId: 'rdl-x-number', yId: 'rdl-y-number' });

  const $ = (id) => document.getElementById(id);
  const rerender = () => window.renderRadialBlock?.(block);
  /* push-after — 쓰고 그린 «뒤»에 한 번. */
  const commit = () => { window.pushHistory?.(); window.scheduleAutoSave?.(); };
  const reopen = (i) => showRadialProperties(block, Number.isInteger(i) ? i : (block._rdlSel ?? -1));
  /* ★t7-01 패딩 제외 — 켜기는 renderRadialBlock 맨 앞의 applyBlockFullBleed 가 «매 렌더» 씌운다 ⇒ 여기선 표식만 세우고 다시 그린다.
     ★끄기는 «흔적 지우기»가 먼저(배너2·프레임과 같은 규약 — 안 지우면 calc 폭·음수 마진이 남은 채 굳는다). 이력 = 이 패널의 push-after. */
  $('rdl-fullbleed-toggle')?.addEventListener('change', (e) => {
    if (e.target.checked) block.dataset.fullBleed = 'true';
    else { delete block.dataset.fullBleed; window.clearBlockFullBleed?.(block); }
    rerender(); commit();
  });
  /* Q11(현빈 261112) «내용 자르기» — 값 = 블럭 dataset.clipContent(프레임·에셋과 같은 이름) · 기본값과 같으면 키를 지운다(옛 바이트) · 그리기는 렌더러.
     이력은 이 패널 규약(push-after commit · 바로 위 패딩 제외와 같은 꼴). */
  $('rdl-clip-toggle')?.addEventListener('change', (e) => {
    if (e.target.checked === window.CLIP_DEFAULTS?.radial) delete block.dataset.clipContent;
    else block.dataset.clipContent = e.target.checked ? 'true' : 'false';
    rerender(); commit();
  });
  const setItems = (items) => { block.dataset.items = JSON.stringify(items); };
  const curItems = () => radialStateOf(block).items;

  // ── 슬라이더 + 숫자 «쌍» ──
  /* 표준 Layout — 옛 wireNum(슬라이더 쌍) 자리 · 같은 쓰기(snap → clamp → dataset → rerender) · 부품 배선(input = 범위 안이면 바로 · change = 잘라 + commit 한 번 · 빈 칸 = 되돌림 · 라벨 끌기) */
  const wireLay = (numberId, key) => {
    const lim = L[key], stp = lim.step || 1;
    const snap = (v) => Math.round(Math.round(v / stp) * stp * 100) / 100;
    wireLayoutSection({ commit, w: { numberId, min: lim.min, max: lim.max, step: stp,
      apply: (v) => { const x = G.clamp(snap(v), lim.min, lim.max, RADIAL_DEFAULTS[key]); block.dataset[key] = String(x); rerender(); },
      read: () => Number(radialStateOf(block)[key]) } });
  };
  const wireOnlyNum = (id, key) => {
    const n = $(id);
    if (!n) return;
    const lim = L[key];
    n.addEventListener('change', () => {
      const stp = lim.step || 1;
      const x = G.clamp(Math.round(parseFloat(n.value) / stp) * stp, lim.min, lim.max, RADIAL_DEFAULTS[key]);
      block.dataset[key] = String(x); n.value = x;
      rerender(); commit();
    });
  };
  const wireColor = (prefix, key) => {
    if (!$(`${prefix}-color`)) return;
    wireColorField(prefix, {
      initialAlpha: parseAlphaFromColor(block.dataset[key] || RADIAL_DEFAULTS[key]),
      onApply: (c) => { block.dataset[key] = c; rerender(); },
      onCommit: commit,
    });
  };
  const wireType = (idPrefix, opts, key) => {
    const sel = $(idPrefix);
    if (sel?.tagName === 'SELECT') {
      sel.addEventListener('change', () => {
        if (block.dataset[key] === sel.value) return;
        block.dataset[key] = sel.value;
        rerender(); reopen(); commit();
      });
      return;
    }
    opts.forEach(([v]) => {
      $(`${idPrefix}-${v}`)?.addEventListener('click', () => {
        if (block.dataset[key] === v) return;
        block.dataset[key] = v;
        rerender(); reopen(); commit();
      });
    });
  };

  // ── Shape ──
  $('rdl-shape')?.addEventListener('change', (e) => {   // 115 — 원·호·3~8각 = 드롭다운 하나(키 shape·count 무변)
    const v = e.target.value;
    const d = block.dataset;
    const was = radialStateOf(block).shape;
    if (v === 'circle' || v === 'arc') {
      if (was === v) return;
      d.shape = v;
      if (v === 'arc') {
        // 호로 처음 바꾸면 «반원 · 점 + 글»(RADIAL_ARC_PRESET — 시작 −90° · 끝 90° · 원 중심 X 0% · 선 연장 0)로 시작한다. 한 번 쓴 값은 다음에 그대로 돌아온다.
        d.circleLook = _lookOf(d);
        if (d.arcSeen !== '1') {
          ['endDeg', 'centerX', 'lineExtend'].forEach((k) => { d[k] = String(RADIAL_ARC_PRESET[k]); });
          _applyLook(d, RADIAL_ARC_PRESET);
          d.arcSeen = '1';
        } else _applyLook(d, d.arcLook);
        d.startDeg = String(d.arcStart ?? RADIAL_ARC_PRESET.startDeg);
        if (d.line === 'outline') d.line = 'orbit';
      } else if (d.line === 'outline') d.line = 'orbit';
    } else {
      const n = parseInt(v, 10);
      if (was === 'poly' && Number(d.count) === n) return;
      d.shape = 'poly';
      radialSetCount(block, n);
      if (was !== 'poly' && d.line === 'orbit') d.line = 'outline';
    }
    if (was === 'arc' && d.shape !== 'arc') {
      d.arcStart = d.startDeg; d.startDeg = String(RADIAL_DEFAULTS.startDeg);
      // 호의 모습을 기억하고 원의 모습으로 돌아간다(기억이 없으면 = 호로 태어난 블럭이면 원의 기본 모습)
      d.arcLook = _lookOf(d);
      if (!_applyLook(d, d.circleLook)) _applyLook(d, RADIAL_DEFAULTS);
    }
    radialSetCount(block, d.count);
    rerender(); reopen(); commit();
  });
  const stepCount = (delta) => {
    if (block.dataset.shape === 'poly') return;
    const before = radialStateOf(block).count;
    const after = radialSetCount(block, before + delta);
    if (after === before) return;
    rerender(); reopen(); commit();
  };
  $('rdl-count-minus')?.addEventListener('click', () => stepCount(-1));
  $('rdl-count-plus')?.addEventListener('click', () => stepCount(1));

  // ── Layout ──
  wireLay('rdl-radius-number', 'radius');
  wireLay('rdl-padx-number', 'padX');   /* ★t4-07 좌우 패딩 — 다른 슬라이더와 같은 쌍 · push-after */
  wireLay('rdl-start-number', 'startDeg');
  wireLay('rdl-end-number', 'endDeg');
  wireLay('rdl-cx-number', 'centerX');
  wireOnlyNum('rdl-lineext-number', 'lineExtend');
  $('rdl-line-select')?.addEventListener('change', (e) => {
    block.dataset.line = e.target.value;
    rerender(); reopen(); commit();
  });
  /* «선 모양»(rdl-line-style) = ⫶ 팝오버 «스타일» — 쓰기는 아래 wireStrokeSection 의 adapter.look 한 길(단계 3-2 · 이중 쓰기·이력 두 칸 0) */
  /* 표준 Stroke 부품 배선 — 어댑터 = 옛 wireOnlyNum('rdl-line-width')·wireColor('rdl-line') 의 쓰기 그대로 · 머리 없음(켬/끔 = 연결선 select) */
  wireStrokeSection({ prefix: 'rdl-stroke', alpha: parseAlphaFromColor(block.dataset.lineColor || RADIAL_DEFAULTS.lineColor), widthId: 'rdl-line-width', colorId: 'rdl-line',
    maxWidth: L.lineWidth.max, minWidth: L.lineWidth.min, step: L.lineWidth.step,
    adapter: { color: (c) => { block.dataset.lineColor = c; rerender(); }, width: (v) => { block.dataset.lineWidth = String(v); rerender(); },
      look: (part) => { _rdlWriteLook(block, isArc, { ..._rdlLook(block, isArc), ...part }); rerender(); }, commit } });
  if ($('rdl-bg-color')) {
    wireColorField('rdl-bg', {
      initialAlpha: block.dataset.bg ? parseAlphaFromColor(block.dataset.bg) : 100,
      onApply: (c) => { block.dataset.bg = c; rerender(); },
      onCommit: () => { commit(); },
    });
  }
  /* 표준 Fill F2-3 — − = bg ''(옛 «배경 지우기 (투명)» 단추가 쓰던 값 그대로 · 단추·힌트는 표준 «칠 없음» 줄로) · ＋ = 지난 색 · 없으면 #FFFFFF(옛 빈 값 표시) */
  wireFillSection({ prefix: 'rdl-fill', adapter: {
    hide: (on) => { setFillHiddenKey(block, on); rerender(); },   // F6-2 숨김 — 키만 바꾸고 다시 그림(렌더러가 키를 보고 칠 안 함)
    none: () => { fillLast.set(block.id, block.dataset.bg); block.dataset.bg = ''; rerender(); reopen(); },
    add: () => { block.dataset.bg = fillLast.get(block.id, '#ffffff'); rerender(); reopen(); },
    commit } });

  // ── Asset ──
  wireType('rdl-marker', [['cell'], ['dot']], 'marker');
  wireLay('rdl-dot-number', 'dotSize');
  wireColor('rdl-dotcolor', 'dotColor');
  wireLay('rdl-icon-number', 'iconSize');
  wireLay('rdl-cell-number', 'cellSize');
  wireType('rdl-cellshape', [['circle'], ['round']], 'cellShape');
  wireAppearanceSection({ radius: { numberId: 'rdl-cellradius-number', min: L.cellRadius.min, max: L.cellRadius.max, apply: (v) => { block.dataset.cellRadius = String(v); rerender(); }, commit,
    corners: { read: () => readCorners(block.dataset, 'cellRadius', block.dataset.cellRadius), apply: (a) => { const w = readCorners(block.dataset, 'cellRadius'); writeCorners(block.dataset, 'cellRadius', a); if (cornersRedraw(w, a)) rerender(); } } },   /* 모서리 따로(7-3) */
    op: { numberId: 'rdl-opacity', apply: (v) => window.setBlockOpacity?.(block, v), commit } });   // A4 Opacity — 계약(갈래 E) 없으면 그리기 0   // 표준 Appearance A3(옛 wireOnlyNum · 둥근 칸일 때만 칸)
  wireColor('rdl-cellfill', 'cellFill');

  // ── Center ──
  wireType('rdl-center', _CENTER_OPTS, 'centerMode');
  wireLay('rdl-center-number', 'centerSize');     /* std128-W4 — Center 도 표준 슬롯 숫자(옛 _pairRow 슬라이더 걷음 · 키·범위·step 무변) */
  wireLay('rdl-centerdx-number', 'centerDx');
  wireType('rdl-centerclip', [['circle'], ['none']], 'centerClip');
  if ($('rdl-center-bg-color')) {
    const cb = block.dataset.centerBg;
    wireColorField('rdl-center-bg', {
      initialAlpha: cb && cb !== 'transparent' ? parseAlphaFromColor(cb) : 100,
      onApply: (c) => { block.dataset.centerBg = c; rerender(); },
      onCommit: commit,
    });
  }
  wireColor('rdl-center-color', 'centerColor');
  $('rdl-center-samples')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-sample]');
    if (!btn || !radialCenterKeys().includes(btn.dataset.sample)) return;
    block.dataset.centerImg = btn.dataset.sample;
    rerender(); reopen(); commit();
  });

  // ── Label ──
  wireType('rdl-label', _LABEL_OPTS, 'labelPos');
  wireOnlyNum('rdl-typo-size-number', 'labelSize');
  wireColor('rdl-labelcolor', 'labelColor');
  wireOnlyNum('rdl-labelgap-number', 'labelGap');
  wireOnlyNum('rdl-labelwidth-number', 'labelWidth');
  const wSel = $('rdl-typo-font-weight');   // 그리기는 bold/normal 둘뿐(radial-block.js:440) ⇒ 400·700 밖 값은 뺀다
  if (wSel) {
    [...wSel.options].forEach((o) => { if (o.value !== '400' && o.value !== '700') o.remove(); });
    wSel.addEventListener('change', () => {
      const v = wSel.value === '400' ? 'normal' : 'bold';
      if (block.dataset.labelWeight === v) return;
      block.dataset.labelWeight = v;
      rerender(); reopen(); commit();
    });
  }

  // ── 전체 자동 배치로 되돌리기(Shape 절 · t4-03 에서 Data 절을 걷으며 옮김) ──
  $('rdl-reset-all')?.addEventListener('click', () => {
    if (!radialResetPlacement(block)) return;
    rerender(); reopen(); commit();
  });

  /* ★t4-08 — ★각도만 ★처음으로. ★원문 : 「★어디가 처음인지 ★-90, 90이란 숫자를 모르면
     되돌리는데 시간이 좀 걸려. ★초기화 버튼을 ★옆에 넣어주면 좋을 듯해」
     ⇒ ★★`RADIAL_ARC_PRESET` 에서 ★파생한다(⛔리터럴 금지) · ★`rdl-reset-all`(항목 배치)과 ★별 칸이다. */
  $('rdl-angle-reset')?.addEventListener('click', () => {
    const d = block.dataset;
    let changed = false;
    for (const k of _ARC_ANGLE_KEYS) {
      const want = String(RADIAL_ARC_PRESET[k]);
      if (d[k] !== want) { d[k] = want; changed = true; }
    }
    if (!changed) return;
    rerender(); reopen(); commit();
  });

  // ── 선택한 항목 ──
  const one = $('rdl-item-label');
  one?.addEventListener('input', () => {
    const items = curItems();
    if (!items[sel]) return;
    items[sel].label = one.value;
    setItems(items); rerender();
  });
  one?.addEventListener('change', commit);
  $('rdl-item-samples')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-sample]');
    if (!btn) return;
    const key = btn.dataset.sample;
    if (key !== '' && !S.has(key)) return;
    const items = curItems();
    if (!items[sel]) return;
    items[sel].img = key;
    delete items[sel].svg;   // 샘플(또는 없음)을 고르면 붙여넣은 SVG 는 걷는다
    setItems(items);
    rerender(); reopen(); commit();
  });
  // SVG 붙여넣기 — 소독을 지난 것만 저장한다. 못 지나면 dataset 을 안 건드리고 까닭을 적는다.
  const svgTa = $('rdl-item-svg'), svgMsg = $('rdl-item-svg-msg');
  const _SVG_ERR = { NOT_SVG: 'SVG 코드가 아닙니다.', TOO_LARGE: 'SVG 가 너무 큽니다.', EMPTY: '그릴 도형이 없습니다(허용되지 않는 요소만 있었습니다).', NO_SIZE: 'viewBox 또는 width·height 가 필요합니다.', TOO_COMPLEX: 'use 참조가 너무 복잡합니다.', NO_SANITIZER: '소독 함수를 찾지 못했습니다.' };
  const applySvg = () => {
    if (!svgTa) return;
    const raw = svgTa.value.trim();
    const items = curItems();
    if (!items[sel]) return;
    if (!raw) {
      if (items[sel].svg === undefined) return;
      delete items[sel].svg;
    } else {
      if (raw === items[sel].svg) return;
      const r = radialSanitizeSvg(raw);
      if (!r.ok) { if (svgMsg) { svgMsg.className = 'prop-hint'; svgMsg.textContent = `넣지 못했습니다 — ${_SVG_ERR[r.code] || r.code}`; svgMsg.dataset.err = r.code; } return; }
      items[sel].svg = r.svg;
    }
    setItems(items);
    rerender(); reopen(); commit();
  };
  $('rdl-item-svg-apply')?.addEventListener('click', applySvg);
  svgTa?.addEventListener('change', applySvg);

  // 각도(비우면 자동) · 라벨 간격 · 되돌리기
  const degIn = $('rdl-item-deg');
  degIn?.addEventListener('change', () => {
    const items = curItems();
    if (!items[sel]) return;
    const v = degIn.value.trim();
    if (v === '' || !Number.isFinite(parseFloat(v))) delete items[sel].deg;
    else items[sel].deg = radialNormDeg(parseFloat(v));
    setItems(items);
    rerender(); reopen(); commit();
  });
  const wireOff = (id, key) => {
    const el = $(id);
    el?.addEventListener('change', () => {
      const items = curItems();
      if (!items[sel]) return;
      const x = Math.round(G.clamp(parseFloat(el.value), L[key].min, L[key].max, 0));
      if (x === 0) delete items[sel][key]; else items[sel][key] = x;
      setItems(items);
      rerender(); reopen(); commit();
    });
  };
  wireOff('rdl-item-dx', 'labelDx');
  wireOff('rdl-item-dy', 'labelDy');
  $('rdl-item-reset')?.addEventListener('click', () => {
    if (!radialResetPlacement(block, sel)) return;
    rerender(); reopen(); commit();
  });
}

window.showRadialProperties = showRadialProperties;

/* ══ 단계 3-2 — 래디얼 연결선 «Stroke 설정» ═══════════════════════════════════════
 * 스타일 키 = 옛 lineStyle(solid/dashed · 기본 dashed) 그대로 · «사용자» = dashed + strokeDashLen/GapLen(둘 다 있을 때) · 점선 파생 = 3w·3w(radial-block _paintRadial 옛 식)
 * 끝 기본 = 호 butt(RADIAL_ARC_LINECAP) · 그 밖 round · 꼭짓점 = «외곽선(다각형)»만 꼭짓점이 있다(궤도 = 원 · 바큇살 = 따로 선 토막) */
function _rdlLook(block, isArc) {
  const ds = block.dataset, st = radialStateOf(block), w = st.lineWidth;   // 렌더러(_paintRadial)가 읽는 바로 그 정규화 값(호 프리셋 기본 solid 등)
  const ls = st.lineStyle === 'solid' ? 'solid' : 'dashed';
  const custom = ls === 'dashed' && ds.strokeDashLen != null && ds.strokeGapLen != null;
  const base = readLook(ds, { cap: isArc ? 'none' : 'round' });
  return { ...base, style: ls === 'solid' ? 'solid' : (custom ? 'custom' : 'dashed'), dash: custom ? Number(ds.strokeDashLen) : 3 * w, gap: custom ? Number(ds.strokeGapLen) : 3 * w };
}
function _rdlWriteLook(block, isArc, next) {
  const ds = block.dataset;
  ds.lineStyle = next.style === 'solid' ? 'solid' : 'dashed';
  writeLook(ds, { ...next, style: 'solid' }, { cap: isArc ? 'none' : 'round' });   // 끝·꼭짓점·Miter 만(스타일 키는 lineStyle — strokeStyle/길이 키는 여기서 지움)
  if (next.style === 'custom') { ds.strokeDashLen = String(Math.max(0, Number(next.dash) || 0)); ds.strokeGapLen = String(Math.max(0, Number(next.gap) || 0)); }
}
function _rdlPop(block, isArc, line) {
  return { styles: [...STROKE_STYLES_SVG, ['custom', 'Custom']], style: _rdlLook(block, isArc).style, styleId: 'rdl-line-style',
    live: { dash: true, cap: true, join: line === 'outline' }, look: _rdlLook(block, isArc), joinWhy: STROKE_POP_WHY.noCorner };
}
