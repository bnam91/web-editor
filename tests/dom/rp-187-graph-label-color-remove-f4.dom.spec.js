/* rp-187-graph-label-color-remove-f4 — #187 GRAPH-LABEL-COLOR-REMOVE-NOOP-01 빨(탑 261217 · 고칠 손 pos · 원문 대성 list --full · 0.9.14 옛 꼴 = 미카사 117f3f705 실클릭 · 앱 0 · 바탕 train aece5f46a)
 *   R1 [빨] 그래프 패널에서 라벨 색을 진짜로 고름(#grb-label-hex 타자 → Enter) → 바로 Fill − (#grb-fillsec-remove) 진짜 누름 = labelColor 키 지워짐(기본 색)
 *        지금 = − 가 그린 때 «Already default» 흐림 그대로라 눌러도 안 지워짐(짐작 · 패널 다시 안 그림)
 *   [전제] 타자 뒤 labelColor 키 섬 · 처음엔 키 없음
 *   대조 = graph-fill-remove-default G2(키를 차림으로 넣고 패널 다시 열면 − 됨 · 지금 초) */
const { test, expect } = require('@playwright/test');
const { openBlock } = require('./_c7-scene.js');
const { rpTab } = require('./_comp-tab.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
test('R1 [빨] #187 라벨 색 진짜로 고른 뒤 바로 Fill − = 색 지워짐', async ({ page }) => {
  await openBlock(page, 'addGraphBlock()', 'graph-block'); await rpTab(page, 'design'); await raf(page);
  expect(await page.evaluate(() => window.__ccT?.dataset.labelColor ?? null), '[전제] 새 그래프 = labelColor 키 없음').toBeNull();
  /* 둘째 판(인텔 r1 · locator.click 30s): graph-colorfield C3 손 = 보이는 탭 찾아 화면 자리 누름(locator 손 0) */
  const vis = (id) => page.evaluate((i) => !!document.getElementById(i)?.getClientRects().length, id);
  for (const t of ['design', 'component']) { if (await vis('grb-label-hex')) break; await rpTab(page, t); await raf(page); }
  expect(await vis('grb-label-hex'), '[전제] 라벨 색 hex 칸 보임').toBe(true);
  const h = await page.evaluate(() => { const e = document.getElementById('grb-label-hex'); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); await raf(page);
  await page.mouse.click(h[0], h[1]); await page.keyboard.press('ControlOrMeta+a'); await page.keyboard.type('ff3366'); await page.keyboard.press('Enter'); await raf(page);
  const c0 = await page.evaluate(() => window.__ccT?.dataset.labelColor ?? null);
  expect(c0 && /ff3366|255,\s*51,\s*102/i.test(c0), `[전제] 타자 뒤 labelColor 키 섬(${c0})`).toBe(true);
  const st = await page.evaluate(() => { const b = document.getElementById('grb-fillsec-remove'); return b ? { dis: b.getAttribute('aria-disabled'), title: b.getAttribute('title') } : null; });
  for (const t of ['design', 'component']) { if (await vis('grb-fillsec-remove')) break; await rpTab(page, t); await raf(page); }
  expect(await vis('grb-fillsec-remove'), '[전제] Fill − 보임').toBe(true);
  const m = await page.evaluate(() => { const e = document.getElementById('grb-fillsec-remove'); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); await raf(page);
  await page.mouse.click(m[0], m[1]); await raf(page);
  const c1 = await page.evaluate(() => window.__ccT?.dataset.labelColor ?? null);
  expect(c1, `#187 색 고른 뒤 바로 − = labelColor 지워짐(지금 ${c1} · 누르기 전 − ${JSON.stringify(st)})`).toBeNull();
});
