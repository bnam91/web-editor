/* figma-fx-shadow-clip.dom.spec.js — 미카사 110 실 Figma 회송(FIGMA-EXPORT-SHADOW-REFLECTION-SHAPES-01 · 지디 261206) 보내는 쪽
 *   🟥 네모 바깥 그림자가 Figma 에서 안 보임 — 도형 «껍데기» 프레임(frame-block > shape-block)이 JSON 에 자르기 표시 없이 나가
 *      렌더러가 frame_ 를 clipsContent true(블럭 크기)로 지었다. 캔버스는 그 껍데기를 안 자른다(css/editor-blocks.css t13B-01 · t13B-05).
 *   X1 그림자 켠 도형의 껍데기 = clip:false · 그림자 없는 도형 껍데기·사용자 프레임 = clip 키 0
 *   X2 ★다른 블럭 바이트 0 — 그림자 켜기 전·뒤 JSON 에서 그 껍데기 하나만 빼면 글자 그대로 같다
 * 렌더러 쪽(frame_·shape_·vector_ clipsContent false)은 tests/unit/figma-fx-shadow-clip.test.mjs.
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); sec.id = 'sC';
    /* addShapeBlock 은 도형을 frame-block 껍데기 안에 넣고 아무것도 안 돌려준다 — 새로 생긴 .shape-block 을 집고 껍데기는 그 부모 */
    const add = (fn, sel) => { const before = new Set(sec.querySelectorAll('*')); window.deselectAll(); window.selectSection(sec); fn(); return [...sec.querySelectorAll(sel)].find((e) => !before.has(e)); };
    const a = add(() => window.addShapeBlock('rectangle'), '.shape-block'); a.id = 'SH'; a.parentElement.id = 'SHW';
    const b = add(() => window.addShapeBlock('rectangle'), '.shape-block'); b.id = 'SH2'; b.parentElement.id = 'SHW2';
    const f = add(() => window.addFrameBlock(), '.frame-block'); f.id = 'FR';
    window.deselectAll(); window.clearHistory?.();
  });
  await waitZoomSettled(page, await page.evaluate(() => window.currentZoom));
}
const json = (page) => page.evaluate(() => { const j = JSON.parse(JSON.stringify(window.buildFigmaExportJSON(null))); if (j.meta) delete j.meta.exportedAt; return j; });   // 내보낸 시각(ms)은 부를 때마다 다르다 — 지혜맥 첫 판 X2 빨강의 까닭
const find = (v, id) => { if (v == null || typeof v !== 'object') return null; if (v.id === id && typeof v.type === 'string') return v; for (const x of Object.values(v)) { const h = find(x, id); if (h) return h; } return null; };
const drop = (v, id) => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && x.id === id && typeof x.type === 'string' ? '〈뺌〉' : x));
const shadowOn = (page) => page.evaluate(() => { window.setFxShadow(document.getElementById('SH'), { state: 'on', x: 4, y: 4, blur: 8, color: '#000000', op: 40 }, { history: false }); window.deselectAll(); });

test('X1 ★그림자 켠 도형 껍데기 = clip:false · 그림자 없는 껍데기·사용자 프레임 = clip 키 0', async ({ page }) => {
  await scene(page);
  await shadowOn(page);
  expect(await page.evaluate(() => getComputedStyle(document.getElementById('SHW')).overflowY), '[전제] 캔버스는 껍데기를 안 자른다').toBe('visible');
  const j = await json(page);
  const w = find(j, 'SHW'), w2 = find(j, 'SHW2'), fr = find(j, 'FR');
  expect(w?.type, '[전제] 껍데기 = frame 노드').toBe('frame');
  expect(find(w, 'SH')?.effects?.[0]?.type, '[전제] 안쪽 도형 effects = DROP_SHADOW').toBe('DROP_SHADOW');
  expect(w.clip, '★그림자 도형 껍데기가 Figma 에서 자른다(clip 표시 없음)').toBe(false);
  expect(w2 && 'clip' in w2, `그림자 없는 껍데기 = clip 키 0 ${JSON.stringify(w2?.clip)}`).toBe(false);
  expect(fr && 'clip' in fr, `사용자 프레임 = clip 키 0 ${JSON.stringify(fr?.clip)}`).toBe(false);
});

test('X2 [지킴] 다른 블럭 바이트 0 — 그림자 켜기 전·뒤 JSON 에서 그 껍데기 하나만 빼면 같다', async ({ page }) => {
  await scene(page);
  const off = await json(page);
  await shadowOn(page);
  const on = await json(page);
  expect(drop(on, 'SHW'), '★껍데기 밖 JSON 이 바뀌었다').toBe(drop(off, 'SHW'));
});
