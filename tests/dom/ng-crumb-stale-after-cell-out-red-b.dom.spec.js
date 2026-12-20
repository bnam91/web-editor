/* ng-crumb-stale-after-cell-out-red-b.dom.spec.js — 갈래 B 새 줄 ⓐ 빨 먼저 · imac-탑-b-빨 · 앱 0 · 바탕 ng de1b66df8 · 근거 미카사3 QA 82-86 덧(#85)
 *   원문: 에셋을 칸 밖(섹션)으로 뺀 직후 우측 패널 빵부스러기 = «섹션 › Grid › B·1 › 블럭» 그대로(낡음) · 레이어는 섹션 자식으로 맞음
 *   장면: 새 그리드 2×1 · 칸 B1 에 에셋 · 레이어 줄 진짜 클릭 = 에셋 고름(패널 머리 빵부스러기 = 칸 든 경로) → 레이어 줄 진짜 끌기로 섹션 줄 목록 끝에 놓음(84 B1 ① 같은 길)
 *   R1 놓은 직후 빵부스러기 = 다시 고른 뒤 빵부스러기(지금 자리 · 칸·그리드 없음) — 빨 = 옛 칸 경로 남음
 *   K1 [대조] 다시 고르면 칸 경로 없음(앱 getBlockBreadcrumb 자체는 맞음) · 고정 대기 0 · 진짜 끌기 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const crumb = (page) => page.evaluate(() => (document.querySelector('#panel-right .prop-block-label .prop-breadcrumb')?.textContent || '').replace(/\s+/g, ' ').trim());
async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 1, colGap: 16, rowGap: 16, cellPad: 8 }); const h = document.getElementById(id);
    const cells = [...h.children].filter((k) => window.isFrameGridCell(k));
    window.deselectAll(); window.selectSection(sec); window._activeFrame = cells[1]; window.addAssetBlock('small'); const a = [...cells[1].querySelectorAll('.asset-block')].pop(); a.id = 'aB';
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null;
    window.buildLayerPanel(); window.highlightBlock?.(a); window.deselectAll(); window.buildLayerPanel(); window.clearHistory?.(); window.pushHistory?.();
    return { host: id, b: cells[1].id, sec: sec.id };
  });
  await frames2(page);
  return { errs, ...ids };
}
const rowBox = (page, id) => page.evaluate((id) => { const row = document.getElementById(id)?._layerItem; if (!row || !row.isConnected) return null;
  row.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = row.getBoundingClientRect(); return { x: r.left + Math.min(60, r.width / 2), y: r.top + r.height / 2 }; }, id);
async function drag(page, from, to) {
  await page.mouse.move(from.x, from.y); await page.mouse.down();
  await page.mouse.move(from.x + 4, from.y + 6, { steps: 3 });
  await page.mouse.move(to.x, to.y, { steps: 12 }); await page.mouse.move(to.x, to.y + 1); await frames2(page);
  await page.mouse.up(); await frames2(page);
}
async function pickByRow(page) {
  const r = await rowBox(page, 'aB'); expect(r, '[전제] 에셋 레이어 줄 보임').toBeTruthy();
  await page.mouse.click(r.x, r.y); await frames2(page);
  expect(await page.evaluate(() => document.getElementById('aB').classList.contains('selected')), '[전제] 레이어 줄 클릭 = 에셋 고름').toBe(true);
}

test('R1 ★칸 B1 에셋을 레이어로 섹션에 뺀 직후 — 우측 패널 빵부스러기 = 지금 자리(칸·그리드 경로 없음)', async ({ page }) => {
  const s = await scene(page);
  await pickByRow(page);
  const c0 = await crumb(page);
  const src = await rowBox(page, 'aB');
  const end = await page.evaluate((sec) => { const L = document.getElementById(sec)._layerItem?.closest?.('.layer-section') || document.querySelector('#layer-panel-body .layer-section');
    const kids = L.querySelector('.layer-children'); const last = kids.lastElementChild.getBoundingClientRect(); return { x: last.left + 60, y: last.bottom - 3 }; }, s.sec);
  await drag(page, src, end);
  const moved = await page.evaluate((b) => { const a = document.getElementById('aB'); return { inCell: !!a?.closest('[data-grid-cell]'), inSec: !!a?.closest('.section-block'), sel: !!a?.classList.contains('selected') }; }, s.b);
  expect({ inCell: moved.inCell, inSec: moved.inSec }, '[전제] 레이어 끌기 = 칸 밖 섹션으로 뺌').toEqual({ inCell: false, inSec: true });
  const c1 = await crumb(page);
  await pickByRow(page); const c2 = await crumb(page);
  console.log('#B-crumb R1', JSON.stringify({ c0, c1, c2, moved }));
  expect(c0 !== c2, `[전제] 뺀 앞 경로(${c0}) ≠ 뺀 뒤 다시 고른 경로(${c2})`).toBe(true);
  expect(c1, `★R1 뺀 직후 빵부스러기 = 지금 자리(낡은 칸 경로 «${c0}» 아님)`).toBe(c2);
  expect(s.errs).toEqual([]);
});
test('K1 [대조] 뺀 뒤 다시 고르면 빵부스러기에 칸 경로 없음', async ({ page }) => {
  const s = await scene(page);
  const c0 = await page.evaluate(() => window.getBlockBreadcrumb(document.getElementById('aB')).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
  await page.evaluate((sec) => { const a = document.getElementById('aB'), S = document.getElementById(sec); (S.querySelector('.section-inner') || S).appendChild(a); window.rebindAll({ preserveHistory: true }); }, s.sec);
  const c1 = await page.evaluate(() => window.getBlockBreadcrumb(document.getElementById('aB')).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
  console.log('#B-crumb K1', JSON.stringify({ c0, c1 }));
  expect(c0 !== c1, 'K1 칸 안 경로 ≠ 섹션 경로(앱 경로 셈 자체는 맞음)').toBe(true);
  expect(s.errs).toEqual([]);
});

/* K2 [지킴 · #365 샤샤 리뷰 · 탑-b 261219] 블럭 경로 꼴이 아닌 패널 머리(표 칸 범위 «Rows a–b · Columns c–d · Esc = block»(6d496f12b 표 패널 영어 낱말 · 옛 «행 · 열 · Esc = 블럭») · 심플카드 «Card n») = buildLayerPanel 한 번 뒤에도 글 그대로
 *   (#365 고침 f8c663adc 은 레이어 다시 그릴 때 머리 경로를 getBlockBreadcrumb 로 덮음 → 이 둘이 «Section 1 …» 로 바뀜 · aa6daa64b = 그 꼴일 때만 갈음)
 *   고름 = 진짜 클릭(블럭 → 칸 · ⇧ 칸) · [전제] 머리 글 꼴 */
async function sceneBlock(page, make) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const id = await page.evaluate(async (make) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const before = new Set(sec.querySelectorAll('[id]'));
    if (make === 'table') window.addTableBlock({ headers: ['항목', '내용', '비고'], rows: [['A', '1', 'x'], ['B', '2', 'y'], ['C', '3', 'z']] });
    else window.addCanvasBlock();
    const b = sec.querySelector(make === 'table' ? '.table-block' : '.canvas-block'); if (!b || before.has(b)) return null;
    window.rebindAll?.({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window.buildLayerPanel();
    b.scrollIntoView({ block: 'center', behavior: 'instant' }); return b.id;
  }, make);
  await frames2(page);
  expect(id, `[전제] ${make} 블럭 생김`).toBeTruthy();
  return { errs, id };
}
const ownClick = async (page, p, id, opts = {}) => {
  const ok = await page.evaluate(({ p, id }) => !!document.elementFromPoint(p.x, p.y)?.closest(`[id="${id}"]`), { p, id });
  expect(ok, `[전제] 누를 점 임자 = ${id} 안(${p.x},${p.y})`).toBe(true);
  await page.mouse.click(p.x, p.y, opts); await frames2(page);
};

test('K2 [지킴] 표 칸 범위 고름 — buildLayerPanel 한 번 뒤 머리 «Rows · Columns · Esc = block» 그대로', async ({ page }) => {
  const s = await sceneBlock(page, 'table');
  const tdPt = (r, c) => page.evaluate(({ id, r, c }) => { const t = document.querySelector(`[id="${id}"] .tb-table > tbody > tr:nth-child(${r}) > td:nth-child(${c})`).getBoundingClientRect(); return { x: Math.round(t.left + t.width / 2), y: Math.round(t.top + t.height / 2) }; }, { id: s.id, r, c });
  await ownClick(page, await tdPt(1, 1), s.id);
  if (!(await crumb(page)).startsWith('Rows ')) await ownClick(page, await tdPt(1, 1), s.id);   // 첫 클릭 = 블럭 고름일 때 둘째 = 칸
  await page.keyboard.down('Shift'); await ownClick(page, await tdPt(2, 2), s.id); await page.keyboard.up('Shift');
  const c0 = await crumb(page);
  const n = await page.evaluate((id) => document.querySelectorAll(`[id="${id}"] td.cell-selected`).length, s.id);
  expect({ n: n >= 2, form: /^Rows \d+–\d+ · Columns \d+–\d+ · Esc = block$/.test(c0) }, `[전제] 칸 범위 고름 · 머리 «${c0}»(칸 ${n})`).toEqual({ n: true, form: true });
  await page.evaluate(() => window.buildLayerPanel()); await frames2(page);
  const c1 = await crumb(page); console.log('#365 K2', JSON.stringify({ c0, c1, n }));
  expect(c1, 'K2 buildLayerPanel 뒤 표 칸 머리 그대로').toBe(c0);
  expect(s.errs).toEqual([]);
});
/* K3(심플카드 «Card n») = 떼어 냄(탑-b 261219 · 첫 클릭이 카드 블럭 대신 속 글 블럭을 고름 = 장면 흔들림) → 따로 파일로 굳혀 뒤에 · 이 파일 = R1·K1·K2 */
