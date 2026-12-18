/* rp-378-header-underline-f8 — #378 머리줄 밑 빨 덧(지디 · 탑 261219 · 초안 f3 draft 70ca1fcf · 빨 손 f8(f3 은 T #259 로) · 고칠 손 pos · 앱 0 · 바탕 = f3 tpall 빨 2536e3c74 위 = pos 가지 merge 꼴)
 *   머리줄 밑줄(thead 끝 줄 아래 · tbody 첫 줄 위) = 안가로 선 몫 — 프리셋 뜻대로 나와야
 *   U1 [빨] stripe·colored × Outer · Top&bottom(안가로 끔) = 머리줄 밑줄 0
 *   UC stripe·colored × Inner · All(안가로 켬) = 머리줄 밑줄 있음
 *   ★바탕 2536e3c74 ×1(f8 261219): ✘4 = stripe outer·outer-y(밑줄 남음) + colored inner·all(밑줄 아예 0 = 이쪽도 빨) · 초4 = stripe inner·all · colored outer·outer-y
 *    pos 66b46eb34 ×1 = 8/8 초 — [빨]/[지킴] 표지는 판마다 달라 제목에서 뺌
 *   선 보임 = 줄·칸 computed 굵기 > 0 · none 아님 · 고정 대기 0(rAF)
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
const f2 = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));   // f8: 초안 waitForFunction = undefined(거짓)로 끝없이 돎 → evaluate
async function scene(page, style) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (style) => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    window.addTableBlock({ headers: ['A', 'B', 'C'], rows: [['1', '2', '3'], ['4', '5', '6']] }); const t = [...c.querySelectorAll('.table-block')].pop(); t.id = 'tP';
    window.updateTableBlock(t.id, { style }); ['showOuterX', 'showOuterY', 'showHLines', 'showVLines'].forEach((k) => delete t.dataset[k]);   // 선 키 없는 표(옛 문서·새 표 꼴)
    window.deselectAll(); t.scrollIntoView({ block: 'center' }); }, style);
  await f2(page);
  const td = await page.evaluate(() => { const r = document.querySelector('#tP tbody td').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await page.mouse.click(td[0], td[1]); await f2(page);
  await rpTab(page, 'design'); await f2(page);
  return errs;
}
async function preset(page, name) {
  const b = page.locator(`#panel-right [data-edge-preset="${name}"]`).first();
  expect(await b.count(), `[전제] 프리셋 단추 ${name}`).toBeGreaterThan(0);
  const c = await b.evaluate((e) => { e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await page.mouse.click(c[0], c[1]); await f2(page);
}
const underline = (page) => page.evaluate(() => { const T = document.querySelector('#tP table'), on = (e, s) => { if (!e) return false; const cs = getComputedStyle(e); return parseFloat(cs['border' + s + 'Width']) > 0 && cs['border' + s + 'Style'] !== 'none'; };
  const hr = T.querySelector('thead tr:last-child'), br = T.querySelector('tbody tr:first-child');
  return on(hr, 'Bottom') || [...(hr?.children || [])].some((c) => on(c, 'Bottom')) || on(br, 'Top') || [...(br?.children || [])].some((c) => on(c, 'Top')); });
for (const style of ['stripe', 'colored']) {
  for (const [p, want] of [['outer', false], ['outer-y', false], ['inner', true], ['all', true]]) {
    test(`${want ? 'UC' : 'U1'} ${style} 프리셋 ${p} = 머리줄 밑줄 ${want ? '있음' : '0'}`, async ({ page }) => {
      const errs = await scene(page, style);
      await preset(page, p);
      expect(await underline(page), `${style} ${p} 머리줄 밑줄`).toBe(want);
      expect(errs, errs.join(' | ')).toEqual([]);
    });
  }
}
