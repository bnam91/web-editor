/* aria-disabled-no-focus-293-f3 — #293 CATQA-ARIA-DISABLED-FOCUS-01(잠정 0.9.16 · 갈래 A · 대성 Q0916-A-261219 · 탑 261219 · 빨 손 f3 · 고칠 손 typo · 앱 0 · 바탕 train 96c5079d1)
 *   원문 결: aria-disabled 만 건 칸(Hug 높이 숫자 readonly · 막힌 사슬 단추)을 마우스로 누르면 초점이 들어감 → 누름 = 초점 0(document.activeElement 그대로)
 *   장면: 글 블럭 진짜 클릭 고름 · Layout(공용 _layout-section) — 높이 = Hug(#txt-height-number readonly aria-disabled) · 사슬 #txt-ratio(막힘이면 aria-disabled)
 *   F1 [빨] #txt-height-number(aria-disabled) 진짜 누름 = activeElement 그대로
 *   ★지디 판 ⓑ(261219): 글·숫자 칸만 흐릴 때 초점 0(누름 = 아무 일 0 · 호버 까닭 title 삶) · 단추·select·색 칸 = #176(현빈 OK)대로 초점
 *   F1 [빨] 위 + 그 칸 title(까닭) 있음 · F2 [지킴] 막힌 사슬 단추 #txt-corners(aria-disabled · 옛 #txt-ratio = #274 로 풀림) 누름 = 초점 들어감(#176)
 *   FC [대조] 켜진 칸(#txt-width-number · aria-disabled 아님) 누름 = 그 칸에 초점 — 지금 초
 *   고정 대기 0(rAF)
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function scene(page, sel) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { window.applyZoom?.(100); const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    const before = new Set(c.querySelectorAll('.text-block')); window.addTextBlock('body'); const t = [...c.querySelectorAll('.text-block')].find((e) => !before.has(e)); t.id = 'tF'; window.deselectAll(); t.scrollIntoView({ block: 'center' }); });
  await f2(page);
  const p = await page.evaluate(() => { const r = document.getElementById('tF').getBoundingClientRect(); return [r.left + Math.min(r.width / 2, 40), r.top + r.height / 2]; });
  await page.mouse.click(p[0], p[1]); await f2(page);
  const vis = () => page.evaluate((s) => !!document.querySelector('#panel-right ' + s)?.getClientRects().length, sel);
  for (const k of ['design', 'component']) { if (await vis()) break; await rpTab(page, k); await f2(page); }
  await page.evaluate(() => document.activeElement?.blur?.()); await f2(page);
  return errs;
}
async function press(page, sel) {
  const st = await page.evaluate((s) => { const e = document.querySelector('#panel-right ' + s); if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, aria: e.getAttribute('aria-disabled'), ro: e.readOnly ?? null, before: document.activeElement?.id || document.activeElement?.tagName || null }; }, sel);
  if (!st) return null;
  await page.mouse.click(st.x, st.y); await f2(page);
  const after = await page.evaluate((s) => ({ id: document.activeElement?.id || document.activeElement?.tagName || null, isIt: document.activeElement === document.querySelector('#panel-right ' + s) }), sel);
  return { ...st, after };
}
for (const [id, sel] of [['F1', '#txt-height-number']]) {   // 글·숫자 칸 = 초점 0(지디 ⓑ)
  test(`${id} [빨] #293 aria-disabled ${sel} 진짜 누름 = 초점 0`, async ({ page }) => {
    const errs = await scene(page, sel);
    const r = await press(page, sel);
    expect(r && r.aria, `[전제] ${sel} 있음 · aria-disabled="true"(${JSON.stringify(r)})`).toBe('true');
    expect(r.after.isIt, `#293 ${id} 누른 뒤 activeElement = ${r.after.id}(앞 ${r.before})`).toBe(false);
    expect(await page.evaluate((s) => (document.querySelector('#panel-right ' + s)?.getAttribute('title') || '').length > 0, sel), `#293 ${id} 호버 까닭 title 삶`).toBe(true);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
// ★자 갈음(f3 전수 가름 261219) — #274(9073c5acf) 가 #txt-ratio 막힘을 걷어(Hug 켬/끔) [전제] 가 깨짐 → 아직 막힌 사슬 단추 #txt-corners(모서리 · «이 블럭은 이 칸을 받지 않아요») 로 · 뜻(#176 막힌 단추 누름 = 초점) 그대로 · 단언 지움 0
test('F2 [지킴] #293 막힌 사슬 단추 #txt-corners 누름 = 초점 들어감(#176 · 지디 ⓑ)', async ({ page }) => {
  const errs = await scene(page, '#txt-corners');
  const r = await press(page, '#txt-corners');
  expect(r && r.aria, `[전제] #txt-corners aria-disabled="true"(${JSON.stringify(r)})`).toBe('true');
  expect(r.after.isIt, `F2 누른 뒤 activeElement = ${r.after.id}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('FC [대조] 켜진 칸 #txt-width-number 누름 = 초점 들어감', async ({ page }) => {
  const errs = await scene(page, '#txt-width-number');
  const r = await press(page, '#txt-width-number');
  expect(r && r.aria !== 'true', `[전제] #txt-width-number 켜짐(${JSON.stringify(r)})`).toBe(true);
  expect(r.after.isIt, `[대조] 누른 뒤 activeElement = ${r.after.id}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
