/* rp-59-fill-std-asset-checker-f5.dom.spec.js — #59 STD-MIGRATE-FILL-01 빨 먼저(f5 · train 92db56ce2 위 · 앱 0 · 고칠 손 s0fill · 지디 판 «8910 표준 꼴대로»)
 *   원문: 표준(fillSectionHTML) 안 쓰는 패널 3(comparison · simple-card · table) → 표준 · 남은 틈(s0fill DIFF-59 · 8910 fill_v1.26 P4) = 에셋 계열 체커 켬끔이 Fill «머리» 끝 슬롯 단추(«Darken checker» · aria-pressed) · 옛 몸 [Checker | 단추] 줄 걷음
 *   ★C1 에셋 Design Fill 머리(.prop-sec-head) 안 «Darken checker» 단추(aria-pressed) · ★C2 Fill 몸에 «Checker» 라벨 줄 0 · ★C3 머리 단추 누름 = aria-pressed 뒤집힘
 *   [지킴] R1 비교표·심플카드·표 = Fill 절이 표준 부품(.ui-fill) · ⚠️panel-1120b A5(BUTTON:Checker 몸 줄 잠금)는 고칠 때 같이 갈음 · 고정 대기 0 */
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
const FILL = '#panel-right .prop-section[data-sec="fill"]';
test('#59 ★에셋 체커 켬끔 = Fill 머리 끝 «Darken checker» 단추 · 몸 «Checker» 줄 0 · 누름 = 뒤집힘', async ({ page }) => {
  const errs = await openBlock(page, 'addAssetBlock()', 'asset-block');
  await rpTab(page, 'design'); await raf(page);
  const r = await page.evaluate((F) => { const s = document.querySelector(F); if (!s) return null; const head = s.querySelector(':scope > .prop-sec-head'); const body = s.querySelector(':scope > .prop-sec-body');
    const hb = head ? [...head.querySelectorAll('button')].find((b) => /darken checker/i.test((b.getAttribute('aria-label') || '') + ' ' + (b.title || '') + ' ' + b.textContent)) : null;
    return { head: !!hb, pressed: hb?.getAttribute('aria-pressed') ?? null, bodyChecker: body ? [...body.querySelectorAll('.prop-label')].some((l) => l.textContent.trim() === 'Checker') : null, id: hb?.id || null }; }, FILL);
  expect(r, '[전제] 에셋 Fill 절').not.toBeNull();
  expect.soft(r.head, `★C1 Fill 머리에 «Darken checker» 단추 ${JSON.stringify(r)}`).toBe(true);
  expect.soft(r.bodyChecker, '★C2 Fill 몸 «Checker» 라벨 줄 0').toBe(false);
  if (r.head) { const p0 = r.pressed; await page.evaluate((F) => { const b = [...document.querySelector(F + ' > .prop-sec-head').querySelectorAll('button')].find((x) => /darken checker/i.test((x.getAttribute('aria-label') || '') + (x.title || ''))); b.setAttribute('data-f5-chk', '1'); }, FILL);
    await mclick(page, '[data-f5-chk="1"]');
    expect.soft(await page.evaluate(() => document.querySelector('[data-f5-chk="1"]')?.getAttribute('aria-pressed') ?? document.querySelector('#panel-right .prop-section[data-sec="fill"] > .prop-sec-head [aria-pressed]')?.getAttribute('aria-pressed')), '★C3 누름 = aria-pressed 뒤집힘').toBe(p0 === 'true' ? 'false' : 'true'); }
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});
for (const [n, add, cls] of [['비교표', 'addComparisonBlock()', 'comparison-block'], ['심플카드', 'addCanvasBlock()', 'canvas-block'], ['표', 'addTableBlock({})', 'table-block']]) {
  test(`#59 [지킴] R1 ${n} Fill 절 = 표준 부품(.ui-fill)`, async ({ page }) => {
    const errs = await openBlock(page, add, cls);
    await rpTab(page, 'design'); await raf(page);
    expect(await page.evaluate((F) => !!document.querySelector(F + ' .ui-fill'), FILL), `[지킴] ${n} Fill = fillSectionHTML(.ui-fill)`).toBe(true);
    expect.soft(errs, errs.join(' | ')).toEqual([]);
  });
}
