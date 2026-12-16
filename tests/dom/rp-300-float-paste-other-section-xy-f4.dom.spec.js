/* rp-300-float-paste-other-section-xy-f4 — #300 T5-15628-14 빨(범위 막음 줄 · 탑 261217 · 바탕 train b42d2846b · 앱 0 · 고칠 손 f9)
 *   원문(현빈 15628-14): «ab_44q60_if7onvk 복사해 ★다른 섹션에 붙여넣으면 ★x,y값 유지가 안 됨»
 *   장면 = 섹션 둘(sA·sB) · sA 에 에셋(standard) → 떠 있게(OverlayFloat.enterFloat · 자유 배치 절대) → 패널 Position X 230 · Y 170(앱 칸 · 섹션 안 상대)
 *   복사·붙이기 = 앱 안 길(window.copySelected · window.pasteClipboard = 메뉴와 같은 몸 · 진짜 ⌘C 0 · 시스템 클립보드 0)
 *   R1 [빨] sB 고른 채 붙이기 = 새 블럭 sB 안 · 떠 있음 · 섹션 안 x,y(style.left/top 과 그려진 자리) = 원본 230,170
 *   ⓘ 같은 섹션 붙이기(섹션 고름 · 원본 고른 그대로 둘 다) = 지금 «보이는 화면 가운데»(editor.js 오버레이 갈래 _viewportCenterInContainerLocal · C3) → 이 장면 0,0 · 원문은 다른 섹션만 말함 → 같은 섹션 뜻 = 지디 판(단언 0)
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const X0 = 230, Y0 = 170;

async function scene(page) {
  await page.setViewportSize({ width: 1600, height: 1300 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const a = [...c.querySelectorAll('.section-block')].pop(); a.id = 'sA';
    await window.addSection(); const b = [...c.querySelectorAll('.section-block')].pop(); b.id = 'sB';
    window.applyZoom?.(50);
    window.deselectAll(); window.selectSection(a); window._activeFrame = null;
    const before = new Set(document.querySelectorAll('.asset-block')); window.addAssetBlock('standard');
    const ab = [...document.querySelectorAll('.asset-block')].find((q) => !before.has(q)); ab.id = 'AB';
    window.OverlayFloat.enterFloat(window.OverlayFloat.posElOf(ab) || ab);
    window.deselectAll(); window.clearHistory?.();
  });
  await waitZoomSettled(page, 50);
  return errs;
}
/** 떠 있는 에셋 하나의 자리 — 섹션 안 상대(style 과 그려진 자리 · 배율 나눔) */
const info = (page, el) => page.evaluate((el) => {
  const p = window.OverlayFloat.posElOf(el) || el, s = p.closest('.section-block'), z = p.offsetWidth ? p.getBoundingClientRect().width / p.offsetWidth : 1;
  const r = p.getBoundingClientRect(), sr = s.getBoundingClientRect();
  return { sec: s.id, ov: p.dataset.overlayBlock ?? null, left: p.style.left, top: p.style.top, vx: Math.round((r.left - sr.left) / z), vy: Math.round((r.top - sr.top) / z) };
}, el);
async function pickAB(page) {
  await page.evaluate(() => document.getElementById('AB').scrollIntoView({ block: 'center' })); await raf(page);
  /* 고름 = _c7-scene clickEl 꼴(그 요소에 누름 사건 직접 · 겹침에 안 흔들림) — 1판: 화면 점 클릭이 위 여백(gap)을 맞힘 */
  await page.evaluate(() => { const el = document.getElementById('AB'), b = el.getBoundingClientRect();
    const o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: b.left + b.width / 2, clientY: b.top + b.height / 2 };
    el.dispatchEvent(new MouseEvent('mousedown', o)); el.dispatchEvent(new MouseEvent('mouseup', o)); el.dispatchEvent(new MouseEvent('click', o)); });
  await raf(page);
  await expect(page.locator('#panel-right .prop-section[data-sec="position"] input[id$="-x-number"]').first(), '[전제] 떠 있는 에셋 Position X 칸').toBeVisible();
}
async function setXY(page) {
  for (const [a, v] of [['x', X0], ['y', Y0]]) {
    const i = page.locator(`#panel-right .prop-section[data-sec="position"] input[id$="-${a}-number"]`).first();
    await i.fill(String(v)); await i.press('Enter');
  }
  await raf(page);
}
async function copyPasteTo(page, secId) {   // secId = null → 원본 고른 그대로 붙임
  const abH = await page.evaluateHandle(() => document.getElementById('AB'));
  const a = await info(page, abH);
  expect([a.sec, a.ov, a.left, a.top], `[전제] 원본 sA · 떠 있음 · X ${X0} Y ${Y0}(${JSON.stringify(a)})`).toEqual(['sA', 'true', X0 + 'px', Y0 + 'px']);
  await page.evaluate(() => window.copySelected());
  const n0 = await page.evaluate(() => document.querySelectorAll('.asset-block').length);
  if (secId) await page.evaluate((id) => { window.deselectAll(); window.selectSection(document.getElementById(id)); }, secId);
  await page.evaluate(() => window.pasteClipboard());
  await page.waitForFunction((n0) => document.querySelectorAll('.asset-block').length > n0, n0, { timeout: 3000 });
  await raf(page);
  const nw = await page.evaluateHandle(() => [...document.querySelectorAll('.asset-block')].find((q) => q.id !== 'AB' && q.closest('.section-block')));
  return { a, b: await info(page, nw) };
}
test('R1 [빨] #300 떠 있는 에셋 복사 → 다른 섹션(sB) 고른 채 붙이기 = sB 안 · 떠 있음 · x,y 원본 그대로', async ({ page }) => {
  const errs = await scene(page);
  await pickAB(page); await setXY(page);
  const { a, b } = await copyPasteTo(page, 'sB');
  expect([b.sec, b.ov], `[전제] 새 블럭 sB · 떠 있음(${JSON.stringify(b)})`).toEqual(['sB', 'true']);
  expect([b.left, b.top, b.vx, b.vy], `#300 다른 섹션 붙이기 x,y 유지(원본 ${JSON.stringify(a)} · 지금 ${JSON.stringify(b)})`).toEqual([a.left, a.top, a.vx, a.vy]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
