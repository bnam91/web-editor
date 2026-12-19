/* table-applywidth-parent-19-f3 — 갈래 F #19 TABLE-REVIEW1-APPLYWIDTH-PARENT-01(탑 261217 · 빨 손 f3 · 고칠 손 = 다른 손 · 앱 0 · 바탕 train aece5f46a)
 *   «표 applyWidth 가 부모 clientWidth 를 자로 씀 — 프레임 안·좁은 부모에서 표 너비가 부모…» (js/table-handles.js applyWidth: full = parentElement.clientWidth = 안쪽 여백 포함)
 *   W1 [빨] 부모 좌우 안쪽 여백 40 · 표 오른 변 손잡이(data-tbl-resize-dir=e) 진짜 끌기 = 부모 안쪽 끝 + 30(모델 px · 여백 40 안) → 표 오른 끝 ≤ 부모 안쪽 끝(넘침 0 · 폭 키 data-table-w 안 박힘 = 100%)
 *   WC [대조] 같은 장면에서 왼쪽으로 60 끌기 = 폭 줄어듦(손잡이 길·셈 산 것) — 지금 초
 *   손 = 화면 마우스 · 고정 대기 0(rAF 두 번)
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const PAD = 40, OVER = 30;
async function scene(page) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    window.addTableBlock({ headers: ['A', 'B', 'C'], rows: [['1', '2', '3'], ['4', '5', '6']] }); const t = [...c.querySelectorAll('.table-block')].pop(); t.id = 'tW'; window.deselectAll(); }, null);
  await page.evaluate((PAD) => { const P = document.getElementById('tW').parentElement; P.style.paddingLeft = PAD + 'px'; P.style.paddingRight = PAD + 'px'; document.getElementById('tW').scrollIntoView({ block: 'center' }); }, PAD);
  await f2(page);
  const td = await page.evaluate(() => { const r = document.querySelector('#tW tbody td').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await page.mouse.click(td[0], td[1]); await f2(page);
  await page.waitForFunction(() => !!document.querySelector('#ss-handles-overlay [data-tbl-resize-dir="e"]'));
  await f2(page);
  return errs;
}
const geo = (page) => page.evaluate(() => { const t = document.getElementById('tW'), P = t.parentElement, cs = getComputedStyle(P), pr = P.getBoundingClientRect(), tr = t.getBoundingClientRect(), k = tr.width / (t.offsetWidth || tr.width);
  return { k, tRight: tr.right, tW: tr.width, contentRight: pr.right - (parseFloat(cs.paddingRight) || 0) * k - (parseFloat(cs.borderRightWidth) || 0) * k, padR: parseFloat(cs.paddingRight) || 0, key: t.dataset.tableW ?? null, parentCls: P.className }; });
async function dragE(page, dxModel) {
  const g = await geo(page);
  const h = await page.evaluate(() => { const r = document.querySelector('#ss-handles-overlay [data-tbl-resize-dir="e"]').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  const dx = dxModel * g.k;
  await page.mouse.move(h[0], h[1]); await page.mouse.down();
  for (let i = 1; i <= 6; i++) await page.mouse.move(h[0] + (dx * i) / 6, h[1]);
  await page.mouse.up(); await f2(page);
}
test('W1 [빨] #19 좁은 부모(안쪽 여백 40) · 오른 변 끌기 = 부모 안쪽 끝 넘지 않음', async ({ page }) => {
  const errs = await scene(page);
  const g0 = await geo(page);
  expect({ pad: g0.padR, full: Math.abs(g0.tRight - g0.contentRight) <= 1 }, `[전제] 부모 안쪽 여백 ${PAD} · 표 = 안쪽 끝까지(100%) (${JSON.stringify(g0)})`).toEqual({ pad: PAD, full: true });
  await dragE(page, OVER);
  const g1 = await geo(page);
  const over = Math.round((g1.tRight - g1.contentRight) / g1.k);
  expect({ inside: over <= 1, key: g1.key }, `#19 W1 끌기 뒤 표 오른 끝 − 부모 안쪽 끝 = ${over}(모델 px) · 폭 키 (${JSON.stringify(g1)})`).toEqual({ inside: true, key: null });
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('WC [대조] 같은 장면 왼쪽으로 60 끌기 = 폭 줄어듦', async ({ page }) => {
  const errs = await scene(page);
  const g0 = await geo(page);
  await dragE(page, -60);
  const g1 = await geo(page);
  expect(Math.round((g0.tW - g1.tW) / g1.k), `[대조] 줄어든 폭(모델 px) (${JSON.stringify({ g0, g1 })})`).toBeGreaterThanOrEqual(50);
  expect(errs, errs.join(' | ')).toEqual([]);
});
