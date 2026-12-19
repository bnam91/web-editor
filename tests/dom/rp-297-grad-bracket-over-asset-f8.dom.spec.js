/* rp-297-grad-bracket-over-asset-f8 — #297 T5-15628-11(대성 UNOWNED · 쥔 손 0 · 탑 261219 · 시험 손 f8 · 고칠 손 따로 · 바탕 train 8ae7cf1a0)
 *   원문: grad_44q60_vwtzjl0 를 에셋 ab_44q60_7uen3yb·zr8l1h3 위로 ⌘] 로 레이어 위로 보낼 수 없나? 그라디언트블럭은 애초에 «레이어 순서가…»(허브 사본 잘림)
 *   지금: gradient-select.js t3-05 gradientLayerOrder = 섹션 직속 형제(.section-inner · .gradient-block) 사이만 · ⛔떠 있는 것(z 80) 위로는 «처방 밖»
 *   F1 흐름 에셋 · F2 떠 있는 에셋(enterFloat) — 섹션 덮는 그라데이션 고름 → ⌘] 진짜 키 → 에셋 가운데 점 맨 위 = 그라데이션
 *   ★ ⌘[ 뒤 맨 위 = 에셋 · ★ ⌘] 뒤 = 그라데이션 · ⌘Z 한 번 = 다시 에셋 · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
test.use({ viewport: { width: 1440, height: 1000 } });
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function scene(page, float) {
  const errs = await bootApp(page);
  const ok = await page.evaluate(async (float) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    window.applyZoom?.(100);
    const sec = await window.addSection(); sec.id = 's297';
    window.deselectAll(); window._activeFrame = null; window.selectSection(sec);
    const b0 = new Set(c.querySelectorAll('.asset-block')); window.addAssetBlock();
    const A = [...c.querySelectorAll('.asset-block')].find((e) => !b0.has(e)); if (!A) return { fail: 'asset 없음' }; A.id = 'A297';
    if (float) { const P = window.OverlayFloat.posElOf(A) || A; window.OverlayFloat.enterFloat(P); }
    window.deselectAll(); window.selectSection(sec);
    const g = window.addGradientBlock({ x: 0, y: 0, width: sec.offsetWidth, height: sec.offsetHeight }); if (!g) return { fail: 'gradient 없음' }; g.id = 'G297';
    window.deselectAll(); window.clearHistory?.(); sec.scrollIntoView({ block: 'start' });
    return { float: !!A.closest('[data-overlay-block="true"]') };
  }, float);
  expect(ok, '[전제] 차림').toEqual({ float });
  await raf(page);
  return errs;
}
/* 판정 점 = 그라데이션·에셋 두 rect 겹친 곳 가운데(뜻 바뀜 까닭 · 탑 261220 · s0pos 탐침: F2 떠 있는 에셋 = 211–922 로 섹션(그라데이션 44–302)보다 큼
 *   → 옛 점 «에셋 가운데 y566» 은 그라데이션 밖이라 ⌘] 뒤 층이 맞아도(z79 > z78) 'asset' — 겹친 곳이면 두 블럭이 다 있는 점이라 «맨 위 = 누구» 뜻 그대로) */
const probePt = (page) => page.evaluate(() => { const a = document.getElementById('A297').getBoundingClientRect(), g = document.getElementById('G297').getBoundingClientRect();
  const l = Math.max(a.left, g.left), r = Math.min(a.right, g.right), t = Math.max(a.top, g.top), b = Math.min(a.bottom, g.bottom);
  return { x: (l + r) / 2, y: (t + b) / 2, both: r - l >= 2 && b - t >= 2 }; });
const topAt = (page) => page.evaluate(() => { const a = document.getElementById('A297').getBoundingClientRect(), g = document.getElementById('G297').getBoundingClientRect();
  const h = document.elementFromPoint((Math.max(a.left, g.left) + Math.min(a.right, g.right)) / 2, (Math.max(a.top, g.top) + Math.min(a.bottom, g.bottom)) / 2);
  return h?.closest('#G297') ? 'grad' : h?.closest('#A297') ? 'asset' : (h?.className || h?.tagName || 'none').toString().slice(0, 40); });

for (const [name, float] of [['F1 흐름 에셋', false], ['F2 떠 있는 에셋', true]]) {
  test(`${name} ★#297 그라데이션 고름 → ⌘] = 에셋 위 · ⌘Z = 되돌림`, async ({ page }) => {
    const errs = await scene(page, float);
    await page.evaluate(() => { window._selectGradient?.(document.getElementById('G297')); document.activeElement?.blur?.(); });
    await raf(page);
    expect(await page.evaluate(() => document.getElementById('G297').classList.contains('selected')), '[전제] 그라데이션 골라짐').toBe(true);
    expect((await probePt(page)).both, '[전제] 판정 점 = 그라데이션·에셋 둘 다 안(두 rect 겹친 곳)').toBe(true);
    /* 원문 꼴 = 그라데이션이 에셋 «아래»에서 시작 — 앱 길(⌘[ 진짜 키 · 많아야 셋)로 내림(손 DOM 옮김은 첫 판에서 맨 위 그대로 = 다른 층 규칙) */
    for (let k = 0; k < 3 && (await topAt(page)) !== 'asset'; k++) { await page.keyboard.press('Meta+BracketLeft'); await raf(page); }
    /* 탐침(261219 · train 8ae7cf1a0): ⌘[ 은 DOM 에서 그라데이션을 .section-inner 앞으로 옮기지만 그라데이션 = absolute·z 2 · 본문·에셋 사슬 = z auto(static/relative)
     *   ⇒ 흐름 에셋 위에 늘 그려짐 = ⌘[·⌘] 보이는 순서 무변(원문 «레이어 순서가 안 바뀌나?») → 흐름(F1)은 이 줄이 ★빨 · 떠 있음(F2)은 아래 ⌘] 줄이 ★빨 */
    expect(await topAt(page), `★#297 ${name} ⌘[ 뒤 맨 위 = 에셋(그라데이션이 에셋 아래로 갈 수 있음)`).toBe('asset');
    await page.evaluate(() => window.clearHistory?.());
    await page.keyboard.press('Meta+BracketRight'); await raf(page);
    expect(await topAt(page), `★#297 ${name} ⌘] 뒤 맨 위 = 그라데이션`).toBe('grad');
    await page.keyboard.press('Meta+z'); await raf(page);
    expect(await topAt(page), '[지킴] ⌘Z 한 번 = 다시 에셋 위').toBe('asset');
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
