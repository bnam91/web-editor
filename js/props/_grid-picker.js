/* _grid-picker.js — 공용 Grid picker 부품(현빈 13671 «그리드 피커의 부품이다» · 꼴 = 8910 grid-v1 data-gv1-* · PART-grid-picker-13671)
 *
 * 꼴: 머리 줄 [Grid picker | 열 N] [​ | 행 M] [접기 끝 슬롯] + 접히는 몸 .grid-picker(8열 칸 고르개 · 고른 범위 = .active)
 * 동작 = _helpers.js buildGridPicker 그대로(살아있는 칸 술어·칠하기·cur) — 이 파일은 겉(숫자 두 칸·접기)만 더한다.
 * ⛔새 저장 키 0 · 부르는 곳 = 새 그리드(prop-frame ss-grid · #198) · 심플 카드(prop-simple-card cvb-grid · #198) · 표(prop-table tbl-grid · #214) · 옛 grd-grid-picker 등 무변
 */
import { buildGridPicker, wireNumberScrub } from './_helpers.js';

const _GP_FOLD_ICON = (open) => `<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${open ? 'M3 7.5 6 4.5l3 3' : 'M3 4.5 6 7.5l3-3'}"/></svg>`;
const _gpFoldTitle = (open) => (open ? 'Collapse' : 'Expand');
const _gpCell = (label, field, id, head, value, min, max) =>
  `<div class="ui-s2-cell"><span>${label}</span><div class="prop-icon-input" data-part="number" data-field="${field}"><span class="prop-xy-label ui-app-scrub" id="${id}-scrub" title="${head} — drag left or right to change">${head}</span><input type="number" class="prop-number" id="${id}" min="${min}" max="${max}" step="1" value="${value}" aria-label="${head}"></div></div>`;

/**
 * Grid picker 머리 줄 + 접히는 칸 고르개(HTML).
 * @param {object} o
 * @param {string} o.id        접두 — 칸 id: `${id}-cols` · `${id}-rows`(끌기 `…-scrub`) · 접기 단추 `${id}-fold` · 몸 `${id}-body` · 고르개 `${id}-picker`
 * @param {number} o.cols      지금 열 수
 * @param {number} o.rows      지금 행 수
 * @param {number} [o.max=8]   열 상한(고르개 한 줄 칸 수) · [o.maxRows=max] 행 상한 · [o.minCols=1] · [o.minRows=1]
 * @param {boolean} [o.open=true]  몸 펼침(접기 상태 기억은 부르는 쪽 몫)
 * @param {string} [o.label='Grid picker']  머리 라벨
 */
export function gridPickerHeadHTML({ id, cols, rows, max = 8, maxRows, minCols = 1, minRows = 1, open = true, label = 'Grid picker' }) {
  return `
      <div class="ui-layout" data-part="layout" data-grid-picker="${id}">
        <div class="ui-s2-main prop-row">${_gpCell(label, 'grid-cols', `${id}-cols`, 'Columns', cols, minCols, max)}${_gpCell('&#8203;', 'grid-rows', `${id}-rows`, 'Rows', rows, minRows, maxRows ?? max)}<button type="button" class="prop-chain-btn" id="${id}-fold" data-part="end-slot" aria-expanded="${!!open}" aria-controls="${id}-body" aria-label="${_gpFoldTitle(open)}" title="${_gpFoldTitle(open)}">${_GP_FOLD_ICON(open)}</button></div>
        <div id="${id}-body" data-part="grid-picker-body"${open ? '' : ' hidden'}><div class="grid-picker" id="${id}-picker"></div></div>
      </div>`;
}

/**
 * 배선 — 패널 innerHTML 뒤 한 번. 고르개 = buildGridPicker(hover 미리 값은 열·행 칸에 · 벗어나면 지금 값).
 * 숫자 칸 change(끌기 끝 포함) = 범위로 잘라 onPick(열, 행) 한 번 · 값 같으면 0.
 * @param {object} o
 * @param {string} o.id  gridPickerHeadHTML 와 같은 접두
 * @param {(cols:number, rows:number)=>void} o.onPick  고름(칸 수 바꾸기·이력·다시 그리기 = 부르는 쪽)
 * @param {(open:boolean)=>void} [o.onToggle]  접기 바뀜(상태 기억 = 부르는 쪽)
 * 그 밖 max·maxRows·minCols·minRows = gridPickerHeadHTML 와 같은 값을 준다.
 */
export function wireGridPicker({ id, onPick, onToggle, max = 8, maxRows, minCols = 1, minRows = 1 }) {
  const $ = (s) => document.getElementById(`${id}-${s}`);
  const nc = $('cols'), nr = $('rows'), fold = $('fold'), body = $('body');
  const MAXR = maxRows ?? max;
  const cur = { cols: parseInt(nc?.value) || 0, rows: parseInt(nr?.value) || 0 };
  const show = (c, r) => { if (nc) nc.value = String(c); if (nr) nr.value = String(r); };
  /* buildGridPicker 의 라벨 자리 = 숫자 두 칸(«c × r» = 미리 · «—» = 지금 값으로) */
  const label = { set textContent(t) { const m = /^(\d+) × (\d+)$/.exec(t); if (m) show(+m[1], +m[2]); else show(cur.cols, cur.rows); } };
  buildGridPicker($('picker'), label, (c, r) => onPick(c, r), { max, maxRows: MAXR, minCols, minRows, cur });
  const commit = () => {
    const num = (n, dflt) => { const v = parseInt(n?.value); return Number.isNaN(v) ? dflt : v; };   // 빈 칸 = 지금 값 · 0 = 하한으로 자름(다른 숫자 칸과 같이)
    const c = Math.min(max, Math.max(minCols, num(nc, cur.cols)));
    const r = Math.min(MAXR, Math.max(minRows, num(nr, cur.rows)));
    show(c, r);
    if (c !== cur.cols || r !== cur.rows) onPick(c, r);
  };
  for (const [n, lo, hi] of [[nc, minCols, max], [nr, minRows, MAXR]]) {
    if (!n) continue;
    n.addEventListener('change', commit);
    wireNumberScrub(document.getElementById(`${n.id}-scrub`), n, { min: lo, max: hi });
  }
  fold?.addEventListener('click', () => {
    const open = fold.getAttribute('aria-expanded') !== 'true';
    fold.setAttribute('aria-expanded', String(open));
    fold.title = _gpFoldTitle(open); fold.setAttribute('aria-label', fold.title);
    fold.innerHTML = _GP_FOLD_ICON(open);
    if (body) body.hidden = !open;
    onToggle?.(open);
  });
}
