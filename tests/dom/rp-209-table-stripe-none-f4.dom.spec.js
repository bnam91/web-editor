/* rp-209-table-stripe-none-f4 — #209 T1-15360-7-1 표 «None» 뒤 헤더 아래 보더 남음 빨(미카사 헤드리스 재현 REPRO-209-235-306 084315ed · 탑 261216 · 앱 0 · 바탕 train f3792e0ff)
 *   N1 [빨] stripe 표 · Design «None»(data-edge-preset=none) 진짜 누름 → 바깥·줄 dataset 넷 false 인데 thead th 아래 · 첫 줄 td 위 = 1px #ccc 남음 → 0 이어야
 *   [전제] 누르기 전 th 아래 보더 있음(잼 자 산 것) · 누른 뒤 None 눌림(aria-pressed) · dataset 넷 false
 *   다른 꼴(기본·default·borderless·colored) = 그 판 None 단추 없음(손 0 · 미카사 판 그대로) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
const f2 = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function boot(page) { await page.setViewportSize({ width: 1600, height: 1100 }); const errs = await bootApp(page); await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); }); await f2(page); return errs; }
const add = (page, fn, sel) => page.evaluate(({ fn, sel }) => { const sec = document.querySelector('#canvas .section-block'); window.deselectAll(); window.selectSection(sec); const b = new Set(document.querySelectorAll(sel)); new Function(fn)(); const e = [...document.querySelectorAll(sel)].find((x) => !b.has(x)); e.id = e.id || 'mX'; return e.id; }, { fn, sel });
async function clickId(page, id) { const p = await page.evaluate((i) => { const e = document.getElementById(i); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + Math.min(r.width / 2, 60), r.top + Math.min(r.height / 2, 20)]; }, id); await f2(page); await page.mouse.click(p[0], p[1]); await f2(page); }

const bw = (page, id) => page.evaluate((i) => { const t = document.getElementById(i), th = t.querySelector('thead th'), td = t.querySelector('tbody tr td');
  const w = (e, s) => e ? `${getComputedStyle(e)['border' + s + 'Width']} ${getComputedStyle(e)['border' + s + 'Style']}` : null;
  return { thBottom: w(th, 'Bottom'), tdTop: w(td, 'Top'), ds: ['showOuterX', 'showOuterY', 'showHLines', 'showVLines'].map((k) => t.dataset[k] ?? '-') }; }, id);
test('N1 [빨] #209 stripe 표 None = th 아래·첫 줄 td 위 보더 0', async ({ page }) => {
  const errs = await boot(page);
  const id = await add(page, "window.addTableBlock()", '#canvas .table-block');
  await page.evaluate((i) => { if (window.updateTableBlock) window.updateTableBlock(i, { style: 'stripe' }); else document.getElementById(i).dataset.style = 'stripe'; }, id); await f2(page);
  expect(await page.evaluate((i) => document.getElementById(i).dataset.style, id), '[전제] stripe').toBe('stripe');
  await clickId(page, id); await rpTab(page, 'design'); await f2(page);
  const b0 = await bw(page, id);
  expect(b0.thBottom.startsWith('0px'), `[전제] 누르기 전 th 아래 보더 있음(${b0.thBottom})`).toBe(false);
  const btn = page.locator('#panel-right [data-edge-preset="none"]');
  expect(await btn.count(), '[전제] Design None 단추 있음').toBeGreaterThan(0);
  const c = await btn.first().evaluate((e) => { e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); await page.mouse.click(c[0], c[1]); await f2(page);
  const b1 = await bw(page, id);
  expect({ pressed: await btn.first().getAttribute('aria-pressed'), ds: b1.ds }, '[전제] None 눌림 · dataset 넷 false').toEqual({ pressed: 'true', ds: ['false', 'false', 'false', 'false'] });
  expect({ thBottom: b1.thBottom.split(' ')[0] === '0px' || b1.thBottom.endsWith('none'), tdTop: b1.tdTop.split(' ')[0] === '0px' || b1.tdTop.endsWith('none') }, `#209 None 뒤 th 아래 ${b1.thBottom} · 첫 줄 td 위 ${b1.tdTop}`).toEqual({ thBottom: true, tdTop: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});
