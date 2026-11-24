// table-handles.js — 0.9.14 블럭 통일 T2 «표 캔버스 손잡이»(BRIEF-T2 · 시안 block-unify-mocks/table).
//   H1 ＋(열·행 끝 추가). 층 = 블럭 «밖»(#grd-plus-layer · #canvas 밖 ⇒ 저장·PNG·MCP 에 안 샌다 · grid-block.js E65 머리말).
//   ★표가 «골라졌을 때»만 붙이고 풀리면 걷는다 — 블럭 class 관찰(grid-block.js _bindGridPlusHover · comparison-block.js cmpBindPlus 꼴).
//   ★배선 = block-drag.js isTableB 갈래 한 줄(window.tblBindHandles).
(function () {
  'use strict';
  const MAX_COLS = 32, MAX_ROWS = 500;
  const PLUS_EDGE_CLEAR = 6;   // grid-block.js GRID_PLUS_EDGE_CLEAR 와 같은 값(변 손잡이 반 3.5 + 틈 2.5)
  const live = new Map();      // block → { col, row } (골라진 표만)
  const shown = (b) => !!(b && b.isConnected && b.classList.contains('selected') && !b.classList.contains('editing'));
  const table = (b) => b.querySelector('.tb-table');
  // 논리 열 수 = 첫 행 colspan 합(첫 행엔 위에서 내려오는 rowspan 이 없다) — 매 프레임 부르니 칸 셈 전체를 돌리지 않는다
  const colCount = (b) => { const tr = table(b)?.rows[0]; return tr ? [...tr.cells].reduce((a, c) => a + (c.colSpan || 1), 0) : 0; };
  const rowCount = (b) => table(b)?.tBodies[0]?.rows.length || 0;

  /* ＋ 층 — grid-block.js _gridPlusLayer 와 같은 자리(#canvas-scaler 끝). 없으면 만든다. */
  function plusLayer() {
    let L = document.getElementById('grd-plus-layer');
    if (L) return L;
    const scaler = document.getElementById('canvas-scaler');
    if (!scaler) return null;
    L = document.createElement('div'); L.id = 'grd-plus-layer'; scaler.appendChild(L);
    return L;
  }

  /* ══ H1 ＋ ═════════════════════════════════════════════════════════════════════════════════
     ★패널과 «같은 함수» — prop-table.js(T1)의 칸 수 문 window.tblResizeTo(피커도 이것). 거절·헤더 병합 풀림 알림·push-after 이력 한 칸은 그 문이 한다.
     앞 checkpoint 는 꼭대기 맞춤(⌘Z 한 번 = ＋ 한 번). */
  function addAtEnd(block, axis) {
    const C = colCount(block), R = rowCount(block);
    if (axis === 'col' ? C >= MAX_COLS : R >= MAX_ROWS) return false;
    if (typeof window.tblResizeTo !== 'function') return false;
    window.ensureHistoryCheckpoint?.();
    const ok = window.tblResizeTo(block, axis === 'col' ? C + 1 : C, axis === 'row' ? R + 1 : R);
    const st = live.get(block); if (st) st.dirty = true;
    if (ok && block.classList.contains('selected')) window.showTableProperties?.(block);
    return ok;
  }
  function makePlus(block, axis) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ln-add-btn';   // ⛔.grd-add-btn 아님 — 문서 전체 개수를 세는 시험(comparison-block.js t13C-10 머리말)
    b.dataset.grdAdd = axis;      // css 자리 규칙(col = 가운데 · row = 위 끝) 빌림
    b.dataset.tblAdd = axis;
    if (block.id) b.dataset.tblFor = block.id;
    b.title = axis === 'col' ? '열 추가' : '행 추가';
    b.setAttribute('aria-label', b.title);
    b.addEventListener('mousedown', (e) => { e.stopPropagation(); e.preventDefault(); });
    b.addEventListener('dblclick', (e) => { e.stopPropagation(); e.preventDefault(); });
    b.addEventListener('click', (e) => { e.stopPropagation(); e.preventDefault(); if (!b.disabled) addAtEnd(block, axis); });
    return b;
  }

  function drop(block) {
    const p = live.get(block);
    if (p) { p.col.remove(); p.row.remove(); }
    live.delete(block);
  }

  /* 자리 — grid-block.js _placeGridAddBtns 와 같은 식(스케일러 로컬 = 화면 / (currentZoom/100)). */
  function place(block, p) {
    const L = plusLayer();
    if (!L) return;
    if (!p.col.isConnected) L.appendChild(p.col);
    if (!p.row.isConnected) L.appendChild(p.row);
    const sr = L.parentElement.getBoundingClientRect();
    const scale = (window.currentZoom || 40) / 100;
    const br = block.getBoundingClientRect();
    const put = (b, x, y) => { const l = (x - sr.left) / scale + 'px', t = (y - sr.top) / scale + 'px'; if (b.style.left !== l) b.style.left = l; if (b.style.top !== t) b.style.top = t; };
    put(p.col, br.right + PLUS_EDGE_CLEAR + (p.col.offsetWidth * scale) / 2, (br.top + br.bottom) / 2);
    put(p.row, (br.left + br.right) / 2, br.bottom);
    const fc = colCount(block) >= MAX_COLS, fr = rowCount(block) >= MAX_ROWS;
    if (p.col.disabled !== fc) p.col.disabled = fc;
    if (p.row.disabled !== fr) p.row.disabled = fr;
  }

  let raf = 0;
  function loop() {
    raf = 0;
    for (const [blk, p] of [...live]) {
      if (!shown(blk)) { drop(blk); continue; }   // 풀림·삭제·⌘Z 교체·편집
      place(blk, p);
    }
    if (live.size) raf = requestAnimationFrame(loop);
  }

  function sync(block) {
    if (!shown(block)) { drop(block); return; }
    if (!live.has(block)) live.set(block, { col: makePlus(block, 'col'), row: makePlus(block, 'row') });
    place(block, live.get(block));
    if (!raf && typeof requestAnimationFrame === 'function') raf = requestAnimationFrame(loop);
  }

  function bind(block) {
    if (!block || block._tblHandlesBound || typeof MutationObserver !== 'function') return;
    block._tblHandlesBound = true;
    new MutationObserver(() => sync(block)).observe(block, { attributes: true, attributeFilter: ['class'] });
    sync(block);
  }
  window.tblBindHandles = bind;
  window.tblAddAtEnd = addAtEnd;
})();
