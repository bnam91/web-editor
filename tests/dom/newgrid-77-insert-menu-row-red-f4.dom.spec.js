/* newgrid-77-insert-menu-row-red-f4 — 0.9.16 B 77행 NEWGRID-INSERT-MENU-ROW-MISSING-01 빨 먼저(f4 · 탑 261225 · 바탕 7f4fd573a · 앱 0)
 *   원문: 넣기 메뉴에 «새 그리드» 줄이 없다(툴바 Grid 단추·D 키로는 넣어짐) · 근거 미카사 RT-rc6 ① = Component 드롭다운 줄에 없음
 *   차림 = 관리자 켬(_ng-admin · 툴바 새 그리드 단추가 관리자 문 뒤라 같은 판) · 빈 섹션 고름 · 누름 = 진짜 클릭
 *   RC [대조] 툴바 «그리드(새)» 단추(#fp-newgrid-btn) 진짜 클릭 = 새 그리드 호스트 +1
 *   R1 Component 드롭다운 진짜 클릭 → 글이 grid/그리드 인 줄 하나 이상 · 그 줄 진짜 클릭 = 새 그리드 호스트 +1
 *     줄 글 = /grid|그리드/i 한 자(낱말 판 없음 · 다른 이름이면 이 자만 바꿈 · 단언 뜻 = «메뉴 줄로 새 그리드가 들어감»)
 * 안 잰 것: 섹션 우클릭 메뉴 · 줄 자리·차례 · 비관리자 판. */
const { test, expect } = require('@playwright/test');
require('./_ng-admin.js');
const { bootApp } = require('./_root-harness.js');
const { frames2 } = require('./_ng-clip-scene.js');

async function setup(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { window.applyZoom?.(100); const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null; });
  await frames2(page);
  return errs;
}
const hosts = (page) => page.evaluate(() => [...document.querySelectorAll('.frame-block')].filter((f) => window.isFrameGridHost?.(f)).length);
const clickSel = async (page, q) => { const r = await page.evaluate((q) => { const e = document.querySelector(q); if (!e || !e.getClientRects().length) return null; const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }, q);
  expect(r, `[전제] 보이는 ${q}`).toBeTruthy(); await page.mouse.click(r.x, r.y); await frames2(page); };

test('RC [대조] 툴바 그리드(새) 단추 = 새 그리드 +1', async ({ page }) => {
  const errs = await setup(page);
  const n0 = await hosts(page);
  await clickSel(page, '#fp-newgrid-btn');
  expect(await hosts(page), '[대조] 툴바로 새 그리드').toBe(n0 + 1);
  expect(errs).toEqual([]);
});
test('R1 Component 드롭다운에 새 그리드 줄 · 누르면 새 그리드 +1', async ({ page }) => {
  const errs = await setup(page);
  const n0 = await hosts(page);
  await clickSel(page, '#fp-component-dropdown .fp-dropdown-trigger');
  const items = await page.evaluate(() => [...document.querySelectorAll('#fp-component-menu .fp-menu-item')].filter((e) => e.getClientRects().length)
    .map((e) => { const b = e.getBoundingClientRect(); return { t: e.textContent.replace(/\s+/g, ' ').trim(), x: b.left + b.width / 2, y: b.top + b.height / 2 }; }));
  expect(items.length, '[전제] 드롭다운 열림(보이는 줄 1+)').toBeGreaterThan(0);
  const hit = items.filter((i) => /grid|그리드/i.test(i.t));
  expect(hit.length, `77행 Component 드롭다운 새 그리드 줄(보이는 ${JSON.stringify(items.map((i) => i.t))})`).toBeGreaterThan(0);
  await page.mouse.click(hit[0].x, hit[0].y); await frames2(page);
  expect(await hosts(page), `77행 «${hit[0].t}» 줄 = 새 그리드 +1`).toBe(n0 + 1);
  expect(errs).toEqual([]);
});
