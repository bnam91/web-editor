/* frame-grid-9470-host-height-137.dom.spec.js — 현빈 13137 · 대성 261208 · 빨강 = 샤샤(13086) · 고침 = 네갭
 *   그리드 호스트에 인라인 height 가 박힌 문서(차림) → 그리드 고르고 아래 변 손잡이(.ss-resize-handle.s) 진짜 끌기 → 선택 테두리(호스트 상자 아래) = 칸들 아래 + 호스트 아래 패딩(±1)
 *   H1 아래로 +60 · H2 위로 −60 — 둘 다 놓은 뒤 선택 테두리와 칸 아래가 어긋나지 않음
 *   고름 = 칸 빈 곳 진짜 클릭(9470 ① 첫 = 그리드) · ⛔고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const host = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 2, colGap: 16, rowGap: 16, cellPad: 8 }); const h = document.getElementById(id);
    h.style.height = '420px';   // 차림: 인라인 height 박힌 문서(옛 저장본 꼴)
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.();
    h.scrollIntoView({ block: 'center', behavior: 'instant' });
    return id;
  });
  await settle(page);
  return { errs, host };
}
const fit = (page, host) => page.evaluate((host) => { const h = document.getElementById(host), r = h.getBoundingClientRect(), k = r.height / h.offsetHeight, pb = parseFloat(getComputedStyle(h).paddingBottom) * k;
  const cb = Math.max(...[...h.children].filter((x) => window.isFrameGridCell(x)).map((x) => x.getBoundingClientRect().bottom));
  return { hostBottom: r.bottom, cellsBottom: cb, pb, gap: r.bottom - (cb + pb), inlineH: h.style.height }; }, host);

for (const [name, dy] of [['H1 아래로 +60', 60], ['H2 위로 −60', -60]]) {
  test(`${name} — 인라인 height 박힌 그리드 아래 손잡이 진짜 끌기 = 선택 테두리 아래 = 칸 아래(+패딩 ±1)`, async ({ page }) => {
    const s = await scene(page);
    expect((await fit(page, s.host)).inlineH, '[전제] 인라인 height 박힘').toBe('420px');
    const cid = await page.evaluate((host) => document.getElementById(host).children[0].id, s.host);
    const r = await waitStableRect(page, `#${cid}`);
    await page.mouse.click(r.cx, r.cy); await frames2(page);   // 첫 = 그리드
    expect(await page.evaluate((h) => document.getElementById(h).classList.contains('selected'), s.host), '[전제] 진짜 클릭 = 그리드 고름').toBe(true);
    const h = await waitStableRect(page, '#ss-handles-overlay .ss-resize-handle.s');
    await page.mouse.move(h.cx, h.cy); await page.mouse.down(); await page.mouse.move(h.cx, h.cy + dy / 2, { steps: 5 }); await page.mouse.move(h.cx, h.cy + dy, { steps: 8 }); await page.mouse.up(); await frames2(page);
    const f = await fit(page, s.host);
    expect(Math.abs(f.gap) <= 1, `${name} 선택 테두리 아래 ${f.hostBottom.toFixed(1)} · 칸 아래+패딩 ${(f.cellsBottom + f.pb).toFixed(1)} · 인라인 ${f.inlineH}`).toBe(true);
    expect(s.errs).toEqual([]);
  });
}
