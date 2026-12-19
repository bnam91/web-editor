/* ng-374-cell-bg-fit-red-b.dom.spec.js — #374 칸 줄 빨(쪼갬 · 탑 261219) · imac-탑-b-빨 · 앱 0 · 바탕 ng de1b66df8 · #370 가지(같이 머지)
 *   train-374-section-bg-img-fit-red-b(20f70fef1~) 의 칸 줄(R4 × 넷 · R5·R6 칸 쪽)을 ng 로 옮김 — 칸 고름 장면 + 칸 고침(ngopen #370) 몫 · 뜻 무변
 *   값 표(지디 판 ⓐ · 새 키 bgRepeat · 공용 표) = Fill → cover · Fit → contain · Crop → cover · Tile → auto + repeat (Fill·Fit·Crop = no-repeat)
 *   R4-<fit> 새 그리드 칸 고르개 Image 탭 «fit» 올림 = 값 표대로(size · repeat 첫 값)
 *   R5 [지킴] 옛 문서(bgRepeat 없음) — 칸 배경 그림 든 문서에서 bgRepeat 등 걷고 다시 열기 = 보임 무변 · ★ng 칸 옛 보임 = cover · repeat(runi29 · 섹션 옛 = no-repeat 와 다름) → 기대 = cover · repeat(뜻 «무변» 그대로 · 값만 칸 옛 보임으로)
 *   R6 칸 Tile 올림 → 저장 → 다시 열기 = auto + repeat 남음
 *   R7 그림 든 채 고르개 맞춤만 Fill → Crop(둘 다 cover/no-repeat) = 위치(bgPos · 먼저 20% 30% 로 둠 [전제]) 그대로 · 이력(getHistoryTip len) 0 — 탑 261219 · s0fill fitOnly
 *   길 = 칸 고름(진짜 클릭 둘 · 칸 빈 자리) → Design 탭 Fill 색 칩 → 고르개 Image 탭 → 맞춤 셀렉트 → 올림 칸 → filechooser · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
require('./_ng-admin.js');
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');   // 1×1 그림(잼 = computed 맞춤 값 · 그림 크기 무관)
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

const TABLE = { fill: { size: 'cover', repeat: 'no-repeat' }, fit: { size: 'contain', repeat: 'no-repeat' }, crop: { size: 'cover', repeat: 'no-repeat' }, tile: { size: 'auto', repeat: 'repeat' } };
const look = (b) => (b ? { size: b.size, repeat: String(b.repeat).split(' ')[0] } : null);
const reopen = (page, strip) => page.evaluate(async (strip) => { let d = JSON.parse(window.serializeProject());
  if (strip) d = JSON.parse(JSON.stringify(d).replace(/\s?data-bg-repeat=\\"[^"\\]*\\"/g, '').replace(/background-repeat:\s*[^;"\\]*;?/g, ''), (k, v) => (k === 'bgRepeat' ? undefined : v));
  window.deselectAll(); document.getElementById('canvas').innerHTML = ''; await window.applyProjectData(d); window.clearHistory?.(); }, strip);

for (const fit of ['fill', 'fit', 'crop', 'tile']) {
  test(`R4-${fit} ★새 그리드 칸 고르개 «${fit}» 올림 = ${JSON.stringify(TABLE[fit].size === 'cover' ? { size: 'cover' } : TABLE[fit])}`, async ({ page }) => {
    const s = await ngScene(page);
    await pickerUpload(page, fit); await waitBg(page, s.a); await frames2(page);
    const b = look(await bgOf(page, s.a)); console.log('#374c R4', fit, JSON.stringify(b));
    /* cover 에선 반복 안 보임(칸을 꽉 채움 · 칸 syncFrameBgRepeat «Cover = 인라인 안 씀» → computed 기본 repeat) · 탑-b 판 ⓐ → fill·crop = size 만 */
    const want = TABLE[fit].size === 'cover' ? { size: 'cover' } : TABLE[fit];
    expect(TABLE[fit].size === 'cover' ? { size: b?.size } : b, `★R4-${fit}`).toEqual(want);
    expect(s.errs).toEqual([]);
  });
}
test('R5 [지킴] 옛 문서(bgRepeat 없음) 칸 배경 그림 열기 = 보임 무변(옛 칸 = cover · repeat)', async ({ page }) => {
  const s = await ngScene(page);
  await pickerUpload(page, 'fill'); await waitBg(page, s.a);
  const before = look(await bgOf(page, s.a));
  await reopen(page, true); await frames2(page); await waitBg(page, s.a);
  const after = look(await bgOf(page, s.a));
  console.log('#374c R5', JSON.stringify({ before, after }));
  expect(after, 'R5 옛 문서 = 옛 칸 보임 그대로(cover · repeat — ng 칸 옛 기본 = repeat · runi29 지금 앱 값)').toEqual({ size: 'cover', repeat: 'repeat' });
  expect(s.errs).toEqual([]);
});
test('R6 ★칸 Tile 올림 → 저장 → 다시 열기 = auto + repeat 남음', async ({ page }) => {
  const s = await ngScene(page);
  await pickerUpload(page, 'tile'); await waitBg(page, s.a);
  await reopen(page, false); await frames2(page); await waitBg(page, s.a);
  const after = look(await bgOf(page, s.a)); console.log('#374c R6', JSON.stringify(after));
  expect(after, '★R6').toEqual(TABLE.tile);
  expect(s.errs).toEqual([]);
});
/* R7 (탑 · s0fill fitOnly «크기·반복 같으면 손 0»): 그림 든 채 고르개 맞춤만 Fill → Crop(둘 다 cover/no-repeat) = background-position 그대로 · 이력 0 */
const posOf = (page, id) => page.evaluate((id) => { const k = document.getElementById(id); const e = [k, ...k.querySelectorAll('*')].find((x) => /url\(/.test(getComputedStyle(x).backgroundImage)); return e ? getComputedStyle(e).backgroundPosition : null; }, id);
test('R7 ★그림 든 채 고르개 맞춤만 Fill → Crop = 위치(bgPos) 그대로 · 이력 0', async ({ page }) => {
  const s = await ngScene(page);
  await pickerUpload(page, 'fill'); await waitBg(page, s.a);
  await page.keyboard.press('Escape'); await frames2(page);
  /* 차림: 위치를 기본(center) 아닌 값으로 — 데이터(dataset.bgPos) + 보임(그림 든 요소 style) */
  await page.evaluate((id) => { const k = document.getElementById(id); const e = [k, ...k.querySelectorAll('*')].find((x) => /url\(/.test(getComputedStyle(x).backgroundImage)); k.dataset.bgPos = '20% 30%'; e.dataset.bgPos = '20% 30%'; e.style.backgroundPosition = '20% 30%'; }, s.a);
  await frames2(page);
  const pos0 = await posOf(page, s.a);
  expect(pos0, '[전제] 위치 = 20% 30%').toBe('20% 30%');
  const len0 = await page.evaluate(() => window.getHistoryTip?.().len);
  expect(typeof len0, '[전제] 이력 길이 읽힘').toBe('number');
  const chip = '#ss-bg-color';
  const sw = page.locator(`#panel-right ${chip}`).locator('xpath=..');
  expect(await sw.count(), `[전제] Fill 색 칩(${chip})`).toBe(1);
  await sw.scrollIntoViewIfNeeded(); await sw.click(); await expect(page.locator('.goya-cp-popover')).toBeVisible();
  await page.locator('.goya-cp-popover .goya-cp-tab[data-tab="image"]').click(); await frames2(page);
  await page.locator('.goya-cp-popover [data-el="imgFit"]').selectOption('crop'); await frames2(page); await frames2(page);   // 맞춤만 · 올림 0
  const r = { pos: await posOf(page, s.a), len: (await page.evaluate(() => window.getHistoryTip?.().len)) - len0 };
  console.log('#374 R7', JSON.stringify({ pos0, ...r }));
  expect(r, '★R7 Fill → Crop = 위치 그대로 · 이력 0').toEqual({ pos: '20% 30%', len: 0 });
  expect(s.errs).toEqual([]);
});
