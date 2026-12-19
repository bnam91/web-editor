/* rp-375-frame-cell-fit-only-f4 — #375 빨 덧(지디 (가) · 탑 261219 · 네갭 REVIEW-f2f94f5f0 짚음) · 앱 0 · 고칠 손 s0fill · 바탕 s0fill f2f94f5f0(train 8d2b87be5 + f4 빨 e9936ed73 + 섹션·도형 고침)
 *   원문: 프레임(_std28 배경 그림 · 받이 prop-frame.js:1087 #ss-bg-color)·새 그리드 칸(같은 프레임 받이) = 그림 든 채 고르개 맞춤만 바꿈 = 지금 안 먹음(받이가 cpImageFit 안 심음 · src 없는 알림 버림)
 *   기대: 맞춤만 Tile 로 바꿈 = 캔버스 그 대상 background-size/repeat = auto · repeat(값 표 pickerFitToBgSize)
 *   R1F 프레임 · 올린 그 열림 · R2F 프레임 · 닫고 다시 열어 · R1C 새 그리드 칸 · 같은 열림 · R2C 칸 · 다시 열어 = 빨 넷
 *   [전제] 올림 뒤 = Tile 아님(값 찍음 · 1판: Fill cover/no-repeat 아니었음) · KF · KC [대조] 맞춤 Tile 먼저 고르고 올림 = auto · repeat(지금 됨 = 받이·잼 살아 있음 · 칸 받이가 이 바탕에 없으면 여기서 [전제] 빨)
 *   장면·칸 고름·올림·잼 = b-빨 ng-374-cell-bg-fit-red-b 그대로 빌림 · 프레임 고름 = 진짜 클릭(가운데) ≤3 · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
require('./_ng-admin.js');
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
/* 칸 고름 = 진짜 클릭 둘(탑-b ① · 지디 판 · #82): 그리드 먼저 → 같은 칸 빈 자리 둘째(더블클릭 묶임 0 · clickCount 1) · 점 임자 = 그 칸(안) 전제 · ≤3 */
async function realPickCell(page, id) {   // #276d pickOneCell 꼴(de1b66df8 K1 초): ① 고름 비움 + 진짜 클릭 ≤3 → 그리드 .selected ② 같은 칸 빈 자리 진짜 클릭 ≤3 → 칸 고름
  const st = () => page.evaluate((id) => { const k = document.getElementById(id), h = k.parentElement;
    return { host: h.classList.contains('selected'), cell: window._activeFrame?.id === id && k.classList.contains('selected'), sel: String(document.querySelector('#canvas .selected:not(.section-block)')?.id || document.querySelector('#canvas .selected')?.id || '') }; }, id);
  const findPt = () => page.evaluate((id) => { const k = document.getElementById(id); const r = k.getBoundingClientRect();   // 칸 «빈 자리» 점 — 칸 안 블럭(기본 글 등) 아님
    /* 빈 자리 = 그 점 겹친 요소 줄(elementsFromPoint)에 칸 안 블럭 0 — 맨 위가 host 여도 밑에 칸 기본 글이 있으면 클릭이 그 글을 고름(runi26 tb_…) */
    const isBlk = (x) => /(^|\s)[\w-]*-block(\s|$)/.test(String(x.className || '')) && x !== k && x !== k.parentElement && k.contains(x);
    const empty = (x, y) => { const e = document.elementFromPoint(x, y); if (!e || !(e === k || e === k.parentElement || k.contains(e))) return false; return !document.elementsFromPoint(x, y).some(isBlk); };
    const P = [[4, 4], [r.width - 4, r.height - 4], [r.width / 2, r.height - 4], [4, r.height / 2], [r.width / 2, 4]];
    for (const fy of [0.5, 0.85, 0.15, 0.7, 0.3]) for (const fx of [0.5, 0.15, 0.85]) P.push([r.width * fx, r.height * fy]);
    for (const [dx, dy] of P) { const x = r.left + dx, y = r.top + dy; if (empty(x, y)) return { x, y, own: true, hit: null }; }
    const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { x: 0, y: 0, own: false, hit: e ? (e.id || String(e.className).slice(0, 40)) : null }; }, id);
  /* 점은 누르기 «직전»에 셈(runi28: 고름 비움이 패널·캔버스 자리를 옮겨 미리 셈 점이 섹션 글·갭에 맞음 tb_/gb_) · 셀 때마다 점 임자 [전제] */
  const pick = async () => { const pt = await findPt(); expect(pt.own, `[전제] 점 임자 = 칸 ${id} 빈 자리(블럭 아님) 또는 그 그리드(가운데 지금 ${pt.hit})`).toBe(true); await page.mouse.click(pt.x, pt.y, { clickCount: 1 }); await frames2(page); await frames2(page); };
  const log = [];
  for (let i = 0; i < 3 && !(await st()).host; i++) { await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await frames2(page); await pick(); log.push(await st()); }
  expect((await st()).host, `[전제] 첫 클릭 = 그리드 고름(${JSON.stringify(log)})`).toBe(true);
  for (let i = 0; i < 3 && !(await st()).cell; i++) { await pick(); log.push(await st()); }
  console.log('realPickCell', id, JSON.stringify(log));
  expect((await st()).cell, '[전제] 둘째 클릭 = 칸 고름(_activeFrame·.selected = 칸)').toBe(true);
}
async function ngScene(page) {
  await page.setViewportSize({ width: 1600, height: 1200 });
  const errs = await bootApp(page);
  const s = await page.evaluate(async () => {
    window.applyZoom?.(100); document.querySelectorAll('#canvas .section-block').forEach((x) => x.remove());
    await window.addSection(); const sec = document.querySelector('#canvas .section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 1, colGap: 16, rowGap: 16, cellPad: 8 }); const h = document.getElementById(id);
    h.dataset.gridRows = JSON.stringify([{ s: '200px' }]); window.applyFrameGrid(h);
    const a = [...h.children].find((x) => window.isFrameGridCell(x) && +x.dataset.gc === 0);
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; h.scrollIntoView({ block: 'center', behavior: 'instant' });
    return { host: id, a: a.id };
  });
  await frames2(page);
  const p = await page.evaluate((id) => { const r = document.getElementById(id).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, s.a);
  await realPickCell(page, s.a);
  await rpTab(page, 'design'); await frames2(page);
  return { errs, ...s };
}
async function pickerUpload(page, fit) {   // fit = null → 맞춤 셀렉트 안 건드림
  const sw = page.locator('#panel-right #ss-bg-color').locator('xpath=..');
  if (!(await sw.count()) && (await page.locator('#panel-right #ss-fill-add').count())) {   // 칠 없는 칸 = Fill «+» 단추만(runi26 ids ss-fill-add) → 사람 길: + 진짜 클릭 → 색 칩 생김
    await page.locator('#panel-right #ss-fill-add').click(); await page.waitForFunction(() => !!document.querySelector('#panel-right #ss-bg-color'), null, { timeout: 3000 }).catch(() => {}); }
  expect(await sw.count(), '[전제] Fill 색 칩(#ss-bg-color)').toBe(1);
  await sw.scrollIntoViewIfNeeded(); await sw.click();
  await expect(page.locator('.goya-cp-popover')).toBeVisible();
  await page.locator('.goya-cp-popover .goya-cp-tab[data-tab="image"]').click(); await frames2(page);
  if (fit) { await page.locator('.goya-cp-popover [data-el="imgFit"]').selectOption(fit); await frames2(page); }
  const [fc] = await Promise.all([page.waitForEvent('filechooser'), page.locator('.goya-cp-popover [data-el="imgZone"]').click()]);
  await fc.setFiles({ name: 'fit.png', mimeType: 'image/png', buffer: PNG });
}
/* 칸(또는 칸 안 배경 층) 중 url 배경 든 첫 요소의 맞춤 */
const bgOf = (page, id) => page.evaluate((id) => { const k = document.getElementById(id); const els = [k, ...k.querySelectorAll('*')];
  const e = els.find((x) => /url\(/.test(getComputedStyle(x).backgroundImage)); if (!e) return null; const cs = getComputedStyle(e);
  return { size: cs.backgroundSize, repeat: cs.backgroundRepeat, on: e === k ? 'cell' : (e.className || e.tagName) }; }, id);
const waitBg = (page, id) => page.waitForFunction((id) => { const k = document.getElementById(id); return [k, ...k.querySelectorAll('*')].some((x) => /url\(/.test(getComputedStyle(x).backgroundImage)); }, id);

const TABLE = { fill: { size: 'cover', repeat: 'no-repeat' }, tile: { size: 'auto', repeat: 'repeat' } };
const look = (b) => (b ? { size: b.size, repeat: String(b.repeat).split(' ')[0] } : null);
async function frameScene(page) {
  await page.setViewportSize({ width: 1600, height: 1200 });
  const errs = await bootApp(page);
  const a = await page.evaluate(async () => {
    window.applyZoom?.(100); document.querySelectorAll('#canvas .section-block').forEach((x) => x.remove());
    await window.addSection(); const sec = document.querySelector('#canvas .section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const b = new Set(document.querySelectorAll('#canvas .frame-block')); const r = window.addFrameBlock();
    const f = (typeof r === 'string' && document.getElementById(r)) || [...document.querySelectorAll('#canvas .frame-block')].find((x) => !b.has(x)); f.id = f.id || 'f375'; 
    window.deselectAll(); window._activeFrame = null; f.scrollIntoView({ block: 'center', behavior: 'instant' }); return f.id;
  });
  await frames2(page);
  const sel = () => page.evaluate((id) => document.getElementById(id).classList.contains('selected'), a);
  for (let i = 0; i < 3 && !(await sel()); i++) { const p = await page.evaluate((id) => { const r = document.getElementById(id).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, a); await page.mouse.click(p[0], p[1]); await frames2(page); }
  expect(await sel(), '[전제] 28 프레임 고름(진짜 클릭)').toBe(true);
  await rpTab(page, 'design'); await frames2(page);
  return { errs, a };
}
const cellScene = ngScene;
async function openPicker(page) {
  const sw = page.locator('#panel-right #ss-bg-color').locator('xpath=..');
  expect(await sw.count(), '[전제] Fill 색 칩(#ss-bg-color)').toBe(1);
  await sw.scrollIntoViewIfNeeded(); await sw.click(); await expect(page.locator('.goya-cp-popover')).toBeVisible();
  await page.locator('.goya-cp-popover .goya-cp-tab[data-tab="image"]').click(); await frames2(page);
}
const setFit = async (page, fit) => { await page.locator('.goya-cp-popover [data-el="imgFit"]').selectOption(fit); await frames2(page); await frames2(page); };
async function fitOnly(page, sc, reopen) {
  const s = await sc(page);
  await pickerUpload(page, null); await waitBg(page, s.a); await frames2(page);
  const b0 = look(await bgOf(page, s.a)); console.log('#375f b0', JSON.stringify(b0));
  expect(b0 && (b0.size !== 'auto' || b0.repeat !== 'repeat'), `[전제] 올림(맞춤 안 건드림) = Tile 아님(${JSON.stringify(b0)})`).toBe(true);
  if (reopen) { await page.keyboard.press('Escape'); await frames2(page); await openPicker(page); }
  await setFit(page, 'tile');
  return { s, b: look(await bgOf(page, s.a)) };
}
for (const [w, nm, sc] of [['F', '28 프레임', frameScene], ['C', '새 그리드 칸', cellScene]]) {
  test(`R1${w} [빨] ${nm} · 올린 그 열림에서 맞춤만 Tile = auto + repeat`, async ({ page }) => { const { s, b } = await fitOnly(page, sc, false); expect(b, `#375 ${nm} 같은 열림 맞춤만 무시(${JSON.stringify(b)})`).toEqual(TABLE.tile); expect(s.errs).toEqual([]); });
  test(`R2${w} [빨] ${nm} · 닫고 다시 열어 맞춤만 Tile = auto + repeat`, async ({ page }) => { const { s, b } = await fitOnly(page, sc, true); expect(b, `#375 ${nm} 다시 열어 맞춤만 무시(${JSON.stringify(b)})`).toEqual(TABLE.tile); expect(s.errs).toEqual([]); });
  test(`K${w} [대조] ${nm} · Tile 먼저 고르고 올림 = auto + repeat`, async ({ page }) => { const s = await sc(page); await pickerUpload(page, 'tile'); await waitBg(page, s.a); await frames2(page); const b = look(await bgOf(page, s.a)); expect(b, `[대조](${JSON.stringify(b)})`).toEqual(TABLE.tile); expect(s.errs).toEqual([]); });
}
