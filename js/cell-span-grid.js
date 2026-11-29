/* cell-span-grid.js — 표 rowspan/colspan → 논리 격자 «한 벌»(0.9.14 테이블 리팩터 S1 · 대성).
 *   전엔 세 벌이었다(prop-table.js _tblGrid · table-cell-select.js buildGrid · export-figma-json.js _buildGrid) — 지금은 셋 다 이것만 부른다.
 *   ⛔이 셈을 다른 파일에 다시 쓰지 마라 — tests/unit/table-span-grid-one.test.mjs G1 이 «빈 슬롯 건너뛰기» 줄을 js 전체에서 센다.
 * build(trs) → grid[r][c] = { cell, ar, ac, isAnchor, phys, rs, cs }
 *   ar/ac = 앵커(좌상) 논리 자리 · isAnchor = 그 칸의 좌상 슬롯인가 · phys = tr 안 물리 차례(TD/TH 만 셈) · rs/cs = span(이상한 값 = 1).
 *   표 아래로 넘친 rowspan 은 빈 행을 만든다(옛 셈 그대로).
 * colCount(grid) → 가장 긴 행의 논리 열 수. */
(function (root) {
  'use strict';
  const span = (cell, k) => Math.max(1, parseInt(cell.getAttribute(k) || '1', 10) || 1);
  function build(trs) {
    const grid = [];
    trs.forEach((tr, r) => {
      grid[r] = grid[r] || [];
      let c = 0, phys = 0;
      [...tr.children].forEach((cell) => {
        if (cell.tagName !== 'TD' && cell.tagName !== 'TH') return;
        while (grid[r][c] !== undefined) c++;
        const rs = span(cell, 'rowspan'), cs = span(cell, 'colspan');
        for (let dr = 0; dr < rs; dr++) for (let dc = 0; dc < cs; dc++) {
          grid[r + dr] = grid[r + dr] || [];
          grid[r + dr][c + dc] = { cell, ar: r, ac: c, isAnchor: dr === 0 && dc === 0, phys, rs, cs };
        }
        c += cs; phys++;
      });
    });
    return grid;
  }
  const colCount = (grid) => grid.reduce((m, row) => (row ? Math.max(m, row.length) : m), 0);
  const api = Object.freeze({ build, colCount });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.cellSpanGrid = api;
})(typeof window !== 'undefined' ? window : null);
