/* rp-249-frame-hitstrip-f4 — #249 T2-15510-21 «[프레임 블럭] 섹션 히트스트립처럼 프레임블럭도 히트스트립»(새 기능 · 빨 먼저 · 탑 261216 · 앱 0 · 바탕 train 71f027dfb)
 *   섹션 히트스트립 = 섹션 위 가장자리 바로 위 띠(css/editor-extra.css:1532 .section-hitzone · bottom:100% · 36 화면px · z 8) · 누르면 섹션 고름
 *   R1 [빨] 프레임 위 가장자리 바로 위(12 화면px) 진짜 누름 = 그 프레임 고름(위에 글 블럭이 있어도 · 섹션 띠와 같은 꼴)
 *   SC [대조] 같은 자리 재기 꼴로 섹션 위 12px 누름 = 섹션 고름(지금 초 · 자 맞음)
 *   IC [지킴] 프레임 안 누름 = 그 프레임 고름(지금 초) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const f2 = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const STRIP_PX = 12;
async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const s0 = await window.addSection(); const sec = await window.addSection(); sec.id = 'sH';
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const bt = new Set(document.querySelectorAll('#canvas .text-block')); window.addTextBlock('body', { content: 'above the frame '.repeat(6) }); const t = [...document.querySelectorAll('#canvas .text-block')].find((e) => !bt.has(e)); t.id = 'hT';
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const bf = new Set(document.querySelectorAll('#canvas .frame-block')); window.addFrameBlock(); const fr = [...document.querySelectorAll('#canvas .frame-block')].find((e) => !bf.has(e) && !e.dataset.textFrame); fr.id = 'hF';
    window.deselectAll(); return { sec: sec.id, fr: fr.id, above: !!(t.compareDocumentPosition(fr) & Node.DOCUMENT_POSITION_FOLLOWING) }; });
  expect(ids.above, '[전제] 글 블럭이 프레임 위(흐름 차례)').toBe(true);
  await page.evaluate(() => document.getElementById('hF').scrollIntoView({ block: 'center' })); await f2(page); await page.mouse.move(2, 2); await f2(page);
  return errs;
}
const ptAbove = (page, id) => page.evaluate(([i, d]) => { const r = document.getElementById(i).getBoundingClientRect(); return [Math.round(r.left + r.width / 2), Math.round(r.top - d)]; }, [id, STRIP_PX]);
const picked = (page) => page.evaluate(() => { const f = document.getElementById('hF'), s = document.getElementById('sH'), t = document.getElementById('hT');
  return f.classList.contains('selected') ? 'frame' : t.classList.contains('selected') || t.querySelector('.selected') ? 'text' : s.classList.contains('selected') ? 'section' : 'none'; });
test('R1 [빨] #249 프레임 위 가장자리 바로 위 12px 누름 = 프레임 고름', async ({ page }) => {
  const errs = await scene(page);
  const p = await ptAbove(page, 'hF'); await page.mouse.click(p[0], p[1]); await f2(page);
  const who = await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return (e?.id || e?.className || e?.tagName || '').toString().slice(0, 40); }, p);
  expect(await picked(page), `#249 프레임 띠 누름 = 프레임 고름(누른 자리 임자 ${who})`).toBe('frame');
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('SC [대조] 섹션 위 가장자리 바로 위 12px 누름 = 섹션 고름', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => document.getElementById('sH').scrollIntoView({ block: 'center' })); await f2(page); await page.mouse.move(2, 2); await f2(page);
  const p = await ptAbove(page, 'sH'); await page.mouse.click(p[0], p[1]); await f2(page);
  expect(await page.evaluate(() => document.getElementById('sH').classList.contains('selected')), '[대조] 섹션 띠 누름 = 섹션 고름').toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('IC [지킴] 프레임 안 누름 = 프레임 고름', async ({ page }) => {
  const errs = await scene(page);
  const p = await page.evaluate(() => { const r = document.getElementById('hF').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); await page.mouse.click(p[0], p[1]); await f2(page);
  expect(await picked(page), '[지킴] 프레임 안 누름').toBe('frame');
  expect(errs, errs.join(' | ')).toEqual([]);
});
