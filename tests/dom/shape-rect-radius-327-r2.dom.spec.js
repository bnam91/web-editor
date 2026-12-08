/* shape-rect-radius-327-r2.dom.spec.js — 327⑤ 지디 리뷰 1회차(~/.gd-work/reviews/327-5-r1-261202.md) 재현
 *   V1 ① 옛 Offset Path 문서(shape-block 에 data-radius + border-radius + overflow:hidden) — 열기만 = 바이트 같음 · 패널 Corner radius 0(그 값을 새 키로 안 읽음)
 *   V2 ② 종류 바꾸기 — 둥근 사각형 → 원 = radius 키 다 지움 · → 사각형 = 각진 rect(키 0)
 *   V3 ④ 이미지 채움 = 둥근 자름(clip-path round) · 블러 가리기 = 블럭 border-radius 같은 값
 *   V4 ⑤ 숨은 동안 — 선 굵기 바꿈 = 그림 다시(path · inset 바뀜) · 처음 radius 도 path(프레임 크기로)
 *   ③(받는 쪽 정규식 fill/filter url)은 유닛 figma-stroke-border-4-3 B7r2 · ⑥ 단독 HTML = #canvas 고정 px 폭·프레임 px 크기라 고르지 않은 늘임 없음(export-html.js:224 읽음 · 시험 0)
 * 빨강 기대: 바닥 ad40a208c = V1·V2·V3·V4 빨강. */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const W = 300, H = 160;
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAEUlEQVR4nGM4YWODFTEMLQkAZZlQAVIPr1MAAAAASUVORK5CYII=';   // 8×8 빨강(appearance-move-327 과 같은 것)
async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ W, H }) => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    window.addShapeBlock('rectangle');
    const b = [...sec.querySelectorAll('.shape-block')].pop();
    window.updateShapeBlock(b.id, { width: W, height: H, shapeStrokeWidth: 0 });
    window.__rr = b.id; window.deselectAll(); window.selectBlock(b.id); window.showShapeProperties?.(b);
  }, { W, H });
  await page.waitForFunction(() => !!document.querySelector('#panel-right .prop-section[data-sec="appearance"]'));
  return errs;
}
const raf2 = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const inner = (page) => page.evaluate(() => document.getElementById(window.__rr).querySelector('svg.shape-svg').innerHTML);
const rkeys = (page) => page.evaluate(() => Object.fromEntries(Object.entries({ ...document.getElementById(window.__rr).dataset }).filter(([k]) => /radius/i.test(k))));

test('327⑤r2 V1 ① 옛 Offset Path 문서 — 열기만 = 바이트 같음 · 패널 Corner radius 0', async ({ page }) => {
  const errs = await scene(page);
  /* 옛 offset-path.js(bf09978d9 :39)가 섹션에 바로 뜬 도형(posElOf = 블럭 자신)에 써 온 꼴 그대로 */
  /* 잣대 = 저장 바이트(serializeSectionClone — 고름 손잡이 같은 편집 전용 UI 는 안 담김) · 연 뒤 두 rAF(감시·bindBlock 다시 그림 지난 뒤) */
  const ser = () => page.evaluate(() => { const sec = document.getElementById(window.__rr).closest('.section-block'); window.deselectAll?.(); const o = window.serializeSectionClone ? window.serializeSectionClone(sec) : sec.outerHTML; return typeof o === 'string' ? o : o.outerHTML; });
  await page.evaluate(() => { const b = document.getElementById(window.__rr); b.dataset.radius = '12'; b.style.borderRadius = '12px'; b.style.overflow = 'hidden'; });
  const saved = await ser();
  expect(saved, '[전제] 저장본 = 옛 Offset Path 꼴').toContain('data-radius="12"');
  await page.evaluate((html) => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); c.insertAdjacentHTML('beforeend', html); window.rebindAll?.(); }, saved);
  await raf2(page); await raf2(page);
  expect(await ser(), '★열기만 = 저장 바이트 같음(옛 문서 뜻 보존)').toBe(saved);
  await page.evaluate(() => { window.selectBlock(window.__rr); window.showShapeProperties(document.getElementById(window.__rr)); });
  expect(await page.locator('#shape-radius-number').inputValue(), '★옛 Offset Path 값을 새 Corner radius 로 안 읽음').toBe('0');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('327⑤r2 V2 ② 종류 바꾸기 — 원 = radius 키 다 지움 · 다시 사각형 = 각진 rect', async ({ page }) => {
  const errs = await scene(page);
  const base = await inner(page);
  await page.evaluate(() => { window.updateShapeBlock(window.__rr, { shapeRadius: 24 }); window.cornerRadii.writeCorners(document.getElementById(window.__rr).dataset, 'shapeRadius', [24, 0, 24, 0]); window.refreshShapeInnerSVG(document.getElementById(window.__rr)); });
  await raf2(page);
  expect(Object.keys(await rkeys(page)).length, '[전제] 키 있음').toBeGreaterThan(0);
  await page.evaluate(() => window.updateShapeBlock(window.__rr, { shapeType: 'ellipse' }));
  expect(await rkeys(page), '★원 = radius 키 0').toEqual({});
  await page.evaluate(() => window.updateShapeBlock(window.__rr, { shapeType: 'rectangle' })); await raf2(page);
  expect(await rkeys(page)).toEqual({});
  expect(await inner(page), '★다시 사각형 = 옛 rect').toBe(base);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('327⑤r2 V3 ④ 이미지 채움 = 둥근 자름 · 블러 가리기 = 블럭 둥긂', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => window.updateShapeBlock(window.__rr, { shapeRadius: 24 })); await raf2(page);
  await page.evaluate((src) => window._applyShapeImage(document.getElementById(window.__rr), src, 'fill'), PNG);
  await page.waitForFunction(() => !!document.querySelector(`#${window.__rr} > .shape-img-fill`));
  const clip = await page.evaluate(() => getComputedStyle(document.querySelector(`#${window.__rr} > .shape-img-fill`)).clipPath);
  expect(clip, '★이미지 = 둥근 자름').toMatch(/round 24px/);
  await page.evaluate(() => { window._clearShapeImage?.(document.getElementById(window.__rr)); window.updateShapeBlock(window.__rr, { shapeRedact: true }); });
  await raf2(page);
  expect(await page.evaluate(() => getComputedStyle(document.getElementById(window.__rr)).borderTopLeftRadius), '★블러 = 블럭 둥긂(원의 50% 와 같은 길)').toBe('24px');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('327⑤r2 V4 ⑤ 숨은 동안 — 선 굵기 다시 그림 · 처음 radius 도 path(프레임 크기)', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => window.updateShapeBlock(window.__rr, { shapeRadius: 24 })); await raf2(page);
  const shown = await inner(page);
  expect(shown, '[전제] 보일 때 path').toMatch(/^<path /);
  await page.evaluate(() => { document.getElementById(window.__rr).closest('.section-block').style.display = 'none'; window.updateShapeBlock(window.__rr, { shapeStrokeWidth: 4 }); });
  const hid = await inner(page);
  expect(hid, '★숨은 동안도 path').toMatch(/^<path /);
  expect(hid, '★선 굵기 바뀜 = 다시 그림(inset)').not.toBe(shown);
  await page.evaluate(() => { window.updateShapeBlock(window.__rr, { shapeRadius: 0, shapeStrokeWidth: 0 }); window.updateShapeBlock(window.__rr, { shapeRadius: 16 }); });
  expect(await inner(page), '★숨은 동안 처음 radius = path(각진 rect 아님)').toMatch(/^<path /);
  expect(errs, errs.join(' | ')).toEqual([]);
});
