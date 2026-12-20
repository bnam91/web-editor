// table-cell-select.js — #5-b 테이블 바디셀 rowspan/colspan 병합
//   · 셀 «선택» 모델: shift-click 범위 + 드래그 사각 선택 → .cell-selected
//   · 병합/해제: mergeSelectedCells() / unmergeCell(cell)  (⌘M + 우클릭에서 호출)
//   · 대상은 «tbody 바디셀(td)»만 — thead 헤더 병합(mergedHeaderCols) 인프라와 완전 분리.
//   · block-drag / prop-table 와 독립. 편집(dblclick contenteditable)과 배타.
(function () {
  'use strict';
  const DRAG_THRESH = 3;

  // ── 논리 그리드 (rowspan/colspan 반영) ──────────────────────────
  // trs: tr 배열. 반환 grid[r][c] = { cell, ar, ac, isAnchor, phys, rs, cs }
  //   ar/ac = 앵커(좌상) 논리좌표, isAnchor = 그 셀의 좌상 슬롯인지, phys = tr 내 물리 인덱스.
  const buildGrid = (trs) => window.cellSpanGrid.build(trs);   // S1 — 칸 셈 한 벌(js/cell-span-grid.js)
  window.__tableBuildGrid = buildGrid;

  const bodyTrs = (tbody) => [...tbody.querySelectorAll(':scope > tr')];
  const gridColCount = (grid) => window.cellSpanGrid.colCount(grid);
  const spanOf = (cell) => ({
    rs: Math.max(1, parseInt(cell.getAttribute('rowspan') || '1', 10) || 1),
    cs: Math.max(1, parseInt(cell.getAttribute('colspan') || '1', 10) || 1),
  });

  function findCellPos(grid, cell) {
    for (let r = 0; r < grid.length; r++) {
      const row = grid[r]; if (!row) continue;
      for (let c = 0; c < row.length; c++) {
        if (row[c] && row[c].cell === cell && row[c].isAnchor) return { r, c };
      }
    }
    return null;
  }

  // 앵커셀~포커스셀 → 병합셀의 전체 span 을 포함해 «안정될 때까지» 확장한 직사각 범위.
  function rectFrom(grid, aCell, fCell) {
    const pa = findCellPos(grid, aCell), pf = findCellPos(grid, fCell);
    if (!pa || !pf) return null;
    const sa = spanOf(aCell), sf = spanOf(fCell);
    let r0 = Math.min(pa.r, pf.r), c0 = Math.min(pa.c, pf.c);
    let r1 = Math.max(pa.r + sa.rs - 1, pf.r + sf.rs - 1);
    let c1 = Math.max(pa.c + sa.cs - 1, pf.c + sf.cs - 1);
    let changed = true, guard = 0;
    while (changed && guard++ < 2000) {
      changed = false;
      for (let r = r0; r <= r1; r++) {
        for (let c = c0; c <= c1; c++) {
          const slot = grid[r] && grid[r][c];
          if (!slot) continue;
          const rs = slot.rs, cs = slot.cs;
          const cr0 = slot.ar, cc0 = slot.ac, cr1 = slot.ar + rs - 1, cc1 = slot.ac + cs - 1;
          if (cr0 < r0) { r0 = cr0; changed = true; }
          if (cc0 < c0) { c0 = cc0; changed = true; }
          if (cr1 > r1) { r1 = cr1; changed = true; }
          if (cc1 > c1) { c1 = cc1; changed = true; }
        }
      }
    }
    return { r0, c0, r1, c1 };
  }

  // 셀 선택을 유발한 마우스 상호작용 직후의 click 이벤트를 1회 삼킴 —
  // block-drag click 핸들러(→ deselectAll → 셀 선택 소거)로 전파되는 것을 막는다.
  function armClickSwallow() { window.swallowNextClick({ on: document }); }   // 220 — 0ms 꼴 한 벌(js/click-swallow.js)

  /* 표 리뷰 1차 ② — 걷은 뒤 class 가 비면 속성째 뗀다(옛 문서 칸 클릭·Esc·저장 = <td class=""> 바이트 변화 + ⌘Z 빈 걸음이던 것) */
  function unmark(c) { c.classList.remove('cell-selected'); if (!c.classList.length) c.removeAttribute('class'); }
  function clearMarks() {
    document.querySelectorAll('td.cell-selected, th.cell-selected').forEach(unmark);
  }
  function clearSel() { clearMarks(); window._tblSel = null; }
  window.tableClearCellSelection = clearSel;
  window.tblClearSelection = clearSel;   // 0.9.14 표 통일 — 캔버스 손잡이(T2)가 부르는 이름

  // 본문 논리 좌표 사각(거꾸로·표 밖은 맞춰 자름) → 병합 칸을 품도록 펼쳐 고른다. 펼친 사각 또는 null.
  window.tblSelectRect = function (block, r0, c0, r1, c1) {
    const tbody = block && block.classList && block.classList.contains('table-block') && block.querySelector('.tb-table tbody');
    if (!tbody) return null;
    const grid = buildGrid(bodyTrs(tbody));
    const R = grid.length, C = gridColCount(grid);
    if (!R || !C) return null;
    const cl = (v, n) => Math.max(0, Math.min(n - 1, v | 0));
    const a = grid[cl(Math.min(r0, r1), R)][cl(Math.min(c0, c1), C)];
    const b = grid[cl(Math.max(r0, r1), R)][cl(Math.max(c0, c1), C)];
    if (!a || !b) return null;
    applyRect(tbody, a.cell, b.cell);
    return window._tblSel ? { ...window._tblSel.rect } : null;
  };

  // 앵커/포커스 셀로 직사각 범위 마킹
  function applyRect(tbody, aCell, fCell) {
    const grid = buildGrid(bodyTrs(tbody));
    const rect = rectFrom(grid, aCell, fCell);
    if (!rect) return;
    clearMarks();
    const seen = new Set();
    for (let r = rect.r0; r <= rect.r1; r++) {
      for (let c = rect.c0; c <= rect.c1; c++) {
        const slot = grid[r] && grid[r][c];
        if (slot && slot.isAnchor && !seen.has(slot.cell)) {
          seen.add(slot.cell);
          slot.cell.classList.add('cell-selected');
        }
      }
    }
    window._tblSel = { tbody, anchorCell: aCell, rect };
  }

  function toggleCell(tbody, cell) {
    const st = window._tblSel;
    if (!st || st.tbody !== tbody) clearMarks();
    if (cell.classList.contains('cell-selected')) unmark(cell); else cell.classList.add('cell-selected');
    const sel = [...tbody.querySelectorAll('td.cell-selected')];
    if (!sel.length) { window._tblSel = null; return; }
    const grid = buildGrid(bodyTrs(tbody));
    let r0 = Infinity, c0 = Infinity, r1 = -1, c1 = -1, area = 0;
    for (const td of sel) {
      const p = findCellPos(grid, td); if (!p) continue;
      const { rs, cs } = spanOf(td);
      r0 = Math.min(r0, p.r); c0 = Math.min(c0, p.c); r1 = Math.max(r1, p.r + rs - 1); c1 = Math.max(c1, p.c + cs - 1); area += rs * cs;
    }
    const full = area === (r1 - r0 + 1) * (c1 - c0 + 1);
    window._tblSel = { tbody, anchorCell: cell.classList.contains('cell-selected') ? cell : sel[sel.length - 1], rect: full ? { r0, c0, r1, c1 } : null };
  }
  // 고르기가 바뀌면 패널을 다시 그린다(칸 있으면 칸 패널 · prop-table.js 가 가른다)
  function notify(block) { if (block.classList.contains('selected')) window.showTableProperties?.(block); }

  // ── S2(0.9.14 테이블 리팩터) — 칸 범위 ⌘C → OS 글자 TSV ─────────────────
  //   그리드 _grdRangeClipText(prop-grid.js)와 같은 자: 칸 글 innerText · 칸 안 탭/줄바꿈 → 공백 · 병합은 앵커에만 ·
  //   placeholder · 그림 행 = 빈 글 · 모두 비면 «고디터 표 칸 w×h». 범위 없으면 false(블럭 복사 그대로 · editor.js _appCopy).
  //   표 DOM 은 안 바꾼다 — 읽기만.
  window.tblCopyRange = function () {
    const st = window._tblSel;
    const tbody = st && st.tbody;
    if (!tbody || !tbody.isConnected || !st.rect) return false;
    const block = tbody.closest('.table-block');
    if (!block || !block.classList.contains('selected')) return false;
    if (!tbody.querySelector('td.cell-selected')) return false;
    const grid = buildGrid(bodyTrs(tbody));
    const { r0, c0, r1, c1 } = st.rect;
    const textOf = (slot) => {
      if (!slot || !slot.isAnchor) return '';
      const cell = slot.cell;
      if (cell.dataset.isPlaceholder === 'true' || cell.closest('tr')?.dataset.rowImg === 'true') return '';
      return (cell.innerText || '').replace(/[\t\r\n]+/g, ' ').trim();
    };
    const lines = [];
    for (let r = r0; r <= r1; r++) {
      const row = [];
      for (let c = c0; c <= c1; c++) row.push(textOf(grid[r] && grid[r][c]));
      lines.push(row.join('\t'));
    }
    const w = c1 - c0 + 1, h = r1 - r0 + 1;
    const tsv = lines.join('\n');
    window.claimInternalClipboard?.(tsv.replace(/[\t\n]/g, '') ? tsv : `고디터 표 칸 ${w}×${h}`);
    window.showToast?.(`표 칸 ${w}×${h} 복사됨`);
    return true;
  };

  // ── S3(0.9.14 테이블 리팩터) — 엑셀 TSV → 고른 칸부터 붙여넣기 ─────────────
  //   paste 사건(OS 글은 여기에만 실린다 · ⌘V keydown 길은 _scratchJustHandledPaste 를 보고 물러난다 — vector-block.js 와 같은 꼴).
  //   조건: 본문 칸 고름(편집 중 아님) · 그림 클립 아님 · 글에 탭 또는 줄바꿈 · 고디터 안 클립이 더 새로우면(우리 TSV 제외) 손 0.
  //   표보다 크면 행 늘림(≤500 · 패널 «+» 와 같은 꼴) · 열은 자르고 알림 · 대상 안 병합 칸 = 거절 + 알림 · 그림 행 칸은 건너뜀.
  //   shortcut: 엑셀 따옴표 칸(칸 안 줄바꿈 "a\nb")은 줄로 갈라 읽는다 — 그런 칸이 실제로 오면 RFC4180 식 파싱으로.
  const TBL_ROWS_MAX = 500;   // addTableBlock 의 행 상한과 같은 값(block-factory.js)
  function _newBodyRow(block, tbody, cols) {
    const tr = document.createElement('tr');
    for (let i = 0; i < cols; i++) { const td = document.createElement('td'); td.setAttribute('contenteditable', 'false'); tr.appendChild(td); }
    const rh = parseInt(block.dataset.rowH) || 0;
    const prevH = rh > 0 ? rh : (tbody.lastElementChild ? tbody.lastElementChild.offsetHeight : 0);
    if (prevH > 0) tr.style.height = prevH + 'px';
    tbody.appendChild(tr);
  }
  document.addEventListener('paste', (e) => {
    const a = document.activeElement;
    if (a && (a.isContentEditable || a.tagName === 'INPUT' || a.tagName === 'TEXTAREA')) return;
    const st = window._tblSel, tbody = st && st.tbody;
    if (!tbody || !tbody.isConnected || !st.rect || !tbody.querySelector('td.cell-selected')) return;
    const block = tbody.closest('.table-block');
    if (!block || !block.classList.contains('selected')) return;
    if ([...(e.clipboardData?.items || [])].some((it) => it.type.startsWith('image/'))) return;
    const text = e.clipboardData?.getData('text/plain') || '';
    if (!/[\t\n\r]/.test(text)) return;
    if (window.clipboardPrefersInternal?.(e) && window._internalClipboardText !== text) return;
    e.preventDefault();
    window._scratchJustHandledPaste = true;
    setTimeout(() => { window._scratchJustHandledPaste = false; }, 100);

    const rows = text.replace(/\r\n?/g, '\n').replace(/\n$/, '').split('\n').map((l) => l.split('\t'));
    const h = rows.length, w = Math.max(...rows.map((r) => r.length));
    const { r0, c0 } = st.rect;
    let grid = buildGrid(bodyTrs(tbody));
    const C = gridColCount(grid);
    const wc = Math.min(w, C - c0);
    const hc = Math.min(h, TBL_ROWS_MAX - r0);
    if (wc <= 0 || hc <= 0) { window.showToast?.('붙일 자리가 표 밖이에요'); return; }
    for (let r = r0; r < Math.min(r0 + hc, grid.length); r++) {
      for (let c = c0; c < c0 + wc; c++) {
        const s = grid[r] && grid[r][c];
        if (s && (s.rs > 1 || s.cs > 1)) { window.showToast?.('붙일 자리에 병합된 칸이 있어요 — 병합을 풀고 붙여 주세요'); return; }
      }
    }
    window.ensureHistoryCheckpoint?.();
    while (bodyTrs(tbody).length < r0 + hc) _newBodyRow(block, tbody, C);
    grid = buildGrid(bodyTrs(tbody));
    for (let i = 0; i < hc; i++) {
      for (let j = 0; j < wc; j++) {
        const s = grid[r0 + i] && grid[r0 + i][c0 + j];
        if (!s || !s.isAnchor || s.cell.closest('tr')?.dataset.rowImg === 'true') continue;
        const v = rows[i][j] ?? '';
        if (v === '' && s.cell.dataset.isPlaceholder === 'true') continue;   // 빈 글로 안내 글(placeholder)을 지우지 않는다
        if (window.tblSetCellText) window.tblSetCellText(s.cell, v); else s.cell.textContent = v;   // S6 — 칸 그림은 남긴다
        delete s.cell.dataset.isPlaceholder;
      }
    }
    applyRect(tbody, grid[r0][c0].cell, grid[r0 + hc - 1][c0 + wc - 1].cell);
    window.pushHistory?.('표 붙여넣기');
    window.scheduleAutoSave?.();
    const cut = [w > wc ? `${w - wc}열` : '', h > hc ? `${h - hc}행` : ''].filter(Boolean).join(' · ');
    window.showToast?.(cut ? `표 칸 ${wc}×${hc} 붙임 — ${cut} 잘림(표 밖)` : `표 칸 ${wc}×${hc} 붙임`);
    if (block.classList.contains('selected')) window.showTableProperties?.(block);
  });

  // ── 병합 ──────────────────────────────────────────────────────
  window.mergeSelectedCells = function () {
    const st = window._tblSel;
    const tbody = st && st.tbody;
    if (!tbody || !tbody.isConnected) { window.showToast?.('병합할 셀을 선택하세요'); return; }
    const selected = [...tbody.querySelectorAll('td.cell-selected')];
    if (selected.length === 1 && (selected[0].colSpan > 1 || selected[0].rowSpan > 1)) { window.unmergeCell?.(selected[0]); return; }   // 15366 7-8 — 합친 칸 하나 + ⌘M = 풀기(우클릭·셀 패널과 같은 토글)
    if (selected.length < 2) { window.showToast?.('병합할 셀을 2개 이상 선택하세요'); return; }

    const grid = buildGrid(bodyTrs(tbody));
    let r0 = Infinity, c0 = Infinity, r1 = -1, c1 = -1, sumArea = 0;
    for (const cell of selected) {
      const p = findCellPos(grid, cell);
      if (!p) { window.showToast?.('병합 실패: 셀 위치 오류'); return; }
      const { rs, cs } = spanOf(cell);
      r0 = Math.min(r0, p.r); c0 = Math.min(c0, p.c);
      r1 = Math.max(r1, p.r + rs - 1); c1 = Math.max(c1, p.c + cs - 1);
      sumArea += rs * cs;
    }
    // 완전 타일링(직사각) 검증 — 넓이 합 == 범위 넓이
    const rectArea = (r1 - r0 + 1) * (c1 - c0 + 1);
    if (sumArea !== rectArea) { window.showToast?.('직사각형 범위만 병합할 수 있어요'); return; }
    const tl = grid[r0] && grid[r0][c0];
    if (!tl || !tl.isAnchor) { window.showToast?.('직사각형 범위만 병합할 수 있어요'); return; }
    const tlCell = tl.cell;

    window.pushHistory?.('셀 병합');
    // 텍스트 무손실: 좌상 먼저 + 나머지 비어있지 않은 텍스트 이어붙임(행/열 순서)
    const texts = [];
    const anchors = new Set();
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        const slot = grid[r] && grid[r][c];
        if (slot && slot.isAnchor && !anchors.has(slot.cell)) {
          anchors.add(slot.cell);
          const t = (slot.cell.textContent || '').trim();
          if (t) texts.push(t);
        }
      }
    }
    if (!tlCell.querySelector(':scope > .tbl-img-cell')) {   // #20 — 좌상 그림 0 이면 차례 첫 칸 그림을 옮김(둘 다 그림 = 좌상 우선 · 지금 꼴)
      const src = [...anchors].find((c) => c !== tlCell && c.querySelector(':scope > .tbl-img-cell'));
      if (src) { tlCell.insertBefore(src.querySelector(':scope > .tbl-img-cell'), tlCell.firstChild); tlCell.dataset.cellImg = 'true'; delete tlCell.dataset.isPlaceholder; }
    }
    anchors.forEach(cell => { if (cell !== tlCell) cell.remove(); });
    const rspan = r1 - r0 + 1, cspan = c1 - c0 + 1;
    if (rspan > 1) tlCell.setAttribute('rowspan', String(rspan)); else tlCell.removeAttribute('rowspan');
    if (cspan > 1) tlCell.setAttribute('colspan', String(cspan)); else tlCell.removeAttribute('colspan');
    const merged = texts.join(' ');
    if (merged !== (tlCell.textContent || '').trim()) { if (window.tblSetCellText) window.tblSetCellText(tlCell, merged); else tlCell.textContent = merged; }

    clearMarks();
    tlCell.classList.add('cell-selected');
    window._tblSel = { tbody, anchorCell: tlCell };
    window.buildLayerPanel?.();
    window.scheduleAutoSave?.();
    window.showToast?.('셀 병합됨');
  };

  // ── 병합 해제 ─────────────────────────────────────────────────
  function insertEmptyAt(tbody, r, c, template) {
    const trs = bodyTrs(tbody);
    const tr = trs[r]; if (!tr) return;
    const grid = buildGrid(trs);
    const rowSlots = grid[r] || [];
    // 이 tr에 물리적으로 존재하는(=앵커 ar==r) 셀 중 논리 시작열 >= c 인 첫 셀 앞에 삽입
    let before = null;
    for (const child of [...tr.children]) {
      if (child.tagName !== 'TD' && child.tagName !== 'TH') continue;
      let startC = -1;
      for (let cc = 0; cc < rowSlots.length; cc++) {
        if (rowSlots[cc] && rowSlots[cc].cell === child && rowSlots[cc].isAnchor) { startC = cc; break; }
      }
      if (startC >= c) { before = child; break; }
    }
    const td = document.createElement('td');
    td.setAttribute('contenteditable', 'false');
    if (template) {
      if (template.className) { td.className = template.className; unmark(td); }
      const ta = template.style && template.style.textAlign;
      if (ta) td.style.textAlign = ta;
    }
    td.textContent = '';
    if (before) tr.insertBefore(td, before); else tr.appendChild(td);
  }

  window.unmergeCell = function (cell) {
    if (!cell) { window.showToast?.('병합된 셀을 우클릭하세요'); return; }
    const tbody = cell.closest('tbody'); if (!tbody) return;
    const { rs, cs } = spanOf(cell);
    if (rs === 1 && cs === 1) { window.showToast?.('병합된 셀이 아니에요'); return; }
    const grid0 = buildGrid(bodyTrs(tbody));
    const p = findCellPos(grid0, cell); if (!p) return;
    const r0 = p.r, c0 = p.c;

    window.pushHistory?.('셀 병합 해제');
    const template = cell;
    cell.removeAttribute('rowspan');
    cell.removeAttribute('colspan');
    // 빈 셀 복원 — (r0,c0) 제외한 rect 전 위치, 행/열 오름차순(삽입 시 재계산으로 위치 정합)
    for (let r = r0; r < r0 + rs; r++) {
      for (let c = c0; c < c0 + cs; c++) {
        if (r === r0 && c === c0) continue;
        insertEmptyAt(tbody, r, c, template);
      }
    }
    clearMarks();
    cell.classList.add('cell-selected');
    window._tblSel = { tbody, anchorCell: cell };
    window.buildLayerPanel?.();
    window.scheduleAutoSave?.();
    window.showToast?.('병합 해제됨');
  };

  // 이 mousedown 에서 «실제로 드래그가 일어났을 때만» 직후 click 1회를 삼킨다.
  // (편집 중 셀의 텍스트 부분선택 보존용 — 순수 클릭은 일반 흐름 유지)
  function swallowClickIfDragged(downEv) {
    const sx = downEv.clientX, sy = downEv.clientY;
    let moved = false;
    const onMove = (ev) => {
      if (Math.abs(ev.clientX - sx) >= DRAG_THRESH || Math.abs(ev.clientY - sy) >= DRAG_THRESH) moved = true;
    };
    const onUp = () => {
      document.removeEventListener('mousemove', onMove, true);
      document.removeEventListener('mouseup', onUp, true);
      if (moved) armClickSwallow();
    };
    document.addEventListener('mousemove', onMove, true);
    document.addEventListener('mouseup', onUp, true);
  }

  // 셀에서 시작한 드래그 동안만 조상의 HTML5 드래그를 끈다.
  // ⚠️조상 .row 가 draggable="true" 라 press+move 가 dragstart 로 넘어가면 mousemove 가
  //   끊겨(실측: mousemove 2 · dragstart 1 · dragover 14) 사각 선택이 «첫 셀 1개»에서 멈춘다.
  //   block-drag.js 의 프레임 pointerdown 선례와 같은 패턴. thead 셀·블록 여백은 이 경로를
  //   타지 않고, 테이블 미선택 상태에선 애초에 여기 못 오므로 테이블 이동은 그대로 가능하다.
  // ★2026-09-04 P2: 구현은 drag-utils.js `suppressAncestorDrag`로 옮겼다(그리드 블록 열 경계
  //   드래그가 같은 문제를 겪어 공유화, PLAN-gridblock.md §5-B-4) — 동작은 완전히 동일(복붙 없음).
  //   ⚠️여기서 `const f = window.suppressAncestorDrag`로 «값을 미리 캡처»하면 안 된다 —
  //   이 파일은 classic script 라 drag-utils.js(ESM, deferred)보다 먼저 실행돼(index.html 순서)
  //   그 시점엔 아직 undefined 다. 실제 호출(mousedown 런타임)때 window 에서 다시 읽는다.
  function suppressAncestorDrag(block) { return window.suppressAncestorDrag(block); }

  /* 310 — 끄는 점을 그 줄 상자 안으로 죄어 그 자리 칸을 찾는다(시트 꼴: 표 밖에서 놓아도 범위는 가장자리 칸까지로 잘려 남음).
     elementsFromPoint = 위에 덮인 손잡이 층(.tbl-gutter 등)을 지나 칸을 찾는다. */
  function cellAtClamped(ev, box, sel, within) {
    const x = Math.min(Math.max(ev.clientX, box.left + 1), box.right - 1), y = Math.min(Math.max(ev.clientY, box.top + 1), box.bottom - 1);
    for (const n of document.elementsFromPoint(x, y)) { const c = n.closest?.(sel); if (c && within(c)) return c; }
    return null;
  }

  // ── 6단계 — 헤더 칸 고르기(클릭 · ⇧ 가로 범위) → ⌘M/우클릭 합치기·풀기 ─────────
  //   저장 = 옛 키 mergedHeaderCols 그대로(updateTableBlock 한 문). 고르기 표식 = th.cell-selected(본문과 같은 표식 · 한 번에 한 쪽).
  //   ⌘클릭(띄엄띄엄) = 거절. shortcut: 헤더는 한 줄(thead 첫 tr)만 본다 — 여러 줄 헤더가 생기면 cellSpanGrid 로.
  const headTh = (block) => [...(block.querySelector('.tb-table > thead > tr')?.children || [])].filter((c) => c.tagName === 'TH');
  function headSpans(block) {   // [{th, c0, c1}] 논리 열
    let c = 0;
    return headTh(block).map((th) => { const n = Math.max(1, th.colSpan || 1); const o = { th, c0: c, c1: c + n - 1 }; c += n; return o; });
  }
  function markHead(block, a, b) {
    clearMarks(); window._tblSel = null;
    const sp = headSpans(block);
    let lo = Math.min(a, b), hi = Math.max(a, b);
    sp.forEach((x) => { if (x.c1 >= lo && x.c0 <= hi) { lo = Math.min(lo, x.c0); hi = Math.max(hi, x.c1); } });
    sp.forEach((x) => { if (x.c0 >= lo && x.c1 <= hi) x.th.classList.add('cell-selected'); });
    return { lo, hi };
  }
  let _hAnchor = null;   // { block, c }
  window.tblHeaderMergeToggle = function (block) {
    block = block || document.querySelector('.table-block.selected');
    if (!block) return false;
    const sp = headSpans(block).filter((x) => x.th.classList.contains('cell-selected'));
    if (!sp.length) return false;
    let cur = [];
    try { cur = JSON.parse(block.dataset.mergedHeaderCols || '[]'); } catch (_) { cur = []; }
    if (!Array.isArray(cur)) cur = [];
    const lo = sp[0].c0, hi = sp[sp.length - 1].c1;
    let next;
    if (sp.length === 1 && lo !== hi) next = cur.filter(([s]) => s !== lo);          // 합친 칸 하나 = 풀기
    else if (sp.length >= 2) next = cur.filter(([s, n]) => s + n - 1 < lo || s > hi).concat([[lo, hi - lo + 1]]).sort((x, y) => x[0] - y[0]);
    else { window.showToast?.('헤더 칸 두 개 이상 고르고 ⌘M'); return true; }
    // 헤더 글 무손실 — mergedHeaderCols 만 주면 updateTableBlock 이 옛 th 글을 «차례대로» 다시 깔아 합친 뒤 칸 글이 밀리고 끝 글이 잘린다.
    //   새 칸마다 «그 논리 열 범위에 있던 옛 칸 글»을 이어붙인 headers(시각 칸 목록)를 같이 준다(본문 mergeSelectedCells 와 같은 꼴 · 풀면 첫 칸에만) — 한 번에 그려 ⌘Z 한 칸.
    const before = headSpans(block).map((x) => ({ c0: x.c0, t: (x.th.textContent || '').trim() }));
    const C = before.length ? headSpans(block).slice(-1)[0].c1 + 1 : 0;
    const headers = [];
    for (let c = 0; c < C;) {
      const m = next.find(([s0]) => s0 === c);
      const n = m ? m[1] : 1;
      headers.push(before.filter((o) => o.c0 >= c && o.c0 < c + n).map((o) => o.t).filter(Boolean).join(' '));
      c += n;
    }
    const r = window.updateTableBlock?.(block.id, { headers, mergedHeaderCols: next });
    if (!r || r.ok === false) { window.showToast?.('헤더 병합 실패: ' + (r?.message || '')); return true; }
    const tip = window.getHistoryTip?.();
    if (sp.length === 1) markHead(block, lo, lo); else markHead(block, lo, hi);
    // 고르기 표식을 걷은 자리에 class="" 가 남아 끝 표본과 어긋나면 ⌘Z 가 «되돌리기 전 체크포인트»를 하나 더 쌓는다 → 끝 표본을 제자리에서 다시 찍는다(새 칸 0)
    if (tip && tip.seq != null) window.restampHistoryTop?.(tip.seq);
    window.scheduleAutoSave?.();
    window.showToast?.(sp.length === 1 ? '헤더 병합 풀림' : `헤더 칸 ${hi - lo + 1}칸 합침`);
    return true;
  };

  document.addEventListener('mousedown', (e) => {
    if (e.button !== 0) return;
    const th = e.target.closest && e.target.closest('.table-block .tb-table > thead th');
    if (!th) return;
    const block = th.closest('.table-block');
    if (!block || !block.classList.contains('selected')) return;
    if (th.getAttribute('contenteditable') === 'true') return;
    if (document.activeElement && document.activeElement.isContentEditable) return;
    const me = headSpans(block).find((x) => x.th === th);
    if (!me) return;
    e.preventDefault();
    e.stopPropagation();
    armClickSwallow();
    if (e.metaKey || e.ctrlKey) { window.showToast?.('헤더는 이어진 가로 범위만 합칠 수 있어요 — ⇧클릭으로 고르세요'); return; }
    if (e.shiftKey && _hAnchor && _hAnchor.block === block) { markHead(block, _hAnchor.c, me.c0); notify(block); return; }
    markHead(block, me.c0, me.c1); _hAnchor = { block, c: me.c0 };
    notify(block);
    /* 310 — 헤더 칸 끌기 = 가로 범위(본문 사각 끌기와 같은 결) · 표 밖에서 놓아도 가장자리 칸까지 남음 · 놓을 때 click 을 삼켜(누를 때 건 것은 다음 틱에 걷힘) 표 고름이 안 풀린다 */
    const htr = th.parentElement, restore = suppressAncestorDrag(block);
    const onMove = (ev) => {
      ev.preventDefault();
      const over = cellAtClamped(ev, htr.getBoundingClientRect(), 'th', (c) => c.parentElement === htr);
      const o = over && headSpans(block).find((x) => x.th === over);
      if (o) markHead(block, me.c0, o.c0 < me.c0 ? o.c0 : o.c1);
    };
    const onUp = () => {
      document.removeEventListener('mousemove', onMove, true);
      document.removeEventListener('mouseup', onUp, true);
      restore(); armClickSwallow(); notify(block);
    };
    document.addEventListener('mousemove', onMove, true);
    document.addEventListener('mouseup', onUp, true);
  }, true);

  // ── 셀 선택 입력(mousedown: shift-click / 드래그 사각) ──────────
  document.addEventListener('mousedown', (e) => {
    if (e.button !== 0) return;
    const cell = e.target.closest && e.target.closest('.table-block .tb-table tbody td');
    if (!cell) return;
    const block = cell.closest('.table-block');
    if (!block || !block.classList.contains('selected')) return;
    // 편집 중이면 셀«선택»은 안 한다(편집과 배타). 단 그냥 return 하면
    // 이 mousedown 으로 시작된 «텍스트 부분선택»이 직후 click → block-drag → deselectAll
    // (editor.js: 테이블의 모든 [contenteditable="true"] 를 false 로 되돌림)로 새면서
    // 방금 만든 선택이 통째로 사라진다. (실측: mouseup 시점엔 sel 이 살아 있고 click 직후 소멸.)
    // → 실제로 드래그가 일어났을 때만 그 click 1회를 삼켜 부분선택을 보존한다.
    //   (순수 클릭=캐럿 이동은 삼키지 않아 기존 동작 그대로.)
    if (cell.getAttribute('contenteditable') === 'true') { swallowClickIfDragged(e); return; }
    // S6 — 이미 골라진 칸의 그림 위 = 그림 편집(끌기 위치 · 아래 변 높이 · table-cell-img.js)
    if (!e.shiftKey && !e.metaKey && !e.ctrlKey && cell.classList.contains('cell-selected') && e.target.closest('.tbl-img-cell') && cell.dataset.cellImg === 'true'
        && window.tblCellImgGesture?.(e, cell)) return;
    if (document.activeElement && document.activeElement.isContentEditable) return;
    const tbody = cell.closest('tbody');
    if (!tbody) return;

    // 3단계(시안 v3) — ⌘클릭 = 한 칸 더하기/빼기. 고른 칸이 사각을 꽉 채우면 rect 를 둔다(⌘C·⌘V 가 씀) · 아니면 null(⌘M 은 표식으로 판정).
    if (e.metaKey || e.ctrlKey) {
      e.preventDefault();
      e.stopPropagation();
      toggleCell(tbody, cell);
      armClickSwallow();
      notify(block);
      return;
    }

    if (e.shiftKey) {
      const st = window._tblSel;
      const anchor = (st && st.tbody === tbody && st.anchorCell && tbody.contains(st.anchorCell))
        ? st.anchorCell : cell;
      e.preventDefault();
      e.stopPropagation();
      applyRect(tbody, anchor, cell);
      armClickSwallow();
      notify(block);
      return;
    }

    // 드래그 사각 선택 — threshold 넘으면 시작(순수 클릭은 일반 흐름 유지)
    // dragstart 는 threshold(3px)보다 «먼저» 뜰 수 있으므로 mousedown 시점에 미리 끈다.
    // 312 — 고른 표의 칸 누름은 칸 고름 몫이다(지디 124 판정 · 표 통째 옮기기 = 표 테두리) → 블럭 mousedown(자유 프레임 자식 끌기 block-drag.js)까지 안 보낸다(헤더 TH 와 같게).
    e.stopPropagation();
    /* 310◑(미카사 45판 A2) — 브라우저 글 고름도 끈다(헤더 TH 와 같게). 안 끄면 끄는 동안 칸 글이 파랗게 골라지고 진짜 마우스는 그 글 고름 끌기가 mousemove 를 가져가
       범위가 시작 칸에 멈춘다(흐름 표 · 표 밖 놓기 4/4). 칸 글 편집은 더블클릭(dblclick 사건)이라 그대로 · 편집 중 칸은 위에서 이미 돌아갔다. */
    e.preventDefault();
    const restoreAncestorDrag = suppressAncestorDrag(block);
    let started = false;
    const sx = e.clientX, sy = e.clientY;
    const onMove = (ev) => {
      if (!started) {
        if (Math.abs(ev.clientX - sx) < DRAG_THRESH && Math.abs(ev.clientY - sy) < DRAG_THRESH) return;
        started = true;
      }
      ev.preventDefault();
      const overCell = cellAtClamped(ev, tbody.getBoundingClientRect(), 'td', (c) => c.closest('tbody') === tbody);   // 310 — 표 밖이면 가장자리 칸
      if (overCell) {
        applyRect(tbody, cell, overCell);
      }
    };
    const onUp = () => {
      document.removeEventListener('mousemove', onMove, true);
      document.removeEventListener('mouseup', onUp, true);
      restoreAncestorDrag();
      // 직후 click을 삼켜 block-drag click(→deselectAll)이 방금 만든 셀 선택을 지우지 못하게 한다.
      // (0.9.14 3단계부터 순수 클릭도 «그 칸 하나»를 고르므로 늘 삼킨다 · 더블클릭 편집은 dblclick 사건이라 그대로)
      if (!started) applyRect(tbody, cell, cell);   // 3단계 — 맨 클릭 = 그 칸 하나
      armClickSwallow();
      notify(block);
    };
    document.addEventListener('mousemove', onMove, true);
    document.addEventListener('mouseup', onUp, true);
  }, true);
})();
