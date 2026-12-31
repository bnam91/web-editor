/* ── Coupon 블록 프로퍼티 패널 — 쿠폰 모양 + ★고른 칸 하나 ────────────────────
   ★현빈 지시(2026-10-07): 「우측 패널은 ★캔버스에서 ★고른 칸만 열린다」
     ⛔다섯을 ★다 펼치지 않는다. 캔버스에서 글자를 누르면 ★그 칸이 열리고,
       ★같은 것을 또 누르면 ★닫힌다(시안 :1385 setSel 의 토글과 ★같은 꼴).
     ★아무 칸도 안 골랐으면 «칸 목록»만 보인다 — 어느 칸이 있는지는 보이고, ★펼쳐지지는 않는다.

   ★prop-modal.js 의 관례를 그대로 쓴다: colorFieldHTML/wireColorField · 슬라이더+숫자 «쌍» ·
     blockHeaderHTML · setRpIdBadge · ★dataset 에 쓰고 rerender() · pushHistory 는 ★push-after.
   ⛔슬롯 DOM 에 인라인으로 박지 마라 — renderCouponBlock 이 innerHTML 을 통째로 새로 만든다
     (prop-modal.js 의 그 경고와 ★같은 자리).

   ★min/max 는 ★리터럴로 쓰지 않는다 — coupon-block.js 의 COUPON_LIMITS 한 표에서 온다.
   ★칸 다섯의 이름·기본값도 ★COUPON_SLOTS 한 명부에서 온다. ⛔여기서 다시 적지 않는다.

   ★히스토리 — ⛔이 파일은 `update*Block` 이라는 이름을 ★안 부른다(그런 이름이 없다).
     값을 dataset 에 쓰고 renderCouponBlock 으로 다시 그린 ★뒤에 pushHistory 를 한 번 한다
     (push-after · prop-laurel.js:293 「★쓰기 «뒤»에」와 같은 까닭).
     ⇒ 한 제스처 = 한 칸. model-update-history 래퍼를 ★안 탄다.
*/
import { propPanel } from '../globals.js';
import { positionSectionHTML, positionHeadToolsHTML } from './_position-section.js';   // C8 13073 P1 — 표준 Position 공용(몸·머리)
import { colorFieldHTML, wireColorField, parseAlphaFromColor } from './color-picker.js';
import { fillSectionHTML, fillHeadToolsHTML, wireFillSection, fillLast, fillHiddenOf, setFillHiddenKey } from './_fill-section.js';
/* ★HTML 이스케이프는 ★정본 하나다 — ⛔제 사본을 만들지 마라
   (tests/unit/name-axes-to-markup X9 가 사본 수를 센다). */
import { blockHeaderHTML, escHtml as _esc, disclosureChevronHtml, checkHTML, RESET_ICON_SVG } from './_helpers.js';
import { wireFloatToggle, wireFloatPosition, isFloat } from '../overlay-float.js';   // 234 IAL — 공용 꼴(prop-cert 와 같은 길)
import { renderPanel, sec, compTabInScope } from './_panel-frame.js';
import {
  COUPON_SLOTS, COUPON_SLOT_KEYS, COUPON_DEFAULTS, COUPON_LIMITS, clampCoupon,
  _dsKey, _slotOf, _cpnBoxH, couponStubHasRoom,
} from '../blocks/coupon-block.js';
/* ★프리셋 칩은 ★«HTML 문자열을 돌려주는 순수 함수» 하나로 온다 — ⛔여기서 수·이름·글을 적지 않는다.
   ★그 함수의 정본·명부 = js/blocks/coupon-presets.js (★칩이 명부를 읽는가 = unit C-P2·C-P3). */
import { couponPresetChipsHTML, couponPresetOf, CPN_PRESET_KEYS } from '../blocks/coupon-presets.js';
import { appearanceSectionHTML, appearanceHeadToolsHTML, wireAppearanceSection } from './_appearance-section.js';   // 표준 Appearance(A2)
/* 모서리 따로(7-3) — js/corner-radii.js 는 index.html 이 한 번 싣는다(window.cornerRadii) · 여기선 늦게 부름(단위 하네스 사본엔 없어도 옛 한 값 그대로) */
const readCorners = (...a) => globalThis.cornerRadii?.readCorners(...a) ?? null;
const writeCorners = (...a) => globalThis.cornerRadii?.writeCorners(...a);
const cornersRedraw = (w, a) => globalThis.cornerRadii?.cornersRedraw(w, a) ?? true;

import { layoutSizeRowHTML, wireLayoutSection } from './_layout-section.js';   // 표준 Layout(C2)

const L = COUPON_LIMITS;

/* ── G1 std6 40(대성 인계 std6-handover-261230 · 지디 판 ①③) — 깃발 켬(FAMILY.card)일 때만 영어 이름·고르개·한 덩이 목록 · 끔 = 아래 옛 꼴 그대로(바이트 0) ── */
const _std6 = () => !!globalThis.dstdApply?.FAMILY?.card;
const _SLOT_EN = { top: 'Top line', num: 'Big number', unit: 'Unit', bot: 'Bottom line', stub: 'Stub/header text' };
const _PRESET_EN = { leisure: 'Perforated', jetix: 'Split', coupon32: 'Layered shadow', npay: 'Compact', sake: 'Dark header' };
/* 켬 = 프리셋 고르개 하나 + ↺(end-slot-reset 꼴 · prop-simple-card.js:446 · 지금 고른 것 다시 입힘) · 칩·안내 줄 안 그림 · 아무것도 못 짚으면 첫 줄 «Custom»(고를 수 없음 · ↻ 막힘) */
function _presetSelectHTML(block) {
  const cur = couponPresetOf(block);
  const opts = (cur ? '' : '<option value="" selected disabled>Custom</option>') + CPN_PRESET_KEYS.map((k) => `<option value="${_esc(k)}"${k === cur ? ' selected' : ''}>${_esc(_PRESET_EN[k] || k)}</option>`).join('');
  return `
      <div class="prop-row">
        <span class="prop-label">Preset</span>
        <select class="prop-select" id="cpn-preset" title="Switches to one of ${CPN_PRESET_KEYS.length} layouts. Width stays the same." style="flex:1;min-width:0">${opts}</select>
        <button type="button" class="prop-icon-btn" data-part="end-slot" id="cpn-preset-reapply" title="Reapply preset" aria-label="Reapply preset"${cur ? '' : ' aria-disabled="true"'}>${RESET_ICON_SVG}</button>
      </div>`;
}

/** 스와치가 보여 줄 hex — prop-modal._swatchHex 와 같은 규칙(변수·rgba 를 hex 로 풀어 보여 준다). */
function _swatchHex(v, dflt) {
  const s = String(v || '').trim();
  const m6 = s.match(/#([0-9a-fA-F]{6})\b/);
  if (m6) return '#' + m6[1].toLowerCase();
  const m3 = s.match(/#([0-9a-fA-F]{3})\b/);
  if (m3) return '#' + m3[1].toLowerCase().split('').map(ch => ch + ch).join('');
  const rgb = s.match(/rgba?\(([^)]+)\)/i);
  if (rgb) {
    const p = rgb[1].split(',').map(x => parseInt(x, 10));
    const to = n => Math.max(0, Math.min(255, n | 0)).toString(16).padStart(2, '0');
    return '#' + to(p[0]) + to(p[1]) + to(p[2]);
  }
  return dflt;
}

const _ICON = `          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#888" stroke-width="1.3">
            <rect x="1" y="3" width="10" height="6" rx="1.2"/><path d="M8 3 V9" stroke-dasharray="1.4 1.2"/>
          </svg>`;

/** 슬라이더＋숫자 한 쌍. prop-modal 의 wireNum 과 같은 꼴. */
function _pairRow(id, label, val, min, max, step = 1) {
  return `
      <div class="prop-row">
        <span class="prop-label">${_esc(label)}</span>
        <input type="range" class="prop-slider" id="${id}-slider" min="${min}" max="${max}" step="${step}" value="${val}">
        <input type="number" class="prop-number" id="${id}-number" min="${min}" max="${max}" step="${step}" value="${val}">
      </div>`;
}

/* ══ 칸 목록 — ★어느 칸이 있는지만 보여 준다(펼치지 않는다) ════════════════════
   ★스텁 줄은 ★자리가 없으면 «회색»이다 — 관례는 prop-laurel/prop-banner02 의
     `opacity:0.4;pointer-events:none`(prop-zoom.js:41 이 그 관례를 적어 뒀다).
   ★까닭을 ★같이 적는다 — 「왜 못 쓰나」를 안 적으면 사용자는 ★버그로 읽는다.
     문구는 ★시안이 화면에 찍던 그 말이다(시안 stubNote). */
function _slotListHTML(block, openKey) {
  if (_std6()) return _slotListStdHTML(block, openKey);
  const stubRoom = couponStubHasRoom(block);
  const rows = COUPON_SLOTS.map(def => {
    const sl = _slotOf(block, def.key);
    const dead = (def.key === 'stub' && !stubRoom);
    const style = dead ? ' style="opacity:0.4;pointer-events:none"' : '';
    const sel = (def.key === openKey) ? ' style="font-weight:700"' : '';
    const preview = sl.isPh ? `<span style="opacity:.55">${_esc(def.ph)}</span>` : _esc(sl.txt);
    const open = (def.key === openKey);
    /* ★줄 꼴은 ★prop-laurel.js:51~59 의 «줄 머리»와 ★같다 — 라벨 ＋ 체크 ＋ ★아이콘 토글.
       ⛔글자 단추(「열기」)를 ★쓰지 않는다: 줄 폭 211 에서 ★17px 로 눌려 ★두 줄로 쪼개졌다
         (지디 실앱 QA 2026-10-07 · tests/dom C-PANEL5 가 그 자로 잰다).
       ★`.prop-icon-btn` 은 ★22×22 고정 ＋ `flex-shrink:0` 을 ★이미 갖고 있다(css/editor-props.css).
       ★쉐브론은 ★정본 하나를 부른다 — `_helpers.disclosureChevronHtml`
         (T-234: ⛔여기에 다시 인라인으로 그리지 마라 · 네 패널이 같은 마크업을 쓴다).
       ★`.prop-none-check` 도 ★정본이다(editor-props.css:526 — `flex-shrink:0; white-space:nowrap`).
         ⛔전에 쓴 `.prop-check` 는 ★내가 ★지어낸 이름이었다(레포 전수 1건 = 이 파일 · CSS 0건). */
    return `
      <div class="prop-row" data-sec-item${style}>
        <span class="prop-label"${sel} title="${_esc(def.label)}">${_esc(def.label)}</span>
        ${checkHTML({ ariaLabel: _std6() ? `Show ${def.label}` : `${def.label} 표시`, checked: sl.on, attrs: `data-cpn-on="${_esc(def.key)}" title="${_std6() ? 'Show this slot on the canvas' : '이 칸을 캔버스에 보일지'}"` })}   <!-- 현빈 261123 «온/오프 = 체크» -->
        <button class="prop-icon-btn" data-cpn-open="${def.key}" aria-expanded="${open ? 'true' : 'false'}"
                title="${open ? '이 칸 접기' : '이 칸만 열기'}">${disclosureChevronHtml(open)}</button>
        <span class="prop-value-text" title="${_esc(sl.isPh ? def.ph : sl.txt)}" style="flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${preview}</span>
      </div>`;
  }).join('');
  return rows;   // 스텁 자리 없음 안내는 Content 머리 힌트 한 줄에 접었다(절 힌트 ≤ 2 · panel-section-gate G1 · u5-variants-combo V-K)
}
/* 켬 = 다섯 줄 + 열린 칸 몸을 #cpn-slot-list 한 덩이로(다리 열쇠 하나 · 흐림 줄째 같이 감) · 열린 칸 몸 = 누른 줄 바로 아래(지디 판 ③) · 배선은 id·data-* 그대로 */
function _slotListStdHTML(block, openKey) {
  const stubRoom = couponStubHasRoom(block);
  const rows = COUPON_SLOTS.map(def => {
    const sl = _slotOf(block, def.key);
    const dead = (def.key === 'stub' && !stubRoom);
    const style = dead ? ' style="opacity:0.4;pointer-events:none"' : '';
    const sel = (def.key === openKey) ? ' style="font-weight:700"' : '';
    const preview = sl.isPh ? `<span style="opacity:.55">${_esc(def.ph)}</span>` : _esc(sl.txt);
    const open = (def.key === openKey), name = _SLOT_EN[def.key] || def.label;
    return `
      <div class="prop-row" data-sec-item${style}>
        <span class="prop-label"${sel} title="${_esc(name)}">${_esc(name)}</span>
        ${checkHTML({ ariaLabel: `Show ${name}`, checked: sl.on, attrs: `data-cpn-on="${_esc(def.key)}" title="Show on canvas"` })}
        <button class="prop-icon-btn" data-cpn-open="${def.key}" aria-expanded="${open ? 'true' : 'false'}"
                title="${open ? 'Collapse' : 'Open this cell only'}">${disclosureChevronHtml(open)}</button>
        <span class="prop-value-text" title="${_esc(sl.isPh ? def.ph : sl.txt)}" style="flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${preview}</span>
      </div>${open ? _slotPanelHTML(block, def.key) : ''}`;
  }).join('');
  return `<div id="cpn-slot-list">${rows}
      </div>`;
}

/* ══ 고른 칸 ★하나 ═══════════════════════════════════════════════════════════
   ⚠️크기 슬라이더는 ★저장본(dataset.slot*Size)을 움직인다. 화면에 보이는 크기는
     ★폭 비율이 곱해진 값이다(coupon-block.js `_cpnEffFontSize`) — 그래서 라벨에
     「모델 크기」라 적고 ★지금 화면 크기를 ★같이 보여 준다. 안 보여 주면 「슬라이더 46 인데
     화면은 23」이 ★버그로 읽힌다. */
function _slotPanelHTML(block, key) {
  const def = COUPON_SLOTS.find(s => s.key === key);
  if (!def) return '';
  const sl = _slotOf(block, key);
  const size = Number(block.dataset[_dsKey(key, 'Size')] ?? def.size);
  const eff = window.cpnEffFontSize
    ? window.cpnEffFontSize(block, key, clampCoupon(Number(block.dataset.width) || COUPON_DEFAULTS.width, L.width))
    : size;
  const raw = block.dataset[_dsKey(key, 'Text')] ?? '';
  if (_std6()) return `
      <div class="prop-row">
        <span class="prop-label">Text</span>
        <input type="text" class="prop-input" id="cpn-slot-text" value="${_esc(raw)}" placeholder="${_esc(def.ph)}" style="flex:1">
      </div>
      <div data-own="content">
${_pairRow('cpn-slot-size', 'Text size', size, 4, 150)}
      </div>
      <div class="prop-row" title="Shrinks with block width"><span class="prop-label">Actual size</span><span class="prop-value-text">${eff}px</span></div>
      <div class="prop-row">
        <span class="prop-label">Text weight</span>
        <select class="prop-select" id="cpn-slot-weight">
          ${[300, 400, 500, 600, 700, 800, 900].map(w => `<option value="${w}"${w === sl.weight ? ' selected' : ''}>${w}</option>`).join('')}
        </select>
      </div>
      <div class="prop-row" data-own="content">
        <span class="prop-label">Text color</span>
        ${colorFieldHTML({ idPrefix: 'cpn-slotcol', hex: _swatchHex(sl.color, def.color), alpha: parseAlphaFromColor(sl.color) })}
      </div>
      <div class="prop-row">
        <button class="prop-btn" id="cpn-slot-close">Close</button>
      </div>`;
  return `
      <div class="prop-row">
        <span class="prop-label">글자</span>
        <input type="text" class="prop-input" id="cpn-slot-text" value="${_esc(raw)}" placeholder="${_esc(def.ph)}" style="flex:1">
      </div>
      <div data-own="content">${/* data-own: 고른 칸의 글자 크기 — 그 칸 편집기(Content)와 한 몸(옆 색 줄과 같은 까닭) */ ''}
${_pairRow('cpn-slot-size', '모델 크기', size, 4, 150)}
      </div>
      <div class="prop-row" title="폭이 좁아지면 같은 비율로 줄어듭니다"><span class="prop-label">화면 크기</span><span class="prop-value-text">${eff}px</span></div>
      <div class="prop-row">
        <span class="prop-label">굵기</span>
        <select class="prop-select" id="cpn-slot-weight">
          ${[300, 400, 500, 600, 700, 800, 900].map(w => `<option value="${w}"${w === sl.weight ? ' selected' : ''}>${w}</option>`).join('')}
        </select>
      </div>
      <div class="prop-row" data-own="content">${/* data-own: 고른 칸의 글자색 — 그 칸 편집기(Content)와 한 몸 */ ''}
        <span class="prop-label">색</span>
        ${colorFieldHTML({ idPrefix: 'cpn-slotcol', hex: _swatchHex(sl.color, def.color), alpha: parseAlphaFromColor(sl.color) })}
      </div>
      <div class="prop-row">
        <button class="prop-btn" id="cpn-slot-close">${_std6() ? 'Close slot (back to the list)' : '칸 닫기 — 목록으로'}</button>
      </div>`;
}

/**
 * 쿠폰 패널을 그린다.
 * @param {HTMLElement} block
 * @param {string|null} [slotKey] ★캔버스에서 «고른 칸». 없으면 목록만(⛔다섯을 다 펼치지 않는다).
 *   ★같은 칸을 다시 주면 «토글»로 닫힌다 — 시안 setSel 과 같은 꼴.
 */
export function showCouponProperties(block, slotKey) {
  if (!block) return;
  /* ★어느 칸이 열려 있나를 «블럭에» 기억한다 — 이 함수는 여러 경로에서 다시 불린다
     (선택·레이어 패널·값 커밋 뒤 재호출). 기억을 안 하면 값 하나 바꿀 때마다 칸이 닫힌다.
     선례 = prop-laurel.js:142 `block._laurelCellExpanded`. */
  if (slotKey !== undefined) {
    const next = COUPON_SLOT_KEYS.includes(slotKey) ? slotKey : null;
    block._cpnOpenSlot = (block._cpnOpenSlot === next) ? null : next;
  }
  /* ★자리가 사라진 칸은 ★닫는다 — 분할을 끄면 스텁 칸이 «없는 칸»이 된다. */
  if (block._cpnOpenSlot === 'stub' && !couponStubHasRoom(block)) block._cpnOpenSlot = null;
  const openKey = COUPON_SLOT_KEYS.includes(block._cpnOpenSlot) ? block._cpnOpenSlot : null;

  const width = clampCoupon(Number(block.dataset.width) || COUPON_DEFAULTS.width, L.width);
  const radius = clampCoupon(Number(block.dataset.radius) ?? COUPON_DEFAULTS.radius, L.radius);
  const bodyCol = block.dataset.bodyCol || COUPON_DEFAULTS.bodyCol;
  const stubCol = block.dataset.stubCol || COUPON_DEFAULTS.stubCol;
  const boxH = _cpnBoxH(block, width);

  const _f6 = compTabInScope(block), _fd = _f6 ? { fold: 'open' } : {};   // ⑥ F6-b — 묶음 깃발(COMP_TAB_FAMILY.f6) 켬 = 표준 절 꼴(머리 공용 접기 · Appearance 한 줄 · 블럭 전용 칸 = Component) · 끔 = 옛 바이트
  const _on = _std6();
  const _stubRow = _on ? `
      <div class="prop-row">
        <span class="prop-label">Stub color</span>
        ${colorFieldHTML({ idPrefix: 'cpn-stub', hex: _swatchHex(stubCol, COUPON_DEFAULTS.stubCol), alpha: parseAlphaFromColor(stubCol) }).replace('class="prop-color-field"', 'class="prop-color-field" id="cpn-stub-field"')}
      </div>` : `
      <div class="prop-row">
        <span class="prop-label">스텁색</span>
        ${colorFieldHTML({ idPrefix: 'cpn-stub', hex: _swatchHex(stubCol, COUPON_DEFAULTS.stubCol), alpha: parseAlphaFromColor(stubCol) })}
      </div>`;   // F6-b — 스텁색 = 쿠폰 부위 색(블럭 전용) → 깃발 켬 = Component «Coupon»(13590 · id·배선 무변 · 자리만)
  renderPanel(block, {
    header: blockHeaderHTML({
      icon: _ICON,
      name: block.dataset.layerName,
      defaultName: 'Coupon',
      crumb: window.getBlockBreadcrumb ? window.getBlockBreadcrumb(block) : '',
      id: block.id,
    }),
    /* 옛 「Coupon」 절 → Type(프리셋)·Size(폭·높이)·Appearance(모서리)·Fill(색) · 옛 「글자 칸 n」 → Content(목록 ＋ 고른 칸 하나) */
    sections: [
      sec('position', positionSectionHTML({ prefix: 'cpn', flowAlign6: compTabInScope(block), posEl: block }).replace('<div class="prop-row" data-float-align-row=', '<div class="prop-row" id="cpn-align-row" data-float-align-row='), { headTools: positionHeadToolsHTML({ ialId: 'cpn-float-toggle', ialOn: isFloat(block) }) }),   // 234 IAL — 흐름 = X/Y disabled · 떠 있음 = 정렬·X/Y
      sec('kind', _on ? _presetSelectHTML(block) : couponPresetChipsHTML(block)),
      sec('content', _on ? `
      <div class="prop-hint" id="cpn-slot-hint" style="padding:var(--ui-space-0_5) var(--ui-space-2);line-height:1.5">Click text on the canvas to open its field. ${openKey ? `Open now: <b>${_esc(_SLOT_EN[openKey] || openKey)}</b>` : 'No field is open.'}${couponStubHasRoom(block) ? '' : `
        <br>No room for Stub/header text. Choose a preset with a split or perforation.`}</div>
${_slotListHTML(block, openKey)}` : `
      <div class="prop-hint" style="padding:2px 8px;line-height:1.5">★캔버스에서 글자를 누르면 <b>그 칸만</b> 열립니다. 지금은 ${openKey ? `<b>${_esc(openKey)}</b> 칸이 열려 있습니다.` : '아무 칸도 펼치지 않은 상태입니다.'}${couponStubHasRoom(block) ? '' : `
        <br>⛔「스텁/머리 글자」가 <b>들어갈 자리가 없습니다</b> — 분할이나 절취선을 켜십시오.`}</div>
${_slotListHTML(block, openKey)}
${openKey ? _slotPanelHTML(block, openKey) : ''}`),
      /* ★표준 Layout(C2 · 꼴 ⓒ) — 옛 _pairRow 슬라이더 cpn-width-slider 걷음 · 숫자 칸 id·dataset.width·L.width 무변 · 높이 = 블럭이 16:9 로 정함(자동 칸 막힘) */
      sec('size', `${layoutSizeRowHTML({ prefix: 'cpn',
        w: { id: 'cpn-width-number', min: L.width.min, max: L.width.max, value: width },
        h: { id: 'cpn-height-auto', max: 0, value: 0, auto: true } })}
      ${_on ? `<div class="prop-row" title="The block keeps 16:9 by itself"><span class="prop-label">Ratio</span><span class="prop-value-text" id="cpn-ratio-note">16:9 · ${boxH} px high</span></div>` : `<div class="prop-row" title="비율 16:9 를 블럭이 스스로 지킵니다 (비율 고르기는 2단계)"><span class="prop-label">비율</span><span class="prop-value-text">16:9 · 높이 ${boxH}px</span></div>`}`),   // 옛 «높이» 값 줄 꼴 그대로(⛔prop-hint 로 두면 칸 열림 때 패널 안내가 3개 → 게이트 «prop-hint > 2»)
      sec('appearance', appearanceSectionHTML({ prefix: 'cpn', op: { value: window.readBlockOpacity?.(block) ?? 100 }, radius: { numberId: 'cpn-radius-number', corners: readCorners(block.dataset, 'radius', block.dataset.radius), value: radius, min: L.radius.min, max: L.radius.max }, std366: _f6 }).replace('<div class="ui-appearance"', '<div class="ui-appearance" id="cpn-app-box"'), { ..._fd, headTools: appearanceHeadToolsHTML({ prefix: 'cpn' }) }),   // ★표준 Appearance A2 — 옛 _pairRow 슬라이더 걷음 · 숫자 칸 id·dataset.radius·L.radius 무변
      sec('fill', `
      ${fillSectionHTML({ prefix: 'cpn-fill', std: _f6, hiddenWhy: '', hidden: fillHiddenOf(block), on: bodyCol !== 'transparent', colorHtml: colorFieldHTML({ idPrefix: 'cpn-body', hex: _swatchHex(bodyCol, COUPON_DEFAULTS.bodyCol), alpha: parseAlphaFromColor(bodyCol) }) }).replace('<div class="ui-fill" ', '<div class="ui-fill" id="cpn-fill-box" ')}${_f6 ? '' : _stubRow}`, { headTools: fillHeadToolsHTML({ prefix: 'cpn-fill', std: _f6, on: bodyCol !== 'transparent' }) }),
      sec('special', _f6 ? _stubRow : '', { title: 'Coupon' }),   // 표준 Fill F5-1 — 본체 = 표준 줄(없음 = 'transparent' · 블럭 색 검사가 받음) · 스텁색 = 부위 색 줄 그대로
    ],
  });

  if (window.setRpIdBadge) window.setRpIdBadge(block.id || null);

  const rerender = () => window.renderCouponBlock?.(block);
  /* ★push-after — 쓰고 그린 «뒤»에 한 번. ⛔쓰기 «전»에 부르지 마라(prop-laurel.js:293). */
  const commit = () => { window.pushHistory?.(); window.scheduleAutoSave?.(); };
  const reopen = () => showCouponProperties(block);   // ⛔slotKey 를 안 넘긴다 — 토글이 또 돌면 칸이 닫힌다

  // ── 슬라이더 + 숫자 «쌍» ──
  const wireNum = (id, key, min, max, after) => {
    const s = document.getElementById(`${id}-slider`);
    const n = document.getElementById(`${id}-number`);
    if (!s || !n) return;
    const apply = (val) => {
      const x = Math.min(max, Math.max(min, Number.isFinite(val) ? val : min));
      block.dataset[key] = String(x);
      rerender();
      s.value = x; n.value = x;
      after?.();
    };
    s.addEventListener('input', () => apply(parseInt(s.value, 10)));
    s.addEventListener('change', commit);
    n.addEventListener('change', () => { apply(parseInt(n.value, 10)); commit(); });
  };
  /* ★폭이 바뀌면 ★높이 안내와 ★「지금 화면 크기」가 같이 바뀐다 ⇒ 패널을 다시 그린다.
     ⛔슬라이더 input 마다 다시 그리면 손잡이가 손에서 떨어진다 ⇒ change(손을 뗄 때)에만. */
  /* ★표준 Layout(C2) — 폭 칸은 부품(input = 범위 안이면 바로 · change = 잘라 + commit 한 번 · 빈 칸 = 옛 값) · change 뒤 패널을 다시 그려 높이 안내를 맞춘다(옛 슬라이더 change → reopen 과 같은 몫) */
  wireLayoutSection({ commit: () => { commit(); reopen(); },
    w: { numberId: 'cpn-width-number', min: L.width.min, max: L.width.max, apply: (v) => { block.dataset.width = String(v); rerender(); } } });
  wireAppearanceSection({ op: { numberId: 'cpn-opacity', apply: (v) => window.setBlockOpacity?.(block, v), commit }, radius: { numberId: 'cpn-radius-number', corners: { read: () => readCorners(block.dataset, 'radius', block.dataset.radius), apply: (a) => { const w = readCorners(block.dataset, 'radius'); writeCorners(block.dataset, 'radius', a); if (cornersRedraw(w, a)) rerender(); } }, min: L.radius.min, max: L.radius.max, apply: (v) => { block.dataset.radius = String(v); rerender(); }, commit } });   // 표준 Appearance A2 — 옛 wireNum('cpn-radius') 자리

  // ── 색 (raw input[type=color] 금지 — 공용 컴포넌트) ──
  const wireColor = (prefix, key) => {
    if (!document.getElementById(`${prefix}-color`)) return;
    wireColorField(prefix, {
      initialAlpha: parseAlphaFromColor(block.dataset[key] || ''),
      onApply: (c) => { block.dataset[key] = c; rerender(); },
      onCommit: commit,
    });
  };
  wireColor('cpn-body', 'bodyCol');
  /* 표준 Fill F5-1 — − = bodyCol 'transparent' · ＋ = 지난 색 · 없으면 블럭 기본 */
  wireFillSection({ prefix: 'cpn-fill', adapter: {
    hide: (on) => { setFillHiddenKey(block, on); rerender(); },   // F6-2 숨김 — 키만 바꾸고 다시 그림(렌더러가 키를 보고 칠 안 함)
    none: () => { fillLast.set(block.id, block.dataset.bodyCol || COUPON_DEFAULTS.bodyCol); block.dataset.bodyCol = 'transparent'; rerender(); showCouponProperties(block, slotKey); },
    add: () => { block.dataset.bodyCol = fillLast.get(block.id, COUPON_DEFAULTS.bodyCol); rerender(); showCouponProperties(block, slotKey); },
    commit } });
  wireColor('cpn-stub', 'stubCol');

  /* ── 프리셋 칩 ──────────────────────────────────────────────────────────────
     ★한 번 누름 = ★★push-after ★한 번(commit). ⛔applyCouponPreset 은 히스토리를 ★안 쌓는다.
     ★다시 그릴 때는 ★`reopen()`(= 인자 없는 showCouponProperties)을 쓴다 —
       ⛔`showCouponProperties(block, openKey)` 로 부르면 ★:153~156 의 토글이 또 돌아
         ★열려 있던 칸이 ★조용히 닫힌다(:205 의 그 경고와 ★같은 자리).
     ★프리셋이 분할·절취선을 바꾸면 ★스텁 칸의 «자리»도 바뀐다 ⇒ ★목록의 회색 처리까지 다시 그려야 한다. */
  propPanel.querySelectorAll('[data-cpn-preset]').forEach(btn => btn.addEventListener('click', () => {
    const k = btn.getAttribute('data-cpn-preset');
    const r = window.applyCouponPreset?.(block, k);
    if (!r || !r.ok) return;
    rerender();
    commit();
    reopen();
  }));

  /* 켬 고르개·↻ = 칩 클릭과 같은 길(applyCouponPreset → rerender → commit 한 번 → reopen) */
  const _applyPreset = (k) => { const r = k && window.applyCouponPreset?.(block, k); if (!r || !r.ok) return; rerender(); commit(); reopen(); };
  document.getElementById('cpn-preset')?.addEventListener('change', (e) => _applyPreset(e.target.value));
  document.getElementById('cpn-preset-reapply')?.addEventListener('click', (e) => { if (e.currentTarget.getAttribute('aria-disabled') === 'true') return; _applyPreset(couponPresetOf(block)); });

  // ── 칸 목록: 켜기/끄기 · 열기/닫기 ──
  propPanel.querySelectorAll('[data-cpn-on]').forEach(cb => cb.addEventListener('change', () => {
    const k = cb.getAttribute('data-cpn-on');
    block.dataset[_dsKey(k, 'On')] = cb.checked ? '1' : '0';
    rerender();
    commit();
    reopen();
  }));
  propPanel.querySelectorAll('[data-cpn-open]').forEach(btn => btn.addEventListener('click', () => {
    showCouponProperties(block, btn.getAttribute('data-cpn-open'));
  }));
  document.getElementById('cpn-slot-close')?.addEventListener('click', () => {
    block._cpnOpenSlot = null;
    showCouponProperties(block);
  });

  // ── 고른 칸 하나 ──
  if (openKey) {
    const t = document.getElementById('cpn-slot-text');
    t?.addEventListener('change', () => {
      if (window.commitCouponSlot?.(block, openKey, t.value)) { rerender(); commit(); reopen(); }
    });
    wireNum('cpn-slot-size', _dsKey(openKey, 'Size'), 4, 150);
    document.getElementById('cpn-slot-size-slider')?.addEventListener('change', reopen);
    document.getElementById('cpn-slot-weight')?.addEventListener('change', (e) => {
      block.dataset[_dsKey(openKey, 'Weight')] = String(e.target.value);
      rerender(); commit();
    });
    wireColor('cpn-slotcol', _dsKey(openKey, 'Color'));
  }
  wireFloatToggle({ block, buttonId: 'cpn-float-toggle', rerender: () => { showCouponProperties(block); window.showHandlesFor?.(block); } });   // 234 IAL
  wireFloatPosition({ block, xId: 'cpn-x-number', yId: 'cpn-y-number' });
}

window.showCouponProperties = showCouponProperties;
