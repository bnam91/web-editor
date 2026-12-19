/* train-374-section-bg-img-fit-red-b.dom.spec.js — #374 SECTION-BG-FIT-MODE-IGNORED-01 빨 먼저 · imac-탑-b-빨 · 앱 0 · 바탕 train 976a630e2 · 근거 인텔 hub-in/mikasa3/sec-bg-fit(실앱 train 5122f0d02 ✘)
 *   원문(미카사3): 섹션 배경 그림 = 색 칩 고르개 Image 탭 올림 = cover ✅ · 맞춤 Fit/Crop/Tile 골라도 늘 cover · no-repeat ❌(prop-section.js 받이 = contain|auto 만)
 *   ★지디 판 ⓐ(탑-b 넓힘): 새 키 bgRepeat + 값 표 공용 하나(섹션·도형·칸 같이 · 고칠 손 s0fill · #370 helper frame-bg.js pickerFitToBgSize)
 *     값 표 = Fill → cover · Fit → contain · Crop → cover · Tile → auto + repeat (Fill·Fit·Crop = no-repeat)
 *   ★정본: #370(ng-186-20-cell-bg-img-fit-red-b) 칸 몫과 겹치면 이 파일이 정본 · 도형(prop-shape.js 표 갈음)은 고침 몫 = 빨 0
 *   길 = 고름(섹션 = 진짜 클릭 · 칸 = 진짜 클릭 둘) → Design 탭 Fill 색 칩 → 고르개 Image 탭 → 맞춤 셀렉트 → 올림 칸 진짜 클릭 → 파일 창(filechooser)
 *   잼 = 대상(또는 대상 안 배경 층) computed background-size / background-repeat(첫 값)
 *   R1 섹션 Fit · R2 섹션 Tile · R3 섹션 Fill·Crop(= 앞 bd4859fc4 R1~R3 · 값 표대로) · R4-<fit> 새 그리드 칸 × 넷 = 값 표대로
 *   R5 옛 문서(bgRepeat 없음) — 섹션·칸 배경 그림(cover) 든 문서에서 bgRepeat 키 걷고 열기 = 보임 무변(cover · no-repeat)
 *   R6 Tile 올림 → 저장 → 다시 열기 = 같은 값(auto + repeat 남음) · 섹션·칸 둘 다
 *   R7 섹션 패널 Size(#sec-bg-size) = Contain 둔 뒤 고르개 Image 탭으로 그림만 바꿈(맞춤 셀렉트 안 건드림) = Contain 그대로(cover 0)
 *   K1 [대조] 섹션 옛 «이미지 선택» 올림 → Size Contain = contain
 *   ★쪼갬(탑 261219 · 규칙 «빨 파일에 안 고친 줄 섞이면 쪼갬» · s0fill 2bdb0e4b1 ×1 섹션 다 초): 칸 줄(R4 × 넷 · R5·R6 칸 쪽) = ng 파일 ng-374-cell-bg-fit-red-b(#370 가지) 로 · 이 파일 = 섹션 줄만
 *   R8 그림 든 채 고르개 맞춤만 Fill → Crop(둘 다 cover/no-repeat) = 위치(bgPos · 먼저 20% 30% 로 둠 [전제]) 그대로 · 이력(getHistoryTip len) 0 — 탑 261219 · s0fill fitOnly
 *   고정 대기 0 */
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

const NAME = { S: { fit: 'R1', tile: 'R2', fill: 'R3a', crop: 'R3b' }, C: { fill: 'R4-fill', fit: 'R4-fit', crop: 'R4-crop', tile: 'R4-tile' } };
for (const [who, pick, id] of [['S', pickSection, 's374']]) {   // 칸(C) 줄 = ng-374-cell-bg-fit-red-b 로 쪼갬
  for (const fit of ['fill', 'fit', 'crop', 'tile']) {
    test(`${NAME[who][fit]} ★${who === 'S' ? '섹션' : '새 그리드 칸'} 고르개 «${fit}» 올림 = ${JSON.stringify(TABLE[fit])}`, async ({ page }) => {
      const errs = await scene(page); const chip = await pick(page);
      await pickerUpload(page, chip, fit); await waitBg(page, id);
      const b = await bgOf(page, id); console.log('#374', who, fit, JSON.stringify(b));
      expect(b, `★${who}-${fit}`).toEqual(TABLE[fit]);
      expect(errs).toEqual([]);
    });
  }
}
test('R5 ★옛 문서(bgRepeat 없음) 섹션 배경 그림 열기 = 보임 무변(cover · no-repeat)', async ({ page }) => {
  const errs = await scene(page);
  await pickerUpload(page, await pickSection(page), 'fill'); await waitBg(page, 's374');
  const before = { s: await bgOf(page, 's374') };
  await reopen(page, true); await frames2(page); await waitBg(page, 's374');
  const after = { s: await bgOf(page, 's374') };
  console.log('#374 R5', JSON.stringify({ before, after }));
  expect(after, 'R5 옛 문서 = 옛 값(cover · no-repeat)').toEqual({ s: TABLE.fill });
  expect(errs).toEqual([]);
});
test('R6 ★Tile 올림 → 저장 → 다시 열기 = auto + repeat 남음(섹션)', async ({ page }) => {
  const errs = await scene(page);
  await pickerUpload(page, await pickSection(page), 'tile'); await waitBg(page, 's374');
  await reopen(page, false); await frames2(page); await waitBg(page, 's374');
  const after = { s: await bgOf(page, 's374') };
  console.log('#374 R6', JSON.stringify(after));
  expect(after, '★R6').toEqual({ s: TABLE.tile });
  expect(errs).toEqual([]);
});
test('R7 ★섹션 Size Contain 둔 뒤 고르개로 그림만 바꿈 = Contain 그대로', async ({ page }) => {
  const errs = await scene(page); await pickSection(page);
  await page.setInputFiles('#sec-bg-img-input', { name: 'a.png', mimeType: 'image/png', buffer: PNG }); await waitBg(page, 's374');
  await page.waitForSelector('#sec-bg-size'); await page.selectOption('#sec-bg-size', 'contain'); await frames2(page);
  expect((await bgOf(page, 's374'))?.size, '[전제] Size Contain').toBe('contain');
  await pickSection(page); await pickerUpload(page, '#sec-bg-color', null); await waitBg(page, 's374'); await frames2(page);
  const b = await bgOf(page, 's374'); console.log('#374 R7', JSON.stringify(b));
  expect(b?.size, '★R7 그림만 바꿈 = Contain 그대로').toBe('contain');
  expect(errs).toEqual([]);
});
/* R8 (탑 · s0fill fitOnly «크기·반복 같으면 손 0»): 그림 든 채 고르개 맞춤만 Fill → Crop(둘 다 cover/no-repeat) = background-position 그대로 · 이력 0 */
const posOf = (page, id) => page.evaluate((id) => { const k = document.getElementById(id); const e = [k, ...k.querySelectorAll('*')].find((x) => /url\(/.test(getComputedStyle(x).backgroundImage)); return e ? getComputedStyle(e).backgroundPosition : null; }, id);
test('R8 ★그림 든 채 고르개 맞춤만 Fill → Crop = 위치(bgPos) 그대로 · 이력 0', async ({ page }) => {
  const errs = await scene(page);
  await pickerUpload(page, await pickSection(page), 'fill'); await waitBg(page, 's374');
  await page.keyboard.press('Escape'); await frames2(page);
  /* 차림: 위치를 기본(center) 아닌 값으로 — 데이터(dataset.bgPos) + 보임(그림 든 요소 style) */
  await page.evaluate((id) => { const k = document.getElementById(id); const e = [k, ...k.querySelectorAll('*')].find((x) => /url\(/.test(getComputedStyle(x).backgroundImage)); k.dataset.bgPos = '20% 30%'; e.dataset.bgPos = '20% 30%'; e.style.backgroundPosition = '20% 30%'; }, 's374');
  await frames2(page);
  const pos0 = await posOf(page, 's374');
  expect(pos0, '[전제] 위치 = 20% 30%').toBe('20% 30%');
  const len0 = await page.evaluate(() => window.getHistoryTip?.().len);
  expect(typeof len0, '[전제] 이력 길이 읽힘').toBe('number');
  await pickSection(page); const chip = '#sec-bg-color';
  const sw = page.locator(`#panel-right ${chip}`).locator('xpath=..');
  expect(await sw.count(), `[전제] Fill 색 칩(${chip})`).toBe(1);
  await sw.scrollIntoViewIfNeeded(); await sw.click(); await expect(page.locator('.goya-cp-popover')).toBeVisible();
  await page.locator('.goya-cp-popover .goya-cp-tab[data-tab="image"]').click(); await frames2(page);
  await page.locator('.goya-cp-popover [data-el="imgFit"]').selectOption('crop'); await frames2(page); await frames2(page);   // 맞춤만 · 올림 0
  const r = { pos: await posOf(page, 's374'), len: (await page.evaluate(() => window.getHistoryTip?.().len)) - len0 };
  console.log('#374 R8', JSON.stringify({ pos0, ...r }));
  expect(r, '★R8 Fill → Crop = 위치 그대로 · 이력 0').toEqual({ pos: '20% 30%', len: 0 });
  expect(errs).toEqual([]);
});
test('K1 [대조] 섹션 옛 «이미지 선택» 올림 → Size Contain = contain', async ({ page }) => {
  const errs = await scene(page); await pickSection(page);
  expect(await page.locator('#sec-bg-img-input').count(), '[전제] 옛 이미지 선택 칸').toBe(1);
  await page.setInputFiles('#sec-bg-img-input', { name: 'fit.png', mimeType: 'image/png', buffer: PNG }); await waitBg(page, 's374');
  await page.waitForSelector('#sec-bg-size'); await page.selectOption('#sec-bg-size', 'contain'); await frames2(page);
  const b = await bgOf(page, 's374'); console.log('#374 K1', JSON.stringify(b));
  expect(b?.size, 'K1').toBe('contain');
  expect(errs).toEqual([]);
});
