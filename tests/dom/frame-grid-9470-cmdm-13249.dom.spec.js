/* frame-grid-9470-cmdm-13249.dom.spec.js — 13249 ⑤ NEWGRID-CMD-M-MERGE-01(시트 프레임모드 44행) · 지디 판정 = 107 에서 ⌘M 만 먼저 · 대성 261208 · 빨강 = 샤샤(13086) · 고침 = 네갭
 *   뿌리(쟝 읽기 /tmp/ds-13249-cmdm.md): editor.js:2808 ⌘M keydown 갈래 = 갭 → 표 → 옛 그리드 → 섹션 · 새 그리드 칸 범위(.fg-cell-selected) 갈래 0 → 조용한 no-op
 *   새 그리드 병합 문 = frameGridPickedRange · frameGridMerge · frameGridClearPicks(패널 «칸 합치기» prop-frame.js:936 · 이력 한 칸)
 *   ⓐ C1  진짜 클릭 그리드 고름 → 칸 A → D 진짜 끌기(106 범위) → 진짜 ⌘M = 한 칸이 2×2(readFrameGrid r0 c0 rs2 cs2 · 칸 1) · 진짜 ⌘Z 한 번 = 전 저장본(런타임 고름 표식 걷고 견줌)
 *      C1b 진짜 클릭 칸 A 고름 → 칸 B 진짜 ⇧클릭(D3 범위) → 진짜 ⌘M = 칸 A cs2(칸 3)
 *   ⓑ [지킴] 지금 동작 대조 — 고침 전·뒤 같아야: C2-old 옛 그리드(t204 꼴) 범위 ⌘M = data-merges [{r0 c0 rs2 cs2}] · C2-tbl 표 칸 끌기 범위 ⌘M = rowSpan2·colSpan2 한 칸
 *      C2-gap 섹션 직속 이웃 갭 둘 클릭 + ⇧클릭 ⌘M = 갭 하나 · 높이 합(40+60)
 *   ⓒ [지킴] 범위 없음 = no-op(저장본·이력 길이 그대로): C3a 새 그리드 칸 하나 고름 ⌘M · C3b 고름 없음 ⌘M
 * ⛔고정 대기 0 · 인텔 = 문법만(대성 판) */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));
const cmdM = async (page) => { await page.keyboard.press('Meta+m'); await frames2(page); };
/* 저장본 = serializeProject · 런타임 고름 표식(저장에서 걷힐 클래스)은 견줌에서 뺌 */
const saved = (page) => page.evaluate(() => window.serializeProject().replace(/\s?\b(fg-cell-selected|multi-selected|selected|frame-entered)\b/g, ''));
const histLen = (page) => page.evaluate(() => window.getHistoryTip?.().len);

/* ── 새 그리드(106 차림 꼴) ── */
async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const host = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 2, colGap: 16, rowGap: 16, cellPad: 8 }); const h = document.getElementById(id);
    h.dataset.gridRows = JSON.stringify([{ s: '80px' }, { s: '80px' }]); window.applyFrameGrid(h);
    window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.();
    h.scrollIntoView({ block: 'center', behavior: 'instant' });
    return id;
  });
  await settle(page);
  return { errs, host };
}
const cellAt = (page, host, r, c) => page.evaluate(({ host, r, c }) => { const k = [...document.getElementById(host).children].find((x) => window.isFrameGridCell(x) && +x.dataset.gr === r && +x.dataset.gc === c); const b = k.getBoundingClientRect(); return { id: k.id, cx: b.left + b.width / 2, cy: b.top + b.height / 2 }; }, { host, r, c });
const model = (page, host) => page.evaluate((host) => { const g = window.readFrameGrid(document.getElementById(host)); return { n: g.cells.length, cells: g.cells.map((k) => ({ r: k.r, c: k.c, rs: k.rs, cs: k.cs })).sort((a, b) => (a.r - b.r) || (a.c - b.c)) }; }, host);
const picks = (page, host) => page.evaluate((host) => document.getElementById(host).querySelectorAll(':scope > .fg-cell-selected').length, host);
async function pickGridOnce(page, host) {   // 9470 ① 첫 클릭 = 그리드(빈 칸 B1)
  const B = await cellAt(page, host, 0, 1);
  await page.mouse.click(B.cx, B.cy); await frames2(page);
  expect(await page.evaluate((h) => document.getElementById(h).classList.contains('selected'), host), '[전제] 진짜 클릭 한 번 = 그리드 고름').toBe(true);
}
async function rangeDrag(page, host) {   // 106 X1 꼴 — 고른 그리드 칸 A 가운데 → D 가운데 끌기
  await pickGridOnce(page, host);
  const A = await cellAt(page, host, 0, 0), D = await cellAt(page, host, 1, 1);
  await page.mouse.move(A.cx, A.cy); await page.mouse.down(); await page.mouse.move(A.cx + 8, A.cy + 8, { steps: 3 });
  await page.mouse.move(D.cx, D.cy, { steps: 12 }); await frames2(page); await page.mouse.up(); await frames2(page);
}
async function pickOneCell(page, host, r, c) {   // 9470 ① 둘째 클릭 = 칸
  await pickGridOnce(page, host);
  const K = await cellAt(page, host, r, c);
  await page.mouse.click(K.cx, K.cy); await frames2(page);
  expect(await page.evaluate((id) => window._activeFrame?.id === id && document.getElementById(id).classList.contains('selected'), K.id), `[전제] 둘째 클릭 = 칸 ${r}·${c} 고름`).toBe(true);
}

test('C1 새 그리드 칸 범위(끌기 2×2) 진짜 ⌘M = 한 칸 2×2 · 진짜 ⌘Z 한 번 = 전 저장본', async ({ page }) => {
  const s = await scene(page);
  await rangeDrag(page, s.host);
  expect(await picks(page, s.host), '[전제] 범위 네 칸').toBe(4);
  const sv0 = await saved(page), len0 = await histLen(page);
  await cmdM(page);
  expect(await model(page, s.host), 'C1 ⌘M = 범위 병합(readFrameGrid 상자)').toEqual({ n: 1, cells: [{ r: 0, c: 0, rs: 2, cs: 2 }] });
  expect(await histLen(page), 'C1 이력 한 칸').toBe(len0 + 1);
  await page.keyboard.press('Meta+z'); await frames2(page);
  expect({ m: await model(page, s.host), same: (await saved(page)) === sv0 }, 'C1 ⌘Z 한 번 = 네 칸 · 전 저장본').toEqual({ m: { n: 4, cells: [{ r: 0, c: 0, rs: 1, cs: 1 }, { r: 0, c: 1, rs: 1, cs: 1 }, { r: 1, c: 0, rs: 1, cs: 1 }, { r: 1, c: 1, rs: 1, cs: 1 }] }, same: true });
  expect(s.errs).toEqual([]);
});
test('C1b 새 그리드 칸 A 고름 → 칸 B 진짜 ⇧클릭 범위 → 진짜 ⌘M = 칸 A cs2', async ({ page }) => {
  const s = await scene(page);
  await pickOneCell(page, s.host, 0, 0);
  const B = await cellAt(page, s.host, 0, 1);
  await page.keyboard.down('Shift'); await page.mouse.click(B.cx, B.cy); await page.keyboard.up('Shift'); await frames2(page);
  expect(await picks(page, s.host), '[전제] ⇧클릭 범위 두 칸').toBe(2);
  await cmdM(page);
  expect(await model(page, s.host), 'C1b ⌘M = 가로 두 칸 병합').toEqual({ n: 3, cells: [{ r: 0, c: 0, rs: 1, cs: 2 }, { r: 1, c: 0, rs: 1, cs: 1 }, { r: 1, c: 1, rs: 1, cs: 1 }] });
  expect(s.errs).toEqual([]);
});

/* ── ⓑ 옛 그리드 · 표 · 갭(지금 동작 대조) ── */
const L = (t) => ({ type: 'body', text: t });
const OLD = { cols: [{ width: 1, lines: [L('A1')] }, { width: 1, lines: [L('B1')] }, { width: 1, lines: [L('C1')] }], rows: [{ height: 'auto' }, { height: 'auto' }, { height: 'auto' }],
  cells: [[{}, {}, {}], [{ lines: [L('A2')] }, { lines: [L('B2')] }, { lines: [L('C2')] }], [{ lines: [L('A3')] }, { lines: [L('B3')] }, { lines: [L('C3')] }]] };
const SEC_OLD = `<div class="section-block" id="sG" data-section="1"><div class="section-hitzone"></div><div class="section-inner" style="padding-left:32px;padding-right:32px;">
<div class="gap-block" data-type="gap" style="height:80px"></div><div class="row" id="rG"><div class="grid-block" id="gG" data-type="grid" data-gap="16"></div></div><div class="gap-block" data-type="gap" style="height:200px"></div></div></div>`;
const SEC_GAP = `<div class="section-block" id="sP" data-section="1"><div class="section-hitzone"></div><div class="section-inner" style="padding-left:32px;padding-right:32px;">
<div class="row"><div class="text-block" id="tP1" data-type="text"><div class="tb-body">갭 위 글</div></div></div>
<div class="gap-block" id="gp1" data-type="gap" style="height:40px"></div><div class="gap-block" id="gp2" data-type="gap" style="height:60px"></div>
<div class="row"><div class="text-block" id="tP2" data-type="text"><div class="tb-body">갭 아래 글</div></div></div></div></div>`;
async function inject(page, html, after) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(([h, sc]) => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); c.insertAdjacentHTML('beforeend', h);
    const g = document.getElementById('gG'); if (g) { g.dataset.cols = JSON.stringify(sc.cols); g.dataset.rows = JSON.stringify(sc.rows); g.dataset.cells = JSON.stringify(sc.cells); }
    window.rebindAll?.(); window.deselectAll?.(); if (g) window.renderGridBlock(g);
    c.querySelector('.section-block').scrollIntoView({ block: 'center' }); window.clearHistory?.(); window.pushHistory?.(); }, [html, OLD]);
  await settle(page);
  return errs;
}
const oldCell = (r, c) => `#gG > .grd-inner > .grd-cell[data-r="${r}"][data-c="${c}"]`;

test('C2-old [지킴] 옛 그리드 칸 범위 진짜 끌기 → 진짜 ⌘M = data-merges [{r0 c0 rs2 cs2}](t204 M3 꼴 · 고침 전·뒤 같음)', async ({ page }) => {
  const errs = await inject(page, SEC_OLD);
  const c20 = await waitStableRect(page, oldCell(2, 0));
  await page.mouse.click(c20.cx, c20.cy); await frames2(page);
  expect(await page.evaluate(() => document.getElementById('gG').classList.contains('selected')), '[전제] 옛 그리드 고름').toBe(true);
  const l = await waitStableRect(page, '#gG [data-r="1"][data-c="0"][data-line="0"]');   // t204 drill — 줄 클릭
  await page.mouse.click(l.cx, l.cy); await frames2(page); await page.evaluate(() => document.activeElement?.blur?.());
  const a = await waitStableRect(page, oldCell(0, 0)), b = await waitStableRect(page, oldCell(1, 1));
  await page.mouse.move(a.cx, a.cy); await page.mouse.down(); await page.mouse.move(b.cx, b.cy, { steps: 8 }); await page.mouse.up(); await frames2(page);
  expect(await page.evaluate(() => window.grdGetRange?.(document.getElementById('gG'))), '[전제] 옛 그리드 범위 2×2').toEqual({ r0: 0, c0: 0, r1: 1, c1: 1 });
  await cmdM(page);
  expect(await page.evaluate(() => document.getElementById('gG').dataset.merges ?? null), 'C2-old ⌘M = 옛 병합 그대로').toBe('[{"r":0,"c":0,"rs":2,"cs":2}]');
  expect(errs).toEqual([]);
});
test('C2-tbl [지킴] 표 칸 진짜 끌기 범위 → 진짜 ⌘M = rowSpan2·colSpan2 한 칸(고침 전·뒤 같음)', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { window.applyZoom?.(100); const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    window.addTableBlock({ cols: 3, rowCount: 3 }); const t = sec.querySelector('.table-block'); t.id = 'tbX';
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); t.scrollIntoView({ block: 'center', behavior: 'instant' }); window.clearHistory?.(); window.pushHistory?.(); });
  await settle(page);
  const td = (r, c) => `#tbX .tb-table tbody tr:nth-child(${r + 1}) td:nth-child(${c + 1})`;
  const a = await waitStableRect(page, td(0, 0)), b = await waitStableRect(page, td(1, 1));
  await page.mouse.click(a.cx, a.cy); await frames2(page);
  expect(await page.evaluate(() => document.getElementById('tbX').classList.contains('selected') && !document.activeElement?.isContentEditable), '[전제] 표 고름(편집 아님)').toBe(true);
  await page.mouse.move(a.cx, a.cy); await page.mouse.down(); await page.mouse.move(a.cx + 8, a.cy + 8, { steps: 3 }); await page.mouse.move(b.cx, b.cy, { steps: 8 }); await page.mouse.up(); await frames2(page);
  expect(await page.evaluate(() => document.querySelectorAll('#tbX td.cell-selected').length), '[전제] 표 칸 범위 넷').toBe(4);
  await cmdM(page);
  expect(await page.evaluate(() => [...document.querySelectorAll('#tbX tbody td')].filter((d) => d.rowSpan === 2 && d.colSpan === 2).length), 'C2-tbl ⌘M = 표 병합 그대로').toBe(1);
  expect(errs).toEqual([]);
});
test('C2-gap [지킴] 섹션 직속 이웃 갭 진짜 클릭 + ⇧클릭 → 진짜 ⌘M = 갭 하나 · 높이 100(고침 전·뒤 같음)', async ({ page }) => {
  const errs = await inject(page, SEC_GAP);
  const g1 = await waitStableRect(page, '#gp1'), g2 = await waitStableRect(page, '#gp2');
  await page.mouse.click(g1.cx, g1.cy); await frames2(page);
  await page.keyboard.down('Shift'); await page.mouse.click(g2.cx, g2.cy); await page.keyboard.up('Shift'); await frames2(page);
  expect(await page.evaluate(() => document.querySelectorAll('#sP .gap-block.selected').length), '[전제] 갭 둘 고름').toBe(2);
  await cmdM(page);
  expect(await page.evaluate(() => { const gs = [...document.querySelectorAll('#sP .section-inner > .gap-block')]; return { n: gs.length, h: gs.map((g) => Math.round(g.getBoundingClientRect().height / (document.getElementById('sP').getBoundingClientRect().width / document.getElementById('sP').offsetWidth))) }; }), 'C2-gap ⌘M = 갭 병합 그대로').toEqual({ n: 1, h: [100] });
  expect(errs).toEqual([]);
});

/* ── ⓒ 범위 없음 = no-op ── */
test('C3a [지킴] 새 그리드 칸 하나 고름 → 진짜 ⌘M = no-op(저장본·이력 길이 그대로)', async ({ page }) => {
  const s = await scene(page);
  await pickOneCell(page, s.host, 0, 0);
  const sv0 = await saved(page), len0 = await histLen(page);
  await cmdM(page);
  expect({ same: (await saved(page)) === sv0, len: await histLen(page) }, 'C3a 칸 하나 ⌘M').toEqual({ same: true, len: len0 });
  expect(s.errs).toEqual([]);
});
test('C3b [지킴] 고름 없음 → 진짜 ⌘M = no-op(저장본·이력 길이 그대로)', async ({ page }) => {
  const s = await scene(page);
  expect(await page.evaluate(() => document.querySelectorAll('#canvas .selected, #canvas .fg-cell-selected').length), '[전제] 고름 없음').toBe(0);
  const sv0 = await saved(page), len0 = await histLen(page);
  await cmdM(page);
  expect({ same: (await saved(page)) === sv0, len: await histLen(page) }, 'C3b 고름 없음 ⌘M').toEqual({ same: true, len: len0 });
  expect(s.errs).toEqual([]);
});
