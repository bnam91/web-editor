/* lead-mark.js — #234·#241(지디 판 · 현빈 보기용 가지 tp/0915-lead-mark) «앞 머리표: 아이콘 | 도형» 공용 부품.
 *   아이콘 텍스트 블럭 앞(#234) · 카드 블럭 라벨 앞(#241)이 같은 그림·같은 패널 줄을 쓴다.
 *   도형 그림 = 쉐이프 블럭 것 그대로(block-factory SHAPE_DEFS·_shapeInnerSVG · 별 = shape-star starPoints).
 *   키(블럭 data-* · 카드는 JSON lead{} 같은 이름): lead-kind 'shape'(없음 = 아이콘 = 옛 바이트) · lead-shape · lead-color · lead-star-n · lead-star-inner.
 *   ⛔옛 아이콘 svg 는 지우지 않는다 — 도형일 때 CSS 가 가린다(아이콘으로 돌리면 그대로). 크기 = 호스트의 아이콘 크기 칸 그대로. */
import { SHAPE_DEFS, _shapeInnerSVG } from '../block-factory.js';
import { starPoints, clampStarN, clampStarInner, STAR_MIN, STAR_MAX, STAR_INNER_MIN, STAR_INNER_MAX, STAR_DEFAULT, STAR_INNER_DISPLAY } from '../shape-star.js';
import { layoutSlotNumberHTML, wireLayoutSection } from '../props/_layout-section.js';
import { colorFieldHTML, wireColorField } from '../props/color-picker.js';

/* 키 값(사람 낱말) → 쉐이프 블럭 그림 이름(SHAPE_DEFS) */
export const LEAD_SHAPES = Object.freeze([['square', 'Square', 'rectangle'], ['circle', 'Circle', 'ellipse'], ['triangle', 'Triangle', 'polygon'], ['star', 'Star', 'star'], ['bar', 'Bar', 'rectangle']]);   // bar = 234 ③ 가로 좁은 직사각형(현빈)
export const LEAD_COLOR_DEFAULT = '#888888';
const _shapeOk = (s) => (LEAD_SHAPES.some(([k]) => k === s) ? s : 'square');

/** 키 묶음 읽기 — o = dataset 또는 카드 lead{}(같은 이름 camelCase) */
export function leadOf(o) {
  const d = o || {};
  return { kind: d.leadKind === 'shape' ? 'shape' : 'icon', shape: _shapeOk(d.leadShape), color: d.leadColor || LEAD_COLOR_DEFAULT,
    starN: clampStarN(d.leadStarN ?? STAR_DEFAULT), starInner: clampStarInner(d.leadStarInner) };
}

/** 도형 머리표 svg 글(kind 가 shape 일 때만 쓴다) */
export function leadMarkSVG(o, { inline = false } = {}) {   // inline = 글 줄 안(카드 라벨 · 크기 1em = 제목 글자)
  const L = leadOf(o), type = LEAD_SHAPES.find(([k]) => k === L.shape)[2], def = SHAPE_DEFS[type];
  const inner = type === 'star' ? `<polygon points="${starPoints(L.starN, L.starInner)}"/>` : L.shape === 'bar' ? '<rect x="35" y="0" width="30" height="100"/>' : _shapeInnerSVG(type, 0);
  return `<svg class="lead-mark" viewBox="${def.vb}" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="color:${L.color};fill:currentColor;stroke:none${inline ? ';width:1em;height:1em;display:inline-block;vertical-align:-0.12em;margin-right:0.35em' : ''}">${inner}</svg>`;
}

/** 아이콘 텍스트 블럭(#234) — .itb-icon 안 .lead-mark 를 키대로 다시 놓음(아이콘이면 걷음) */
export function applyLeadMark(block) {
  const slot = block?.querySelector?.(':scope > .itb-icon');
  if (!slot) return;
  slot.querySelector(':scope > .lead-mark')?.remove();
  if (block.dataset.leadKind === 'shape') slot.insertAdjacentHTML('beforeend', leadMarkSVG(block.dataset));
}

/** 패널 줄 — p = id 접두(itb · cvb-card-0 …) · o = dataset/lead{} */
export function leadMarkRowHTML(p, o) {
  const L = leadOf(o), on = (k) => (L.kind === k ? ' active" aria-pressed="true' : '" aria-pressed="false');
  return `
      <div class="prop-row" data-lead-row="${p}">
        <span class="prop-label">Lead</span>
        <div class="prop-type-group" role="group" aria-label="Lead mark">
          <button type="button" class="prop-type-btn${on('icon')}" id="${p}-lead-icon">Icon</button>
          <button type="button" class="prop-type-btn${on('shape')}" id="${p}-lead-shape-btn">Shape</button>
        </div>
      </div>${L.kind !== 'shape' ? '' : `
      <div class="prop-row">
        <span class="prop-label">Lead shape</span>
        <div class="prop-type-group lead-shape-chips" role="group" aria-label="Lead shape" id="${p}-lead-shape">${LEAD_SHAPES.map(([k, t]) => `<button type="button" class="prop-type-btn${L.shape === k ? ' active" aria-pressed="true' : '" aria-pressed="false'}" data-lead-shape="${k}">${t}</button>`).join('')}</div>
      </div>
      <div class="prop-color-row"><span class="prop-label">Lead color</span>${colorFieldHTML({ idPrefix: `${p}-lead-color`, hex: L.color })}</div>${L.shape !== 'star' ? '' : `
      ${layoutSlotNumberHTML({ id: `${p}-lead-star-n`, label: 'Points', value: L.starN, min: STAR_MIN, max: STAR_MAX })}
      ${layoutSlotNumberHTML({ id: `${p}-lead-star-inner`, label: 'Inner', value: L.starInner ?? STAR_INNER_DISPLAY, min: STAR_INNER_MIN, max: STAR_INNER_MAX })}`}`}`;
}

/** 배선 — set(patch) = 키 쓰기 + 그림 다시(호스트 몫) · rerender() = 패널 다시(줄이 바뀔 때) · commit() = 이력·저장 */
export function wireLeadMark(p, { set, rerender, commit }) {
  const $ = (id) => document.getElementById(id);
  /* 아이콘 = 머리표 키 다 걷음(옛 바이트) · 도형 = 모양 키도 같이 씀(처음 = square) */
  $(`${p}-lead-icon`)?.addEventListener('click', () => { set({ leadKind: null, leadShape: null, leadColor: null, leadStarN: null, leadStarInner: null }); commit(); rerender(); });
  $(`${p}-lead-shape-btn`)?.addEventListener('click', (e) => { if (e.currentTarget.getAttribute('aria-pressed') === 'true') return; set({ leadKind: 'shape', leadShape: 'square' }); commit(); rerender(); });
  $(`${p}-lead-shape`)?.querySelectorAll('[data-lead-shape]').forEach((b) => b.addEventListener('click', () => { set({ leadShape: b.dataset.leadShape }); commit(); rerender(); }));
  if ($(`${p}-lead-color-hex`)) wireColorField(`${p}-lead-color`, { onApply: (c) => set({ leadColor: c }), onCommit: commit });
  for (const [k, id, min, max] of [['leadStarN', 'star-n', STAR_MIN, STAR_MAX], ['leadStarInner', 'star-inner', STAR_INNER_MIN, STAR_INNER_MAX]]) {
    if ($(`${p}-lead-${id}`)) wireLayoutSection({ commit, w: { numberId: `${p}-lead-${id}`, min, max, apply: (v) => set({ [k]: String(v) }) } });
  }
}

if (typeof window !== 'undefined') Object.assign(window, { leadMarkRowHTML, leadMarkSVG, wireLeadMark });   // 텍스트 패널 템플릿(import 0 · 유닛 하네스가 import 줄을 벗김)이 부르는 다리
