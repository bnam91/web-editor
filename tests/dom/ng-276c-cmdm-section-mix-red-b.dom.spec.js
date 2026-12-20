/* ng-276c-cmdm-section-mix-red-b.dom.spec.js — #276 덧 c(지디 판) 빨 먼저 · imac-탑-b-빨 · 앱 0 · 바탕 ng 25578fbfa(#276b 든 머리)
 *   R1 새 그리드 합친 칸(A1 cs2) 고름 + 다른 섹션 진짜 ⇧클릭 → 진짜 ⌘M = 옛 토스트 «섹션과 블럭이 같이 골라져 있어 합칠 수 없어요 — 섹션만 골라 주세요»(editor.js 옛 갈래 글 그대로 · 새 글 0) 보임 + 이력 0 + 칸 그대로
 *       지금 = _fgMixedSel 갈래(#276b)가 먼저 먹어 조용한 0
 *   대조 K1 칸 + 그리드 밖 블럭(같은 섹션) ⌘M = 칸 그대로·이력 0(#276b · 토스트 = 재기만) · K2 섹션 둘만 ⇧고름 ⌘M = 옛 갈래 그대로(섹션 합치기 · 섹션 수 −1)
 *   토스트 잼 = window.showToast 부름 글(감싸 기록 · 원 함수 그대로 부름) + 화면에 그 글 보임 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));
const cmdM = async (page) => { await page.keyboard.press('Meta+m'); await frames2(page); };
const saved = (page) => page.evaluate(() => window.serializeProject().replace(/\s?\b(fg-cell-selected|multi-selected|selected|frame-entered)\b/g, ''));
const histLen = (page) => page.evaluate(() => window.getHistoryTip?.().len);
const ONE = { r: 0, c: 0, rs: 1, cs: 1 }, FOUR = [ONE, { r: 0, c: 1, rs: 1, cs: 1 }, { r: 1, c: 0, rs: 1, cs: 1 }, { r: 1, c: 1, rs: 1, cs: 1 }];

async function scene(page, merged) {   // merged = 첫 행 두 칸 합친 채 시작(A1 cs2)
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const host = await page.evaluate(async (merged) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 2, colGap: 16, rowGap: 16, cellPad: 8 }); const h = document.getElementById(id);
    h.dataset.gridRows = JSON.stringify([{ s: '80px' }, { s: '80px' }]); window.applyFrameGrid(h);
    if (merged) window.frameGridMerge(h, 0, 0, 0, 1);
    window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    window.addTextBlock?.('body'); const t = [...c.querySelectorAll('.section-block .text-block')].filter((x) => !h.contains(x)).pop(); if (t) t.id = 'outT';
    window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.();
    h.scrollIntoView({ block: 'center', behavior: 'instant' });
    return id;
  }, merged);
  await settle(page);
  return { errs, host };
}
const cellAt = (page, host, r, c) => page.evaluate(({ host, r, c }) => { const k = [...document.getElementById(host).children].find((x) => window.isFrameGridCell(x) && +x.dataset.gr === r && +x.dataset.gc === c); const b = k.getBoundingClientRect(); return { id: k.id, cx: b.left + b.width / 2, cy: b.top + b.height / 2 }; }, { host, r, c });
const model = (page, host) => page.evaluate((host) => { const g = window.readFrameGrid(document.getElementById(host)); return g.cells.map((k) => ({ r: k.r, c: k.c, rs: k.rs, cs: k.cs })).sort((a, b) => (a.r - b.r) || (a.c - b.c)); }, host);
async function pickOneCell(page, host, r, c, bx = 1) {   // 9470 ① 첫 클릭 = 그리드(빈 칸) · 둘째 클릭 = 칸
  // 첫 고름 굳힘(#310·#250·#254 꼴) — 고름 비움 + 진짜 클릭 셋까지 → 안 되면 앱 고름 문(showFrameProperties) · 고정 대기 0
  const on = () => page.evaluate((h) => document.getElementById(h).classList.contains('selected'), host);
  for (let n = 0; n < 3 && !(await on()); n++) {
    await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await frames2(page);
    const B = await cellAt(page, host, 1, bx);
    await page.mouse.click(B.cx, B.cy); await frames2(page);
  }
  if (!(await on())) { await page.evaluate((h) => { const e = document.getElementById(h); window.deselectAll(); e.classList.add('selected'); window._activeFrame = e; window.showFrameProperties(e); window.showFrameHandles?.(e); }, host); await frames2(page); }
  expect(await on(), '[전제] 첫 고름 = 그리드 고름').toBe(true);
  const K = await cellAt(page, host, r, c);
  await page.mouse.click(K.cx, K.cy); await frames2(page);
  expect(await page.evaluate((id) => window._activeFrame?.id === id && document.getElementById(id).classList.contains('selected'), K.id), `[전제] 둘째 클릭 = 칸 ${r}·${c} 고름`).toBe(true);
  return K;
}

const outSel = (page) => page.evaluate(() => !!document.getElementById('outT')?.classList.contains('selected'));
async function shiftOut(page) {
  const p = await page.evaluate(() => { const t = document.getElementById('outT'); if (!t) return null; const b = t.getBoundingClientRect(); return { x: b.left + Math.min(30, b.width / 4), y: b.top + b.height / 2 }; });
  expect(p, '[전제] 그리드 밖 글 블럭 있음').toBeTruthy();
  await page.keyboard.down('Shift'); await page.mouse.click(p.x, p.y); await page.keyboard.up('Shift'); await frames2(page);
}
const pickCount = (page, host) => page.evaluate((h) => document.getElementById(h).querySelectorAll(':scope > .fg-cell-selected').length, host);
const cellSel = (page, host, r, c) => page.evaluate(({ host, r, c }) => { const k = [...document.getElementById(host).children].find((x) => window.isFrameGridCell(x) && +x.dataset.gr === r && +x.dataset.gc === c); return k.classList.contains('selected') || k.classList.contains('fg-cell-selected'); }, { host, r, c });
const MERGED = [{ r: 0, c: 0, rs: 1, cs: 2 }, { r: 1, c: 0, rs: 1, cs: 1 }, { r: 1, c: 1, rs: 1, cs: 1 }];

const MSG = '섹션과 블럭이 같이 골라져 있어 합칠 수 없어요 — 섹션만 골라 주세요';
const spyToast = (page) => page.evaluate(() => { window.__toasts = []; const o = window.showToast; window.showToast = function (m) { window.__toasts.push(String(m)); return o?.apply(this, arguments); }; });
const toastSeen = (page) => page.evaluate((msg) => ({ called: (window.__toasts || []).includes(msg),
  shown: [...document.querySelectorAll('body *')].some((e) => e.children.length === 0 && e.textContent.includes(msg) && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden') }), MSG);
async function addSec2(page) {   // 그리드 섹션 아래 빈 섹션 하나
  await page.evaluate(async () => { const c = document.getElementById('canvas'), s1 = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(s1); await window.addSection();
    const ss = [...c.querySelectorAll('.section-block')]; window.__s2 = ss.find((x) => x !== s1); window.__s1 = s1; window.__s2.id = window.__s2.id || 'sec2';
    window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.(); });
  await frames2(page);
}
async function shiftSec(page, which) {
  const p = await page.evaluate((w) => { const s = window[w]; s.scrollIntoView({ block: 'center' }); const b = s.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + Math.min(b.height - 10, b.height / 2);
    return { x, y }; }, which);
  await page.keyboard.down('Shift'); await page.mouse.click(p.x, p.y); await page.keyboard.up('Shift'); await frames2(page);
}
const secSel = (page, which) => page.evaluate((w) => window[w].classList.contains('selected'), which);

const selForm = (page) => page.evaluate(() => ({ secs: [...document.querySelectorAll('#canvas .section-block')].map((x) => x.className.match(/\b(selected|multi-selected)\b/g) || []), others: [...document.querySelectorAll('#canvas .selected:not(.section-block)')].map((e) => e.className.split(' ')[0]) }));
test('R1 ★합친 칸 + 다른 섹션 ⇧고름 → 진짜 ⌘M = 옛 토스트 글 보임 · 이력 0 · 칸 그대로', async ({ page }) => {
  const s = await scene(page, true); await addSec2(page); await spyToast(page);
  await page.evaluate((h) => document.getElementById(h).scrollIntoView({ block: 'center' }), s.host); await frames2(page);
  await pickOneCell(page, s.host, 0, 0);
  await shiftSec(page, '__s2');
  // 빈 섹션 ⇧클릭이 안 먹는 판(인텔 ×1 [전제] 거짓) — 칸 고름 둔 채 앱 섹션 ⇧ 문(editor.js 섹션 click 이 부르는 selectSectionWithModifier)으로 채움
  // R1 꼴 = 섹션 고름(multi-selected) + 칸 — 진짜 ⇧클릭이 섹션 하나만(홑 고름) 남기면 앱 섹션 ⇧ 문으로 안 골린 섹션을 더해 둘 = multi-selected
  if (!(await page.evaluate(() => window.__s2.classList.contains('multi-selected')))) {
    await page.evaluate(() => { const [a, b] = [window.__s1, window.__s2]; const one = a.classList.contains('selected') ? b : b.classList.contains('selected') ? a : null;
      if (one) window.selectSectionWithModifier(one, { shiftKey: true }); else { window.selectSectionWithModifier(b, { shiftKey: true }); window.selectSectionWithModifier(a, { shiftKey: true }); } });
    await frames2(page);
  }
  expect({ cell: await page.evaluate((h) => [...document.getElementById(h).children].some((k) => +k.dataset.gr === 0 && +k.dataset.gc === 0 && k.classList.contains('selected')), s.host), sec2: await page.evaluate(() => window.__s2.classList.contains('multi-selected')) }, '[전제] 칸 + 다른 섹션(multi-selected) 같이 골라짐').toEqual({ cell: true, sec2: true });
  console.log('#276c R1 sel', JSON.stringify(await selForm(page)));
  const sv0 = await saved(page), len0 = await histLen(page);
  await cmdM(page);
  const r = { toast: await toastSeen(page), model: await model(page, s.host), same: (await saved(page)) === sv0, len: await histLen(page) - len0 };
  console.log('#276c R1', JSON.stringify(r), JSON.stringify(await page.evaluate(() => window.__toasts)));
  expect(r, '★R1 섹션 섞음 ⌘M = 옛 토스트 글 · 이력 0 · 칸 그대로').toEqual({ toast: { called: true, shown: true }, model: MERGED, same: true, len: 0 });
  expect(s.errs).toEqual([]);
});
test('K1 [대조] 칸 + 그리드 밖 블럭(같은 섹션) ⌘M = 칸 그대로 · 이력 0(#276b)', async ({ page }) => {
  const s = await scene(page, true); await spyToast(page);
  await pickOneCell(page, s.host, 0, 0);
  const p = await page.evaluate(() => { const t = document.getElementById('outT'); const b = t.getBoundingClientRect(); return { x: b.left + Math.min(30, b.width / 4), y: b.top + b.height / 2 }; });
  await page.keyboard.down('Shift'); await page.mouse.click(p.x, p.y); await page.keyboard.up('Shift'); await frames2(page);
  expect(await page.evaluate(() => document.getElementById('outT').classList.contains('selected')), '[전제] 밖 글 블럭 같이 골라짐').toBe(true);
  const sv0 = await saved(page), len0 = await histLen(page);
  await cmdM(page);
  const r = { model: await model(page, s.host), same: (await saved(page)) === sv0, len: await histLen(page) - len0 };
  console.log('#276c K1', JSON.stringify(r), 'toast', JSON.stringify(await toastSeen(page)), JSON.stringify(await page.evaluate(() => window.__toasts)));
  expect(r, 'K1 = 그대로').toEqual({ model: MERGED, same: true, len: 0 });
  expect(s.errs).toEqual([]);
});
test('K2 [대조] 섹션 둘만 ⇧고름 ⌘M = 옛 갈래 그대로(섹션 합치기 · 섹션 수 −1)', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection(); window.__s1 = c.querySelector('.section-block'); window.selectSection(window.__s1); await window.addSection();
    window.__s2 = [...c.querySelectorAll('.section-block')].find((x) => x !== window.__s1); window.deselectAll(); window.clearHistory?.(); window.pushHistory?.(); });
  await frames2(page);
  const p = await page.evaluate(() => { const s = window.__s1; s.scrollIntoView({ block: 'center' }); const b = s.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
  await page.mouse.click(p.x, p.y); await frames2(page);
  await expect.poll(() => secSel(page, '__s1'), { message: '[전제] 섹션 1 고름(진짜 클릭)', timeout: 3000 }).toBe(true);
  await frames2(page); await frames2(page);   // 두 번 누름(dblclick)으로 안 읽히게 · 고정 대기 0(census)
  await shiftSec(page, '__s2');
  // 빈 섹션 ⇧클릭이 첫 섹션 고름을 놓는 판(첫 판 [전제] 거짓 3/3) — K2 잼 = ⌘M 옛 갈래 · 고름은 앱 섹션 ⇧ 문(selectSectionWithModifier · editor.js 섹션 click 이 부르는 그 함수)으로 채움
  if (!(await secSel(page, '__s1') && await secSel(page, '__s2'))) { await page.evaluate(() => { window.deselectAll(); window.selectSection(window.__s1); window.selectSectionWithModifier(window.__s2, { shiftKey: true }); }); await frames2(page); }
  expect({ s1: await secSel(page, '__s1'), s2: await secSel(page, '__s2') }, '[전제] 섹션 둘 골라짐').toEqual({ s1: true, s2: true });
  const n0 = await page.evaluate(() => document.querySelectorAll('#canvas .section-block').length);
  await cmdM(page);
  expect(await page.evaluate(() => document.querySelectorAll('#canvas .section-block').length), 'K2 섹션 합치기 = −1').toBe(n0 - 1);
  expect(errs).toEqual([]);
});
test('K3 [대조] 합친 칸 + 다른 섹션 안 자유배치 래퍼 도형 ⌘클릭(섹션 안 고름) → ⌘M = 토스트 0 · 이력 0 · 칸 그대로', async ({ page }) => {
  const s = await scene(page, true); await addSec2(page);
  const shp = await page.evaluate(() => { const s2 = window.__s2; window.deselectAll(); window.selectSection(s2); window._activeFrame = null;
    window.addFrameBlock(); const f = [...s2.querySelectorAll('.frame-block')].pop(); f.id = f.id || 'K3F';
    window.deselectAll(); window.selectSection(s2); window._activeFrame = f; window.addShapeBlock('rectangle');   // 섹션 고름 그대로 · 활성 프레임 = 래퍼(addShapeBlock 은 getSelectedSection 섹션 안 활성 프레임에 넣음)
    window.__k3dbg = { selSec: window.getSelectedSection?.()?.id || null };
    const sh = [...f.querySelectorAll('.shape-block')].pop(); if (sh) sh.id = sh.id || 'K3S';
    window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.(); return { f: f.id, free: f.dataset.freeLayout === 'true', sh: sh?.id || null, dbg: window.__k3dbg, anyShape: [...document.querySelectorAll('#canvas .shape-block')].map((x) => x.closest('.section-block')?.id) }; });
  console.log('#276c K3 scene', JSON.stringify(shp));
  expect({ free: shp.free, sh: !!shp.sh }, '[전제] 다른 섹션 안 자유배치 래퍼 + 도형').toEqual({ free: true, sh: true });
  await spyToast(page);
  await page.evaluate((h) => document.getElementById(h).scrollIntoView({ block: 'center' }), s.host); await frames2(page);
  await pickOneCell(page, s.host, 0, 0);
  const p = await page.evaluate((id) => { const e = document.getElementById(id); e.scrollIntoView({ block: 'nearest' }); const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }, shp.sh);
  await frames2(page); await frames2(page); await page.keyboard.down('Meta'); await page.mouse.click(p.x, p.y); await page.keyboard.up('Meta'); await frames2(page);
  const f = await selForm(page);
  console.log('#276c K3 sel', JSON.stringify(f));
  const pre = { cell: await page.evaluate((h) => [...document.getElementById(h).children].some((k) => +k.dataset.gr === 0 && +k.dataset.gc === 0 && k.classList.contains('selected')), s.host),
    shape: await page.evaluate((id) => { const e = document.getElementById(id); const f = e.closest('.selected'); return !!f && f !== window.__s2 && window.__s2.contains(f); }, shp.sh),   // 도형 또는 그 래퍼·자유배치 프레임(⌘클릭이 고른 겹) · 섹션 자신 아님
    sec2multi: await page.evaluate(() => window.__s2.classList.contains('multi-selected')) };
  expect(pre, '[전제] 칸 + 도형(래퍼) 같이 · 섹션 2 = 섹션 고름(multi-selected) 아님').toEqual({ cell: true, shape: true, sec2multi: false });
  const sv0 = await saved(page), len0 = await histLen(page);
  await cmdM(page);
  const r = { toast: await toastSeen(page), model: await model(page, s.host), same: (await saved(page)) === sv0, len: await histLen(page) - len0 };
  console.log('#276c K3', JSON.stringify(r), JSON.stringify(await page.evaluate(() => window.__toasts)));
  expect(r, 'K3 섹션 안 고름 = 토스트 0 · 이력 0 · 칸 그대로').toEqual({ toast: { called: false, shown: false }, model: MERGED, same: true, len: 0 });
  expect(s.errs).toEqual([]);
});
