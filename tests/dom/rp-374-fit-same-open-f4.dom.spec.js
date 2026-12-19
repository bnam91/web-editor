/* rp-374-fit-same-open-f4 — #374/#375 ◑ 빨(탑 261219 · 근거 인텔 hub-in/mikasa3/374-372-302 QA · 실앱 train dbfc17612 · 바탕 train 8d2b87be5 · 앱 0 · 고칠 손 s0fill)
 *   원문: 그림 올린 «그» 고르개 열림에서 맞춤(Fit/Crop/Tile)만 바꾸면 무시 · 섹션 2/2(닫고 다시 열면 됨) · 도형 1/1(다시 열어도 안 됨 · 도형 다시 골라야 됨)
 *   짐작 까닭: 열 때 받는 칸(#sec-bg-color · #shape-color-color)에 data-cp-image-fit 없음 → color-picker.js change 가 fitOnly 안 보냄
 *   길 = 진짜 클릭(칩 · Image 탭 · 올림 칸 → 파일 창) + 맞춤 셀렉트 selectOption(네이티브 팝업 = 미카사 판과 같은 value+change 길) · 잼 = 대상 computed background-size/repeat
 *   R1 [빨] 섹션: 올림(맞춤 안 건드림 = Fill) → 같은 열림에서 맞춤 Tile = auto + repeat
 *   R2 [빨] 도형(Rectangle): 같은 꼴 = auto + repeat
 *   K1 [대조] 섹션: 올림 → 고르개 닫고 다시 열어 Tile = auto + repeat(지금 됨)
 *   K2 [대조] 도형: 올림 → 도형 다시 골라(패널 새로) 고르개 열어 Tile = auto + repeat(지금 됨)
 *   장면·잼 = train-374-section-bg-img-fit-red-b(b-빨) 그대로 빌림 · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
require('./_ng-admin.js');
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
const TABLE = { fill: { size: 'cover', repeat: 'no-repeat' }, fit: { size: 'contain', repeat: 'no-repeat' }, crop: { size: 'cover', repeat: 'no-repeat' }, tile: { size: 'auto', repeat: 'repeat' } };
const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
async function scene(page) {
  await page.setViewportSize({ width: 1600, height: 1200 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    window.applyZoom?.(100); document.querySelectorAll('#canvas .section-block').forEach((x) => x.remove());
    const s = await window.addSection(); s.id = 's374'; window.deselectAll(); window.selectSection(s); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 1, colGap: 16, rowGap: 16, cellPad: 8 }); const h = document.getElementById(id); h.id = 'g374';
    h.dataset.gridRows = JSON.stringify([{ s: '200px' }]); window.applyFrameGrid(h);
    [...h.children].find((x) => window.isFrameGridCell(x) && +x.dataset.gc === 0).id = 'c374';
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null;
  });
  await frames2(page);
  return errs;
}
async function pickSection(page) {
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; document.getElementById('s374').scrollIntoView({ block: 'end', behavior: 'instant' }); }); await frames2(page);
  const p = await page.evaluate(() => { const s = document.getElementById('s374').getBoundingClientRect(), g = document.getElementById('g374').getBoundingClientRect(); return { x: s.left + 20, y: Math.min(s.bottom - 12, g.bottom + 20) }; });
  for (let i = 0; i < 3 && !(await page.evaluate(() => document.getElementById('s374').classList.contains('selected') && !document.querySelector('#canvas .selected:not(.section-block)'))); i++) { await page.mouse.click(p.x, p.y); await frames2(page); }
  if (!(await page.evaluate(() => document.getElementById('s374').classList.contains('selected')))) await page.evaluate(() => window.selectSection(document.getElementById('s374')));   // 고름 길 = 이 줄 뜻 밖
  expect(await page.evaluate(() => document.getElementById('s374').classList.contains('selected')), '[전제] 섹션 고름').toBe(true);
  await rpTab(page, 'design'); await frames2(page);
  return '#sec-bg-color';
}
async function pickerUpload(page, chip, fit) {   // fit = null → 맞춤 셀렉트 안 건드림
  const sw = page.locator(`#panel-right ${chip}`).locator('xpath=..');
  await page.waitForFunction((c) => !!document.querySelector(`#panel-right ${c}`), chip, { timeout: 3000 }).catch(() => {});   // 패널 늦게 그림
  if (!(await sw.count())) console.log('#374 칩 없음', chip, JSON.stringify(await page.evaluate(() => ({ head: document.querySelector('#panel-right .prop-block-name')?.textContent?.trim(), tab: document.querySelector('#panel-right [data-rp-tab][aria-selected="true"]')?.dataset.rpTab, ids: [...document.querySelectorAll('#panel-right [id]')].map((e) => e.id).filter((i) => /bg|fill|color/i.test(i)).slice(0, 12) }))));   // 진단
  expect(await sw.count(), `[전제] Fill 색 칩(${chip})`).toBe(1);
  await sw.scrollIntoViewIfNeeded(); await sw.click();
  await expect(page.locator('.goya-cp-popover')).toBeVisible();
  await page.locator('.goya-cp-popover .goya-cp-tab[data-tab="image"]').click(); await frames2(page);
  if (fit) { await page.locator('.goya-cp-popover [data-el="imgFit"]').selectOption(fit); await frames2(page); }
  const [fc] = await Promise.all([page.waitForEvent('filechooser'), page.locator('.goya-cp-popover [data-el="imgZone"]').click()]);
  await fc.setFiles({ name: 'fit.png', mimeType: 'image/png', buffer: PNG });
  await page.keyboard.press('Escape'); await frames2(page);
}
/* 대상(id) 또는 그 안 배경 층 중 url 배경 든 첫 요소 — 섹션은 칸(그리드) 안을 빼고 셈 */
const bgOf = (page, id) => page.evaluate((id) => { const k = document.getElementById(id); const els = [k, ...k.querySelectorAll('*')].filter((x) => id !== 's374' || !x.closest('#g374'));
  const e = els.find((x) => /url\(/.test(getComputedStyle(x).backgroundImage)); if (!e) return null; const cs = getComputedStyle(e);
  return { size: cs.backgroundSize, repeat: cs.backgroundRepeat.split(' ')[0] }; }, id);
const waitBg = (page, id) => expect.poll(() => bgOf(page, id).then((b) => !!b), { message: `[전제] ${id} 배경 그림 들어감`, timeout: 5000 }).toBe(true);
const reopen = (page, strip) => page.evaluate(async (strip) => { let d = JSON.parse(window.serializeProject());
  if (strip) d = JSON.parse(JSON.stringify(d).replace(/\s?data-bg-repeat="[^"]*"/g, '').replace(/background-repeat:\s*[^;"]*;?/g, ''), (k, v) => (k === 'bgRepeat' ? undefined : v));
  window.deselectAll(); document.getElementById('canvas').innerHTML = ''; await window.applyProjectData(d); window.clearHistory?.(); }, strip);

async function pickShape(page) {
  const id = await page.evaluate(() => { const s = document.getElementById('s374'); window.deselectAll(); window.selectSection(s); window._activeFrame = null;
    const b = new Set(document.querySelectorAll('#canvas .shape-block')); window.addShapeBlock('rectangle'); const e = [...document.querySelectorAll('#canvas .shape-block')].find((x) => !b.has(x)); e.id = 'sh374'; window.deselectAll(); return e.id; });
  await frames2(page);
  const clickShape = async () => { const p = await page.evaluate(() => { const e = document.getElementById('sh374'); e.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); await page.mouse.click(p[0], p[1]); await frames2(page); };
  for (let i = 0; i < 3 && !(await page.evaluate(() => document.getElementById('sh374').classList.contains('selected'))); i++) await clickShape();
  expect(await page.evaluate(() => document.getElementById('sh374').classList.contains('selected')), '[전제] 도형 고름(진짜 클릭)').toBe(true);
  await rpTab(page, 'design'); await frames2(page);
  return { chip: '#shape-color-color', id, reselect: async () => { await page.evaluate(() => window.deselectAll()); await frames2(page); await clickShape(); await rpTab(page, 'design'); await frames2(page); } };
}
async function openPicker(page, chip) {
  const sw = page.locator(`#panel-right ${chip}`).locator('xpath=..');
  expect(await sw.count(), `[전제] Fill 색 칩(${chip})`).toBe(1);
  await sw.scrollIntoViewIfNeeded(); await sw.click();
  await expect(page.locator('.goya-cp-popover')).toBeVisible();
  await page.locator('.goya-cp-popover .goya-cp-tab[data-tab="image"]').click(); await frames2(page);
}
async function upload(page) {
  const [fc] = await Promise.all([page.waitForEvent('filechooser'), page.locator('.goya-cp-popover [data-el="imgZone"]').click()]);
  await fc.setFiles({ name: 'fit.png', mimeType: 'image/png', buffer: PNG }); await frames2(page);
}
const setFit = async (page, fit) => { await page.locator('.goya-cp-popover [data-el="imgFit"]').selectOption(fit); await frames2(page); };
const close = async (page) => { await page.keyboard.press('Escape'); await frames2(page); };
const TILE = TABLE.tile;
async function sectionCase(page, reopen) {
  const errs = await scene(page); const chip = await pickSection(page);
  await openPicker(page, chip); await upload(page); await waitBg(page, 's374');
  const b0 = await bgOf(page, 's374'); expect(b0, '[전제] 올림 = Fill(cover · no-repeat)').toEqual(TABLE.fill);
  if (reopen) { await close(page); await openPicker(page, chip); }
  await setFit(page, 'tile');
  return { errs, b: await bgOf(page, 's374') };
}
async function shapeCase(page, reselect) {
  const errs = await scene(page); const s = await pickShape(page);
  await openPicker(page, s.chip); await upload(page); await waitBg(page, s.id);
  const b0 = await bgOf(page, s.id); expect(b0, '[전제] 올림 = Fill(cover · no-repeat)').toEqual(TABLE.fill);
  if (reselect) { await close(page); await s.reselect(); await openPicker(page, s.chip); }
  await setFit(page, 'tile');
  return { errs, b: await bgOf(page, s.id) };
}
test('R1 [빨] 섹션 · 올린 그 열림에서 맞춤 Tile = auto + repeat', async ({ page }) => { const { errs, b } = await sectionCase(page, false); expect(b, `#374 섹션 같은 열림 Tile 무시(${JSON.stringify(b)})`).toEqual(TILE); expect(errs).toEqual([]); });
test('R2 [빨] 도형 · 올린 그 열림에서 맞춤 Tile = auto + repeat', async ({ page }) => { const { errs, b } = await shapeCase(page, false); expect(b, `#375 도형 같은 열림 Tile 무시(${JSON.stringify(b)})`).toEqual(TILE); expect(errs).toEqual([]); });
test('K1 [대조] 섹션 · 닫고 다시 열어 Tile = auto + repeat', async ({ page }) => { const { errs, b } = await sectionCase(page, true); expect(b, `[대조](${JSON.stringify(b)})`).toEqual(TILE); expect(errs).toEqual([]); });
test('K2 [대조] 도형 · 다시 골라 열어 Tile = auto + repeat', async ({ page }) => { const { errs, b } = await shapeCase(page, true); expect(b, `[대조](${JSON.stringify(b)})`).toEqual(TILE); expect(errs).toEqual([]); });
