/* asset-en-off-nb — 에셋 merge 문 이웃 시험 넷의 «깃발 끔 = 옛 한글» 판 모음(f8 가름 261231 · 지디 배정 · s0pos · 앱 0)
 * 까닭: 끔 판을 원래 spec 에 두면 그 spec 의 bootApp 부름이 늘어 dom-bootapp-ceiling-203 래칫(맨 위 33)을 넘음 → 원래 넷은 켬 단언 글자째만 · 끔 판은 여기
 * 원래 자리: 219-off = c6-comp3-rpqa 219 · D11-off = fill-std D11 · 4-off = qa34a-dimmed-rows 4 · C6-off = std128-w1 C6 — 장면·도움 함수 = 그 spec 원문 그대로 옮김
 * 끔 = apply.js FAMILY 다 false(overlay · 앱 파일 손 0) + [전제] FAMILY 다 false */
const fs = require('fs');
const path = require('path');
const { test, expect } = require('@playwright/test');
const { bootApp, ROOT } = require('./_root-harness.js');
const { rpTabFor } = require('./_comp-tab.js');

const offOverlay = () => new Map([['/js/dstd/apply.js', fs.readFileSync(path.join(ROOT, 'js/dstd/apply.js'), 'utf8').replace(/^(export const FAMILY = \{[^}]*\})/m, (m) => m.replace(/: true/g, ': false'))]]);
const allOff = (page) => page.evaluate(() => Object.values(window.dstdApply?.FAMILY || { x: 1 }).every((v) => v === false));

/* ── c6-comp3-rpqa 219 ── */
test('219-off 깃발 끔 — 콜라보 꺼짐 까닭 title = 옛 «콜라보를 켜면…» · 개수 칸 disabled', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page, { overlay: offOverlay() });
  expect(await page.evaluate(() => Object.values(window.dstdApply?.FAMILY || { x: 1 }).every((v) => v === false)), '[전제] FAMILY 다 false').toBe(true);
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.deselectAll?.(); window.selectSection(sec); window.addAssetBlock('logo');
    window.showAssetProperties(sec.querySelector('.asset-block')); });
  await page.waitForSelector('#asset-collab-count-num', { state: 'attached' });
  const off = await page.evaluate(() => { const n = document.getElementById('asset-collab-count-num');
    return { dis: !!n && (n.disabled || n.getAttribute('aria-disabled') === 'true'), title: n ? (n.title || n.closest('.prop-row')?.getAttribute('title') || '') : null }; });
  expect(off.dis, '★꺼짐 = 개수 칸 disabled').toBe(true);
  expect(off.title, '★끔 = 옛 까닭 title «콜라보를 켜면…»').toMatch(/^콜라보를 켜면/);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ── fill-std D11 ── */
async function gradScene(page, opts) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page, opts);   // opts 없음 = undefined = 하네스 옛 길 그대로 · 부름 글 하나(203 래칫)
  const id = await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); const b = window.addGradientBlock(); const el = (b && b.id && document.getElementById(b.id)) || [...document.querySelectorAll('.gradient-block')].pop(); window.selectBlock?.(el.id); window.showGradientProperties(el); window.clearHistory?.(); return el.id; });
  await page.waitForSelector('#panel-right .prop-section[data-sec="fill"] [data-part="fill"]', { state: 'attached' });
  return { errs, id };
}
test('D11-off 깃발 끔 — 탭 방출 100° → 툴팁 = 옛 «좌→우…100°»', async ({ page }) => {
  const { errs } = await gradScene(page, { overlay: offOverlay() });
  expect(await page.evaluate(() => Object.values(window.dstdApply?.FAMILY || { x: 1 }).every((v) => v === false)), '[전제] FAMILY 다 false').toBe(true);
  await page.evaluate(() => { const i = document.getElementById('grad-fill-color'); const detail = { type: 'linear', angle: 100, stops: [{ color: '#ff0000', offset: 0, opacity: 1 }, { color: '#0000ff', offset: 1, opacity: 0.5 }], commit: true };
    i.dispatchEvent(new CustomEvent('goya-cp:gradient', { bubbles: true, detail })); i.dispatchEvent(new CustomEvent('goya-cp:gradient-commit', { bubbles: true, detail })); });
  const tip = await page.evaluate(() => document.getElementById('grad-fill-color')?.closest('.prop-color-swatch')?.title || '');
  expect(tip, '★끔 = 옛 방향 이름 + 탭 각도').toMatch(/좌→우.*100°/);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ── qa34a-dimmed-rows 4 ── */
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
async function qScene(page, add, cls, opts) {
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page, opts);   // opts 없음 = undefined = 하네스 옛 길 그대로 · 부름 글 하나(203 래칫)
  await page.evaluate(async ([add, cls]) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = [...c.querySelectorAll('.section-block')].pop(); window.selectSection(sec);
    await (0, eval)(add);
    const b = [...sec.querySelectorAll('.' + cls)].pop(); b.id = 'qa34aB'; window.deselectAll?.();
  }, [add, cls]);
  return errs;
}
const realClickBlock = async (page, cls) => {   // 블럭 한가운데 진짜 마우스 누름 → 패널이 열림
  const box = await page.evaluate((cls) => { const e = document.getElementById('qa34aB'); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, cls);
  await page.mouse.click(box.x, box.y);
};
const panelStill = (page) => expect.poll(async () => {
  const a = await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => r(document.getElementById('panel-right').innerHTML))));
  const b = await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(document.getElementById('panel-right').innerHTML)))));
  return a === b && a.length > 0;
}, { timeout: 30000 }).toBe(true);
test('4-off 깃발 끔 — 그림 든 에셋 Image 줄 hex 칸 title(칸·감싸개) = 옛 «그림 칠은 색 값이 없어요» · readonly · aria-disabled', async ({ page }) => {
  const errs = await qScene(page, "addAssetBlock('standard')", 'asset-block', { overlay: offOverlay() });
  expect(await allOff(page), '[전제] FAMILY 다 false').toBe(true);
  await page.evaluate((png) => { window.pushHistory('자리'); window.setAssetImageFromSrc(document.getElementById('qa34aB'), png); window.pushHistory('그림'); }, PNG);
  await realClickBlock(page, 'asset-block'); await panelStill(page);
  await rpTabFor(page, '#asset-img-hex', 'design'); await panelStill(page);
  const WHY = '그림 칠은 색 값이 없어요';
  const r = await page.evaluate(() => { const h = document.getElementById('asset-img-hex'); return h && { v: h.value, ro: h.readOnly, aria: h.getAttribute('aria-disabled'), t: h.title, wT: h.closest('.prop-color-field')?.title }; });
  expect(r, '#asset-img-hex 없음').toBeTruthy();
  expect([r.v, r.ro, r.aria, r.t, r.wT], '칸 값 · readonly · aria-disabled · 칸 title · 감싸개 title').toEqual(['Image', true, 'true', WHY, WHY]);
  expect(errs).toEqual([]);
});

/* ── std128-w1 C6 ── */
async function wScene(page, add, opts) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page, opts);   // opts 없음 = undefined = 하네스 옛 길 그대로 · 부름 글 하나(203 래칫)
  await page.evaluate(async (add) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll?.(); window.selectSection?.(sec);
    await (0, eval)(`(async () => { ${add} })()`);   // 간접 eval = 전역 «스크립트»라 맨 위 await 가 SyntaxError(C9·C11 이 잰 적 없던 까닭 · srv 261127) ⇒ async 함수로 싸서 부름
  }, add);
  return errs;
}
const secLook = (page, sel, ids = []) => page.evaluate(([sel, ids]) => {
  const s = document.querySelector(sel);
  return s && { range: s.querySelectorAll('input[type=range]').length, hint: s.querySelectorAll('.prop-hint').length,
    slot: ids.filter((id) => !!document.getElementById(id)?.closest('[data-part="layout"]') && !!document.getElementById(id + '-scrub')) };
}, [sel, ids]);
test('C6-off 깃발 끔 — IconCircle content prop-hint 0 · 올리기 단추 title = 옛 «…드래그»', async ({ page }) => {
  const errs = await wScene(page, 'window.addIconCircleBlock()', { overlay: offOverlay() });
  expect(await allOff(page), '[전제] FAMILY 다 false').toBe(true);
  await expect(page.locator('#icb-kid-add-kind')).toHaveCount(1);
  expect((await secLook(page, '.prop-section[data-sec="content"]')).hint, '★content hint 0').toBe(0);
  expect(await page.locator('#icb-upload-btn').getAttribute('title'), '★끔 안내 = 옛 한글 title').toContain('드래그');
  expect(errs, errs.join(' | ')).toEqual([]);
});
