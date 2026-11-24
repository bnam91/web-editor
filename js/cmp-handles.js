// cmp-handles.js — 비교 블럭 캔버스 머리띠(M3 · 0914 cmp-unify · 261125). 위 = 칼럼 · 왼 = 행.
// 꼴 = 그리드 머리띠 `.grd-headband`(#ss-handles-overlay 고정층 · css/editor-blocks.css 토큰 규칙 그대로) — 저장·내보내기에 안 샌다.
// ⛔js/overlay-handles.js 는 손 0(탑 C4 임자) — 거기 비교 행 경계 거터(showCmpGutters)는 그대로 둔다.
// 쓰기(옮기기·지우기)는 comparison-block.js cmpMoveCol/cmpMoveRow/cmpDelCol/cmpDelRow 한 벌 — 여기는 «손»만.
import { getComparisonCols, getComparisonFeaturedIdx, cmpSetSelCells, cmpMoveCol, cmpMoveRow, cmpDelCol, cmpDelRow } from './blocks/comparison-block.js';

const BAND_T = 16, BAND_GAP = 4, DROP_T = 2, DRAG_PX = 4;   // 그리드 머리띠(overlay-handles.js GRD_BAND_*)와 같은 화면 px
const _bound = new Set();
const _overlay = () => document.getElementById('ss-handles-overlay');
const _shown = (b) => !!(b && b.isConnected && b.classList.contains('selected') && !b.classList.contains('editing')
  && document.querySelectorAll('#canvas .selected:not(.section-block)').length === 1);
const _colEls = (b) => [...b.querySelectorAll('.cmp-col[data-col-idx]')];
// 행 기준 칼럼 = 첫 보통 칼럼(강조 칼럼은 배율이 걸려 높이가 다르다)
const _rowEls = (b) => { const c = b.querySelector('.cmp-col.cmp-muted') || b.querySelector('.cmp-col'); return c ? [...c.querySelectorAll('.cmp-row[data-row-idx]')] : []; };

function _drop(b) { _overlay()?.querySelectorAll(`.grd-headband[data-cmp-band="${b.id}"], .grd-headband-drop[data-cmp-band="${b.id}"]`).forEach(e => e.remove()); }

function _sync(b) {
  const ov = _overlay();
  if (!ov || !_shown(b)) { _drop(b); return false; }
  const cols = _colEls(b), rows = _rowEls(b);
  const fi = getComparisonFeaturedIdx(b.dataset, cols.length);
  let bands = [...ov.querySelectorAll(`.grd-headband[data-cmp-band="${b.id}"]`)];
  const nc = bands.filter(x => x.dataset.axis === 'col').length, nr = bands.length - nc;
  if (nc !== cols.length || nr !== rows.length) {
    bands.forEach(x => x.remove());
    const mk = (axis, i) => {
      const e = document.createElement('div');
      e.className = 'grd-headband'; e.dataset.cmpBand = b.id; e.dataset.axis = axis; e.dataset.i = String(i);
      e.title = axis === 'col' ? '끌어서 칼럼 순서 바꾸기 · 눌러 고르고 Delete 로 지우기' : '끌어서 행 순서 바꾸기 · 눌러 고르고 Delete 로 지우기';
      e.style.cssText = 'position:absolute;z-index:97;pointer-events:auto;';
      e.addEventListener('mousedown', ev => _onDown(ev, b, axis, i, e));
      e.addEventListener('click', ev => ev.stopPropagation());
      ov.appendChild(e);
      return e;
    };
    bands = [...cols.map((_, i) => mk('col', i)), ...rows.map((_, i) => mk('row', i))];
  }
  const br = b.getBoundingClientRect();
  // 위 행 ＋(t13C-10 · 블럭 위 끝 바로 바깥)를 덮지 않게 — 떠 있으면 칼럼 머리띠는 그 ＋ 위로 비킨다
  const plusTop = document.querySelector(`#grd-plus-layer > .ln-add-btn[data-cmp-add="top"][data-ln-for="${b.id}"]`)?.getBoundingClientRect().top;
  const top = Math.min(...cols.map(c => c.getBoundingClientRect().top), br.top, plusTop ?? Infinity);
  const left = Math.min(...cols.map(c => c.getBoundingClientRect().left), br.left);
  for (const e of bands) {
    const i = +e.dataset.i, col = e.dataset.axis === 'col';
    const el = col ? cols[i] : rows[i];
    if (!el) continue;
    const r = el.getBoundingClientRect();
    const label = col ? String.fromCharCode(65 + i) + (i === fi ? ' ★' : '') : String(i + 1);
    if (e.textContent !== label) e.textContent = label;
    const on = b._cmpBand && b._cmpBand.axis === e.dataset.axis && b._cmpBand.i === i;
    e.style.borderColor = on ? 'var(--sel-color)' : '';
    Object.assign(e.style, col
      ? { left: r.left + 'px', width: r.width + 'px', top: (top - BAND_GAP - BAND_T) + 'px', height: BAND_T + 'px' }
      : { top: r.top + 'px', height: r.height + 'px', left: (left - BAND_GAP - BAND_T) + 'px', width: BAND_T + 'px' });
  }
  return true;
}

let _raf = 0;
function _loop() {
  _raf = 0;
  for (const b of [..._bound]) { if (!b.isConnected) { _drop(b); _bound.delete(b); continue; } _sync(b); }
  if ([..._bound].some(_shown)) _raf = requestAnimationFrame(_loop);
}
function _kick() { if (!_raf && typeof requestAnimationFrame === 'function') _raf = requestAnimationFrame(_loop); }

/** comparison-block.js cmpBindPlus 가 묶을 때 부른다 — 골라짐·풀림·편집(class)이 바뀌면 다시 맞춘다. */
export function cmpBindBands(b) {
  if (!b || b._cmpBandsBound || typeof MutationObserver !== 'function') return;
  b._cmpBandsBound = true; _bound.add(b);
  new MutationObserver(() => { _sync(b); _kick(); }).observe(b, { attributes: true, attributeFilter: ['class'] });
  _sync(b); _kick();
}

/* 누름 = 고르기 · 끌기 = 순서. 끌기 꼴은 그리드 머리띠(_onGridHeadbandMouseDown)와 같다: 임계 4px · 놓을 자리 선 .grd-headband-drop · 조상 끌기 막음. */
function _onDown(e, b, axis, i, bandEl) {
  if (e.button !== 0) return;
  e.preventDefault(); e.stopPropagation();
  const restore = window.suppressAncestorDrag ? window.suppressAncestorDrag(b) : () => {};
  const x0 = e.clientX, y0 = e.clientY;
  let armed = false, at = null, line = null;
  const rects = () => (axis === 'col' ? _colEls(b) : _rowEls(b)).map(x => x.getBoundingClientRect());
  const mv = (ev) => {
    if (!armed && Math.abs(ev.clientX - x0) < DRAG_PX && Math.abs(ev.clientY - y0) < DRAG_PX) return;
    armed = true; bandEl.classList.add('is-dragging');
    const rs = rects(), p = axis === 'col' ? ev.clientX : ev.clientY;
    at = 0;
    rs.forEach((r, k) => { if (p > (axis === 'col' ? r.left + r.width / 2 : r.top + r.height / 2)) at = k + 1; });
    const edge = at < rs.length ? (axis === 'col' ? rs[at].left : rs[at].top) : (axis === 'col' ? rs[rs.length - 1].right : rs[rs.length - 1].bottom);
    const br = b.getBoundingClientRect();
    if (!line) {
      line = document.createElement('div'); line.className = 'grd-headband-drop'; line.dataset.cmpBand = b.id;
      line.style.cssText = 'position:absolute;z-index:97;pointer-events:none;'; _overlay()?.appendChild(line);
    }
    Object.assign(line.style, axis === 'col'
      ? { left: (edge - DROP_T / 2) + 'px', width: DROP_T + 'px', top: br.top + 'px', height: br.height + 'px' }
      : { top: (edge - DROP_T / 2) + 'px', height: DROP_T + 'px', left: br.left + 'px', width: br.width + 'px' });
  };
  const up = () => {
    document.removeEventListener('mousemove', mv); document.removeEventListener('mouseup', up);
    restore(); bandEl.classList.remove('is-dragging'); line?.remove();
    if (!_shown(b)) return;   // 끄는 사이 풀렸으면 쓰기 0
    if (armed) { if (at !== null) (axis === 'col' ? cmpMoveCol : cmpMoveRow)(b, i, at); return; }
    // 누름 = 그 칼럼/행 칸 전부 고르기 + 머리띠 표시(⌫ 대상)
    const cols = getComparisonCols(b.dataset);
    const cells = axis === 'col'
      ? (cols[i]?.rows || []).map((_, r) => ({ colIdx: i, rowIdx: r }))
      : cols.map((_, c) => ({ colIdx: c, rowIdx: i }));
    cmpSetSelCells(b, cells, cells[0], { axis, i });
    window.showComparisonProperties?.(b);
    _sync(b);
  };
  document.addEventListener('mousemove', mv); document.addEventListener('mouseup', up);
}

/* ⌫/Delete — 머리띠가 골라져 있으면 그 칼럼/행만 지운다(블럭 지우기보다 먼저 · window capture). */
if (typeof window !== 'undefined') window.addEventListener('keydown', (e) => {
  if (e.key !== 'Delete' && e.key !== 'Backspace') return;
  const a = document.activeElement;
  if (a && (a.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))) return;
  const b = [..._bound].find(x => x._cmpBand && _shown(x));
  if (!b) return;
  e.preventDefault(); e.stopImmediatePropagation();
  const { axis, i } = b._cmpBand;
  (axis === 'col' ? cmpDelCol : cmpDelRow)(b, i);
}, true);

window.cmpBindBands = cmpBindBands;
