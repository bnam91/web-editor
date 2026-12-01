/* table-cell-drag.dom.spec.js — 310 TABLE-CELL-DRAG-RELEASE-OUTSIDE-KEEPS-RANGE-01 · 312 FREE-FRAME-TABLE-CELL-DRAG-MOVES-TABLE-01 (지디 261201 · 시트 꼴)
 *   정해진 꼴(지디 124 판정): 고른 표의 칸 안에서 끌기 = 칸 범위 고르기 · 표 통째 옮기기 = 표 테두리(블럭과 <table> 사이 고리)로만.
 *   312 = 자유 프레임 안 표 TD 끌기가 표를 통째 옮김(미카사 39판 2/2) · 310 = 칸에서 끌어 표 밖에 놓으면 고름이 사라지고 표 고름도 풀림(대성 탐침 TH).
 *   표: 자유 프레임(G) 안 · 흐름(섹션) 둘 · 누름: TD · TH 둘 · 진짜 마우스(자리 차림·표 고르기 전제만 앱 함수).
 *   TD-a a1→b2 = 2×2 · TD-b b2 → 표 밖 왼쪽 위에 놓음 = a1~b2(가장자리까지 잘림) · TD-c a1 → 표 밖 오른쪽 아래 = 3×3 · TH-a A→B = 헤더 2칸 · TH-b B → 표 밖 왼쪽 위 = A~B
 *   모두: 표 자리(부모·offset) 무변 · 표 고름 남음.
 *   지킴 G1: 자유 프레임 안 표 «테두리» 끌기 = 표가 옮겨짐(frame-cd-294l 124 와 같은 길).
 * ⛔고정 대기 0 · ⌘Z 를 재는 사이에 스샷 0. */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');

const FR = '.frame-block:not([data-text-frame])';
const DATA = { headers: ['A', 'B', 'C'], rows: [['a1', 'b1', 'c1'], ['a2', 'b2', 'c2'], ['a3', 'b3', 'c3']] };

async function scene(page, free) {
  await page.setViewportSize({ width: 1600, height: 1200 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ free, FR, D }) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    if (free) {   // 자유 프레임 G(표가 다 들어가게 넉넉히)
      const b4 = new Set(sec.querySelectorAll(FR)); window.addFrameBlock(); const G = [...sec.querySelectorAll(FR)].find((x) => !b4.has(x));
      G.id = G.id || 'tcdG'; window.updateFrameBlock(G.id, { width: 760, height: 520 }); window.__G = G.id;
      window.deselectAll(); window.selectSection(sec); window._activeFrame = G;
    }
    const b4 = new Set(document.querySelectorAll('.table-block'));
    window.addTableBlock(D);
    const t = [...document.querySelectorAll('.table-block')].find((x) => !b4.has(x)); window.__id = t.id;
    window.deselectAll(); window._activeFrame = null;
    t.scrollIntoView({ block: 'center' });
    window.selectBlock(t.id);   // 전제 = 표가 골라짐(자유 프레임 안은 더블클릭 진입 B안과 같은 상태)
  }, { free, FR, D: DATA });
  await expect.poll(() => page.evaluate(() => document.getElementById(window.__id).classList.contains('selected'))).toBe(true);
  if (free) expect(await page.evaluate((FR) => document.getElementById(window.__id).parentElement.closest(FR)?.id, FR), '[전제] 표가 자유 프레임 G 안').toBe(await page.evaluate(() => window.__G));
  await waitStableRect(page, `#${await page.evaluate(() => window.__id)} .tb-table`);
  return errs;
}
const place = (page) => page.evaluate((FR) => { const b = document.getElementById(window.__id); const u = b.closest('.row') || b; return { par: b.parentElement.closest(`${FR}, .section-block`)?.id, ox: b.dataset.offsetX ?? u.dataset.offsetX ?? null, oy: b.dataset.offsetY ?? u.dataset.offsetY ?? null, l: u.style.left || '', t: u.style.top || '' }; }, FR);
const sel = (page) => page.evaluate(() => { const b = document.getElementById(window.__id); return {
  body: [...b.querySelectorAll('tbody td.cell-selected')].map((c) => c.textContent.trim()),
  head: [...b.querySelectorAll('thead th.cell-selected')].map((c) => c.textContent.trim()),
  blockSel: b.classList.contains('selected') }; });
const cellPt = (page, txt) => page.evaluate((txt) => { const c = [...document.getElementById(window.__id).querySelectorAll('td, th')].find((x) => x.textContent.trim() === txt); const r = c.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, txt);
const tblBox = (page) => page.evaluate(() => { const r = document.getElementById(window.__id).querySelector('.tb-table').getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; });
async function dragTo(page, from, to) {
  await page.mouse.move(from[0], from[1]); await page.mouse.down();
  await page.mouse.move((from[0] + to[0]) / 2, (from[1] + to[1]) / 2, { steps: 6 }); await page.mouse.move(to[0], to[1], { steps: 6 });
  await page.mouse.up();
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
}

for (const [where, free] of [['자유 프레임 안', true], ['흐름', false]]) {
  const CASES = [
    ['TD-a a1→b2 안에서 끌기 = 2×2', 'a1', async (p) => cellPt(p, 'b2'), { body: ['a1', 'b1', 'a2', 'b2'], head: [] }],
    ['TD-b b2 → 표 밖 왼쪽 위에 놓기 = a1~b2(가장자리까지)', 'b2', async (p) => { const t = await tblBox(p); return [t.l - 120, t.t - 90]; }, { body: ['a1', 'b1', 'a2', 'b2'], head: [] }],
    ['TD-c a1 → 표 밖 오른쪽 아래에 놓기 = 3×3', 'a1', async (p) => { const t = await tblBox(p); return [t.r + 140, t.b + 110]; }, { body: ['a1', 'b1', 'c1', 'a2', 'b2', 'c2', 'a3', 'b3', 'c3'], head: [] }],
    ['TH-a A→B 안에서 끌기 = 헤더 2칸', 'A', async (p) => cellPt(p, 'B'), { body: [], head: ['A', 'B'] }],
    ['TH-b B → 표 밖 왼쪽 위에 놓기 = A~B(가장자리까지)', 'B', async (p) => { const t = await tblBox(p); return [t.l - 120, t.t - 90]; }, { body: [], head: ['A', 'B'] }],
  ];
  for (const [name, fromTxt, toFn, want] of CASES) {
    test(`${where} · ${name} · 표 자리 무변 · 표 고름 남음`, async ({ page }) => {
      const errs = await scene(page, free);
      const p0 = await place(page);
      await dragTo(page, await cellPt(page, fromTxt), await toFn(page));
      const s = await sel(page), p1 = await place(page);
      console.log(`[${where} ${name}] sel=${JSON.stringify(s)} place0=${JSON.stringify(p0)} place1=${JSON.stringify(p1)}`);
      expect(p1, '표 자리(부모·offset) 무변 — 칸 끌기는 표를 안 옮긴다').toEqual(p0);
      expect(s, '범위 · 표 고름 남음').toEqual({ ...want, blockSel: true });
      expect(errs).toEqual([]);
    });
  }
}

test('G1 [지킴] 자유 프레임 안 표 «테두리» 끌기 = 표가 옮겨짐(칸 아님)', async ({ page }) => {
  const errs = await scene(page, true);
  const p0 = await place(page);
  const pt = await page.evaluate(() => { const e = document.getElementById(window.__id), r = e.getBoundingClientRect(), tb = e.querySelector('table').getBoundingClientRect();
    const y = r.top + (tb.top - r.top) / 2, x = r.left + r.width / 2;
    if (!(tb.top - r.top >= 2)) throw new Error('[전제] 표 테두리 위 변 2px 이상');
    const hit = document.elementFromPoint(x, y); if (hit !== e) throw new Error('[전제] 누름 점 = 표 블럭 테두리 · 맞은 것 ' + (hit?.className || hit?.tagName));
    return [x, y]; });
  await dragTo(page, pt, [pt[0] + 40, pt[1] + 30]);
  const p1 = await place(page);
  expect(p1.par, '여전히 G 안').toBe(p0.par);
  expect([Number(p1.ox) > Number(p0.ox), Number(p1.oy) > Number(p0.oy)], '테두리 끌기 = 표가 손 쪽으로').toEqual([true, true]);
  expect(errs).toEqual([]);
});
