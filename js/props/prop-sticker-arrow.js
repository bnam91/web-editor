/* prop-sticker-arrow.js — 화살표 스티커(shape:'arrow' · 1013t2C4)의 우측 패널 절 「Arrow Line」.
 *   prop-sticker.js 가 shape==='arrow' 일 때 이 절만 보이고 원·사각 기본 절·Shape 고르기는 숨긴다(glow·coin 과 같은 길).
 *   행(이 순서): 종류(직선·곡선·꺾은·손그림) · 머리(한쪽·양쪽·없음) · 머리 꼴(채운 삼각·열린 V) ·
 *               휨(곡선일 때만 — 선 형광펜 「주기」 행이 물결에서만 보이는 꼴) · [다시 섞기](손그림일 때만 · seed 만 새로).
 *   두께·선(실선·파선·점선) = 표준 Stroke 절(B14) · 색 = Fill 절.
 *   이동·길이·방향은 패널에 없다 — 캔버스의 끝점 손잡이(.hlb-handle · js/sticker-select.js)가 한다(각도는 두 끝점이 정한다).
 *   칩 아이콘은 이웃 「Highlight Line」 절(#stk-hlb-style-group)과 같은 꼴: 18×14 · viewBox 0 0 18 14 · currentColor.
 *   값 이름·기본값·범위는 그리개 한 자리(js/fx/arrow-render.js ArrowFx.KINDS/HEADS/TIPS/DASHES/DEFAULTS/LIMITS).
 *   ⛔seed 는 여기서만 새로 뽑는다(FxSeed.newSeed) — 그림은 seed 를 «읽기만» 한다.
 *   히스토리 = push-after(쓰고 그린 뒤 pushHistory) — glow·coin 절과 같은 규약. 조작 한 번 = 한 칸.
 */
import { colorFieldHTML, wireColorField, parseAlphaFromColor } from './color-picker.js';
import { fillSectionHTML } from './_fill-section.js';   // 표준 Fill(DS-FILL-STD-REST-01) — 화살표 색 = 겹 줄
import { strokeSectionHTML, wireStrokeSection } from './_stroke-section.js';   // 표준 Stroke(RP-STD2-MATRIX-B14) — 선 두께·선 꼴

const SVG = (inner) => `<svg width="18" height="14" viewBox="0 0 18 14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;

const KIND_UI = {
  straight: { title: '직선', en: 'Straight',   icon: '<path d="M2,7 L15,7 M11.5,4 L15,7 L11.5,10"/>' },
  curve:    { title: '곡선', en: 'Curve',   icon: '<path d="M2,11 Q8,1 15,6 M11.6,3.9 L15,6 L12.1,8.7"/>' },
  elbow:    { title: '꺾은 선', en: 'Elbow', icon: '<path d="M2,3 H9 V10 H15 M12.5,7.5 L15,10 L12.5,12.5"/>' },
  hand:     { title: '손그림', en: 'Hand-drawn', icon: '<path d="M2,8 C4,5 6,10 9,7 S13,6 15,7 M12,4.5 L15,7 L12,9.5"/>' },
};
const HEAD_UI = {
  end:  { title: '한쪽 머리', en: 'One head',  icon: '<path d="M2,7 H15 M11.5,4 L15,7 L11.5,10"/>' },
  both: { title: '양쪽 머리', en: 'Two heads',  icon: '<path d="M3,7 H15 M11.5,4 L15,7 L11.5,10 M6.5,4 L3,7 L6.5,10"/>' },
  none: { title: '머리 없음', en: 'No head',  icon: '<path d="M2,7 H16"/>' },
};
const TIP_UI = {
  fill: { title: '채운 삼각', en: 'Filled triangle', icon: '<path d="M2,7 H11"/><path d="M10,3.5 L16,7 L10,10.5 Z" fill="currentColor"/>' },
  open: { title: '열린 V', en: 'Open V',    icon: '<path d="M2,7 H15 M11,3.5 L15,7 L11,10.5"/>' },
};
const DASH_UI = {
  solid:  { title: '실선', en: 'Solid', icon: '<path d="M2,7 H16"/>' },
  dashed: { title: '파선', en: 'Dashed', icon: '<path d="M2,7 H16" stroke-dasharray="3.5 2.5"/>' },
  dotted: { title: '점선', en: 'Dotted', icon: '<path d="M2.5,7 H16" stroke-width="2" stroke-dasharray="0.01 3.5"/>' },
};

const fx = () => window.ArrowFx || null;
const listOf = (key, fb) => (fx() && fx()[key]) || fb;
const D = () => (fx() && fx().DEFAULTS) || { kind: 'straight', head: 'end', tip: 'fill', dash: 'solid', thickness: 4, bend: 40, color: '#1a1a1a' };
const LIM = () => (fx() && fx().LIMITS) || { thickness: [1, 40], bend: [-100, 100] };

function chipGroup(id, attr, list, ui, cur) {
  const en = !!window.dstdApply?.FAMILY?.sticker;   // rp f7 · 대성 낱말 07731be1 — 단추 title 영어(켬만 · 그릴 때 깃발 읽음 · 위 상수엔 en 칸만 · 끔 = 옛 title 바이트 0)
  return `<div class="prop-align-group" id="${id}" style="flex:1;">
          ${list.map(k => `<button class="prop-align-btn${k === cur ? ' active' : ''}" data-${attr}="${k}" style="flex:1 1 0;min-width:0" title="${(en && ui[k]?.en) || ui[k]?.title || k}">${SVG(ui[k]?.icon || '')}</button>`).join('')}
        </div>`;
}

/** 절 조각 — { special: [[제목, html]], fill } (prop-sticker.js 가 key 별로 모아 renderPanel 에 넘긴다 · U5) */
export function arrowSections(block) {
  const d = block.dataset, def = D(), lim = LIM();
  const kind = d.arrowKind || def.kind;
  const T = parseFloat(d.thickness), B = parseFloat(d.arrowBend);
  const t = Number.isFinite(T) ? T : def.thickness;
  const b = Number.isFinite(B) ? B : def.bend;
  const color = d.arrowColor || def.color;
  const special = `
    <div id="stk-arrow-section">
      <div class="prop-row"><span class="prop-label">종류</span>
        ${chipGroup('stk-arrow-kind', 'arrow-kind', listOf('KINDS', ['straight', 'curve', 'elbow', 'hand']), KIND_UI, kind)}
      </div>
      <div class="prop-row"><span class="prop-label">머리</span>
        ${chipGroup('stk-arrow-head', 'arrow-head', listOf('HEADS', ['end', 'both', 'none']), HEAD_UI, d.arrowHead || def.head)}
      </div>
      <div class="prop-row"><span class="prop-label">머리 꼴</span>
        ${chipGroup('stk-arrow-tip', 'arrow-tip', listOf('TIPS', ['fill', 'open']), TIP_UI, d.arrowTip || def.tip)}
      </div>
      <div class="prop-row" id="stk-arrow-bend-row" style="display:${kind === 'curve' ? 'flex' : 'none'};"><span class="prop-label">휨</span>
        <input type="range" class="prop-slider" id="stk-arrow-bend" min="${lim.bend[0]}" max="${lim.bend[1]}" step="1" value="${b}">
        <input type="number" class="prop-number" id="stk-arrow-bend-num" min="${lim.bend[0]}" max="${lim.bend[1]}" value="${b}">
      </div>
      <div class="prop-row" id="stk-arrow-reroll-row" style="display:${kind === 'hand' ? 'flex' : 'none'};">
        <button class="prop-action-btn" id="stk-arrow-reroll" style="width:100%;" title="${window.dstdApply?.FAMILY?.sticker ? 'Shuffle the hand-drawn wobble only — ends, color and thickness stay the same' : '손그림 흔들림만 새로 섞는다(끝점·색·두께는 그대로)'}">${window.dstdApply?.FAMILY?.sticker ? 'Reroll' : '다시 섞기'}</button>
      </div>
    </div>`;
  const fill = `
      ${fillSectionHTML({ prefix: 'stk-arrow-fill', removeWhy: window.dstdApply?.FAMILY?.sticker ? "Arrow color can't be removed — set opacity to 0 to hide it" : '화살표 색은 지울 수 없어요 — 투명도 0 으로 숨기세요', colorHtml: colorFieldHTML({ idPrefix: 'stk-arrow-color', hex: color, alpha: parseAlphaFromColor(color) }) }).replace('class="ui-fill"', 'class="ui-fill" id="stk-arrow-fill-box"')}`;
  /* B14 — 선 = 표준 Stroke 절(굵기 = 옛 숫자 칸 id · 색 = Fill · 위치 없음(선 = 가운데) · 머리 ＋/− 없음(화살표는 선이 곧 몸 · 굵기 하한 1) · 선 꼴 칩 = 아래 슬롯 · 옛 슬라이더 걷음) */
  const stroke = strokeSectionHTML({ prefix: 'stk-arrow-stroke', bodyId: 'stk-arrow-stroke-box', noColor: true, noAlign: true, width: t, minWidth: lim.thickness[0], maxWidth: lim.thickness[1], widthId: 'stk-arrow-thick-num',
    slotsBelow: `<div class="ui-stroke-slot" data-slot="below" data-slot-kind="arrow-dash">
        <div class="prop-row"><span class="prop-label">${window.dstdApply?.FAMILY?.sticker ? 'Line' : '선'}</span>${/* ko22 ㉰ — 깃발 켬만 영어 · 끔 = 옛 한글 */ ''}
          ${chipGroup('stk-arrow-dash', 'arrow-dash', listOf('DASHES', ['solid', 'dashed', 'dotted']), DASH_UI, d.arrowDash || def.dash)}
        </div>
      </div>` });
  return { special: [['Arrow Line', special]], fill, stroke };
}

/** @param {HTMLElement} panel  propPanel · @param {Function} rerender  renderStickerBlock + rememberStickerStyle */
/* 빈 줄(f7 시안 준비 §5 (A)) — prop-sticker.js _stdRowOff 와 같은 한 줄(그 파일이 이 파일을 불러 순환이라 따로) · 깃발 끔 = 손 0 */
const _stdRowOff = (row, off) => { const r = window.dstdApply?.FAMILY?.sticker && row?.closest?.('.prop-std [data-rid]'); if (r) r.hidden = !!off; };
export function wireArrowSection(panel, block, rerender) {
  const commit = (label) => { window.pushHistory?.(label); window.scheduleAutoSave?.(); };
  const $ = (id) => panel.querySelector('#' + id);
  /* 그리기가 innerHTML 을 갈아 끼워 끝점 손잡이가 사라진다 — 골라져 있으면 다시 단다(선 형광펜 칸과 같은 꼴). */
  const redraw = () => {
    rerender();
    if (block.classList.contains('selected')) window._addHlbHandles?.(block);
  };
  const syncRows = () => {
    const k = block.dataset.arrowKind;
    const bend = $('stk-arrow-bend-row'), rr = $('stk-arrow-reroll-row');
    if (bend) bend.style.display = k === 'curve' ? 'flex' : 'none';
    if (rr) rr.style.display = k === 'hand' ? 'flex' : 'none';
    _stdRowOff(bend, k !== 'curve'); _stdRowOff(rr, k !== 'hand');   // 65 빈 줄(f7 시안 준비 §5 (A)) — 표준 줄째 · 깃발 끔 = 손 0
  };
  if (window.dstdApply?.FAMILY?.sticker) syncRows();   // 그린 직후 한 번(깃발 끔 = 안 부름)

  const chips = (groupId, attr, key, label) => {
    panel.querySelectorAll(`.prop-align-btn[data-${attr}]`).forEach(btn => {   // 무리 id 말고 단추 속성 — 깃발 켬이면 단추가 칸마다 흩어짐(U403 sticker.js BTNS)
      btn.addEventListener('click', () => {
        const v = btn.getAttribute(`data-${attr}`);
        if (!v || block.dataset[key] === v) return;
        panel.querySelectorAll(`.prop-align-btn[data-${attr}]`).forEach(b => b.classList.toggle('active', b === btn));
        block.dataset[key] = v;
        syncRows();
        redraw(); commit(label);
      });
    });
  };
  chips('stk-arrow-kind', 'arrow-kind', 'arrowKind', '화살표 종류');
  chips('stk-arrow-head', 'arrow-head', 'arrowHead', '화살표 머리');
  chips('stk-arrow-tip',  'arrow-tip',  'arrowTip',  '화살표 머리 꼴');
  chips('stk-arrow-dash', 'arrow-dash', 'arrowDash', '화살표 선');

  const pair = (sid, nid, key, label) => {
    const s = $(sid), n = $(nid);
    if (!s || !n) return;
    const apply = (v) => {
      v = Math.min(+s.max, Math.max(+s.min, Math.round(+v || 0)));
      block.dataset[key] = String(v); s.value = v; n.value = v;
      redraw();
    };
    s.addEventListener('input', () => apply(s.value));
    n.addEventListener('input', () => apply(n.value));
    s.addEventListener('change', () => commit(label));
    n.addEventListener('change', () => commit(label));
  };
  wireStrokeSection({ prefix: 'stk-arrow-stroke', widthId: 'stk-arrow-thick-num', minWidth: LIM().thickness[0], maxWidth: LIM().thickness[1], noColor: true, headToggle: false, adapter: {
    width: (v) => { block.dataset.thickness = String(v); window._syncLineStickerPos?.(block); redraw(); },   // ★W2D-06d — 머리 높이 보정
    commit: () => commit('화살표 두께'),
  } });
  pair('stk-arrow-bend', 'stk-arrow-bend-num', 'arrowBend', '화살표 휨');

  wireColorField('stk-arrow-color', {
    initialAlpha: parseAlphaFromColor(block.dataset.arrowColor || D().color),
    onApply: (c) => { block.dataset.arrowColor = c; redraw(); },
    onCommit: () => commit('화살표 색'),
  });

  $('stk-arrow-reroll')?.addEventListener('click', () => {
    if (!window.FxSeed) return;
    block.dataset.seed = String(window.FxSeed.newSeed());
    redraw(); commit('화살표 다시 섞기');
  });
}
