/* rp-45-infocard-size-field-f5.dom.spec.js — #45 RP-PRICE-REVIEW-CARD-SIZE-FIELD-01 빨 먼저(f5 · train 92db56ce2 위 · 앱 0 · 고칠 손 s0fill · ★새 저장 키 · 현빈 0.9.15)
 *   원문: 가격(price)·후기(review) 카드에 «카드 크기» 칸(폭·높이)이 없음 — 렌더러 폭 100% 고정 · 저장 키부터 새로(8910 표준 Layout 절 · Figma W·H)
 *   ★가격·후기 카드 Design Layout 절 W·H 칸([data-field=layout-w/-h] input) 보임 · W 300 타자 = 카드 폭 300 · 저장·다시 열기 = 300 그대로
 *   [지킴] 손 안 댄 새 카드 = 폭 100%(옛 꼴) · 저장 → 다시 열기 = 블럭 바이트 같음(키 없음 = 옛 꼴) · 고정 대기 0 */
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
const LW = '#panel-right .prop-section[data-sec="layout"] [data-field="layout-w"] input', LH = '#panel-right .prop-section[data-sec="layout"] [data-field="layout-h"] input';
for (const [n, add] of [['가격', 'addPriceCardBlock()'], ['후기', 'addReviewCardBlock()']]) {
  test(`#45 ★${n} 카드 Layout W·H 칸 · W 300 = 폭 300 · 다시 열기 그대로`, async ({ page }) => {
    const errs = await openBlock(page, add, 'infocard-block');
    await rpTab(page, 'design'); await raf(page);
    const has = { w: await visible(page, LW), h: await visible(page, LH) };
    expect.soft(has, `★${n} 카드 Layout W·H 칸 보임`).toEqual({ w: true, h: true });
    if (has.w) {
      await typeIn(page, LW, 300);
      const w1 = await page.evaluate(() => Math.round(document.getElementById(window.__gId).offsetWidth));
      expect.soft(w1, `★${n} W 300 = 카드 폭 300`).toBe(300);
      await reopen(page);
      expect.soft(await page.evaluate(() => Math.round(document.getElementById(window.__gId)?.offsetWidth || 0)), `★${n} 다시 연 뒤 폭 300`).toBe(300);
    }
    expect.soft(errs, errs.join(' | ')).toEqual([]);
  });
}
test('#45 [지킴] 손 안 댄 가격 카드 = 폭 100% · 다시 열기 바이트 같음', async ({ page }) => {
  const errs = await openBlock(page, 'addPriceCardBlock()', 'infocard-block');
  const b0 = await page.evaluate(() => { const b = document.getElementById(window.__gId); return { w: b.style.width, html: b.outerHTML.replace(/\s(selected|item-selected)\b/g, '') }; });
  expect(b0.w, '[지킴] 폭 100%(옛 꼴)').toBe('100%');
  await reopen(page);
  expect(await page.evaluate(() => document.getElementById(window.__gId)?.outerHTML.replace(/\s(selected|item-selected)\b/g, '')), '[지킴] 키 없는 카드 = 다시 열기 바이트 같음').toBe(b0.html);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});
