/* rp-243-imgbg-api-f5.dom.spec.js — #243 덧 빨(지디 · 탑 261216 · f5 시험 손 · 고칠 손 s0fill · 바탕 = s0fill tp/0915-t243-s0fill 0a1db93d4 · 앱 0)
 *   imgBg = API(렌더러 window.updateCanvasBlock · updateComparisonBlock) 명부에도: 써서 넣으면 dataset.imgBg + 그림 칸 뒤 색 · 읽기 = 다음 호출 before / applied 에 imgBg
 *   읽기 둘째 길 = window.getCanvasState(섹션) 전문에 그 블럭 imgBg(s0fill 명부 덧 · 탑 261216) · [전제] 그 블럭 id 가 상태에 있음
 *   [대조] 옆 칸 명부(카드 textBg · 비교표 radius) = 지금도 applied 에 있음(초) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function scene(page, make, cls) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  const id = await page.evaluate(async ([make, cls]) => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    const pre = new Set(sec.querySelectorAll('.' + cls)); await (0, eval)('window.' + make);
    return [...sec.querySelectorAll('.' + cls)].find((e) => !pre.has(e))?.id || null;
  }, [make, cls]);
  expect(id, `[전제] ${cls} 생김`).not.toBeNull();
  return { errs, id };
}
const inState = (page, id, v) => page.evaluate(([i, v]) => { const sec = document.getElementById(i).closest('.section-block'); const st = window.getCanvasState(sec.id);
  const j = JSON.stringify(st); return { idIn: j.includes(i), imgBg: j.includes('"imgBg":"' + v + '"') }; }, [id, v]);
const hasBg = (page, id, rgb) => page.evaluate(([i, rgb]) => [...document.getElementById(i).querySelectorAll('*')].some((e) => getComputedStyle(e).backgroundColor === rgb), [id, rgb]);

test('#243 ★카드 updateCanvasBlock imgBg = dataset·그림 칸 뒤 색 · 다음 호출 before 에 imgBg · [대조] textBg', async ({ page }) => {
  const { errs, id } = await scene(page, 'addCanvasBlock()', 'canvas-block');
  /* 갈음(s0fill 가름 · 탑 261219 · 앱 0): 빈 카드엔 그림 칸이 없어 «그림 칸 뒤 색»을 잴 자리가 없다 → 원문 장면 = 카드보다 작은 그림(contain 여백) 든 카드 */
  await page.evaluate((i) => { const c = document.createElement('canvas'); c.width = 20; c.height = 200; const g = c.getContext('2d'); g.fillStyle = '#e02020'; g.fillRect(0, 0, 20, 200);
    window.updateCanvasBlock(i, { patchCards: [{ index: 0, imgSrc: c.toDataURL('image/png'), imgFit: 'contain' }] }); }, id); await raf(page);
  expect(await page.evaluate((i) => !!document.querySelector(`#${i} .cvb-card-img`), id), '[전제] 카드 그림 칸 있음(그림 든 카드)').toBe(true);
  const c = await page.evaluate((i) => window.updateCanvasBlock(i, { textBg: '#445566' }), id);
  expect(c.ok && c.applied?.textBg, `[대조] textBg applied ${JSON.stringify(c)}`).toBe('#445566');
  const r = await page.evaluate((i) => window.updateCanvasBlock(i, { imgBg: '#112233' }), id); await raf(page);
  expect.soft([r.ok, r.applied?.imgBg ?? null], `★쓰기 imgBg applied ${JSON.stringify(r)}`).toEqual([true, '#112233']);
  expect.soft(await page.evaluate((i) => document.getElementById(i).dataset.imgBg ?? null, id), '★dataset.imgBg').toBe('#112233');
  expect.soft(await hasBg(page, id, 'rgb(17, 34, 51)'), '★그림 칸 뒤 색 = #112233').toBe(true);
  const r2 = await page.evaluate((i) => window.updateCanvasBlock(i, { imgBg: '#445566' }), id);
  expect.soft(r2.before?.imgBg ?? null, `★읽기 = 다음 호출 before.imgBg ${JSON.stringify(r2.before || {}).slice(0, 200)}`).toBe('#112233');
  const st = await inState(page, id, '#445566');
  expect(st.idIn, '[전제] getCanvasState 에 카드 id').toBe(true);
  expect.soft(st.imgBg, '★읽기 = getCanvasState 에 imgBg').toBe(true);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});

test('#243 ★비교표 updateComparisonBlock imgBg = dataset·applied · [대조] radius', async ({ page }) => {
  const { errs, id } = await scene(page, 'addComparisonBlock()', 'comparison-block');
  const c = await page.evaluate((i) => window.updateComparisonBlock(i, { radius: 10 }), id);
  expect(c.ok && c.applied?.radius, `[대조] radius applied ${JSON.stringify(c)}`).toBe(10);
  const r = await page.evaluate((i) => window.updateComparisonBlock(i, { imgBg: '#112233' }), id); await raf(page);
  expect.soft([r.ok, r.applied?.imgBg ?? null], `★쓰기 imgBg applied ${JSON.stringify(r)}`).toEqual([true, '#112233']);
  expect.soft(await page.evaluate((i) => document.getElementById(i).dataset.imgBg ?? null, id), '★dataset.imgBg').toBe('#112233');
  const st = await inState(page, id, '#112233');
  expect(st.idIn, '[전제] getCanvasState 에 비교표 id').toBe(true);
  expect.soft(st.imgBg, '★읽기 = getCanvasState 에 imgBg').toBe(true);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});
