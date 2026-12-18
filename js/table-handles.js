// table-handles.js — 0.9.14 블럭 통일 T2 «표 캔버스 손잡이»(BRIEF-T2 · 시안 block-unify-mocks/table · 동작 정본 table.tpl.html).
//   H1 ＋(열·행 끝 추가) · H2 머리띠(고르기 · ⌫ 지우기) · H3 머리띠 끌어 순서 · H4 칸 경계 끌기 · H5 모서리·변 손잡이.
//   층 = 블럭 «밖» — ＋ 는 #grd-plus-layer(#canvas-scaler 안 · #canvas 밖) · 나머지는 #ss-handles-overlay(고정층).
//     ⇒ 저장·PNG·MCP 에 안 샌다(grid-block.js E65 머리말). 꼴 = 그리드 실클래스(.ln-add-btn · .grd-headband · .grd-overlay-handle).
//   ★표가 «골라졌을 때»만 붙이고 풀리면 걷는다 — 블럭 class 관찰(grid-block.js _bindGridPlusHover · comparison-block.js cmpBindPlus 꼴).
//     남이 고정층을 비워도(hideGridGutters 의 .grd-headband 일괄 remove 등) rAF 가 다음 프레임에 다시 세운다.
//   ★배선 = block-drag.js isTableB 갈래 한 줄(window.tblBindHandles). ⛔overlay-handles.js 손 0(탑 C4 임자).
(function () {
  'use strict';
  const MAX_COLS = 32, MAX_ROWS = 500;
  const PLUS_EDGE_CLEAR = 6;   // grid-block.js GRID_PLUS_EDGE_CLEAR 와 같은 값(변 손잡이 반 3.5 + 틈 2.5)
  const BAND_T = 16, BAND_GAP = 4, DROP_T = 2, GUT = 8, HALF = 3.5, DRAG_PX = 3;   // overlay-handles.js GRD_BAND_* · 거터 8 · 손잡이 7/2 · 끌기 임계와 같은 값 · #21(지디 ⓑ) 거터 8 그대로 + 안에서 «그냥 클릭» = 아래 칸·블럭으로 통과(_gutterTapThrough · 끌기 임계 DRAG_PX 넘을 때만 손잡이)
  const MIN_PX = 24;           // 열 폭·행 높이 바닥(모델 px · 시안 값)
  const live = new Map();      // block → 상태(골라진 표만)
  const shown = (b) => !!(b && b.isConnected && b.classList.contains('selected') && !b.classList.contains('editing'));
  const table = (b) => b.querySelector('.tb-table');
  const bodyRows = (b) => [...(table(b)?.tBodies[0]?.rows || [])];
  // 논리 열 수 = 첫 행 colspan 합(첫 행엔 위에서 내려오는 rowspan 이 없다) — 매 프레임 부르니 칸 셈 전체를 돌리지 않는다
  const colCount = (b) => { const tr = table(b)?.rows[0]; return tr ? [...tr.cells].reduce((a, c) => a + (c.colSpan || 1), 0) : 0; };
  const rowCount = (b) => table(b)?.tBodies[0]?.rows.length || 0;
  const scaleNow = () => (window.currentZoom || 40) / 100;
  const overlay = () => document.getElementById('ss-handles-overlay');
  const colLabel = (i) => (i >= 26 ? String.fromCharCode(64 + Math.floor(i / 26)) : '') + String.fromCharCode(65 + (i % 26));
  const toast = (m) => window.showToast?.(m);

  /* ＋ 층 — grid-block.js _gridPlusLayer 와 같은 자리(#canvas-scaler 끝). 없으면 만든다. */
  function plusLayer() {
    let L = document.getElementById('grd-plus-layer');
    if (L) return L;
    const scaler = document.getElementById('canvas-scaler');
    if (!scaler) return null;
    L = document.createElement('div'); L.id = 'grd-plus-layer'; scaler.appendChild(L);
    return L;
  }

  /* ── 공통: 이력 한 칸 + 뒷정리 ── */
  function commit(block, fn) {
    window.ensureHistoryCheckpoint?.();
    if (fn() === false) return false;
    window.tblClearSelection?.();
    window.pushHistory?.();
    window.scheduleAutoSave?.();
    const st = live.get(block); if (st) { st.band = null; st.dirty = true; }
    if (block.classList.contains('selected')) window.showTableProperties?.(block);
    return true;
  }

  /* ══ H1 ＋ ═════════════════════════════════════════════════════════════════════════════════
     ★패널과 «같은 함수» — prop-table.js(T1)의 칸 수 문 window.tblResizeTo(피커도 이것). 거절·헤더 병합 풀림 알림·push-after 이력 한 칸은 그 문이 한다.
     앞 checkpoint 는 꼭대기 맞춤(⌘Z 한 번 = ＋ 한 번). */
  function addAtEnd(block, axis) {
    const t = table(block);   // 표 리뷰 1차 ① — 열 수 = tblResizeTo 와 같은 «논리 열»(모든 행 · cell-span-grid) · 첫 행만 세면 헤더≠본문일 때 ＋행이 열을 잘랐다
    const C = t ? window.cellSpanGrid.colCount(window.cellSpanGrid.build([...t.querySelectorAll('tr')])) : 0, R = rowCount(block);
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
  /* 자리 — grid-block.js _placeGridAddBtns 와 같은 식(스케일러 로컬 = 화면 / (currentZoom/100)). */
  function placePlus(block, st) {
    const L = plusLayer();
    if (!L) return;
    if (!st.col.isConnected) L.appendChild(st.col);
    if (!st.row.isConnected) L.appendChild(st.row);
    const sr = L.parentElement.getBoundingClientRect();
    const scale = scaleNow();
    const br = block.getBoundingClientRect();
    const put = (b, x, y) => { const l = (x - sr.left) / scale + 'px', t = (y - sr.top) / scale + 'px'; if (b.style.left !== l) b.style.left = l; if (b.style.top !== t) b.style.top = t; };
    put(st.col, br.right + PLUS_EDGE_CLEAR + (st.col.offsetWidth * scale) / 2, (br.top + br.bottom) / 2);
    put(st.row, (br.left + br.right) / 2, br.bottom);
    const fc = colCount(block) >= MAX_COLS, fr = rowCount(block) >= MAX_ROWS;
    if (st.col.disabled !== fc) st.col.disabled = fc;
    if (st.row.disabled !== fr) st.row.disabled = fr;
  }

  /* ══ 칸 셈 · 화면 상자 ═══════════════════════════════════════════════════════════════════════
     논리 열 c 의 화면 상자 = 그 열«만» 덮는 칸(colspan 1)의 상자 — 본문 먼저, 보이는 헤더 다음. 다 합친 칸이면 그 칸을 등분. */
  function rebuildCache(block, st) {
    const t = table(block);
    const all = [...t.rows];
    const grid = window.cellSpanGrid.build(all);
    const n = colCount(block);
    const headN = t.tHead ? t.tHead.rows.length : 0;
    const headShown = t.tHead && getComputedStyle(t.tHead).display !== 'none';
    const order = [...all.keys()].slice(headN).concat(headShown ? [...Array(headN).keys()] : []);
    st.colRep = [];
    for (let c = 0; c < n; c++) {
      let rep = null;
      for (const r of order) { const e = grid[r] && grid[r][c]; if (e && e.cs === 1) { rep = { cell: e.cell, k: 0, n: 1 }; break; } }
      if (!rep) for (const r of order) { const e = grid[r] && grid[r][c]; if (e) { rep = { cell: e.cell, k: c - e.ac, n: e.cs }; break; } }
      st.colRep.push(rep);
    }
    st.dirty = false;
  }
  function colRect(st, c) {
    const rep = st.colRep[c];
    if (!rep) return null;
    const R = rep.cell.getBoundingClientRect();
    if (rep.n === 1) return R;
    const w = R.width / rep.n, left = R.left + w * rep.k;
    return { left, right: left + w, top: R.top, bottom: R.bottom, width: w, height: R.height };
  }
  /* 보이는 본문 행 [a, b] — 500행이면 보이는 행만 손잡이(H4). 행은 위→아래로 늘어서니 이분 탐색. */
  function visibleRows(rows, vTop, vBot) {
    const firstBelow = (y) => { let lo = 0, hi = rows.length; while (lo < hi) { const m = (lo + hi) >> 1; if (rows[m].getBoundingClientRect().bottom < y) lo = m + 1; else hi = m; } return lo; };
    const a = firstBelow(vTop);
    let b = a; while (b < rows.length && rows[b].getBoundingClientRect().top <= vBot) b++;
    return [a, b - 1];
  }
  function viewport() {
    const a = document.getElementById('canvas-area');
    return a ? a.getBoundingClientRect() : { top: 0, bottom: innerHeight, left: 0, right: innerWidth };
  }

  /* ══ 병합 걸침 — «무손실 우선» ═══════════════════════
     열 범위 [lo,hi] 에 colspan>1 칸이 걸치면 거절(옮기기만 — 열 지우기는 193 회송으로 시트 꼴 deleteCols) · 행 범위 [lo,hi] 에 본문 rowspan>1 칸이 걸치면 거절. 반환 = 'header' | 'body' | null. */
  function colBlocked(block, lo, hi) {
    const grid = window.cellSpanGrid.build([...table(block).rows]);
    for (const row of grid) for (let c = lo; c <= hi; c++) { const e = row && row[c]; if (e && e.cs > 1) return e.cell.tagName === 'TH' ? 'header' : 'body'; }
    return null;
  }
  function rowBlocked(block, lo, hi) {
    const grid = window.cellSpanGrid.build(bodyRows(block));
    for (let r = lo; r <= hi; r++) for (const e of grid[r] || []) if (e && e.rs > 1) return 'body';
    return null;
  }
  const _EO = { 지우: '지워', 옮기: '옮겨' };   // 맞춤법(옛 «지우어 주세요») · 새 동사는 여기에 활용형을 적는다(어간+«어» 덧붙이기 없음 — table-insert-mid S1)
  const refuse = (kind, axis, verb) => toast(kind === 'header'
    ? `헤더 합친 칸에 걸친 열은 ${verb}지 못해요 — 헤더 병합을 풀고 ${_EO[verb]} 주세요`
    : `병합이 걸친 ${axis === 'row' ? '행' : '열'}은 ${verb}지 못해요 — 병합을 풀고 ${_EO[verb]} 주세요`);

  /* ══ 열 순서 바꾸기 한 벌(H2 지우기 · H3 옮기기) — order = 새 차례의 «옛 논리 열 번호» 목록(빠진 번호 = 지움) ══
     모든 tr 의 앵커 칸을 새 차례로 다시 꽂는다 + 열 번호로 읽는 저장 키를 같은 차례로:
       colWidths(비율 · colgroup) · colBgs/colFgs(열 색 · colored) · highlightCol(강조 열) · mergedHeaderCols(헤더 병합 시작 자리). */
  function permuteCols(block, order) {
    const t = table(block);
    const all = [...t.rows];
    const grid = window.cellSpanGrid.build(all);
    const n = window.cellSpanGrid.colCount(grid);
    all.forEach((tr, r) => {
      const byC = new Map();
      (grid[r] || []).forEach((e) => { if (e && e.isAnchor && e.ar === r) byC.set(e.ac, e.cell); });
      const keep = new Set();
      order.forEach((c) => { const cell = byC.get(c); if (cell) { tr.appendChild(cell); keep.add(cell); } });
      byC.forEach((cell) => { if (!keep.has(cell)) cell.remove(); });
    });
    permuteKeys(block, order, n);
    const ds = block.dataset;
    if (ds.mergedHeaderCols && ds.mergedHeaderCols !== '[]') {
      try { ds.mergedHeaderCols = JSON.stringify(JSON.parse(ds.mergedHeaderCols).map(([s, k]) => [order.indexOf(s), k]).filter(([s]) => s >= 0)); } catch (_) { /* 옛 꼴이 틀리면 손 0 */ }
    }
  }
  /* 열 번호로 읽는 저장 키(colWidths · colBgs/colFgs · highlightCol)를 새 차례로 — permuteCols·deleteCols 한 벌 */
  function permuteKeys(block, order, n) {
    const ds = block.dataset;
    const re = (arr) => order.map((c) => arr[c]);
    if (ds.colWidths) {
      const parts = ds.colWidths.split(/[:,\s]+/).filter(Boolean).map(Number);
      while (parts.length < n) parts.push(1);
      window.__applyTableColRatio?.(block, re(parts).join(':'));
    }
    if (ds.style === 'colored' && (ds.colBgs || ds.colFgs)) {
      window.__applyTableColColors?.(block, re((ds.colBgs || '').split(',')), re((ds.colFgs || '').split(',')));
    }
    if (ds.highlightCol !== undefined) {
      const k = order.indexOf(parseInt(ds.highlightCol, 10));
      if (k >= 0) ds.highlightCol = String(k); else delete ds.highlightCol;
      window.applyTableColHighlight?.(block);
    }
  }

  /* ══ 열 지우기 = 시트 꼴(193 회송 · 미카사 36판 B ✘5 · 현빈 10980 B · 대성) — 옛 «무손실 우선» 거절을 걷었다(열 지우기는 원래 그 열 칸 글을 지우는 동작 · 되돌림 = ⌘Z).
     합친 칸(헤더 th · 본문 td colspan)은 걸친 열만큼 줄고 글·꾸밈 남음(앵커 열을 지워도 — 다음 열이 새 첫 열) · 한 칸 남으면 풀림 · 다 덮이면 같이 사라짐.
     셈 = block-factory _shiftMergeSpan 한 벌(피커 깎기 prop-table _tblResizeTo 와 같은 셈) · 헤더 키 = 그려진 합친 th 에서(피커와 같게) · 알림 낱말도 피커와 같다. */
  /* 그려진 헤더 합친 th → [[시작, 길이], …](DOM 이 정본 — 키가 비어 있던 옛 colspan 도 · 피커 _tblResizeTo 와 같은 셈) */
  function headMerges(t) {
    const htr = t.querySelector('thead > tr'), hm = [];
    if (htr) { let c = 0; for (const th of htr.children) { const k = parseInt(th.getAttribute('colspan') || '1', 10) || 1; if (k > 1) hm.push([c, k]); c += k; } }
    return hm;
  }
  function deleteCols(block, lo, d) {
    const t = table(block);
    const grid = window.cellSpanGrid.build([...t.querySelectorAll('tr')]);
    const n = window.cellSpanGrid.colCount(grid);
    const hm0 = headMerges(t);
    const seen = new Set();
    let bodyShrunk = false, bodyGone = false;   // 193 곁 ② — 본문 합친 칸도 피커 낱말로 알린다(«헤더 » 뺌 · 미카사 41판 4·5)
    for (const row of grid) for (const g of row || []) {
      if (!g || seen.has(g.cell)) continue; seen.add(g.cell);
      const [, k] = window.__shiftMergeSpan(g.ac, g.cs, lo, -d);
      if (g.cs > 1 && g.cell.tagName !== 'TH' && k !== g.cs) { if (k >= 2) bodyShrunk = true; else bodyGone = true; }
      if (k <= 0) g.cell.remove();
      else if (k !== g.cs) { if (k > 1) g.cell.setAttribute('colspan', String(k)); else g.cell.removeAttribute('colspan'); }
    }
    permuteKeys(block, [...Array(n).keys()].filter((c) => c < lo || c >= lo + d), n);
    const hm1 = window.__shiftMergedHeaderCols(hm0, lo, -d);
    if (hm1.length) block.dataset.mergedHeaderCols = JSON.stringify(hm1); else delete block.dataset.mergedHeaderCols;
    // 알림 한 줄 — 헤더가 바뀌었으면 헤더 문장(옛 그대로) · 아니면 본문 문장(사라짐이 줄임보다 먼저)
    if (JSON.stringify(hm0) !== JSON.stringify(hm1)) toast(hm1.length ? '헤더 병합을 열 수에 맞춰 줄였어요 · ⌘Z 로 되돌릴 수 있어요' : '지운 열에 걸친 헤더 병합이 사라졌어요 · ⌘Z 로 되돌릴 수 있어요');
    else if (bodyGone) toast('지운 열에 걸친 병합이 사라졌어요 · ⌘Z 로 되돌릴 수 있어요');
    else if (bodyShrunk) toast('병합을 열 수에 맞춰 줄였어요 · ⌘Z 로 되돌릴 수 있어요');
  }

  /* ══ 308 가운데 끼우기 = 시트 꼴(현빈 11505) — at = 새 칸이 설 논리 자리(열 0..n · 본문 행 0..R) · d = 몇 개.
     합친 칸(헤더 th · 본문 colspan/rowspan) «안» = 늘어남(글은 앵커 그대로) · 왼끝 앞 = 밀림 · 오른끝 뒤 = 무변 — 셈 = _shiftMergeSpan 한 벌(지우기·피커와 같은 셈).
     새 칸 = window.__tblNewCell(끝 더함과 한 벌 · 헤더 «항목» · 옆 칸 꼴 물려받음).
     열 키: 먼저 끝 더함과 같은 패딩(비율 1 · 열 색 기본 토큰 = tblResizeTo 가 새 끝 열에 주는 값)을 붙이고 → permuteKeys 로 그 «끝 값»을 at 자리로 옮긴다. */
  function insertCols(block, at, d) {
    const t = table(block);
    const all = [...t.querySelectorAll('tr')];
    const grid = window.cellSpanGrid.build(all);
    const n = window.cellSpanGrid.colCount(grid);
    const hm0 = headMerges(t);
    const grown = new Set(), seen = new Set();   // 합친 칸이 늘어난 행 = 새 칸 없음
    for (const row of grid) for (const g of row || []) {
      if (!g || seen.has(g.cell)) continue; seen.add(g.cell);
      const [, k] = window.__shiftMergeSpan(g.ac, g.cs, at, d);
      if (k !== g.cs) { g.cell.setAttribute('colspan', String(k)); for (let r = g.ar; r < g.ar + g.rs; r++) grown.add(r); }
    }
    all.forEach((tr, r) => {
      if (grown.has(r)) return;
      const row = grid[r] || [];
      const next = row.find((e, c) => e && e.ar === r && e.ac === c && c >= at);   // 이 행에서 at 오른쪽 첫 «제 칸»
      const ref = (row[at - 1] || row[at] || {}).cell || null;
      const isHead = !!tr.closest('thead');
      // 308 덧(지디 261202): 새 열은 강조를 안 물려받는다 — ref 가 강조 칸이면 물려받은 강조 꼴을 applyTableColHighlight 가 걷는 셋 그대로 걷는다(끝 더함 길은 무접촉)
      const hl = !!ref && ref.getAttribute('data-tbl-hl') !== null;
      for (let i = 0; i < d; i++) window.__tblNewCell(ref, isHead, tr, (cell) => { if (hl) { cell.style.backgroundColor = ''; cell.style.color = ''; cell.style.fontWeight = ''; } tr.insertBefore(cell, next ? next.cell : null); });
    });
    const ds = block.dataset, N = n + d;
    if (ds.colWidths) window.__applyTableColRatio?.(block, ds.colWidths);
    if (ds.style === 'colored') window.__applyTableColColors?.(block);
    permuteKeys(block, [...Array(N).keys()].map((c) => (c < at ? c : c < at + d ? n + c - at : c - d)), N);
    const hm1 = window.__shiftMergedHeaderCols(hm0, at, d);
    if (hm1.length) ds.mergedHeaderCols = JSON.stringify(hm1); else delete ds.mergedHeaderCols;
  }
  /* 행 — 본문만(헤더 행은 하나) · 새 행 = 끝 더함 꼴(빈 td · 높이 = rowH 또는 옆 행 실측) · rowspan «안» = 늘어남(그 열엔 새 칸 없음). */
  function insertRows(block, at, d) {
    const t = table(block), rows = bodyRows(block);
    const grid = window.cellSpanGrid.build(rows);
    const C = window.cellSpanGrid.colCount(window.cellSpanGrid.build([...t.querySelectorAll('tr')]));
    const covered = new Set(), seen = new Set();
    for (const row of grid) for (const g of row || []) {
      if (!g || seen.has(g.cell)) continue; seen.add(g.cell);
      const [, k] = window.__shiftMergeSpan(g.ar, g.rs, at, d);
      if (k !== g.rs) { g.cell.setAttribute('rowspan', String(k)); for (let c = g.ac; c < g.ac + g.cs; c++) covered.add(c); }
    }
    const tbody = t.querySelector('tbody'), before = rows[at] || null, near = rows[at - 1] || rows[at];
    const rh = parseInt(block.dataset.rowH) || 0, h = rh > 0 ? rh : (near ? near.offsetHeight : 0);
    for (let i = 0; i < d; i++) {
      const tr = document.createElement('tr');
      for (let c = 0; c < C; c++) if (!covered.has(c)) window.__tblNewCell(null, false, tr, (cell) => tr.appendChild(cell));
      if (h > 0) tr.style.height = h + 'px';
      tbody.insertBefore(tr, before);
    }
  }
  /* 문 하나(메뉴 · MCP · 시험 = window.tblInsertAxis) — 상한이면 알림만(무변) · ⌘Z 한 번 = commit 한 칸. */
  function insertAxis(block, axis, at, d = 1) {
    const t = block && table(block);
    if (!t) return false;
    const n = axis === 'col' ? window.cellSpanGrid.colCount(window.cellSpanGrid.build([...t.querySelectorAll('tr')])) : bodyRows(block).length;
    const max = axis === 'col' ? MAX_COLS : MAX_ROWS;
    if (n + d > max) { toast(`${axis === 'col' ? '열' : '행'}은 ${max}개까지예요 — 더 넣지 않았어요`); return false; }
    at = Math.max(0, Math.min(n, at | 0));
    return commit(block, () => (axis === 'col' ? insertCols(block, at, d) : insertRows(block, at, d)));
  }

  /* ══ H2 지우기 — 열은 [i, j] 범위(기본 한 열 · 띠 여러 개 고르는 입구는 아직 없다) ══ */
  function deleteAxis(block, axis, i, j = i) {
    if (axis === 'col') {
      const n = colCount(block), lo = Math.min(i, j), d = Math.abs(j - i) + 1;
      if (n - d < 1) { toast('마지막 열은 지우지 않아요'); return false; }
      return commit(block, () => deleteCols(block, lo, d));
    }
    const rows = bodyRows(block);
    if (rows.length <= 1) { toast('마지막 행은 지우지 않아요'); return false; }
    if (rowBlocked(block, i, i)) { refuse('body', 'row', '지우'); return false; }
    return commit(block, () => { rows[i].remove(); });
  }
  /* ══ H3 옮기기 — to = 옮긴 «뒤» 자리(0..n-1) ══ */
  function moveAxis(block, axis, from, to) {
    if (from === to) return false;
    const lo = Math.min(from, to), hi = Math.max(from, to);
    if (axis === 'col') {
      const k = colBlocked(block, lo, hi); if (k) { refuse(k, 'col', '옮기'); return false; }
      const order = [...Array(colCount(block)).keys()]; order.splice(from, 1); order.splice(to, 0, from);
      return commit(block, () => permuteCols(block, order));
    }
    if (rowBlocked(block, lo, hi)) { refuse('body', 'row', '옮기'); return false; }
    return commit(block, () => {
      const rows = bodyRows(block), tr = rows[from];
      rows.splice(from, 1); rows.splice(to, 0, tr);
      tr.parentElement.insertBefore(tr, rows[to + 1] || null);   // 행별 높이(tr 인라인 height)·그림 행 표식은 tr 과 같이 간다
    });
  }

  /* 머리띠 고르기 — 칸 고르기 문 = table-cell-select.js(T1) window.tblSelectRect(block, r0,c0,r1,c1)(본문 논리 0-base · 병합 펼침).
     ⛔td.cell-selected · window._tblSel 을 여기서 직접 만지지 않는다. 띠 «골림»은 내 상태(st.band · 선택색 테두리). */
  function selectBand(block, axis, i) {
    const st = live.get(block); if (!st) return;
    window.tblSelectRect?.(block, axis === 'col' ? 0 : i, axis === 'col' ? i : 0, axis === 'col' ? rowCount(block) - 1 : i, axis === 'col' ? i : colCount(block) - 1);
    st.band = { axis, i };   // 고르기 문이 고름을 바꿔도(패널 갈이 등) 띠는 그 뒤에 선다
  }

  /* ══ 고정층 요소 ══ */
  function el(block, cls, data, css) {
    const d = document.createElement('div');
    d.className = cls;
    Object.entries(data).forEach(([k, v]) => { d.dataset[k] = v; });
    d.dataset.tblFor = block.id || '';
    d.style.cssText = 'position:absolute;pointer-events:auto;z-index:97;' + (css || '');
    return d;
  }
  /* 끌기 한 벌 — 임계(3px) 못 넘고 끝나면 tap(). 끄는 동안 Esc = 취소(쓰기 0). */
  function drag(e, block, { move, up, tap }) {
    if (e.button !== 0) return;
    e.preventDefault(); e.stopPropagation();
    const restore = window.suppressAncestorDrag ? window.suppressAncestorDrag(block) : () => {};
    const x0 = e.clientX, y0 = e.clientY;
    let armed = false, done = false;
    const end = () => { if (done) return; done = true; document.removeEventListener('mousemove', mv); document.removeEventListener('mouseup', onUp); window.removeEventListener('keydown', key, true); restore(); };
    const mv = (ev) => { if (!armed && Math.abs(ev.clientX - x0) < DRAG_PX && Math.abs(ev.clientY - y0) < DRAG_PX) return; armed = true; move(ev, ev.clientX - x0, ev.clientY - y0); };
    const onUp = () => { end(); if (!shown(block)) { up?.(false); return; } if (armed) up?.(true); else { up?.(false); tap?.(); } };
    const key = (ev) => { if (ev.key !== 'Escape') return; ev.preventDefault(); ev.stopImmediatePropagation(); end(); up?.(false); };
    document.addEventListener('mousemove', mv); document.addEventListener('mouseup', onUp); window.addEventListener('keydown', key, true);
  }

  function onBandDown(e, block, axis, i) {
    const st = live.get(block);
    const rects = () => axis === 'col' ? st.colRep.map((_, c) => colRect(st, c)) : bodyRows(block).map((tr) => tr.getBoundingClientRect());
    let line = null, insertAt = null;
    const band = e.currentTarget;
    drag(e, block, {
      move: (ev) => {
        band.classList.add('is-dragging');
        const rs = rects(), p = axis === 'col' ? ev.clientX : ev.clientY;
        insertAt = 0;
        rs.forEach((r, j) => { if (r && p > (axis === 'col' ? r.left + r.width / 2 : r.top + r.height / 2)) insertAt = j + 1; });
        const a = rs[insertAt - 1], b = rs[insertAt];
        const edge = axis === 'col' ? (a && b ? (a.right + b.left) / 2 : b ? b.left : a.right) : (a && b ? (a.bottom + b.top) / 2 : b ? b.top : a.bottom);
        const tb = table(block).getBoundingClientRect();
        if (!line) { line = el(block, 'grd-headband-drop', { axis }, 'pointer-events:none;'); overlay()?.appendChild(line); }
        line.dataset.at = String(insertAt);
        Object.assign(line.style, axis === 'col'
          ? { left: edge - DROP_T / 2 + 'px', width: DROP_T + 'px', top: tb.top + 'px', height: tb.height + 'px' }
          : { top: edge - DROP_T / 2 + 'px', height: DROP_T + 'px', left: tb.left + 'px', width: tb.width + 'px' });
      },
      up: (armed) => {
        band.classList.remove('is-dragging'); line?.remove();
        if (!armed || insertAt === null) return;
        moveAxis(block, axis, i, insertAt > i ? insertAt - 1 : insertAt);
      },
      tap: () => selectBand(block, axis, i),
    });
  }

  /* H4 — 열 사이 = 열 폭(«비율» 키 colWidths 에 그대로) · 행 아래 = 그 행 높이(«행별 높이» = tr 인라인 height 에 그대로). */
  /* #21(지디 ⓑ) — 거터 안 «그냥 클릭»(끌기 임계 못 넘음) = 그 점 아래 칸·블럭이 받은 것처럼: 거터를 잠깐 비켜 그 점 요소를 찾아 같은 누름 사건을 다시 쏨(옛: 거터가 먹어 옆 칸 고름 0) */
  function _gutterTapThrough(st, e0) {
    const g = st.ov.filter((d) => d.classList.contains('tbl-gutter'));
    const pe = g.map((d) => d.style.pointerEvents);   // 실앱(지디 ◑): '' 로 걷으면 겹층 none 을 물려받아 끌기가 죽음 → 앞 값 그대로 되돌림
    g.forEach((d) => { d.style.pointerEvents = 'none'; });
    const t = document.elementFromPoint(e0.clientX, e0.clientY);
    g.forEach((d, i) => { d.style.pointerEvents = pe[i]; });
    if (!t) return;
    const o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: e0.clientX, clientY: e0.clientY, shiftKey: e0.shiftKey, metaKey: e0.metaKey, ctrlKey: e0.ctrlKey, altKey: e0.altKey };
    ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'].forEach((k) => t.dispatchEvent(new (k.startsWith('pointer') && typeof PointerEvent === 'function' ? PointerEvent : MouseEvent)(k, o)));
  }
  function onGutterDown(e, block, axis, i) {
    const st = live.get(block), scale = scaleNow();
    let changed = false;
    window.ensureHistoryCheckpoint?.();
    if (axis === 'col') {
      const w0 = st.colRep.map((_, c) => colRect(st, c).width / scale);   // 모델 px
      drag(e, block, {
        move: (ev, dx) => {
          const d = Math.max(MIN_PX - w0[i], Math.min(w0[i + 1] - MIN_PX, dx / scale));
          const w = w0.slice(); w[i] += d; w[i + 1] -= d;
          window.__applyTableColRatio?.(block, w.map((x) => Math.round(x * 10) / 10).join(':'));
          changed = true;
        },
        up: () => { if (changed) commitAfterDrag(block); },
        tap: () => _gutterTapThrough(st, e),
      });
      return;
    }
    const tr = bodyRows(block)[i], h0 = tr.getBoundingClientRect().height / scale;
    drag(e, block, {
      move: (ev, dx, dy) => { tr.style.height = Math.round(Math.max(MIN_PX, h0 + dy / scale)) + 'px'; changed = true; },
      up: () => { if (changed) { settleRowHeights([tr]); commitAfterDrag(block); } },
      tap: () => _gutterTapThrough(st, e),
    });
  }
  function commitAfterDrag(block) {
    window.pushHistory?.();
    window.scheduleAutoSave?.();
    const st = live.get(block); if (st) st.dirty = true;
    if (block.classList.contains('selected')) window.showTableProperties?.(block);
  }

  /* H5 — 좌우 = 블럭 폭(새 키 data-table-w · 모델 px · 없으면 100% = 옛 그대로 · 부모 폭 이상이면 키를 걷는다) · 아래 = 행 높이 고르게. */
  function applyWidth(block, w) {
    const p = block.parentElement, pcs = p && getComputedStyle(p);   // #19 — 자 = 부모 «안쪽» 폭(clientWidth 는 안쪽 여백 포함 → 여백 큰 부모에서 키가 박히고 표가 여백으로 넘침)
    const full = p ? p.clientWidth - (parseFloat(pcs.paddingLeft) || 0) - (parseFloat(pcs.paddingRight) || 0) : Infinity;
    if (!(w > 0) || w >= full) { delete block.dataset.tableW; block.style.removeProperty('width'); return; }
    block.dataset.tableW = String(w);
    block.style.width = w + 'px';
  }
  function onResizeDown(e, block, dir) {
    const scale = scaleNow();
    const w0 = block.getBoundingClientRect().width / scale;
    const rows = bodyRows(block), hs0 = rows.map((tr) => tr.getBoundingClientRect().height / scale);
    let changed = false;
    window.ensureHistoryCheckpoint?.();
    drag(e, block, {
      move: (ev, dx, dy) => {
        if (/[ew]/.test(dir)) applyWidth(block, Math.round(Math.max(120, w0 + (dir.includes('w') ? -dx : dx) / scale)));
        if (/[ns]/.test(dir)) { const d = (dir.includes('n') ? -dy : dy) / scale / rows.length; rows.forEach((tr, k) => { tr.style.height = Math.round(Math.max(MIN_PX, hs0[k] + d)) + 'px'; }); }
        changed = true;
      },
      up: () => { if (changed) { if (/[ns]/.test(dir)) settleRowHeights(rows); commitAfterDrag(block); } },
    });
  }
  /* 304 TABLE-ROW-MIN-HEIGHT-VALUE-MISMATCH-01 — 행은 글+안쪽 여백보다 작게 안 그려진다(표 칸 최소). 놓은 뒤 인라인 = 그려진 높이(모델 px)로 맞춘다
     — 아니면 저장·Figma·다음 끌기 기준이 화면에 없는 값(예: 45 vs 55)을 든다. 끄는 동안은 그대로(손 따라감). */
  function settleRowHeights(trs) {
    const scale = scaleNow();
    trs.forEach((tr) => { if (tr.isConnected && tr.style.height) tr.style.height = Math.round(tr.getBoundingClientRect().height / scale) + 'px'; });
  }

  /* ══ 고정층 세우기·자리 ══ */
  function clearOv(st) { st.ov.forEach((d) => d.remove()); st.ov = []; }
  function buildOv(block, st, ra, rb) {
    clearOv(st);
    const O = overlay(); if (!O) return;
    const add = (d) => { O.appendChild(d); st.ov.push(d); return d; };
    const n = st.colRep.length;
    for (let c = 0; c < n; c++) {
      const b = add(el(block, 'grd-headband', { axis: 'col', i: String(c) }));
      b.textContent = colLabel(c);
      b.title = '끌어서 열 순서 바꾸기 · 눌러 고르고 Delete 로 지우기';
      b.addEventListener('mousedown', (e) => onBandDown(e, block, 'col', c));
      b.addEventListener('contextmenu', (e) => { selectBand(block, 'col', c); window._openBlockContextMenu?.(e, block); });
    }
    for (let r = ra; r <= rb; r++) {
      const b = add(el(block, 'grd-headband', { axis: 'row', i: String(r) }));
      b.textContent = String(r + 1);
      b.title = '끌어서 행 순서 바꾸기 · 눌러 고르고 Delete 로 지우기';
      b.addEventListener('mousedown', (e) => onBandDown(e, block, 'row', r));
      b.addEventListener('contextmenu', (e) => { selectBand(block, 'row', r); window._openBlockContextMenu?.(e, block); });
    }
    for (let c = 0; c < n - 1; c++) add(el(block, 'tbl-gutter', { axis: 'col', i: String(c) }, `width:${GUT}px;cursor:col-resize;`)).addEventListener('mousedown', (e) => onGutterDown(e, block, 'col', c));
    // 마지막 행 아래는 거터 대신 아래 변 손잡이(H5 · 행 고르게)와 ＋ 가 쓴다
    for (let r = ra; r <= Math.min(rb, rowCount(block) - 2); r++) add(el(block, 'tbl-gutter', { axis: 'row', i: String(r) }, `height:${GUT}px;cursor:row-resize;`)).addEventListener('mousedown', (e) => onGutterDown(e, block, 'row', r));
    for (const d of ['nw', 'ne', 'sw', 'se', 'e', 'w', 's']) {
      const h = add(el(block, 'grd-overlay-handle ' + d, { tblResizeDir: d }, 'z-index:98;'));
      h.addEventListener('mousedown', (e) => onResizeDown(e, block, d));
    }
    st.range = [ra, rb];
    st.nCols = n;
  }
  function placeOv(block, st) {
    if (st.dirty || !st.colRep) rebuildCache(block, st);
    const rows = bodyRows(block), v = viewport();
    const [ra, rb] = visibleRows(rows, v.top, v.bottom);
    if (!st.range || st.range[0] !== ra || st.range[1] !== rb || st.nCols !== st.colRep.length || st.ov.some((d) => !d.isConnected)) buildOv(block, st, ra, rb);
    const br = block.getBoundingClientRect(), tb = table(block).getBoundingClientRect();
    const set = (d, l, t, w, h) => { const s = d.style; s.left = l + 'px'; s.top = t + 'px'; if (w != null) s.width = w + 'px'; if (h != null) s.height = h + 'px'; };
    for (const d of st.ov) {
      const i = +d.dataset.i, ax = d.dataset.axis;
      if (d.classList.contains('grd-headband')) {
        const r = ax === 'col' ? colRect(st, i) : rows[i]?.getBoundingClientRect();
        if (!r) { d.style.display = 'none'; continue; }
        d.style.display = '';
        if (ax === 'col') set(d, r.left, br.top - BAND_GAP - BAND_T, r.width, BAND_T);
        else set(d, br.left - BAND_GAP - BAND_T, r.top, BAND_T, r.height);
        const on = !!(st.band && st.band.axis === ax && st.band.i === i);
        d.style.borderColor = on ? 'var(--sel-color)' : '';
        d.classList.toggle('is-picked', on);
      } else if (d.classList.contains('tbl-gutter')) {
        if (ax === 'col') { const r = colRect(st, i); if (r) set(d, r.right - GUT / 2, tb.top, null, tb.height); }
        else if (rows[i]) set(d, tb.left, rows[i].getBoundingClientRect().bottom - GUT / 2, tb.width, null);
      } else if (d.dataset.tblResizeDir) {
        const dir = d.dataset.tblResizeDir;
        const x = dir.includes('w') ? br.left : dir.includes('e') ? br.right : (br.left + br.right) / 2;
        const y = dir.includes('n') ? br.top : dir.includes('s') ? br.bottom : (br.top + br.bottom) / 2;
        set(d, x - HALF, y - HALF);
      }
    }
  }

  /* ══ 생애 ══ */
  function drop(block) {
    const st = live.get(block);
    if (st) { st.col.remove(); st.row.remove(); clearOv(st); st.mo?.disconnect(); st.mo2?.disconnect(); }
    live.delete(block);
  }
  let raf = 0;
  function loop() {
    raf = 0;
    for (const [blk, st] of [...live]) {
      if (!shown(blk)) { drop(blk); continue; }   // 풀림·삭제·⌘Z 교체·편집
      placePlus(blk, st);
      /* #21 — 바뀐 것 없으면 표 재기 0: 값싼 표식(블럭·캔버스 자리 · 표 offset 크기 · 띠 고름 · 표 안 바뀜 셈) 같으면 placeOv 건너뜀 */
      const br = blk.getBoundingClientRect(), v = viewport(), T = table(blk);
      const sig = `${br.left},${br.top},${br.width},${br.height}|${v.top},${v.bottom}|${T.offsetWidth},${T.offsetHeight}|${st.band ? st.band.axis + st.band.i : ''}`;
      if (sig !== st.sig || st.touch || st.dirty || st.ov.some((d) => !d.isConnected)) { placeOv(blk, st); st.sig = sig; st.touch = 0; }
    }
    if (live.size) raf = requestAnimationFrame(loop);
  }
  function sync(block) {
    if (!shown(block)) { drop(block); return; }
    if (!live.has(block)) {
      const st = { col: makePlus(block, 'col'), row: makePlus(block, 'row'), ov: [], band: null, dirty: true, range: null, colRep: null, nCols: 0 };
      // 칸 수·병합·헤더 표시가 바뀌면 칸 셈을 다시(⌘Z·패널·MCP 어느 길이든)
      st.mo = new MutationObserver(() => { st.dirty = true; });
      st.mo.observe(table(block), { childList: true, subtree: true, attributes: true, attributeFilter: ['colspan', 'rowspan'] });
      if (table(block).tHead) st.mo.observe(table(block).tHead, { attributes: true, attributeFilter: ['style'] });
      st.mo2 = new MutationObserver(() => { st.touch = (st.touch || 0) + 1; });   // #21 — 표 안 바뀜(글·폭·높이 style·칸) = 다음 프레임 다시 잼
      st.mo2.observe(table(block), { childList: true, subtree: true, characterData: true, attributes: true });
      live.set(block, st);
    }
    const st = live.get(block);
    placePlus(block, st);
    placeOv(block, st);
    if (!raf && typeof requestAnimationFrame === 'function') raf = requestAnimationFrame(loop);
  }
  function bind(block) {
    if (!block || block._tblHandlesBound || typeof MutationObserver !== 'function') return;
    block._tblHandlesBound = true;
    new MutationObserver(() => sync(block)).observe(block, { attributes: true, attributeFilter: ['class'] });
    sync(block);
  }

  /* 고른 띠: ⌫/Delete = 그 열/행 지우기 · Esc = 띠 풀기. 띠 밖을 누르면 띠가 풀린다.
     ★window capture — editor.js 의 ⌫(블럭 지우기)보다 먼저 먹는다. 글 편집 중이면 손 0. */
  window.addEventListener('keydown', (e) => {
    const ae = document.activeElement;
    if (ae && (ae.isContentEditable || /^(INPUT|SELECT|TEXTAREA)$/.test(ae.tagName))) return;
    const onCanvas = !ae || ae === document.body || !!ae.closest?.('#canvas');
    for (const [blk, st] of live) {
      if (!st.band || !shown(blk)) continue;
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault(); e.stopImmediatePropagation();
        /* 0.9.15 ⌫ 범위(지디 표 리뷰 1차 ⑩) — 띠 지우기 = 맨 키 ∧ 포커스가 캔버스 쪽(body 또는 #canvas 안 — 단추·모달 안 포커스는 여기서 빠짐)일 때만.
           그 밖(⌘⌫·⌥⌫·단추 포커스·모달 포커스)은 지움 0 — 키는 여기서 멈춘다(흘리면 editor.js ⌫ 가 고른 표 블럭 «통째»를 지운다).
           «열린 role=dialog 아무거나»로 재지 않는다 — 템플릿 브라우저·Claude PM 패널처럼 늘 열어 두는 판이 그 이름을 달고 있다. */
        const plain = !e.metaKey && !e.ctrlKey && !e.altKey;
        if (!plain || !onCanvas) return;
        const n = st.band.axis === 'col' ? colCount(blk) : bodyRows(blk).length;
        if (!(st.band.i >= 0 && st.band.i < n)) { st.band = null; return; }   // 낡은 띠(그 행/열이 이미 없음 · ⌘Z 뒤 등) = 풀고 지움 0(옛: rows[i] undefined throw)
        if (deleteAxis(blk, st.band.axis, st.band.i)) window.deselectAll?.();   // 지디 261202(Figma 기준) — 지운 뒤 표 고름도 풀어 고른 것 0(옛 Esc 꼴) · 두 번째 ⌫ = 무동작 · commit() 은 다른 조작도 써서 손 0
        return;
      }
      if (e.key === 'Escape') {
        /* 지디 261202(Figma: Esc 는 맨 위 팝오버부터) — 캔버스 포커스 ∧ 열린 팝오버 없음 일 때만 먹는다 · 아니면 흘려 팝오버(document capture Esc)가 닫히게.
           shortcut: 색·선 팝오버 둘만 봄, 세 번째 팝오버 생기면 공용 표식(ⓒ)으로 */
        if (!onCanvas || document.querySelector('.goya-cp-popover:not([hidden]), .ui-stroke-pop[id$="-pop"]:not([hidden])')) return;
        e.preventDefault(); e.stopImmediatePropagation();
        /* 속(st.band)·손잡이(is-picked)·칸 표시(.cell-selected)를 같은 틱에 — C8(미카사 66판): 칸 표시를 걷는 editor.js Esc(:3474)는 여기서 먹혀 못 본다 ⇒ 같은 문(tblClearSelection)·같은 패널 갈이를 여기서 */
        st.band = null; window.tblClearSelection?.(); placeOv(blk, st); window.showTableProperties?.(blk);
        return;
      }
    }
  }, true);
  /* C7(미카사 66판) — 흘린 Esc(⫶ 단추 포커스 등)는 editor.js Esc 가 칸 표시를 걷는다(:3474) ⇒ 같은 디스패치 끝(window 거품)에서 띠를 칸 표시에 맞춘다.
     팝오버가 먹은 Esc(stopPropagation)는 여기 안 온다 = 띠·칸 표시 둘 다 그대로 · editor 가 앞 갈래(메뉴·그리드 범위 등)에서 끝나 칸이 남으면 띠도 남음. */
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    for (const [blk, st] of live) {
      if (st.band && shown(blk) && !table(blk).querySelector('.cell-selected')) { st.band = null; placeOv(blk, st); }
    }
  });
  document.addEventListener('mousedown', (e) => {
    if (e.button === 2 || e.target.closest?.('.grd-headband[data-tbl-for]')) return;   // 우클릭 = 띠 그대로(블럭 메뉴가 «고른 띠»에 넣기 항목을 띄운다 · 308)
    if (!e.target.closest?.('#canvas-area')) return;   // C4(미카사 65판) — 캔버스 밖(패널·툴바) 누름은 띠 그대로: 풀면 ⌫ 가 손 0 으로 흘러 editor.js 가 표 통째를 지운다
    for (const st of live.values()) st.band = null;
  }, true);

  window.tblBindHandles = bind;
  window.tblAddAtEnd = addAtEnd;
  window.tblDeleteAxis = deleteAxis;
  window.tblMoveAxis = moveAxis;
  window.tblInsertAxis = insertAxis;
  window.tblPickedBand = (b) => (live.get(b) && live.get(b).band) || null;   // 블럭 메뉴(block-factory openMenu)가 읽음
})();
