/* ng-356-range-drag-ctx-red-b.dom.spec.js — #356 새 그리드 칸 범위(끌어 고름) 우클릭 대상(현빈 «담당 0» 스윕 · 지디 · 탑-b 261219) · imac-탑-b-빨 · 앱 0 · 바탕 ng ea330a804
 *   근거 = 실앱 ✘ 3/3(허브 mikasa/QA-ng251b-미카사.md · 큐 B#251b·#356): 범위 끌어 4칸 고름 → 범위 안 칸 빈 곳·속 글 우클릭 = 범위 풀리고 그리드 블럭 메뉴(«칸 복사» 0)
 *   (#251b 빨은 범위를 ⇧클릭으로 만듦 — 이 줄은 실앱 길 그대로 «끌어» 만든 범위)
 *   장면 = _ng-clip-scene 2×3(칸 r0c0 글 tA · r0c1 글 tB · 아래 섹션 글 tSec) · 그리드 고름 = pickHost(진짜 클릭) · 범위 = 칸 r1c0 빈 곳 → r0c1 빈 곳 진짜 끌기(12걸음) = 4칸
 *   R1 범위 안 칸 빈 곳(r1c1) 우클릭 = 범위 4칸 그대로 · 메뉴에 «칸 복사»
 *   R2 범위 안 칸 속 글(tB) 우클릭 = 범위 4칸 그대로 · 메뉴에 «칸 복사»
 *   K1 [대조] 범위 밖 블럭(tSec) 우클릭 = 범위 풀림 · 메뉴 = 블럭 줄(«칸 복사» 0)
 *   우클릭 = 진짜 오른 단추 · [전제] 점 임자 · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
require('./_ng-admin.js');
const { frames2, scene, pickHost, menuItems } = require('./_ng-clip-scene.js');

const picks = (page, host) => page.evaluate((h) => [...document.getElementById(h).children].filter((k) => k.classList.contains('fg-cell-selected')).map((k) => `${k.dataset.gr}${k.dataset.gc}`).sort(), host);
/* 칸 k 의 빈 곳(아래 쪽) · 글 가운데 — 누를 때마다 다시 잼 */
const ptEmpty = (page, id) => page.evaluate((id) => { const b = document.getElementById(id).getBoundingClientRect(); return { x: Math.round(b.left + b.width / 2), y: Math.round(b.bottom - 12) }; }, id);
const ptText = (page, id) => page.evaluate((id) => { const t = document.getElementById(id), b = (t.querySelector('[class^="tb-"]') || t).getBoundingClientRect(); return { x: Math.round(b.left + Math.min(20, b.width / 2)), y: Math.round(b.top + b.height / 2) }; }, id);
const owner = (page, p, ids) => page.evaluate(({ p, ids }) => { const e = document.elementFromPoint(p.x, p.y); return { ok: !!e && ids.some((i) => { const t = document.getElementById(i); return t && (t === e || t.contains(e)); }), at: e ? (e.id || String(e.className).slice(0, 40)) : null }; }, { p, ids });

async function dragRange(page, s) {
  await pickHost(page, s, 2);   // 칸 r1c0 빈 곳 진짜 클릭 = 그리드 고름
  const a = await ptEmpty(page, s.cells[2]), b = await ptEmpty(page, s.cells[1]);
  const oa = await owner(page, a, [s.cells[2], s.host]), ob = await owner(page, b, [s.cells[1], s.host]);
  expect({ a: oa.ok, b: ob.ok }, `[전제] 끌기 점 임자 = 칸/그리드(시작 ${oa.at} · 끝 ${ob.at})`).toEqual({ a: true, b: true });
  await page.mouse.move(a.x, a.y); await page.mouse.down();
  for (let i = 1; i <= 12; i++) { await page.mouse.move(a.x + ((b.x - a.x) * i) / 12, a.y + ((b.y - a.y) * i) / 12); await frames2(page); }
  await page.mouse.up(); await frames2(page); await frames2(page);
  expect({ cells: await picks(page, s.host), rect: await page.evaluate(() => !!document.getElementById('fg-range-pick')?.getClientRects().length) }, '[전제] 끌어 고른 범위 4칸 · 범위 상자 보임')
    .toEqual({ cells: ['00', '01', '10', '11'], rect: true });
}
async function rightAt(page, p) { await page.mouse.click(p.x, p.y, { button: 'right' }); await frames2(page); return (await menuItems(page)).map((m) => m.t); }

test('R1 ★끌어 고른 범위 안 칸 빈 곳(r1c1) 우클릭 = 범위 그대로 · 메뉴 «칸 복사»', async ({ page }) => {
  const s = await scene(page, { cols: 2, rows: 3 });
  await dragRange(page, s);
  const p = await ptEmpty(page, s.cells[3]); const o = await owner(page, p, [s.cells[3], s.host]);
  expect(o.ok, `[전제] 우클릭 점 임자 = 칸 r1c1/그리드(${o.at})`).toBe(true);
  const items = await rightAt(page, p);
  const after = await picks(page, s.host); console.log('#356 R1', JSON.stringify({ at: o.at, after, items }));
  expect({ range: after, cellCopy: items.some((t) => /^Copy cell/.test(t)) }, `★R1 보이는 줄 ${JSON.stringify(items)}`).toEqual({ range: ['00', '01', '10', '11'], cellCopy: true });
  expect(s.errs).toEqual([]);
});
test('R2 ★끌어 고른 범위 안 칸 속 글(tB) 우클릭 = 범위 그대로 · 메뉴 «칸 복사»', async ({ page }) => {
  const s = await scene(page, { cols: 2, rows: 3 });
  await dragRange(page, s);
  const p = await ptText(page, 'tB'); const o = await owner(page, p, ['tB', s.cells[1], s.host]);
  expect(o.ok, `[전제] 우클릭 점 임자 = 글 tB 또는 그 칸/그리드(${o.at})`).toBe(true);
  const items = await rightAt(page, p);
  const after = await picks(page, s.host); console.log('#356 R2', JSON.stringify({ at: o.at, after, items }));
  expect({ range: after, cellCopy: items.some((t) => /^Copy cell/.test(t)) }, `★R2 보이는 줄 ${JSON.stringify(items)}`).toEqual({ range: ['00', '01', '10', '11'], cellCopy: true });
  expect(s.errs).toEqual([]);
});
test('K1 [대조] 범위 밖 블럭(tSec) 우클릭 = 범위 풀림 · 블럭 메뉴(«칸 복사» 0)', async ({ page }) => {
  const s = await scene(page, { cols: 2, rows: 3 });
  await dragRange(page, s);
  await page.evaluate(() => document.getElementById('tSec').scrollIntoView({ block: 'nearest', behavior: 'instant' })); await frames2(page);
  const p = await ptText(page, 'tSec'); const o = await owner(page, p, ['tSec']);
  expect(o.ok, `[전제] 우클릭 점 임자 = tSec(${o.at})`).toBe(true);
  const items = await rightAt(page, p);
  const after = await picks(page, s.host); console.log('#356 K1', JSON.stringify({ after, items }));
  expect({ range: after, menu: items.length > 0, cellCopy: items.some((t) => /^Copy cell/.test(t)) }, `K1 보이는 줄 ${JSON.stringify(items)}`).toEqual({ range: [], menu: true, cellCopy: false });
  expect(s.errs).toEqual([]);
});
