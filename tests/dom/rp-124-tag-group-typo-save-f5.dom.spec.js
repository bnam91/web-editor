/* rp-124-tag-group-typo-save-f5.dom.spec.js — #124 TAG-GROUP-TYPO-SAVE-KEY-01 빨 먼저(f5 · train 92db56ce2 위 · 앱 0 · 고칠 손 typo · ★새 저장 키 · 현빈 13587 0.9.15)
 *   원문: 태그 묶음(09) Typography(크기·글꼴·굵기·줄간격·자간 등) 새 저장 키 · 키 없으면 지금 css 값 그대로(D1: 열 때 고치기 금지) · 내보내기 같이 · 0.9.14 = 흐림+안내
 *   ★태그 묶음 고름(태그 안 고름) Design Typography 크기 칸(#lg-size-number) 산 칸(흐림 0) · 24 타자 = 태그 글 전부 24px · 저장·다시 열기 = 24px 그대로
 *   [지킴] 손 안 댄 묶음 = 다시 열기 바이트 같음(키 없음 = 옛 꼴 · D1) · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const mclick = async (page, sel) => { const l = page.locator(sel).first(); if (!(await l.count())) return false; await l.scrollIntoViewIfNeeded().catch(() => {}); const b = await l.boundingBox(); if (!b) return false; await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); return true; };
/* 장면 = hf0914-align-red-f4 openBlock 꼴(새 섹션 · add* · 새 블럭 진짜 누름으로 고름) */
async function openBlock(page, add, cls) {
  await page.setViewportSize({ width: 1600, height: 1100 }); const errs = await bootApp(page);
  await page.evaluate(() => { window.deselectAll(); window.addSection(); window.__gBefore = new Set(document.querySelectorAll('*')); });
  await page.evaluate((a) => { (0, eval)(a); }, add);
  const sel = `[...document.querySelectorAll('#canvas .${cls}')].filter(e=>!window.__gBefore.has(e))`;
  await page.waitForFunction((e) => (0, eval)(e).length > 0, sel, { timeout: 30000 });
  await page.evaluate((e) => { const el = (0, eval)(e)[0]; window.__gT = el; window.__gId = el.id; window.deselectAll(); el.scrollIntoView({ block: 'center' }); const b = el.getBoundingClientRect();
    const o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: b.left + b.width / 2, clientY: b.top + b.height / 2 };
    el.dispatchEvent(new MouseEvent('mousedown', o)); el.dispatchEvent(new MouseEvent('mouseup', o)); el.dispatchEvent(new MouseEvent('click', o)); }, sel);
  await expect.poll(() => page.evaluate(() => document.querySelector('#panel-right .prop-block-id[data-copy-id]')?.getAttribute('data-copy-id') === window.__gId), { message: '[전제] 새 블럭 패널 열림' }).toBe(true);
  await page.evaluate(() => window.clearHistory?.());
  return errs;
}
/* 블럭 바이트 = 고른 표시(selected 등) 뺀 outerHTML · ⌘Z 가 노드를 갈아 끼움 → id 로 다시 잡음
   banner(48) 은 제 style height 만 뺌 = ⌘Z 뒤 height:260px 덧(#262 · 다른 줄) — 이 줄과 섞지 않음 */
const bytes = (page) => page.evaluate(() => { const b = document.getElementById(window.__gId); if (!b) return 'NO-BLOCK';
  const c = b.cloneNode(true); [c, ...c.querySelectorAll('*')].forEach((e) => { e.classList?.remove('selected', 'hover', 'is-hover', 'multi-selected'); if (e.classList && !e.classList.length) e.removeAttribute('class'); });
  if (c.matches('[data-banner-preset]')) c.style.removeProperty('height');
  return c.outerHTML; });
const reopen = async (page) => { const d = await page.evaluate(() => JSON.parse(window.serializeProject())); await page.evaluate(async (x) => { await window.applyProjectData(x); }, d); await raf(page); };
async function typeIn(page, sel, v) { const f = page.locator(sel).first(); await f.scrollIntoViewIfNeeded(); const fb = await f.boundingBox(); await page.mouse.click(fb.x + Math.min(12, fb.width / 3), fb.y + fb.height / 2); await page.keyboard.press("ControlOrMeta+a"); await page.keyboard.type(String(v)); await page.keyboard.press("Enter"); await raf(page); }
const visible = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0; }, sel);
const SZ = '#panel-right #lg-size-number';
const sizes = (page) => page.evaluate(() => [...new Set([...document.getElementById(window.__gId).querySelectorAll('.label-item-text')].map((t) => getComputedStyle(t).fontSize))]);
async function pickGroup(page) {
  await page.evaluate(() => { const b = document.getElementById(window.__gId); window.deselectAll(); b.scrollIntoView({ block: 'center' }); });
  const b = await page.locator('#' + await page.evaluate(() => window.__gId)).boundingBox();
  await page.mouse.click(b.x + b.width - 3, b.y + b.height - 3); await raf(page);   /* 묶음 가장자리 = 태그 밖 */
  await page.evaluate(() => { const b = document.getElementById(window.__gId); if (!document.querySelector('#panel-right .prop-block-id[data-copy-id="' + b.id + '"]')) { b.querySelectorAll('.item-selected').forEach((e) => e.classList.remove('item-selected')); window.showLabelGroupProperties?.(b, null); } });
  await rpTab(page, 'design'); await raf(page);
}
test('#124 ★태그 묶음 Typography 크기 = 산 칸 · 24 = 태그 글 24px · 다시 열기 그대로', async ({ page }) => {
  const errs = await openBlock(page, 'addLabelGroupBlock()', 'label-group-block');
  await pickGroup(page);
  expect(await visible(page, SZ), '[전제] 크기 칸 보임').toBe(true);
  const dis = await page.evaluate((s) => { const e = document.querySelector(s); return !!(e.disabled || e.readOnly || e.closest('[aria-disabled="true"]') || e.getAttribute('aria-disabled') === 'true'); }, SZ);
  expect.soft(dis, '★크기 칸 산 칸(흐림 0)').toBe(false);
  await typeIn(page, SZ, 24);
  expect.soft(await sizes(page), '★태그 글 전부 24px').toEqual(['24px']);
  await reopen(page);
  expect.soft(await sizes(page), '★다시 연 뒤 24px').toEqual(['24px']);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});
test('#124 [지킴] 손 안 댄 태그 묶음 = 다시 열기 바이트 같음(D1)', async ({ page }) => {
  const errs = await openBlock(page, 'addLabelGroupBlock()', 'label-group-block');
  const h0 = await page.evaluate(() => document.getElementById(window.__gId).outerHTML.replace(/\s(selected|item-selected)\b/g, ''));
  await reopen(page);
  expect(await page.evaluate(() => document.getElementById(window.__gId)?.outerHTML.replace(/\s(selected|item-selected)\b/g, '')), '[지킴] 바이트 같음').toBe(h0);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});
