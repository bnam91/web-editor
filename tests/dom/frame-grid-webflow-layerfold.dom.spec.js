/* frame-grid-webflow-layerfold.dom.spec.js — 12248 ⓔ 그리드 고르면 레이어 칸 목록 자동 펼침(현빈 12248 · 지디 261203 · 대성 브리프 ~/DS-12248-261203.md)
 *   지금: 그리드 호스트 줄은 접힌 채 시작(js/panels/layer-panel-items.js:915-922 _gridFold) — 칸 안 블럭을 고를 때만 펼침(js/panels/layer-panel.js:17 _revealGridAncestors)
 *   E1 칸 사이 틈 클릭(ⓐ 길 = 그리드 고름) → 호스트 레이어 무리 펼침 · 칸 줄 둘 다 그려짐
 *   E2 레이어 호스트 줄 클릭으로 그리드 고름 → 같음
 *   E3 [지킴] 그리드 밖 블럭 고름 → 그리드는 접힌 채(가벼운 레이어 P1.5 ⑵-b 그대로)
 * ⛔고정 대기 0. */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block'));
    window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 1, colGap: 40, cellPad: 20 }); const h = document.getElementById(id);
    // 칸 글은 «고르지 않고» 넣는다 — 칸 안 블럭을 고르면 그 그리드가 «펼친 적 있음»으로 적힌다(layer-panel.js:17 · 첫 빨강 판이 이것으로 전제 실패) · frame-grid-p15-layer-lazy 와 같은 복제 길
    window.deselectAll(); window._activeFrame = null; window.selectSection(c.querySelector('.section-block'));
    window.addTextBlock('body', { content: '그리드 밖 글' }); const tb0 = [...c.querySelectorAll('.text-block')].find((e) => e.textContent.includes('그리드 밖 글')); tb0.id = 'tOut';
    const tf0 = tb0.closest('[data-text-frame]') || tb0; window.deselectAll();
    [0, 1].forEach((ki) => { const tf = tf0.cloneNode(true); tf.removeAttribute('id'); tf.querySelectorAll('[id]').forEach((e) => e.removeAttribute('id'));
      const tb = tf.classList.contains('text-block') ? tf : tf.querySelector('.text-block'); tb.id = `tIn${ki}`; tb.querySelector('[contenteditable], .tb-body')?.replaceChildren(`칸 글 ${ki}`); h.children[ki].appendChild(tf); });
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; window.clearHistory?.();
    window.buildLayerPanel();
    return { host: id, c0: h.children[0].id, c1: h.children[1].id };
  });
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
    Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));
  // 장면 꾸밈 부드러운 스크롤 끊기(44cd9c191 G8 뿌리와 같은 까닭)
  await page.evaluate((hid) => document.getElementById(hid).scrollIntoView({ block: 'center', behavior: 'instant' }), ids.host);
  return { errs, ...ids };
}
const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const fold = (page, s) => page.evaluate((s) => {
  const h = document.getElementById(s.host), g = h._layerGroup;
  return { collapsed: g ? g.classList.contains('collapsed') : null, cells: [s.c0, s.c1].map((i) => !!document.getElementById(i)?._layerItem?.isConnected) };
}, s);

test('E1 칸 사이 틈 클릭 = 그리드 고름 → 레이어 칸 목록 펼침', async ({ page }) => {
  const s = await scene(page);
  expect(await fold(page, s), '[전제] 처음 접힘').toEqual({ collapsed: true, cells: [false, false] });
  const a = await waitStableRect(page, `#${s.c0}`), b = await waitStableRect(page, `#${s.c1}`);
  const p = { x: (a.left + a.width + b.left) / 2, y: a.cy };
  expect(await page.evaluate(({ x, y, id }) => document.elementFromPoint(x, y)?.id === id, { ...p, id: s.host }), '[전제] 틈 = 호스트').toBe(true);
  await page.mouse.click(p.x, p.y); await frames2(page);
  expect(await page.evaluate((id) => document.getElementById(id).classList.contains('selected'), s.host), '[전제] 그리드 고름').toBe(true);
  expect(await fold(page, s)).toEqual({ collapsed: false, cells: [true, true] });
  expect(s.errs).toEqual([]);
});

test('E2 레이어 호스트 줄 클릭 = 그리드 고름 → 칸 목록 펼침', async ({ page }) => {
  const s = await scene(page);
  await page.evaluate((id) => document.getElementById(id)._layerItem.click(), s.host); await frames2(page);
  expect(await page.evaluate((id) => document.getElementById(id).classList.contains('selected'), s.host), '[전제] 그리드 고름').toBe(true);
  expect(await fold(page, s)).toEqual({ collapsed: false, cells: [true, true] });
  expect(s.errs).toEqual([]);
});

test('E3 [지킴] 그리드 밖 블럭 고름 → 그리드는 접힌 채', async ({ page }) => {
  const s = await scene(page);
  await page.evaluate(() => window.selectBlock('tOut')); await frames2(page);
  expect(await page.evaluate(() => document.getElementById('tOut').classList.contains('selected')), '[전제] 밖 글 고름').toBe(true);
  expect(await fold(page, s)).toEqual({ collapsed: true, cells: [false, false] });
  expect(s.errs).toEqual([]);
});
