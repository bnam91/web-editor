/* ng-186-20-cell-bg-img-fit-red-b.dom.spec.js — #370 NEWGRID-CELL-BG-FIT-MODE-IGNORED-01(대성 번호 · #186-20) 빨 먼저 · imac-탑-b-빨 · 앱 0 · 바탕 ng de1b66df8 · 근거 인텔 hub-in/mikasa3/186-20-53(실앱 ng 005ec0cfd ◑)
 *   원문(미카사3): 새 그리드 칸 배경 그림 = 색 칩 고르개 이미지 탭 → 올림 = 들어감(cover) ✅ · ❌ 고르개 Fill/Fit/Crop/Tile 바꿔도(올리기 앞·뒤) 칸 = 늘 cover
 *     짐작: color-picker.js 가 detail.fit 을 보내나 prop-frame.js(_std28 칸 goya-cp:image 받이)가 fit 을 버림 · 옛 그리드 칸 = «원본 비율»=contain · «꽉 채우기»=cover ✅
 *   길 = 사람 손: 칸 고름(진짜 클릭 둘) → Design 탭 Fill 색 칩 진짜 클릭 → 고르개 «Image» 탭 진짜 클릭 → 맞춤 셀렉트 고름 → 올림 칸 진짜 클릭 → 파일 창(filechooser · 시험 그림 버퍼)
 *   잼 = 칸(또는 칸 안 배경 층) computed background-size / background-repeat
 *   R1 Fit = contain · R2 Tile = background-repeat repeat · R3 Fill = cover · Crop = cover(꽉 채움 · 늘 cover 와 같은 값 = 지킴 몫일 수 있음)
 *   K1 [대조] 옛 그리드 칸 «Choose image» 올림 → «원본 비율» 진짜 클릭 = contain(옛 그대로)
 *   고정 대기 0 */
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

for (const [n, fit, want] of [['R1', 'fit', { size: 'contain' }], ['R2', 'tile', { repeat: 'repeat' }], ['R3a', 'fill', { size: 'cover' }], ['R3b', 'crop', { size: 'cover' }]]) {
  test(`${n} ★새 그리드 칸 고르개 이미지 «${fit}» 올림 = ${JSON.stringify(want)}`, async ({ page }) => {
    const s = await ngScene(page);
    await pickerUpload(page, fit); await waitBg(page, s.a); await frames2(page);
    const b = await bgOf(page, s.a); console.log('#186-20', n, fit, JSON.stringify(b));
    expect(b, '[전제] 칸 배경 그림 들어감').toBeTruthy();
    const got = Object.fromEntries(Object.keys(want).map((k) => [k, k === 'repeat' ? b.repeat.split(' ')[0] : b[k]]));
    expect(got, `★${n} ${fit}`).toEqual(want);
    expect(s.errs).toEqual([]);
  });
}
test('K1 [대조] 옛 그리드 칸 Choose image → «원본 비율» = contain', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1200 });
  const errs = await bootApp(page);
  const id = await page.evaluate(async () => {
    window.applyZoom?.(100); document.querySelectorAll('#canvas .section-block').forEach((x) => x.remove());
    await window.addSection(); const sec = document.querySelector('#canvas .section-block'); window.deselectAll(); window.selectSection(sec);
    const L = (t) => [{ type: 'body', text: t }]; const { row, block } = window.makeGridBlock({ cols: [{ width: 1, lines: L('A') }, { width: 1, lines: L('B') }] });
    sec.querySelector('.section-inner').appendChild(row); block.id = 'oldG'; window.renderGridBlock?.(block); window.rebindAll?.(); window.deselectAll();
    block.scrollIntoView({ block: 'center', behavior: 'instant' }); return block.id; });
  await frames2(page);
  const p = await page.evaluate(() => { const c = document.querySelector('#oldG .grd-cell'); const r = c.getBoundingClientRect();   // 옛 칸 빈 자리(글 줄·글 블럭 아님)
    const ok = (e) => !!e?.closest('#oldG .grd-cell') && !e.closest('[data-line], .text-block, [class*="grd-line"]');
    for (const fy of [0.95, 0.9, 0.5, 0.1]) for (const fx of [0.5, 0.1, 0.9]) { const x = r.left + r.width * fx, y = r.top + r.height * fy; if (ok(document.elementFromPoint(x, y))) return { x, y }; }
    /* 글 줄이 칸을 다 덮으면 칸 테두리 안쪽 2px 띠 점(탑-b 판) — 임자 = 그 칸(elementsFromPoint 에 칸 있음) */
    for (const [x, y] of [[r.left + r.width / 2, r.bottom - 2], [r.left + 2, r.top + r.height / 2], [r.right - 2, r.top + r.height / 2], [r.left + r.width / 2, r.top + 2]]) if (document.elementsFromPoint(x, y).includes(c)) return { x, y, band: true };
    return { x: r.left + r.width / 2, y: r.top + r.height - 6 }; });
  const own = await page.evaluate((p) => { const c = document.querySelector('#oldG .grd-cell'); if (p.band) return document.elementsFromPoint(p.x, p.y).includes(c); const e = document.elementFromPoint(p.x, p.y); return !!e?.closest('#oldG .grd-cell') && !e.closest('[data-line], .text-block, [class*="grd-line"]'); }, p);
  expect(own, '[전제] 점 임자 = 옛 그리드 칸 빈 자리(글 줄 아님) 또는 칸 테두리 안 2px 띠(elementsFromPoint 에 칸)').toBe(true);
  for (let i = 0; i < 3 && !(await page.locator('#grd-cell-img-btn').count()); i++) { await page.mouse.click(p.x, p.y, { clickCount: 1 }); await frames2(page); await frames2(page); }
  console.log('#186-20 K1 고름', JSON.stringify(await page.evaluate(() => ({ sel: [...document.querySelectorAll('#canvas .selected, #canvas [class*="grd-sel"], #canvas [class*="cell-sel"]')].map((e) => String(e.id || e.className).slice(0, 40)), head: document.querySelector('#panel-right .prop-block-name')?.textContent?.trim(), ids: [...document.querySelectorAll('#panel-right [id^="grd-"]')].slice(0, 8).map((e) => e.id) }))));   // 진단: 옛 칸 클릭이 무엇을 고르나
  expect(await page.locator('#grd-cell-img-btn').count(), '[전제] 옛 그리드 칸 고름 = Choose image 단추').toBe(1);
  await page.setInputFiles('#grd-cell-img-input', { name: 'fit.png', mimeType: 'image/png', buffer: PNG });
  await page.waitForSelector('[data-cell-fit="contain"]'); await page.locator('[data-cell-fit="contain"]').click(); await frames2(page);
  const b = await page.evaluate(() => { const c = document.querySelector('#oldG .grd-cell'); const e = [c, ...c.querySelectorAll('*')].find((x) => /url\(/.test(getComputedStyle(x).backgroundImage)); return e ? getComputedStyle(e).backgroundSize : null; });
  console.log('#186-20 K1', b, id);
  expect(b, 'K1').toBe('contain');
  expect(errs).toEqual([]);
});
