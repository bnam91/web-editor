/* frame-grid-143b-scratch-drop-asset-red.dom.spec.js — 시트 0.9.15 #143 덧(#143b · 지디 판 · 탑-b 261216) 빨 먼저(intel-탑-b-ngopen · 바탕 ng d69a96863 · 앱 0)
 *   기대: 새 그리드 칸 안 «에셋 위»에 스크래치 그림 놓기 = 그 에셋 그림 바꿈(놓기 전 그 에셋에 교체 테두리 sp2c-replace-target) · 칸 «빈 자리» = 새 에셋 그 칸 안
 *         둘 다 그리드(호스트) 고름 / 안 고름 같은 결과
 *   짐작(지금): 안 고른 프레임 속은 포인터를 안 받아(.frame-block:not(.selected) *) elementFromPoint 가 호스트를 집음 → 케이스 A(asset-block) 못 걸리고 #143 칸 갈래 insert 로 감
 *   부르는 길 = #143 R1 과 같음(previewScratchDropAt → commitScratchDropAt → pushHistory) · 고름 = 진짜 클릭
 *   R1 에셋 위·고름 · R2 에셋 위·안 고름 · R3 빈 칸·고름 · R4 빈 칸·안 고름 · K1 [대조] 그리드 밖 섹션 에셋 위 = 교체
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/frame-grid-143b-scratch-drop-asset-red.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');

const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));

/* 2×1 · 칸 A = 에셋 aA(빈 square) · 칸 B = 빈 칸 · 그리드 아래 섹션 에셋 aSec */
async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = [...c.querySelectorAll('.section-block')].pop();
    const reset = () => { window.deselectAll(); window.selectSection(sec); window._activeFrame = null; };
    reset(); const id = window.addFrameGrid({ cols: 2, rows: 1, colGap: 16, rowGap: 16, cellPad: 8 }); const h = document.getElementById(id);
    const cells = [...h.children].filter((k) => window.isFrameGridCell(k)).sort((a, b) => a.dataset.gc - b.dataset.gc);
    const addAsset = (tid) => { const b = new Set(c.querySelectorAll('.asset-block')); window.addAssetBlock('square'); const n = [...c.querySelectorAll('.asset-block')].find((e) => !b.has(e)); n.id = tid; };
    window.deselectAll(); window._activeFrame = cells[0]; addAsset('aA');
    reset(); addAsset('aSec');
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null;
    window.buildLayerPanel(); window.clearHistory?.(); window.pushHistory?.();
    h.scrollIntoView({ block: 'center', behavior: 'instant' });
    return { host: id, a: cells[0].id, b: cells[1].id };
  });
  await settle(page);
  return { errs, ...ids };
}
const read = (page, s) => page.evaluate(({ a, b }) => {
  const as = [...document.querySelectorAll('#canvas .asset-block')];
  const where = (e) => (document.getElementById(a).contains(e) ? 'A' : document.getElementById(b).contains(e) ? 'B' : 'sec');
  const src = (id) => document.getElementById(id)?.querySelector('img')?.getAttribute('src') || '';
  return { n: as.length, where: as.map(where).sort().join(','), aA: src('aA').startsWith('data:image/png'), aSec: src('aSec').startsWith('data:image/png') };
}, s);
async function pickHostOrNot(page, s, pick) {
  if (pick) {
    const r = await waitStableRect(page, `#${s.b}`);
    await page.mouse.click(r.cx, r.cy); await frames2(page);
    expect(await page.evaluate((h) => window._activeFrame?.id === h && document.getElementById(h).classList.contains('selected'), s.host), '[전제] 진짜 클릭 = 그리드 고름').toBe(true);
  } else {
    expect(await page.evaluate((h) => !document.getElementById(h).classList.contains('selected') && !document.querySelector('#canvas .frame-block.selected'), s.host), '[전제] 그리드·칸 안 고름').toBe(true);
  }
}
async function dropAt(page, sel) {
  return page.evaluate(({ sel, png }) => {
    const r = document.querySelector(sel).getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    window.previewScratchDropAt(x, y);
    const mark = [...document.querySelectorAll('.sp2c-replace-target')].map((e) => e.id);
    const ok = window.commitScratchDropAt(x, y, png);
    if (ok) window.pushHistory?.('스크래치→섹션 변환');
    window.clearScratchDropGuides?.();
    return { ok, mark };
  }, { sel, png: PNG });
}

for (const [tag, pick] of [['R1', true], ['R2', false]]) {
  test(`${tag} 칸 A 에셋 위 스크래치 놓기(그리드 ${pick ? '고름' : '안 고름'}) = 그 에셋 그림 바꿈 · 놓기 전 그 에셋 테두리 · 새 에셋 0`, async ({ page }) => {
    const s = await scene(page);
    expect(await read(page, s), '[전제] 에셋 둘(칸 A · 섹션) · 그림 0').toEqual({ n: 2, where: 'A,sec', aA: false, aSec: false });
    await pickHostOrNot(page, s, pick);
    const d = await dropAt(page, '#aA');
    expect(d.ok, '[전제] 놓기 됨').toBe(true);
    await settle(page);
    expect({ mark: d.mark, ...(await read(page, s)) }, `${tag} 교체 테두리 aA · 에셋 그대로 둘 · aA 그림 바뀜`).toEqual({ mark: ['aA'], n: 2, where: 'A,sec', aA: true, aSec: false });
    expect(s.errs).toEqual([]);
  });
}
for (const [tag, pick] of [['R3', true], ['R4', false]]) {
  test(`${tag} 칸 B 빈 자리 스크래치 놓기(그리드 ${pick ? '고름' : '안 고름'}) = 새 에셋 칸 B 안 · 테두리 0`, async ({ page }) => {
    const s = await scene(page);
    await pickHostOrNot(page, s, pick);
    const d = await dropAt(page, `#${s.b}`);
    expect(d.ok, '[전제] 놓기 됨').toBe(true);
    await settle(page);
    expect({ mark: d.mark, ...(await read(page, s)) }, `${tag} 새 에셋 칸 B · aA 그대로`).toEqual({ mark: [], n: 3, where: 'A,B,sec', aA: false, aSec: false });
    expect(s.errs).toEqual([]);
  });
}
test('K1 [대조] 그리드 밖 섹션 에셋 위 놓기 = 그 에셋 그림 바꿈(케이스 A)', async ({ page }) => {
  const s = await scene(page);
  await page.evaluate(() => document.getElementById('aSec').scrollIntoView({ block: 'center', behavior: 'instant' })); await settle(page);
  const d = await dropAt(page, '#aSec');
  expect(d.ok, '[전제] 놓기 됨').toBe(true);
  await settle(page);
  expect({ mark: d.mark, ...(await read(page, s)) }, 'K1 aSec 교체').toEqual({ mark: ['aSec'], n: 2, where: 'A,sec', aA: false, aSec: true });
  expect(s.errs).toEqual([]);
});
