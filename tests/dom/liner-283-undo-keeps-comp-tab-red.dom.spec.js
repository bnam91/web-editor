/* liner-283-undo-keeps-comp-tab-red — 시트 0.9.15 283 HF09141-UNDO-TAB-RESET-13-01 빨 먼저(갈래 F 빌림 · intel-탑-b-ngopen · 탑-b 261217 · 바탕 train ab71ba258 · 앱 0)
 *   원문: 블럭 13(라이너): Component 탭에서 Bend 뒤 ⌘Z → 탭이 Design 으로 튐(Curve 절이 탭 줄 뒤 덧붙어 mountPanelTabs 가 design 으로 돌림) · 근거 = 코드 읽기(실앱 재현 0)
 *   장면 = liner13-app-reflect-f4 open(addLinerBlock('arc-up') · Component 탭) · Bend(#lnr-curvature) 77 넣기(input·change) → 초점 풂 → ⌘Z = page.keyboard 합성 키(CDP · OS 진짜 키 0)
 *   R1 ⌘Z 뒤 = Bend 값 되돌아옴(전제) · 탭 = Component 그대로
 *   K1 [대조] ⌘Z 없이 Bend 만 = 탭 Component 그대로 · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { openBlock } = require('./_golden0915.js');
const { rpTab } = require('./_comp-tab.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const tab = (page) => page.evaluate(() => document.querySelector('#panel-right .prop-panel-tabs [aria-selected="true"]')?.dataset.rpTab || null);
/* Bend 읽기 = id 로 다시 찾음 — ⌘Z 가 블럭을 다시 그리면 __gT = 떨어진 옛 요소(첫·둘째 판 «안 되돌아옴» 까닭 짐작) */
const bend = (page) => page.evaluate(() => { try { const b = window.__gT && document.getElementById(window.__gT.id); const v = JSON.parse(b?.dataset.liner || '{}').curvature; return v == null ? null : Number(v); } catch (e) { return null; } });

for (const [id, undo] of [['R1', true], ['K1', false]]) {
  test(`${id} 라이너 Component 탭 Bend 77${undo ? ' → ⌘Z(합성)' : ''} = 탭 Component 그대로${undo ? ' · Bend 되돌아옴' : ''}`, async ({ page }) => {
    await openBlock(page, "addLinerBlock('arc-up')", 'text-block'); await rpTab(page, 'component'); await raf(page);
    expect(await tab(page), '[전제] Component 탭').toBe('component');
    const b0 = await bend(page), h0 = await page.evaluate(() => window.getHistoryTip?.()?.pos ?? null);
    await page.evaluate(() => { const e = document.getElementById('lnr-curvature'); e.value = '77'; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); e.blur(); });
    await expect.poll(() => bend(page), '[전제] Bend 77 먹음').toBe(77);
    await raf(page);
    expect(await page.evaluate(() => window.getHistoryTip?.()?.pos ?? null), '[전제] Bend = 이력 +1').toBe(h0 + 1);
    expect(await tab(page), '[전제] Bend 뒤 탭 Component').toBe('component');
    if (undo) {
      await page.evaluate(() => document.activeElement?.blur?.());
      expect(await page.evaluate(() => document.activeElement === document.body), '[전제] 초점 = body(글칸 안 ⌘Z 아님)').toBe(true);
      await page.keyboard.press('Meta+z');   // playwright 합성 키(CDP · OS 진짜 키 0) — 첫 판 document.dispatchEvent 합성 keydown 은 앱 ⌘Z 가 안 받음(Bend 그대로)
      await expect.poll(() => bend(page), `[전제] ⌘Z = Bend 되돌아옴(${b0})`).toBe(b0);
      await raf(page);
    }
    expect(await tab(page), `${id} 탭`).toBe('component');
  });
}
