/* rp-424-ctx-menu-en-f4.dom.spec.js — #424(지디 낱말 OK · LABEL-DISAMBIG BCM1·BCM2 · 바탕 train e7ad9f31e · 고칠 손 f9)
 *   R1 블럭·칸 우클릭 메뉴(#block-context-menu) 항목 글 전부 한글 0 — 보이든 숨든 메뉴 DOM 의 .bcm-item 전수(표·그리드 칸 줄 포함)
 *   R2 진짜 우클릭: 글 04 = Save as block template · Insert gap below (G) · Copy style (⌥⌘C) · Paste style (⌥⌘V) · Wrap in frame ⌥⌘G
 *                   에셋 14 = Edit shape (points) · Add image memo (공백은 접어 견줌 · 단축키 칸 띄어쓰기 차이 무시)
 *   ⛔앱 손 0 · 진짜 ⌘ 키 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const norm = (t) => t.replace(/\s+/g, '');
async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    for (const [add, cls, id] of [["addTextBlock('body')", 'text-block', 'T04'], ["addAssetBlock('standard')", 'asset-block', 'A14']]) {
      const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
      const pre = new Set(document.querySelectorAll('.' + cls)); (0, eval)('window.' + add);
      [...document.querySelectorAll('.' + cls)].find((e) => !pre.has(e)).id = id;
    }
    window.deselectAll();
  });
  return errs;
}
async function menuOf(page, id) {
  await page.evaluate(() => { const m = document.getElementById('block-context-menu'); if (m) m.style.display = 'none'; window.deselectAll(); });
  const loc = page.locator(`#${id}`); await loc.scrollIntoViewIfNeeded(); const b = await loc.boundingBox();
  await page.mouse.click(b.x + Math.min(12, b.width / 2), b.y + Math.min(12, b.height / 2), { button: 'right' });
  return page.evaluate(() => { const m = document.getElementById('block-context-menu');
    const vis = [...m.querySelectorAll(':scope > .bcm-item')].filter((e) => getComputedStyle(e).display !== 'none').map((e) => e.textContent.replace(/\s+/g, ' ').trim());
    const r = { open: getComputedStyle(m).display !== 'none', vis }; m.style.display = 'none'; return r; });
}
test('R1 #424 우클릭 메뉴 항목 글 전수 한글 0(표·그리드 칸 줄 포함)', async ({ page }) => {
  const errs = await scene(page);
  const items = await page.evaluate(() => [...document.querySelectorAll('#block-context-menu .bcm-item')].map((e) => ({ id: e.id, t: e.textContent.replace(/\s+/g, ' ').trim() })));
  expect(items.length, '[전제] 메뉴 항목 ≥ 20').toBeGreaterThanOrEqual(20);
  const ko = items.filter((x) => /[\uac00-\ud7a3]/.test(x.t)).map((x) => `${x.id}: ${x.t}`);
  console.log('[R1]', ko.length, JSON.stringify(ko.slice(0, 40)));
  expect(ko, 'R1 ★메뉴 항목 한글 0').toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('R2 #424 진짜 우클릭 글·에셋 메뉴 = 표 낱말(BCM1)', async ({ page }) => {
  const errs = await scene(page);
  const T = await menuOf(page, 'T04'), A = await menuOf(page, 'A14');
  console.log('[R2]', JSON.stringify({ T, A }));
  expect([T.open, A.open], '[전제] 메뉴 뜸').toEqual([true, true]);
  const want = { T04: ['Save as block template', 'Insert gap below (G)', 'Copy style (⌥⌘C)', 'Paste style (⌥⌘V)', 'Wrap in frame ⌥⌘G'], A14: ['Edit shape (points)', 'Add image memo'] };
  const miss = [...want.T04.filter((w) => !T.vis.some((v) => norm(v) === norm(w))).map((w) => `T04: ${w}`), ...want.A14.filter((w) => !A.vis.some((v) => norm(v) === norm(w))).map((w) => `A14: ${w}`)];
  expect(miss, 'R2 ★표 낱말 메뉴 줄 없음').toEqual([]);
  expect([...T.vis, ...A.vis].filter((v) => /[\uac00-\ud7a3]/.test(v)), 'R2 ★보이는 메뉴 한글 0').toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
