/* train-167-alt-fold-all-users-red-b.dom.spec.js — #167 LAYER-ALT-COLLAPSE-ALL-USERS-01 빨 먼저 · imac-탑-b-빨 · 앱 0 · 바탕 train 287194b3d
 *   지디 판 261217: 0.9.15 고침 · ⌥클릭·⌥L 하위 접기 모든 사용자에게(0.9.14 = 새 그리드 문 window.frameGridCreateOk 로 관리자만 · 문 7 곳: editor.js ⌥L 1 · layer-panel-items.js 꺾쇠 5 · layer-panel.js 섹션 1)
 *   ★기대 바뀜 알림: ng-13249-review R6(비관리자 ⌥ = 옛 동작) 은 이 줄과 반대 — 고칠 손(typo)이 R6 기대를 이 파일 뜻으로 바꿈
 *   장면 = ng-13249-review nestScene 꼴(보통 프레임 F ⊃ F2 ⊃ 글 · 프레임 G) · 관리자 켬 0(_ng-admin require 0 · [전제] frameGridCreateOk = false)
 *   R1 비관리자 ⌥클릭 F 꺾쇠 = F·F2 다 접힘
 *   R2 비관리자 F 고름 → ⌥L = F 아래 F2 접힘(고른 것 아래 전부)
 *   R3 비관리자 고름 없음 → ⌥L = 섹션 줄 접힘(패널 전부)
 *   K1 [대조] 비관리자 맨 클릭 F 꺾쇠 = F 만 접힘(F2 그대로)
 *   고정 대기 0 · 진짜 클릭·키 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));
const folds = (page, ids) => page.evaluate((ids) => Object.fromEntries(ids.map((id) => { const e = document.getElementById(id);
  const g = e?.classList.contains('section-block') ? e._layerSectionEl : [...document.querySelectorAll('#layer-panel-body .layer-row-group')].find((x) => x._dragTarget === e);
  return [id, g ? (g.classList.contains('collapsed') ? 'closed' : 'open') : 'none']; })), ids);
async function chevron(page, id, alt) {
  const p = await page.evaluate((id) => { const e = document.getElementById(id); const g = [...document.querySelectorAll('#layer-panel-body .layer-row-group')].find((x) => x._dragTarget === e);
    const ch = g?.querySelector(':scope > .layer-row-header .layer-chevron, :scope > * .layer-chevron'); if (!ch) return null; ch.scrollIntoView({ block: 'center', behavior: 'instant' });
    const r = ch.getBoundingClientRect(); return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; }, id);
  expect(p, `[전제] ${id} 꺾쇠 보임`).toBeTruthy();
  if (alt) await page.keyboard.down('Alt'); await page.mouse.click(p.x, p.y); if (alt) await page.keyboard.up('Alt'); await frames2(page);
}
async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const s = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); sec.id = sec.id || 'rvS';
    const fresh = async (fn, sel, into = null) => { window.deselectAll(); window.selectSection(sec); window._activeFrame = into; const b = new Set(c.querySelectorAll(sel)); await fn(); return [...c.querySelectorAll(sel)].find((e) => !b.has(e)); };
    const f = await fresh(() => window.addFrameBlock(), '.frame-block'); f.id = f.id || 'rvF';
    const f2 = await fresh(() => window.addFrameBlock(), '.frame-block', f); f2.id = f2.id || 'rvF2';
    await fresh(() => window.addTextBlock('body', { content: '안 글' }), '.text-block', f2);
    const g = await fresh(() => window.addFrameBlock(), '.frame-block'); g.id = g.id || 'rvG';
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window.buildLayerPanel?.();
    f.scrollIntoView({ block: 'center', behavior: 'instant' });
    return { sec: sec.id, f: f.id, f2: f2.id, g: g.id, nested: f2.parentElement?.closest('.frame-block') === f };
  });
  await settle(page);
  expect(s.nested, '[전제] F2 가 F 안').toBe(true);
  expect(await page.evaluate(() => window.frameGridCreateOk?.() ?? null), '[전제] 비관리자 판(새 그리드 입구 닫힘)').toBe(false);
  for (const id of [s.f, s.f2]) if ((await folds(page, [id]))[id] === 'closed') await chevron(page, id, false);
  expect(await folds(page, [s.f, s.f2]), '[전제] F·F2 줄 펼침').toEqual({ [s.f]: 'open', [s.f2]: 'open' });
  return { errs, ...s };
}
const altL = async (page) => { await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Alt+KeyL'); await frames2(page); };

test('R1 ★비관리자 ⌥클릭 F 꺾쇠 = F·F2 다 접힘', async ({ page }) => {
  const s = await scene(page); await chevron(page, s.f, true);
  expect(await folds(page, [s.f, s.f2]), 'R1').toEqual({ [s.f]: 'closed', [s.f2]: 'closed' });
  expect(s.errs).toEqual([]);
});
test('R2 ★비관리자 F 진짜 클릭 고름 → ⌥L = F 아래 F2 접힘', async ({ page }) => {
  const s = await scene(page);
  const p = await page.evaluate((id) => { const r = document.getElementById(id).getBoundingClientRect(); return { x: r.left + 6, y: r.top + 6 }; }, s.f);
  await page.mouse.click(p.x, p.y); await frames2(page);
  expect(await page.evaluate((id) => document.getElementById(id).classList.contains('selected'), s.f), '[전제] F 고름').toBe(true);
  await altL(page);
  expect((await folds(page, [s.f2]))[s.f2], 'R2 ⌥L = F2 접힘').toBe('closed');
  expect(s.errs).toEqual([]);
});
test('R3 ★비관리자 고름 없음 → ⌥L = 섹션 줄 접힘(패널 전부)', async ({ page }) => {
  const s = await scene(page);
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await frames2(page);
  expect((await folds(page, [s.sec]))[s.sec], '[전제] 섹션 줄 펼침').toBe('open');
  await altL(page);
  expect((await folds(page, [s.sec]))[s.sec], 'R3 ⌥L = 섹션 줄 접힘').toBe('closed');
  expect(s.errs).toEqual([]);
});
test('K1 [대조] 비관리자 맨 클릭 F 꺾쇠 = F 만 접힘', async ({ page }) => {
  const s = await scene(page); await chevron(page, s.f, false);
  expect(await folds(page, [s.f, s.f2]), 'K1').toEqual({ [s.f]: 'closed', [s.f2]: 'open' });
  expect(s.errs).toEqual([]);
});
