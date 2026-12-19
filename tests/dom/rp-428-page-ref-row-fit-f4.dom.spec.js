/* rp-428-page-ref-row-fit-f4.dom.spec.js — #428(지디 (다) · 바탕 train fe2276c40 · 고칠 손 f9 · 시험만)
 *   page 패널 Layout Guide 절 «Reference images» 줄 · 창 1440×900
 *   R1 라벨 «Reference images» 잘림 0(scrollWidth ≤ clientWidth) · 줄(.prop-row) 넘침 0 · 한 줄(라벨·숫자·접기·펼치기 세로 가운데 같음)
 *   R2 접기·펼치기 단추 = title «Collapse all» / «Expand all» + 같은 aria-label (링크 있을 때 · 링크 0 = 흐림 까닭 title 은 aria-label 만 단언)
 *   K  [지킴] 진짜 클릭 동작 그대로 — 접기 → setCollapsedAll(true) · 접기 켜짐 / 펼치기 → (false) · 펼치기 켜짐 · 뱃지 수 그대로
 *      (링크 = SPLink 두 함수 바꿔 낀 장면 · 패널 배선·단추 표시만 잼) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
async function openPage(page, links) {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errs = await bootApp(page);
  await page.evaluate((n) => {
    if (n) {
      const L = Array.from({ length: n }, () => ({ collapsed: false })); window.__splCalls = [];
      window.SPLink = Object.assign(window.SPLink || {}, { allLinks: () => L.slice(), setCollapsedAll: (v) => { window.__splCalls.push(v); let ch = 0; L.forEach((l) => { if (l.collapsed !== v) { l.collapsed = v; ch++; } }); return { changed: ch }; } });
    }
    window.deselectAll?.(); window.showPageProperties();
  }, links);
  await page.waitForSelector('#spl-collapse-all', { state: 'attached' });
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  return errs;
}
const rowInfo = (page) => page.evaluate(() => {
  const c = document.getElementById('spl-collapse-all'), row = c.closest('.prop-row'); const lab = [...row.querySelectorAll('.prop-label')].find((e) => /Reference images/.test(e.textContent));
  const mid = (e) => { const q = e.getBoundingClientRect(); return Math.round(q.top + q.height / 2); };
  const parts = [lab, document.getElementById('spl-link-count'), c, document.getElementById('spl-expand-all')];
  return { lab: lab ? { sw: lab.scrollWidth, cw: lab.clientWidth, text: lab.textContent.trim() } : null, row: { sw: row.scrollWidth, cw: row.clientWidth }, mids: parts.map((e) => (e ? mid(e) : null)), sameRow: parts.every((e) => e && e.closest('.prop-row') === row) };
});
const btns = (page) => page.evaluate(() => ['spl-collapse-all', 'spl-expand-all'].map((id) => { const b = document.getElementById(id); return { title: b.getAttribute('title'), aria: b.getAttribute('aria-label'), dis: b.disabled, active: b.classList.contains('active') }; }));
test('R1 1440 창 — Reference images 라벨 잘림 0 · 줄 넘침 0 · 한 줄', async ({ page }) => {
  const errs = await openPage(page, 2);
  const r = await rowInfo(page);
  console.log('[R1]', JSON.stringify(r));
  expect(r.lab && r.lab.text, '[전제] 라벨').toBe('Reference images');
  expect(r.sameRow, '[전제] 라벨·숫자·접기·펼치기 같은 .prop-row').toBe(true);
  const spread = Math.max(...r.mids) - Math.min(...r.mids);
  expect({ labClip: r.lab.sw > r.lab.cw, rowOver: r.row.sw > r.row.cw, oneLine: spread <= 4 }, `R1 ★잘림·넘침 0 · 한 줄(${JSON.stringify(r)})`).toEqual({ labClip: false, rowOver: false, oneLine: true });
  expect(errs).toEqual([]);
});
test('R2 접기·펼치기 title «Collapse all / Expand all» + aria-label', async ({ page }) => {
  const errs = await openPage(page, 2);
  const b = await btns(page);
  console.log('[R2]', JSON.stringify(b));
  expect(b.map((x) => x.dis), '[전제] 링크 있음 = 단추 살아 있음').toEqual([false, false]);
  expect(b.map((x) => ({ title: x.title, aria: x.aria })), 'R2 ★title·aria-label').toEqual([{ title: 'Collapse all', aria: 'Collapse all' }, { title: 'Expand all', aria: 'Expand all' }]);
  expect(errs).toEqual([]);
});
test('R2b 링크 0 — 흐림 까닭 title 은 그대로 · aria-label «Collapse all / Expand all»', async ({ page }) => {
  const errs = await openPage(page, 0);
  const b = await btns(page);
  console.log('[R2b]', JSON.stringify(b));
  expect(b.map((x) => x.dis), '[전제] 링크 0 = 흐림').toEqual([true, true]);
  expect(b.map((x) => x.aria), 'R2b ★aria-label').toEqual(['Collapse all', 'Expand all']);
  expect(b.every((x) => x.title && x.title.length > 0), '[지킴] 흐림 까닭 title 있음').toBe(true);
  expect(errs).toEqual([]);
});
test('K [지킴] 진짜 클릭 — 접기·펼치기 동작 그대로', async ({ page }) => {
  const errs = await openPage(page, 2);
  await page.locator('#spl-collapse-all').click(); await page.evaluate(() => new Promise((r) => requestAnimationFrame(r)));
  const a = await btns(page);
  await page.locator('#spl-expand-all').click(); await page.evaluate(() => new Promise((r) => requestAnimationFrame(r)));
  const b = await btns(page);
  const calls = await page.evaluate(() => window.__splCalls); const n = await page.textContent('#spl-link-count');
  console.log('[K]', JSON.stringify({ a, b, calls, n }));
  expect({ calls, n, afterCollapse: [a[0].active, a[1].active], afterExpand: [b[0].active, b[1].active] }).toEqual({ calls: [true, false], n: '2', afterCollapse: [true, false], afterExpand: [false, true] });
  expect(errs).toEqual([]);
});
