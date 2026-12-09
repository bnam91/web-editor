/* gf-convert-divider.dom.spec.js — 그리드=프레임모드 7·8 구분선 줄 ⇄ 칸 안 divider-block(PLAN ⑦-3 · 샤샤 10 키 lineWidthPct·lineAlign · 굵기 40).
 * 자: 옛 칸 구분선 줄 상자(굵기·%너비·정렬) ≡ 새 divider-block 의 선(hr) 상자 ±1 · 색 같음 · 앞뒤 글 줄 상자도 ±1(위아래 숨 8 · marginTop) ·
 *     옛 → 새 → 옛 정규 모델 같음 · 새 쪽에서 굵기를 바꾸면 그 줄 height 만 · 점선은 옛 줄에 없어 거절.
 * ⛔고정 대기 0. 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/gf-convert-divider.dom.spec.js --workers=1 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const T = (type, text, x) => ({ type, text, ...x });
const D = (x) => ({ type: 'divider', ...x });
const OPTS = {
  cols: [
    { width: 1, bg: '#eeeeee', padding: 12, lines: [T('h2', '제목'), D({ height: 30, color: '#ff8800', widthPct: 40, align: 'right' }), T('body', '본문', { marginTop: 8 })] },
    { width: 2, align: 'center', lines: [T('label', '라벨'), D({ height: 2, widthPct: 60 }), T('caption', '캡션')] },
  ],
  rows: [{ height: 'auto' }, { height: 'auto' }],
  cells: [[{}, {}], [{ lines: [T('h3', '셋째'), D({ marginTop: 20, widthPct: 50, align: 'left' }), T('body', '끝')] }, { lines: [T('h1', '큰 글'), D({}), D({ marginTop: 0, height: 40 }), T('body', '아래')] }]],
  gap: 16,
};
const NORM_SRC = `(b) => {
  const m = window.getGridModel(b), K = ['align', 'valign', 'bg', 'padding', 'radius'];
  return { cols: m.cols.map((c) => Number(c.width) || 1), rows: m.rows.map((r) => r.height ?? 'auto'),
    cells: m.cells.map((row, r) => row.map((cell, c) => { const o = { lines: JSON.parse(JSON.stringify(cell.lines || [])) }; for (const k of K) { const v = cell[k] !== undefined ? cell[k] : m.cols[c][k]; if (v !== undefined) o[k] = v; } return o; })) };
}`;
async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await bootApp(page);
  const id = await page.evaluate(async ({ o, NORM_SRC }) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block'));
    const { block } = window.addGridBlock(o);
    block.dataset.rowGap = '10'; window.renderDuoBlock(block);
    window.__norm = (0, eval)(NORM_SRC);
    window.deselectAll(); window.clearHistory?.(); window.pushHistory?.();
    return block.id;
  }, { o: OPTS, NORM_SRC });
  return { errs, id };
}
/* 칸마다 [칸 상자, 줄들(글 = 글자 요소 · 구분선 = 옛 div / 새 hr) 상자·색] — 바깥 상자 왼위 기준 · 캔버스 배율로 나눔 */
const SNAP = `(root, cellSel, lineSel, rc) => {
  const B = root.getBoundingClientRect(), z = B.width / root.offsetWidth;
  const rr = (e) => { const r = e.getBoundingClientRect(); return [(r.left - B.left) / z, (r.top - B.top) / z, r.width / z, r.height / z].map(Math.round); };
  return [...root.querySelectorAll(cellSel)].map((k) => ({ rc: rc(k), box: rr(k),
    lines: [...k.querySelectorAll(lineSel)].map((e) => { const s = getComputedStyle(e); const dv = e.matches('.grd-divider, hr'); return { box: rr(e), dv, col: dv ? (e.tagName === 'HR' ? s.borderTopColor : s.backgroundColor) : e.textContent }; }) }));
}`;
const snapOld = (page, id) => page.evaluate(({ id, SNAP }) => { const b = document.getElementById(id); return (0, eval)(SNAP)(b.querySelector('.grd-inner'), ':scope > .grd-cell', ':scope > [data-line]', (k) => [+k.dataset.r, +k.dataset.c]); }, { id, SNAP });
const snapNew = (page, id) => page.evaluate(({ id, SNAP }) => { const h = document.getElementById(id); return (0, eval)(SNAP)(h, ':scope > [data-grid-cell="true"]', '.text-block [class^="tb-"], .divider-block > hr', (k) => [+k.dataset.gr, +k.dataset.gc]); }, { id, SNAP });
/* 새 쪽 바깥 = 호스트(패딩 0 · 옛 .grd-inner 와 같은 자리) — 칸 상자 원점이 같아야 줄 상자를 바로 견준다 */
function diff(o, n) {
  const bad = [], near = (a, b) => a.every((v, i) => Math.abs(v - b[i]) <= 1);
  if (o.length !== n.length) return [`칸 수 ${o.length} ≠ ${n.length}`];
  o.forEach((k, i) => {
    const m = n[i];
    if (!near(k.box, m.box)) bad.push(`칸 ${k.rc} 상자 ${k.box} ≠ ${m.box}`);
    if (k.lines.length !== m.lines.length) return bad.push(`칸 ${k.rc} 줄 수 ${k.lines.length} ≠ ${m.lines.length}`);
    k.lines.forEach((l, j) => {
      const q = m.lines[j];
      if (!near(l.box, q.box)) bad.push(`칸 ${k.rc} 줄 ${j}${l.dv ? '(구분선)' : ''} 상자 ${l.box} ≠ ${q.box}`);
      if (l.col !== q.col) bad.push(`칸 ${k.rc} 줄 ${j} ${l.col} ≠ ${q.col}`);
    });
  });
  return bad;
}

test('D1 렌더 — 구분선 굵기·%너비·정렬·색 · 앞뒤 줄 자리 ±1 · 거절 아님', async ({ page }) => {
  const { errs, id } = await scene(page);
  const before = await snapOld(page, id);
  expect(before.flatMap((k) => k.lines).filter((l) => l.dv).length, '구분선 줄 다섯이 옛 쪽에 그려짐').toBe(5);
  const res = await page.evaluate((id) => { const r = window.gfConvertGridToFrame(document.getElementById(id)); return { why: r.why || [], host: r.host ? r.host.id : null }; }, id);
  expect(res.why).toEqual([]);
  expect(diff(before, await snapNew(page, res.host))).toEqual([]);
  expect(errs).toEqual([]);
});

test('D2 왕복 — 정규 모델 같음 · 새 쪽 굵기 12 로 바꾸면 그 줄 height 만 · 점선은 거절 + DOM 무변', async ({ page }) => {
  const { errs, id } = await scene(page);
  const r = await page.evaluate((id) => {
    const b0 = document.getElementById(id), m0 = window.__norm(b0);
    const f = window.gfConvertGridToFrame(b0); if (!f.ok) return { why: f.why };
    const back = window.gfConvertFrameToGrid(f.host); if (!back.ok) return { why: back.why };
    const m1 = window.__norm(back.block);
    const f2 = window.gfConvertGridToFrame(back.block);
    const dv = f2.host.querySelectorAll('.divider-block');
    window.updateDividerBlock(dv[0].id, { lineWeight: 12 });
    const back2 = window.gfConvertFrameToGrid(f2.host); if (!back2.ok) return { why: back2.why };
    const m2 = window.__norm(back2.block);
    const f3 = window.gfConvertGridToFrame(back2.block);
    window.updateDividerBlock(f3.host.querySelector('.divider-block').id, { lineStyle: 'dashed' });
    const html = f3.host.outerHTML, no = window.gfConvertFrameToGrid(f3.host);
    return { why: [], m0, m1, m2, no: no.ok, noWhy: (no.why || []).join(' '), same: f3.host.isConnected && f3.host.outerHTML === html };
  }, id);
  expect(r.why).toEqual([]);
  expect(r.m1).toEqual(r.m0);
  const want = JSON.parse(JSON.stringify(r.m0)); want.cells[0][0].lines[1].height = 12;
  expect(r.m2).toEqual(want);
  expect(r.no).toBe(false);
  expect(r.noWhy).toContain('lineStyle');
  expect(r.same).toBe(true);
  expect(errs).toEqual([]);
});
