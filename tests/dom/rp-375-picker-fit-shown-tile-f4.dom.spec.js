/* rp-375-picker-fit-shown-tile-f4 — #375 ◑ 빨 둘(지디 · 탑 261219 · 앱 0 · 고칠 손 s0fill · 바탕 train 36f9160b1)
 *   ① 그림 든 섹션·도형·28 프레임·새 그리드 칸 = 고르개 다시 열기 → Image 탭 맞춤 처음 표시 = 지금 캔버스 값(Fit 이면 fit)
 *      지금 = 늘 «fill» 표시(받는 칸 data-cp-image-fit 이 올린 때 값 남음) = 빨
 *      R1S 섹션 · R1H 도형 · R1F 28 프레임 · R1C 새 그리드 칸: 올림(맞춤 안 건드림) → 같은 열림 맞춤 Fit → 닫음 → 다시 엶 → 셀렉트 값 = fit
 *      [전제] 다시 열기 전 캔버스 = Fit(contain · no-repeat) — 아니면 «맞춤만» 길이 안 먹은 것(그 판은 ① 를 못 잼 · 전제 빨)
 *   ② 28 프레임·새 그리드 칸에 그림 올린 직후(cover · repeat) → Fit 고름 = 바둑판 안 보임(background-repeat no-repeat · contain)
 *      R2F 프레임 · R2C 칸 = 헤드리스 재현 0(36f9160b1 ×1 · Fit 뒤 그림 든 층 하나 = contain · no-repeat) → 지킴으로 둠 · 빨 근거는 실앱 판
 *   K1 [대조] 섹션: 올림 뒤 맞춤 안 건드리고 다시 엶 = 셀렉트 fill · 캔버스 cover(표시 = 값 · 지금 됨)
 *   장면·고름·올림·잼 = rp-374-fit-same-open-f4(섹션·도형) · rp-375-frame-cell-fit-only-f4(프레임·칸) 그대로 빌림 · 고정 대기 0 */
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
const bgOf = (page, id) => page.evaluate((id) => { const k = document.getElementById(id); const els = [k, ...k.querySelectorAll('*')].filter((x) => id !== 's374' || !x.closest('#g374'));
  const e = els.find((x) => /url\(/.test(getComputedStyle(x).backgroundImage)); if (!e) return null; const cs = getComputedStyle(e);
  return { size: cs.backgroundSize, repeat: cs.backgroundRepeat.split(' ')[0] }; }, id);
const waitBg = (page, id) => expect.poll(() => bgOf(page, id).then((b) => !!b), { message: `[전제] ${id} 배경 그림 들어감`, timeout: 5000 }).toBe(true);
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
async function upload(page) {
  const [fc] = await Promise.all([page.waitForEvent('filechooser'), page.locator('.goya-cp-popover [data-el="imgZone"]').click()]);
  await fc.setFiles({ name: 'fit.png', mimeType: 'image/png', buffer: PNG }); await frames2(page);
}
const setFit = async (page, fit) => { await page.locator('.goya-cp-popover [data-el="imgFit"]').selectOption(fit); await frames2(page); };
const close = async (page) => { await page.keyboard.press('Escape'); await frames2(page); };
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
/* 대상과 그 안(·::before/::after 포함) url 배경 든 층 모두 — 보이는 바둑판이 첫 층 아닌 데 남는지 */
const bgAll = (page, id) => page.evaluate((id) => { const k = document.getElementById(id); const out = [];
  for (const e of [k, ...k.querySelectorAll('*')]) for (const ps of [null, '::before', '::after']) { const cs = getComputedStyle(e, ps);
    if (/url\(/.test(cs.backgroundImage)) out.push({ on: (e === k ? 'self' : (e.id || String(e.className).split(' ')[0] || e.tagName)) + (ps || ''), size: cs.backgroundSize, repeat: cs.backgroundRepeat.split(' ')[0] }); }
  return out; }, id);
const shownFit = (page) => page.locator('.goya-cp-popover [data-el="imgFit"]').inputValue();
const TGT = {
  S: { nm: '섹션', go: async (page) => { const errs = await scene(page); return { errs, chip: await pickSection(page), id: 's374' }; } },
  H: { nm: '도형', go: async (page) => { const errs = await scene(page); const s = await pickShape(page); return { errs, chip: s.chip, id: s.id }; } },
  F: { nm: '28 프레임', go: async (page) => { const s = await frameScene(page); return { errs: s.errs, chip: '#ss-bg-color', id: s.a }; } },
  C: { nm: '새 그리드 칸', go: async (page) => { const s = await ngScene(page); return { errs: s.errs, chip: '#ss-bg-color', id: s.a }; } },
};
async function upFresh(page, t) {   // 올림(맞춤 안 건드림) · 그 열림 그대로 둠
  const s = await t.go(page);
  await openPicker(page, s.chip); await upload(page); await waitBg(page, s.id); await frames2(page);
  return s;
}
for (const k of ['S', 'H', 'F', 'C']) {
  const t = TGT[k];
  test(`R1${k} [빨] ${t.nm} · 맞춤 Fit 뒤 고르개 다시 열기 = 처음 표시 fit`, async ({ page }) => {
    const s = await upFresh(page, t);
    await setFit(page, 'fit'); await frames2(page);
    const b = await bgOf(page, s.id);
    expect(b && b.size, `[전제] 맞춤 Fit = 캔버스 contain(${JSON.stringify(b)})`).toBe('contain');
    await close(page); await openPicker(page, s.chip);
    expect(await shownFit(page), `#375 ◑ ① ${t.nm} 다시 연 고르개 맞춤 = 캔버스 값(Fit) · 캔버스 ${JSON.stringify(b)}`).toBe('fit');
    expect(s.errs).toEqual([]);
  });
}
for (const k of ['F', 'C']) {
  const t = TGT[k];
  test(`R2${k} [지킴 · 헤드리스 재현 0] ${t.nm} · 올린 직후 Fit = 바둑판 안 보임(no-repeat · contain)`, async ({ page }) => {
    const s = await upFresh(page, t);
    const b0 = await bgOf(page, s.id); console.log('#375g b0', k, JSON.stringify(b0));
    expect(b0 && b0.size, `[전제] 올림 직후 = cover(${JSON.stringify(b0)})`).toBe('cover');
    await setFit(page, 'fit'); await frames2(page);
    const all = await bgAll(page, s.id); console.log('#375g all', k, JSON.stringify(all));
    expect(all.length > 0 && all.every((x) => x.repeat === 'no-repeat' && x.size === 'contain'), `#375 ◑ ② ${t.nm} Fit 고름 = 그림 든 층 모두 반복 없음 · contain(올림 직후 ${JSON.stringify(b0)} · 층 ${JSON.stringify(all)})`).toBe(true);
    expect(s.errs).toEqual([]);
  });
}
test('K1 [대조] 섹션 · 올림 뒤 맞춤 안 건드리고 다시 엶 = 표시 fill · 캔버스 cover', async ({ page }) => {
  const s = await upFresh(page, TGT.S);
  const b = await bgOf(page, s.id);
  await close(page); await openPicker(page, s.chip);
  expect({ shown: await shownFit(page), size: b && b.size }, '[대조] 표시 = 값').toEqual({ shown: 'fill', size: 'cover' });
  expect(s.errs).toEqual([]);
});
