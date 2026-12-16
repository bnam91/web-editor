/* frame-grid-277d-row-merged-paste-red.dom.spec.js — #277 덧 d(지디 판 · 대성 시트 0.9.15_새그리드 «합친 칸 걸친 행 copy/cut/paste = Sheets 꼴 + 다른 열 수 붙이기 알림») 빨 먼저
 *   (intel-탑-b-ngopen · 탑-b 261217 · 바탕 pos tp/0915-277-fix-pos fc25cab76 · nm = 제 일터 복제(원본 koni-chk/node_modules) · 앱 0)
 *   지금: frameGridCopyRow 머리 = 합친 칸 걸친 행 «막고 알림»(39f48be76) · _pasteRow = 클립 열(dc)이 붙일 그리드 밖이면 말없이 continue
 *   장면 = _ng-clip-scene 2열×3행(행 0 = 칸 A 글 · 칸 B 글) · 행 고름 = 머리띠 진짜 클릭 · copy/paste = ClipboardEvent 합성만(진짜 키 0 · OS 클립 막음) · 고정 대기 0
 *   R1 세로 합친 칸(c0 · 행 0·1 rs2) 걸친 행 0 copy → 행 2 머리띠 paste = 새 행 3 이 합침 풀린 꼴(1×1 둘) · 값 = 합친 칸 왼위 몫(칸 A 글)은 c0 에만 · 칸 B 글 c1 · 원본 합친 칸 그대로(Sheets)
 *   R1b 같은 장면 행 1(합친 칸 아래 조각) copy → 붙인 새 행 c0 = 빈 칸(값 = 왼위 칸만 · 탑-b 261217)
 *   R2 가로 합친 칸(행 0 · c0·c1 cs2) 든 행 0 copy → 행 2 paste = 새 행 3 에 cs2 그대로(Sheets 유지) · 원본 그대로
 *   R3 3칸 행(다른 3열 그리드)을 2열 그리드 행 1 아래 paste = 토스트 하나(«열 수가 달라 1칸은 버렸어요» 꼴 · 열 수·1칸 낱말) · 지금 말없이 버림
 *   K1 [대조] 합친 칸 없는 행 0 copy → 행 2 paste = 새 행 3 = 칸 A 글 · 칸 B 글(옛 #277 그대로)
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/frame-grid-277d-row-merged-paste-red.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { frames2, settle, scene, clip, pickHost, tapBand } = require('./_ng-clip-scene.js');
require('./_ng-admin.js');

const spyToast = (page) => page.evaluate(() => { window.__toasts = []; const o = window.showToast; window.showToast = function (m) { window.__toasts.push(String(m)); return o?.apply(this, arguments); }; });
/* 칸 [r, c, rs, cs, 글] 읽는 차례 */
const model = (page, host) => page.evaluate((host) => { const g = window.readFrameGrid(document.getElementById(host));
  return { rows: g.rows.length, cols: g.cols.length, cells: g.cells.map((k) => [k.r, k.c, k.rs, k.cs, [...k.el.querySelectorAll('.text-block')].map((t) => t.textContent.trim()).join('|')]).sort((a, b) => (a[0] - b[0]) || (a[1] - b[1])) }; }, host);
const liveCells = (page, host) => page.evaluate((host) => [...document.getElementById(host).children].filter((k) => window.isFrameGridCell(k)).sort((a, b) => (a.dataset.gr - b.dataset.gr) || (a.dataset.gc - b.dataset.gc)).map((k) => k.id), host);
async function mergedScene(page, merge) {   // 2열 × 3행 · merge = [r0,c0,r1,c1] | null
  const s = await scene(page, { cols: 2, rows: 3 });
  await page.evaluate(({ host, m }) => { const h = document.getElementById(host); if (m) window.frameGridMerge(h, ...m); window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.(); }, { host: s.host, m: merge });
  await frames2(page);
  return { ...s, cells: await liveCells(page, s.host) };
}
async function bandOn(page, s, i, first = true) {
  if (first) await pickHost(page, s, s.cells.length - 1);   // 첫 클릭 = 그리드(맨 끝 칸 · 합친 칸 밖)
  await tapBand(page, 'row', i);
  expect(await page.evaluate(() => { const b = window.frameGridBandSel?.(); return b ? `${b.axis}:${b.i}` : null; }), `[전제] 행 ${i} 머리띠 고름`).toBe(`row:${i}`);
}
const row3 = (m) => m.cells.filter((k) => k[0] === 3);

test('K1 [대조] 합친 칸 없는 행 0 copy → 행 2 paste = 새 행 3 = 칸 A 글 · 칸 B 글', async ({ page }) => {
  const s = await mergedScene(page, null);
  await bandOn(page, s, 0); await clip(page, 'copy');
  await bandOn(page, s, 2, false); await clip(page, 'paste'); await settle(page);
  const m = await model(page, s.host);
  expect({ rows: m.rows, row3: row3(m) }, 'K1').toEqual({ rows: 4, row3: [[3, 0, 1, 1, '칸 A 글'], [3, 1, 1, 1, '칸 B 글']] });
  expect(s.errs).toEqual([]);
});
test('R1 세로 합친 칸(rs2) 걸친 행 0 copy → 행 2 paste = 합침 풀린 1×1 둘 · 값 = 왼위 몫 c0 · 원본 합친 칸 그대로', async ({ page }) => {
  const s = await mergedScene(page, [0, 0, 1, 0]);
  const m0 = await model(page, s.host);
  expect(m0.cells.some((k) => k[0] === 0 && k[1] === 0 && k[2] === 2), '[전제] c0 행 0·1 합친 칸 rs2').toBe(true);
  await bandOn(page, s, 0); await clip(page, 'copy');
  await bandOn(page, s, 2, false); await clip(page, 'paste'); await settle(page);
  const m = await model(page, s.host);
  expect({ rows: m.rows, row3: row3(m), orig: m.cells.filter((k) => k[0] < 3) }, 'R1').toEqual({ rows: 4, row3: [[3, 0, 1, 1, '칸 A 글'], [3, 1, 1, 1, '칸 B 글']], orig: m0.cells });
  expect(s.errs).toEqual([]);
});
test('R1b 세로 합친 칸(rs2) 아래 조각 행 1 copy → 행 2 paste = 새 행 c0 빈 칸(합친 칸 값 안 따라옴) · 원본 그대로', async ({ page }) => {
  const s = await mergedScene(page, [0, 0, 1, 0]);
  const m0 = await model(page, s.host);
  await bandOn(page, s, 1); await clip(page, 'copy');
  await bandOn(page, s, 2, false); await clip(page, 'paste'); await settle(page);
  const m = await model(page, s.host);
  expect({ rows: m.rows, row3: row3(m), orig: m.cells.filter((k) => k[0] < 3) }, 'R1b').toEqual({ rows: 4, row3: [[3, 0, 1, 1, ''], [3, 1, 1, 1, '']], orig: m0.cells });
  expect(s.errs).toEqual([]);
});
test('R2 가로 합친 칸(cs2) 든 행 0 copy → 행 2 paste = 새 행 3 에 cs2 그대로 · 원본 그대로', async ({ page }) => {
  const s = await mergedScene(page, [0, 0, 0, 1]);
  const m0 = await model(page, s.host);
  expect(m0.cells.some((k) => k[0] === 0 && k[1] === 0 && k[3] === 2), '[전제] 행 0 c0·c1 합친 칸 cs2').toBe(true);
  await bandOn(page, s, 0); await clip(page, 'copy');
  await bandOn(page, s, 2, false); await clip(page, 'paste'); await settle(page);
  const m = await model(page, s.host);
  const r3 = row3(m);
  expect({ rows: m.rows, shape: r3.map((k) => k.slice(0, 4)), text: r3[0]?.[4] === m0.cells.find((k) => k[0] === 0 && k[1] === 0)[4], orig: JSON.stringify(m.cells.filter((k) => k[0] < 3)) === JSON.stringify(m0.cells) }, 'R2')
    .toEqual({ rows: 4, shape: [[3, 0, 1, 2]], text: true, orig: true });
  expect(s.errs).toEqual([]);
});
test('R3 3칸 행(3열 그리드)을 2열 그리드에 paste = 토스트 하나 «열 수 … 1칸 …»(지금 말없이 버림)', async ({ page }) => {
  const s = await mergedScene(page, null);
  const g3 = await page.evaluate(async (host) => {   // 같은 섹션에 3열×1행 그리드 하나 더(칸 글 X1·X2·X3)
    const h2 = document.getElementById(host), sec = h2.closest('.section-block');
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 3, rows: 1, colGap: 16, rowGap: 16, cellPad: 12 }); const h = document.getElementById(id);
    h.dataset.gridRows = JSON.stringify([{ s: '90px' }]); window.applyFrameGrid(h);
    const cs = [...h.children].filter((k) => window.isFrameGridCell(k)).sort((a, b) => a.dataset.gc - b.dataset.gc);
    cs.forEach((k, i) => { window.deselectAll(); window._activeFrame = k; window.addTextBlock('body', { content: 'X' + (i + 1) }); });
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.();
    h.scrollIntoView({ block: 'center', behavior: 'instant' });
    return { host: id, cells: cs.map((k) => k.id) };
  }, s.host);
  await settle(page);
  const s3 = { ...s, host: g3.host, cells: g3.cells };
  await bandOn(page, s3, 0); await clip(page, 'copy');
  expect(await page.evaluate(() => window.frameGridClipInfo?.()), '[전제] 3칸 행 클립').toEqual({ h: 1, w: 3, fresh: true });
  await page.evaluate((h) => { window.deselectAll(); window._activeFrame = null; document.getElementById(h).scrollIntoView({ block: 'center', behavior: 'instant' }); }, s.host); await settle(page);
  await bandOn(page, s, 1); await spyToast(page);
  await clip(page, 'paste'); await settle(page);
  const t = await page.evaluate(() => window.__toasts);
  expect({ n: t.length, cols: t.some((x) => /열 수/.test(x) && /1칸/.test(x)) }, `R3 토스트(${JSON.stringify(t)})`).toEqual({ n: 1, cols: true });
  expect(s.errs).toEqual([]);
});
test('R4 세로 합친 칸(rs2) 머리 행 0 cut → 남은 합친 칸 빈 칸 · 행 1 아래 paste = 값은 붙인 행에만(두 벌 0)', async ({ page }) => {   // 네갭 5be0cfdc2 덧(intel-탑-b-245)
  const s = await mergedScene(page, [0, 0, 1, 0]);
  await bandOn(page, s, 0); await clip(page, 'cut'); await settle(page);
  const m1 = await model(page, s.host);
  await bandOn(page, s, m1.rows - 1, false); await clip(page, 'paste'); await settle(page);   // cut 뒤 그리드 고름 그대로(머리띠만 풂)
  const m = await model(page, s.host);
  const a = m.cells.filter((k) => k[4] === '칸 A 글');
  expect({ rows1: m1.rows, left: m1.cells.find((k) => k[0] === 0 && k[1] === 0)?.slice(2), rows: m.rows, a: a.map((k) => [k[0], k[1]]) }, 'R4')
    .toEqual({ rows1: 2, left: [1, 1, ''], rows: 3, a: [[2, 0]] });
  expect(s.errs).toEqual([]);
});
