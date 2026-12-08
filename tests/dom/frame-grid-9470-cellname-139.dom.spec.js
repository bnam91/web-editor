/* frame-grid-9470-cellname-139.dom.spec.js — 현빈 13139 · 대성 261208 · 빨강 = 샤샤(13086) · 고침 = 네갭
 *   네갭 실측: 데이터 손실 아님 · 표시 이름만 — frame-grid.js:429 _AUTO_NAME 이 A•1 꼴 못 알아봄 + layer-panel-items.js:888 칸 줄 이름 고치기 바탕(fallback) = 'Frame'
 *     → 이름 칸 눌렀다 안 고치고 나와도 addLayerRename finish 가 표시 글(B•1) ≠ 'Frame' 이라 data-layer-name = 'B•1' 박음 → 열 순서 바꾸면 자리 이름과 박힌 이름이 겹침
 *   C1 칸 레이어 이름 진짜 더블클릭 → 안 고치고 Esc = 칸 data-layer-name 안 박힘(표시 글 아님)
 *   C2 같음 → 바깥 진짜 클릭 = 안 박힘
 *   C3 이름 칸 한 번 눌렀다 나온 뒤(박힘 길) · 열 머리띠 진짜 끌기로 순서 ×3 → 칸 레이어 이름 겹침 0
 *   C4 C3 뒤 다시 열기(serializeProject → applyProjectData) = 칸 레이어 이름 같음
 *   C5 사용자가 바꾼 이름(«Hero») = 순서 ×3 뒤에도 그 칸에 하나 그대로
 *   C6 이미 박힌 옛 자동 꼴 «B•1»(저장본) = 순서 ×3 뒤 지금 자리로 다시 매김(지디 99) · C1·C2 에 저장 바뀜 0 덧
 * ⛔고정 대기 0 · 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/frame-grid-9470-cellname-139.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const host = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 3, rows: 1, colGap: 24, rowGap: 24, cellPad: 12 });
    window.deselectAll(); window._activeFrame = null; window.buildLayerPanel(); window.clearHistory?.(); window.pushHistory?.();
    document.getElementById(id).scrollIntoView({ block: 'center', behavior: 'instant' });
    return id;
  });
  await settle(page);
  return { errs, host };
}
const cells = (page, host) => page.evaluate((host) => [...document.getElementById(host).children].filter((k) => k.dataset.gridCell === 'true').sort((a, b) => a.dataset.gc - b.dataset.gc).map((k) => k.id), host);
/* 그리드 레이어 줄 펼침(접혀 있을 때만 꺾쇠 진짜 클릭) */
async function openGridRow(page, host) {
  const c = await page.evaluate((host) => { const h = document.getElementById(host), it = h._layerItem, ch = it && it.querySelector('.layer-chevron'); if (!ch) return null; it.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = ch.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, col: !!h._layerGroup?.classList.contains('collapsed') }; }, host);
  expect(c, '[전제] 그리드 레이어 줄 꺾쇠').toBeTruthy();
  if (c.col) { await page.mouse.click(c.x, c.y); await frames2(page); }
}
const names = (page, host) => page.evaluate((host) => [...document.getElementById(host).children].filter((k) => k.dataset.gridCell === 'true').sort((a, b) => a.dataset.gc - b.dataset.gc)
  .map((k) => (k._layerItem && k._layerItem.isConnected ? (k._layerItem.querySelector('.layer-item-name')?.textContent || '').trim() : null)), host);
const nameBox = (page, id) => page.evaluate((id) => { const it = document.getElementById(id)._layerItem, n = it && it.querySelector('.layer-item-name'); if (!n) return null; n.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = n.getBoundingClientRect(); return { x: r.left + Math.min(12, r.width / 2), y: r.top + r.height / 2 }; }, id);
/* 칸 이름 칸 진짜 더블클릭 → how: 'esc' | 'outside' | 'type:<글>' */
async function touchName(page, id, how) {
  const b = await nameBox(page, id); expect(b, `[전제] 칸 ${id} 레이어 이름 칸`).toBeTruthy();
  await page.mouse.dblclick(b.x, b.y); await frames2(page);
  expect(await page.evaluate((id) => document.getElementById(id)._layerItem.querySelector('.layer-item-name').isContentEditable, id), '[전제] 이름 고치기 열림').toBe(true);
  if (how === 'esc') await page.keyboard.press('Escape');
  else if (how === 'outside') { const w = await page.evaluate(() => { const r = document.getElementById('canvas-wrap').getBoundingClientRect(); return { x: r.left + 20, y: r.bottom - 20 }; }); await page.mouse.click(w.x, w.y); }
  else { await page.keyboard.press('Meta+a'); await page.keyboard.type(how.slice(5)); await page.keyboard.press('Enter'); }
  await frames2(page);
}
/* 그리드 진짜 클릭 고름(첫 = 그리드) → 열 머리띠 0 을 열 1 가운데 너머로 진짜 끌기 ×n */
async function reorder(page, host, n) {
  for (let i = 0; i < n; i++) {
    const ids = await cells(page, host);
    if (!(await page.evaluate((h) => document.getElementById(h).classList.contains('selected'), host))) { const r = await waitStableRect(page, `#${ids[2]}`); await page.mouse.click(r.cx, r.cy); await frames2(page); }
    await page.waitForFunction(() => document.querySelectorAll('#ss-handles-overlay .fg-band[data-axis="col"]').length === 3);
    const sel = '#ss-handles-overlay .fg-band[data-axis="col"][data-i="0"]', r = await waitStableRect(page, sel);
    const b = await page.evaluate((id) => document.getElementById(id).getBoundingClientRect().toJSON(), ids[1]);
    const tx = b.left + b.width * 0.75;
    await page.mouse.move(r.cx, r.cy); await page.mouse.down();
    for (let k = 1; k <= 6; k++) await page.mouse.move(r.cx + (tx - r.cx) * k / 6, r.cy);
    await frames2(page); await page.mouse.up(); await frames2(page);
    expect((await cells(page, host))[0] !== ids[0], `[전제] 순서 ${i + 1} 번째 = 바뀜`).toBe(true);
  }
  await page.evaluate(() => window.buildLayerPanel()); await frames2(page);
}

for (const how of ['esc', 'outside']) {
  test(`C${how === 'esc' ? 1 : 2} 칸 레이어 이름 진짜 더블클릭 → 안 고치고 ${how === 'esc' ? 'Esc' : '바깥 클릭'} = data-layer-name 안 박힘`, async ({ page }) => {
    const s = await scene(page); await openGridRow(page, s.host);
    const [, b] = await cells(page, s.host), shown = (await names(page, s.host))[1];
    const before = await page.evaluate((id) => document.getElementById(id).dataset.layerName || '', b), ser0 = await page.evaluate(() => window.getSerializedCanvas());
    await touchName(page, b, how);
    const after = await page.evaluate((id) => document.getElementById(id).dataset.layerName || '', b), ser1 = await page.evaluate(() => window.getSerializedCanvas());
    expect({ same: after === before, notShown: after !== shown, saveSame: ser1 === ser0 }, `C 박힘 전 «${before}» 뒤 «${after}» · 표시 «${shown}» · 저장 바뀜 0(지디 99)`).toEqual({ same: true, notShown: true, saveSame: true });
    expect(s.errs).toEqual([]);
  });
}
test('C3·C4 이름 칸 눌렀다 나온 뒤 열 순서 ×3 = 칸 레이어 이름 겹침 0 · 다시 열기 같음', async ({ page }) => {
  const s = await scene(page); await openGridRow(page, s.host);
  const [, b] = await cells(page, s.host); await touchName(page, b, 'esc');
  await reorder(page, s.host, 3); await openGridRow(page, s.host);
  const n1 = await names(page, s.host);
  expect(n1.every((x) => x), `[전제] 칸 줄 셋 다 그려짐 ${JSON.stringify(n1)}`).toBe(true);
  expect(new Set(n1).size, `C3 겹침 0 · ${JSON.stringify(n1)}`).toBe(3);
  await page.evaluate(async () => { window.deselectAll(); window._activeFrame = null; const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; await window.applyProjectData(d); window.clearHistory?.(); });
  await settle(page); await openGridRow(page, s.host);
  expect(await names(page, s.host), 'C4 다시 열기 = 같은 이름').toEqual(n1);
  expect(s.errs).toEqual([]);
});
test('C5 사용자가 바꾼 칸 이름 «Hero» = 열 순서 ×3 뒤에도 그 칸에 하나 그대로', async ({ page }) => {
  const s = await scene(page); await openGridRow(page, s.host);
  const [a] = await cells(page, s.host); await touchName(page, a, 'type:Hero');
  expect(await page.evaluate((id) => document.getElementById(id).dataset.layerName, a), '[전제] 바꾼 이름 박힘').toBe('Hero');
  await reorder(page, s.host, 3); await openGridRow(page, s.host);
  const n = await names(page, s.host), ids = await cells(page, s.host);
  expect({ heroCount: n.filter((x) => x === 'Hero').length, onA: n[ids.indexOf(a)] }, `C5 ${JSON.stringify(n)}`).toEqual({ heroCount: 1, onA: 'Hero' });
  expect(s.errs).toEqual([]);
});

/* C6 지디 99 덧 — 이미 박힌 옛 자동 꼴(«B•1» · /tmp/qa13137 꼴 차림 = 문서에 data-layer-name="B•1" 이 저장된 채 열림)도 순서 바꾸면 지금 자리로 다시 매김 · 겹침 0 */
test('C6 이미 박힌 옛 자동 꼴 «B•1» = 열 순서 ×3 뒤 지금 자리 이름으로 다시 매김 · 겹침 0', async ({ page }) => {
  const s = await scene(page);
  const [, b] = await cells(page, s.host);
  await page.evaluate(async ({ b }) => { document.getElementById(b).dataset.layerName = 'B•1';   // 차림: 박힌 옛 자동 꼴을 저장본에 → 다시 열기
    const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; await window.applyProjectData(d); window.clearHistory?.(); }, { b });
  await settle(page);
  expect(await page.evaluate((id) => document.getElementById(id)?.dataset.layerName, b), '[전제] 열린 문서에 박힌 «B•1»').toBe('B•1');
  await reorder(page, s.host, 3); await openGridRow(page, s.host);
  const n = await names(page, s.host), ids = await cells(page, s.host), want = ids.map((_, i) => `${String.fromCharCode(65 + i)}•1`);
  expect({ uniq: new Set(n).size, n }, `C6 ${JSON.stringify(n)}`).toEqual({ uniq: 3, n: want });
  expect(s.errs).toEqual([]);
});
