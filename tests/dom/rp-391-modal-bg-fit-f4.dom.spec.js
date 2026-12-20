/* rp-391-modal-bg-fit-f4.dom.spec.js — 범위 #391 MODAL-BG-IMAGE-FIT-IGNORED-01 빨(현빈 261219 0.9.15 · 시험 손 f4 · 고칠 손 s0fill · 바탕 train 01ebcfe16 · 앱 0).
 * 원문: «모달 블럭 배경 그림 받이가 고르개 맞춤(fit)을 안 읽음 — 올릴 때 fit 도 안 읽어 늘 같은 맞춤 · 곁 #375(섹션·도형·칸 공용 고르개)».
 * 받이 = prop-modal.js #mdl-bg-color «goya-cp:image»(dataset.bgImg 만 씀 · fit·fitOnly 안 읽음) · 값 표 = 섹션과 같음(fill cover · fit contain · tile auto).
 *   R1 [빨] 모달: 고르개 Image 탭에서 맞춤 Fit 먼저 → 올림 = 모달 배경 contain
 *   R2 [빨] 모달: 올림(맞춤 안 건드림) → 같은 열림에서 맞춤만 Tile = auto
 *   R3 [빨] 모달: 올림 → 닫고 다시 엶 → 맞춤만 Fit = contain
 *   K1 [대조] 모달: 올림 = cover(지금 늘 같은 맞춤 · 기본 fill 과 같음)
 *   KS [대조] 섹션: 올림 → 같은 열림 맞춤만 Tile = auto(#375 고침 · 같은 고르개 길이 섹션에선 먹음)
 * 장면·고르개·올림·잼 = rp-375-picker-fit-shown-tile-f4 · rp-374-fit-same-open-f4 손 그대로 · 모달 고름 = 진짜 클릭 · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
require('./_ng-admin.js');
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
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
const bgOf = (page, id) => page.evaluate((id) => { const k = document.getElementById(id); const els = [k, ...k.querySelectorAll('*')].filter((x) => id !== 's374' || !x.closest('#g374'));
  const e = els.find((x) => /url\(/.test(getComputedStyle(x).backgroundImage)); if (!e) return null; const cs = getComputedStyle(e);
  return { size: cs.backgroundSize, repeat: cs.backgroundRepeat.split(' ')[0] }; }, id);
const waitBg = (page, id) => expect.poll(() => bgOf(page, id).then((b) => !!b), { message: `[전제] ${id} 배경 그림 들어감`, timeout: 5000 }).toBe(true);
async function upload(page) {
  const [fc] = await Promise.all([page.waitForEvent('filechooser'), page.locator('.goya-cp-popover [data-el="imgZone"]').click()]);
  await fc.setFiles({ name: 'fit.png', mimeType: 'image/png', buffer: PNG }); await frames2(page);
}
const setFit = async (page, fit) => { await page.locator('.goya-cp-popover [data-el="imgFit"]').selectOption(fit); await frames2(page); };
const close = async (page) => { await page.keyboard.press('Escape'); await frames2(page); };
/* 칩 진짜 클릭 → 고르개 → Image 탭 · 칠 없는 칸 = Fill «+» 먼저(rp-375f pickerUpload 꼴) */
async function openPicker(page, chip) {
  const sw = page.locator(`#panel-right ${chip}`).locator('xpath=..');
  if (!(await sw.count()) && (await page.locator('#panel-right #ss-fill-add').count())) {
    await page.locator('#panel-right #ss-fill-add').click(); await page.waitForFunction((c) => !!document.querySelector(`#panel-right ${c}`), chip, { timeout: 3000 }).catch(() => {}); }
  expect(await sw.count(), `[전제] Fill 색 칩(${chip})`).toBe(1);
  await sw.scrollIntoViewIfNeeded(); await sw.click();
  await expect(page.locator('.goya-cp-popover')).toBeVisible();
  await page.locator('.goya-cp-popover .goya-cp-tab[data-tab="image"]').click(); await frames2(page);
}
async function pickModal(page) {
  const id = await page.evaluate(() => { const s = document.getElementById('s374'); window.deselectAll(); window.selectSection(s); window._activeFrame = null;
    const b = new Set(document.querySelectorAll('#canvas .modal-block')); window.addModalBlock(); const e = [...document.querySelectorAll('#canvas .modal-block')].find((x) => !b.has(x)); e.id = 'm391'; window.deselectAll(); return e.id; });
  await frames2(page);
  const sel = () => page.evaluate(() => document.getElementById('m391').classList.contains('selected'));
  for (let i = 0; i < 3 && !(await sel()); i++) { const p = await page.evaluate(() => { const e = document.getElementById('m391'); e.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = e.getBoundingClientRect(); return [r.left + 6, r.top + 6]; }); await page.mouse.click(p[0], p[1]); await frames2(page); }
  expect(await sel(), '[전제] 모달 고름(진짜 클릭)').toBe(true);
  await rpTab(page, 'design'); await frames2(page);
  return { chip: '#mdl-bg-color', id };
}
async function modalUp(page, fitFirst) {
  const errs = await scene(page); const m = await pickModal(page);
  await openPicker(page, m.chip); if (fitFirst) await setFit(page, fitFirst);
  await upload(page); await waitBg(page, m.id); await frames2(page);
  return { errs, ...m };
}
test('R1 [빨] 모달 · 맞춤 Fit 먼저 → 올림 = contain', async ({ page }) => {
  const s = await modalUp(page, 'fit');
  const b = await bgOf(page, s.id);
  expect(b && b.size, `#391 모달 올릴 때 맞춤 Fit 읽음(${JSON.stringify(b)})`).toBe('contain');
  expect(s.errs).toEqual([]);
});
test('R2 [빨] 모달 · 올림 → 같은 열림 맞춤만 Tile = auto', async ({ page }) => {
  const s = await modalUp(page, null);
  await setFit(page, 'tile'); await frames2(page);
  const b = await bgOf(page, s.id);
  expect(b && b.size, `#391 모달 같은 열림 맞춤만 Tile(${JSON.stringify(b)})`).toBe('auto');
  expect(s.errs).toEqual([]);
});
test('R3 [빨] 모달 · 올림 → 다시 엶 → 맞춤만 Fit = contain', async ({ page }) => {
  const s = await modalUp(page, null);
  await close(page); await openPicker(page, s.chip);
  await setFit(page, 'fit'); await frames2(page);
  const b = await bgOf(page, s.id);
  expect(b && b.size, `#391 모달 다시 연 고르개 맞춤만 Fit(${JSON.stringify(b)})`).toBe('contain');
  expect(s.errs).toEqual([]);
});
test('K1 [대조] 모달 · 올림 = cover', async ({ page }) => {
  const s = await modalUp(page, null);
  const b = await bgOf(page, s.id);
  expect(b && b.size).toBe('cover');
  expect(s.errs).toEqual([]);
});
test('KS [대조] 섹션 · 올림 → 같은 열림 맞춤만 Tile = auto(#375 고침)', async ({ page }) => {
  const errs = await scene(page); const chip = await pickSection(page);
  await openPicker(page, chip); await upload(page); await waitBg(page, 's374'); await frames2(page);
  await setFit(page, 'tile'); await frames2(page);
  const b = await bgOf(page, 's374');
  expect(b && b.size, `[대조] 섹션 Tile(${JSON.stringify(b)})`).toBe('auto');
  expect(errs).toEqual([]);
});
