/* rp-199-ctx-menu-no-block-tpl-f4 — #199 T1-15360-5-2 빨(범위 T 게이트 · 탑 261217 · 실앱 intel-미카사3 ◑ scope-train-7 s199b·s199c · 바탕 train b42d2846b · 앱 0 · 고칠 손 f7)
 *   원문: 새 그리드·프레임 «블록 템플릿으로 저장» 줄 뺌(옛 «컴포넌트로 저장» 남김) — 패널 쪽은 77d48eb8e 로 됨 · 우클릭 메뉴 #bcm-save-template 은 그대로 보임(block-factory.js openMenu · index.html:1884)
 *   R28 · RG [빨] 28 프레임 · 새 그리드 호스트(addFrameGrid) 우클릭 메뉴 = «블록 템플릿으로 저장» 안 보임 · 메뉴는 뜸
 *   K [대조] 04 글 · 14 에셋 우클릭 메뉴 = 저장 항목 보임(줄 뺌은 새 그리드·프레임만)
 *   메뉴 열기 = window._openBlockContextMenu(frame-grid-p2a L14 와 같은 문) · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');   // addFrameGrid = 관리자 입구(13579 · frame-grid-p2a 와 같은 차림 · 안 켜면 null)
async function scene(page) {   // 블럭 = _c7-scene runState 꼴(addSection → 그 섹션 고름(frame-grid-p2a 꼴 · 안 고르면 addFrameGrid 0) → add · 문서 전체에서 새것) · 걸음마다 이름 달고 실패
  await page.setViewportSize({ width: 1500, height: 1300 });
  const errs = await bootApp(page);
  for (const [add, cls, id] of [["addTextBlock('body')", 'text-block', 'T4'], ["addAssetBlock('standard')", 'asset-block', 'A14'],
    ['addFrameBlock()', 'frame-block', 'F28'], ['addFrameGrid({ cols: 2, rows: 1 })', 'frame-block', 'NG']]) {
    await page.evaluate(async () => { window.deselectAll?.(); window._activeFrame = null; await window.addSection(); const ss = document.querySelectorAll('#canvas .section-block'); window.selectSection(ss[ss.length - 1]); window._activeFrame = null; window.__f4Before = new Set(document.querySelectorAll('*')); });
    await page.evaluate((a) => { window.__f4Ret = (0, eval)('window.' + a); }, add);
    await page.waitForFunction((cls) => [...document.querySelectorAll('.' + cls)].some((e) => !window.__f4Before.has(e)), cls, { timeout: 10000 })
      .catch(() => { throw new Error(`[장면] ${id} = ${add} 뒤 새 .${cls} 0`); });
    await page.evaluate(([cls, id]) => {   // 새것 중 가장 바깥(그리드 = 호스트 · 칸 프레임 말고)
      const fresh = [...document.querySelectorAll('.' + cls)].filter((e) => !window.__f4Before.has(e) && !e.matches('[data-text-frame]'));
      const host = (typeof window.__f4Ret === 'string' && document.getElementById(window.__f4Ret)) || fresh.find((e) => !fresh.some((o) => o !== e && o.contains(e)));
      host.id = id; }, [cls, id]);
  }
  await page.evaluate(() => { window.rebindAll?.(); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; window.clearHistory?.(); });
  return errs;
}
const menuFor = (page, id) => page.evaluate((id) => {
  const el = document.getElementById(id), b = el.getBoundingClientRect();
  window._openBlockContextMenu({ preventDefault() {}, stopPropagation() {}, clientX: b.left + 5, clientY: b.top + 5, target: el }, el);
  const m = document.getElementById('block-context-menu'), it = document.getElementById('bcm-save-template');
  const r = { open: m?.style.display === 'block', save: !!it && getComputedStyle(it).display !== 'none', text: it?.textContent.trim() || null };
  window.hideBlockContextMenu?.(); if (m) m.style.display = 'none';
  return r;
}, id);
for (const [nm, id] of [['R28 28 프레임', 'F28'], ['RG 새 그리드 호스트', 'NG']]) {
  test(`${nm} [빨] #199 우클릭 메뉴 = «블록 템플릿으로 저장» 안 보임`, async ({ page }) => {
    const errs = await scene(page);
    const r = await menuFor(page, id);
    expect(r.open, `[전제] ${id} 우클릭 메뉴 뜸`).toBe(true);
    expect(r.save, `#199 ${id} 메뉴 «${r.text}» 보임(새 그리드·프레임 = 줄 뺌)`).toBe(false);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
test('K [대조] 04 글 · 14 에셋 우클릭 메뉴 = «블록 템플릿으로 저장» 보임', async ({ page }) => {
  const errs = await scene(page);
  for (const id of ['T4', 'A14']) { const r = await menuFor(page, id); expect([r.open, r.save, r.text], `[대조] ${id}`).toEqual([true, true, 'Save as block template']); /* ★낱말 갈음(#424 BCM1 · 89c151baa) */ }
  expect(errs, errs.join(' | ')).toEqual([]);
});
