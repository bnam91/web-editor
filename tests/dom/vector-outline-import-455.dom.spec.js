/* vector-outline-import-455.dom.spec.js — VECTOR-OUTLINE-IMPORT-REACH-01(시트 455 · 지디 261206 벡터 외곽선 리뷰 should-fix ①)
 * 증상: 가져온 SVG(파일·끌어놓기·붙여넣기 → window.addVectorFromSvgText)가 단색 한 경로면 svgToPenData 가 펜 벡터(penStroke none)로 바꿔
 *   prop-vector outlineMode=false → Stroke 절 0 = 사람이 가장 많이 타는 길에서 외곽선을 못 넣음(433 시험은 addVectorBlock 만 탐).
 * 칸
 *   I1 ★가져온 칠만 SVG = [전제] 펜 벡터(penNodes · penStroke none) · Stroke 절 + 머리 ＋
 *   I2 ★＋ = 키 둘 · 렌더 stroke · 저장 · 다시 열기 뒤 그대로
 *   I3 [지킴] 펜으로 그린(선 있는) 벡터 = 옛 Stroke 편집(굵기 칸 vb-stroke-w-num · ＋ 없음)
 * 길 = 진짜 클릭(벡터 고르기 · ＋) · 장면 준비만 evaluate. ⛔고정 대기 0. */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');

const FILL_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M2 2h20v20H2z" fill="#000000"/></svg>';   // 칠만 · 한 경로 = P5 펜 바꿈 꼴

async function scene(page, make) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(() => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); return window.addSection(); });
  await page.evaluate(make);
  await waitZoomSettled(page, await page.evaluate(() => window.currentZoom));
  return errs;
}
const importFill = (svg) => () => { const s = document.querySelector('#canvas .section-block'); s.id = 'sV'; window.deselectAll(); window.selectSection(s);
  const b = window.addVectorFromSvgText(svg, 'SVG'); b.id = 'V'; window.deselectAll(); window.clearHistory?.(); };
async function pick(page) {
  const r = await page.evaluate(() => { const e = document.getElementById('V'); e.scrollIntoView({ block: 'center', behavior: 'instant' }); const b = e.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; });
  await page.mouse.click(r[0], r[1]);
  await expect.poll(() => page.evaluate(() => !!document.getElementById('vb-w')), '[전제] 벡터 패널').toBe(true);
}
const vstate = (page) => page.evaluate(() => { const b = document.getElementById('V'), svg = b?.querySelector('.vb-inner svg');
  const stroked = !!svg && [...svg.querySelectorAll('path,rect,circle,ellipse,polygon,polyline,line')].some((e) => !e.closest('mask,clipPath,defs') && getComputedStyle(e).stroke !== 'none');
  return { pen: !!b?.dataset.penNodes, penStroke: b?.dataset.penStroke ?? null, key: b?.dataset.vbOutline ?? null, w: b?.dataset.vbOutlineW ?? null, stroked }; });
const savedV = (page) => page.evaluate(() => { const d = JSON.parse(window.serializeProject()), p = d.pages.find((x) => x.id === d.currentPageId) || d.pages[0];
  const t = document.createElement('template'); t.innerHTML = p.canvas; const v = t.content.getElementById('V'); return v ? v.outerHTML : null; });

test('I1 ★가져온 칠만 SVG(펜 벡터로 바뀜) — Stroke 절 + 머리 ＋', async ({ page }) => {
  const errs = await scene(page, importFill(FILL_SVG));
  expect((({ pen, penStroke }) => ({ pen, penStroke }))(await vstate(page)), '[전제] 가져오기 = 펜 벡터 · 선 없음').toEqual({ pen: true, penStroke: 'none' });
  await pick(page);
  await expect(page.locator('#panel-right .prop-section[data-sec="stroke"] #vb-stroke-on'), '★가져온 칠만 벡터에도 Stroke ＋').toHaveCount(1, { timeout: 3000 });
  expect(errs).toEqual([]);
});

test('I2 ★가져온 칠만 SVG — ＋ = 키 둘 · 렌더 stroke · 저장 · 다시 열기 그대로', async ({ page }) => {
  const errs = await scene(page, importFill(FILL_SVG));
  await pick(page);
  await expect(page.locator('#vb-stroke-on'), '★Stroke ＋ 단추 있음').toHaveCount(1, { timeout: 3000 });
  await page.locator('label:has(#vb-stroke-on)').click();
  const on = await vstate(page);
  expect({ key: !!on.key, w: Number(on.w) > 0, stroked: on.stroked }, '★＋ = 두 키 · 렌더 모양에 stroke').toEqual({ key: true, w: true, stroked: true });
  expect(await savedV(page), '★저장본에 두 키').toMatch(/data-vb-outline-w="[^"]+"/);
  await page.evaluate(() => { const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; window.applyProjectData(d); window.clearHistory?.(); });
  await waitZoomSettled(page, await page.evaluate(() => window.currentZoom));
  const re = await vstate(page);
  expect({ pen: re.pen, key: re.key, w: re.w, stroked: re.stroked }, '★다시 열기 = 펜 그대로 · 외곽선 그대로').toEqual({ pen: true, key: on.key, w: on.w, stroked: true });
  expect(errs).toEqual([]);
});

test('I3 [지킴] 펜으로 그린(선 있는) 벡터 = 옛 Stroke 편집(굵기 칸 · ＋ 없음)', async ({ page }) => {
  const errs = await scene(page, () => { const s = document.querySelector('#canvas .section-block'); window.deselectAll(); window.selectSection(s);
    const b = window.addVectorBlock('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"></svg>', { w: 40, h: 40 }); b.id = 'V';
    Object.assign(b.dataset, { penNodes: JSON.stringify([{ x: 4, y: 4 }, { x: 36, y: 36 }]), penClosed: '0', strokeWidth: '3' }); window.rebuildPenSvg(b); window.renderVector(b);
    window.deselectAll(); window.clearHistory?.(); });
  await pick(page);
  expect(await page.evaluate(() => ({ w: !!document.getElementById('vb-stroke-w-num'), plus: !!document.getElementById('vb-stroke-on') })), '[지킴] 펜 선 = 굵기 칸 · ＋ 없음').toEqual({ w: true, plus: false });
  expect(errs).toEqual([]);
});
