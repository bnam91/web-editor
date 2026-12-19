/* rp-235-icon-y-type-f4 — #235 T2-15510-07 아이콘글 Icon Y 칸 타자(미카사 헤드리스 재현 084315ed · 5 번 중 «2 Enter» 1 번만 빨 · 탑 261216 · 앱 0 · 바탕 train f3792e0ff)
 *   Y1 [빨?] Icon Y 칸 #itb-dy-number 진짜 누름 → ⌘A → «2» → Enter = 칸 2 · dataset.itbDy 2(적용) — 흔들림이면 ×20 에 몇 번
 *   YC [대조] 같은 길 «10» Enter = 칸 10 · itbDy 10
 *   Y2 [빨] (지디 ⓑ 덧) 칸 진짜 누름 → ↑ 세 번(칸 step 씩 · Icon Y = 0.1 → 0.3 · 자석 ±3 안) → blur(패널 머리 누름) = 칸·itbDy = 3×step 그대로(0 아님) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
const f2 = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function boot(page) { await page.setViewportSize({ width: 1600, height: 1100 }); const errs = await bootApp(page); await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); }); await f2(page); return errs; }
const add = (page, fn, sel) => page.evaluate(({ fn, sel }) => { const sec = document.querySelector('#canvas .section-block'); window.deselectAll(); window.selectSection(sec); const b = new Set(document.querySelectorAll(sel)); new Function(fn)(); const e = [...document.querySelectorAll(sel)].find((x) => !b.has(x)); e.id = e.id || 'mX'; return e.id; }, { fn, sel });
async function clickId(page, id) { const p = await page.evaluate((i) => { const e = document.getElementById(i); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; /* 둘째 판(탐침 m3/p1): 왼위 근처 누름 = 아이콘글 패널 안 열림 → 가운데(미카사 판 그대로) */ }, id); await f2(page); await page.mouse.click(p[0], p[1]); await f2(page); }
/* 셋째 판(m3 r2 · 39/40 아이콘글 패널 안 열림): 아이콘글 = text-block.icon-text-block · 진짜 누름은 글 편집으로 들어가 패널이 빔 → 차림 = 앱 문 selectBlock + showTextProperties(재는 손 = 그 뒤 타자·읽기만) */
const openItb = (page, id) => page.evaluate((i) => { const e = document.getElementById(i); window.deselectAll(); window.selectBlock?.(i); window.showTextProperties?.(e); }, id);

async function typeDy(page, v) {
  const errs = await boot(page); const id = await add(page, 'window.addIconTextBlock()', '#canvas .icon-text-block'); await openItb(page, id); await f2(page);
  for (const t of ['component', 'design']) { if (await page.locator('#panel-right #itb-dy-number').count() && await page.locator('#panel-right #itb-dy-number').isVisible()) break; await rpTab(page, t); await f2(page); }
  const f = page.locator('#panel-right #itb-dy-number'); await f.scrollIntoViewIfNeeded();
  const c = await f.evaluate((e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); await page.mouse.click(c[0], c[1]); await f2(page);
  await page.keyboard.press('Meta+a'); await page.keyboard.type(v); await f2(page); await page.keyboard.press('Enter'); await f2(page);
  const r = await page.evaluate((i) => ({ field: document.getElementById('itb-dy-number')?.value ?? null, ds: document.getElementById(i).dataset.itbDy ?? null }), id);
  return { errs, r };
}
test('Y1 [빨?] #235 Icon Y ⌘A «2» Enter = 칸 2 · 적용', async ({ page }) => { const { errs, r } = await typeDy(page, '2'); expect(r, `#235 «2» Enter 뒤(${JSON.stringify(r)})`).toEqual({ field: '2', ds: '2' }); expect(errs, errs.join(' | ')).toEqual([]); });
test('YC [대조] Icon Y ⌘A «10» Enter = 칸 10 · 적용', async ({ page }) => { const { errs, r } = await typeDy(page, '10'); expect(r, `[대조] «10» Enter 뒤(${JSON.stringify(r)})`).toEqual({ field: '10', ds: '10' }); expect(errs, errs.join(' | ')).toEqual([]); });
test('Y2 [빨] #235 Icon Y ↑ 세 번 → blur = 칸 3×step · 적용(자석 범위 안 · 0 아님)', async ({ page }) => {
  const errs = await boot(page); const id = await add(page, 'window.addIconTextBlock()', '#canvas .icon-text-block'); await openItb(page, id); await f2(page);
  for (const t of ['component', 'design']) { if (await page.locator('#panel-right #itb-dy-number').count() && await page.locator('#panel-right #itb-dy-number').isVisible()) break; await rpTab(page, t); await f2(page); }
  const f = page.locator('#panel-right #itb-dy-number'); await f.scrollIntoViewIfNeeded();
  const c = await f.evaluate((e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); await page.mouse.click(c[0], c[1]); await f2(page);
  const v0 = await f.inputValue(); const seen = [];
  for (let i = 0; i < 3; i++) { await page.keyboard.press('ArrowUp'); await f2(page); seen.push(await page.evaluate(() => ({ v: document.getElementById('itb-dy-number')?.value, act: document.activeElement?.id || document.activeElement?.tagName }))); }
  const typed = await f.inputValue();
  expect({ v0, focus: seen.every((x) => x.act === 'itb-dy-number') }, `[전제] 처음 0 · ↑ 세 번 동안 초점 = Icon Y 칸(누를 때마다 ${JSON.stringify(seen)} · ↑ 뒤 칸 ${typed})`).toEqual({ v0: '0', focus: true });   /* 둘째 판(인텔 y2b): ↑ 마다 칸이 0 으로 되돌아감 = 빨 그 자체 → 전제에서 뺌 */
  const h = await page.evaluate(() => { const r = document.querySelector('#panel-right .prop-block-name, #panel-right .prop-block-label')?.getBoundingClientRect(); return r ? [r.left + r.width / 2, r.top + r.height / 2] : null; });
  expect(h, '[전제] 패널 머리(blur 누를 자리)').not.toBeNull();
  await page.mouse.click(h[0], h[1]); await f2(page);
  const r = await page.evaluate((i) => { const n = document.getElementById('itb-dy-number'); return { field: n?.value ?? null, ds: document.getElementById(i).dataset.itbDy ?? null, step: n?.step || '1' }; }, id);
  const want = String(Math.round(3 * parseFloat(r.step) * 1000) / 1000);   /* 셋째 판: ↑ 한 번 = 칸 step(Icon Y = 0.1 눈금 · prop-text-template.js:171) → 세 번 = 3×step · 첫 판 «3» 은 step 1 짐작 틀림 */
  expect({ field: r.field, ds: r.ds }, `#235 Y2 ↑3 → blur 뒤(${JSON.stringify(r)} · 기대 3×step = ${want})`).toEqual({ field: want, ds: want });
  expect(errs, errs.join(' | ')).toEqual([]);
});
