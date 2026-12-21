/* frame-grid-143c-scratch-drop-topmost-red.dom.spec.js — #143c(#143 곁 · 지디 판 «놓기 맞힘 = 맨 위 보이는 것(elementFromPoint · z 차례)» · 탑-b 261216) 빨 먼저
 *   (intel-탑-b-ngopen · 바탕 ng dd417a40d(#143b 든 머리) · nm = 제 일터 복제(원본 koni-chk/node_modules) · 앱 0)
 *   지금: canvas-scratch-drop.js _classifyDrop #143b 갈래 = 칸 안 점 아래 에셋을 사각형으로 찾고 겹치면 DOM 뒤 것(.pop()) · 위에 덮은 글·z 차례 안 봄
 *   장면 = 2×1 그리드(행 220) · 칸 A 안 겹침은 인라인 absolute(같은 상자 10,10 160×160) + z-index 로 세움(맨 위 = z 큰 것)
 *   부르는 길 = #143·#143b 와 같음(previewScratchDropAt → commitScratchDropAt → pushHistory) · 고름 = 진짜 클릭
 *   R1 안 고른 그리드 · 에셋 aA(z1) 위에 글 tT(z2)가 덮은 점에 놓기 = 새 에셋(글이 맨 위 = 빈 자리 꼴) · aA 그대로 · 교체 테두리 0
 *   R2 같은 장면 · 그리드 고름 = 같은 결과
 *   R3 안 고른 그리드 · 겹친 에셋 둘 aTop(z3 · DOM 앞) · aBot(z1 · DOM 뒤) 위 놓기 = 맨 위 보이는 aTop 교체 · aBot 그대로
 *   K1 [대조 · #143b 그대로] 안 고른 그리드 · 에셋 하나(aA) 위 = 그 에셋 교체
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/frame-grid-143c-scratch-drop-topmost-red.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');

const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));

/* kind: 'text' = aA(z1) + tT(z2) 겹침 · 'two' = aTop(z3 · DOM 앞) + aBot(z1 · DOM 뒤) · 'one' = aA 하나 */
async function scene(page, kind) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async (kind) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = [...c.querySelectorAll('.section-block')].pop();
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 1, colGap: 16, rowGap: 16, cellPad: 8 }); const h = document.getElementById(id);
    h.dataset.gridRows = JSON.stringify([{ s: '220px' }]); window.applyFrameGrid(h);
    const cells = [...h.children].filter((k) => window.isFrameGridCell(k)).sort((a, b) => a.dataset.gc - b.dataset.gc);
    const A = cells[0];
    const addAsset = (tid) => { const b = new Set(c.querySelectorAll('.asset-block')); window.deselectAll(); window._activeFrame = A; window.addAssetBlock('square'); const n = [...c.querySelectorAll('.asset-block')].find((e) => !b.has(e)); n.id = tid; return n; };
    const addText = (tid) => { const b = new Set(c.querySelectorAll('.text-block')); window.deselectAll(); window._activeFrame = A; window.addTextBlock('body', { content: '덮은 글 덮은 글 덮은 글' }); const n = [...c.querySelectorAll('.text-block')].find((e) => !b.has(e)); n.id = tid; return n; };
    const box = (el, z) => { const t = el.closest('.row') && el.closest('.row') !== A && A.contains(el.closest('.row')) ? el.closest('.row') : el;   // 블럭이 row 로 싸였으면 row 를 세움
      Object.assign(t.style, { position: 'absolute', left: '10px', top: '10px', width: '160px', height: '160px', zIndex: String(z), margin: '0' }); };
    A.style.position = 'relative';
    if (kind === 'text') { box(addAsset('aA'), 1); box(addText('tT'), 2); }
    else if (kind === 'two') { const top = addAsset('aTop'), bot = addAsset('aBot'); box(top, 3); box(bot, 1); }
    else addAsset('aA');
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null;
    window.buildLayerPanel(); window.clearHistory?.(); window.pushHistory?.();
    h.scrollIntoView({ block: 'center', behavior: 'instant' });
    return { host: id, a: A.id, b: cells[1].id };
  }, kind);
  await settle(page);
  return { errs, ...ids };
}
/* 새 에셋 = 심은 id(aA·aTop·aBot) 아닌 것 — 앱이 새 id 를 붙여 옛 «id 없음 = new» 셈은 늘 틀림 */
const read = (page, s) => page.evaluate(({ a, b }) => {
  const as = [...document.querySelectorAll('#canvas .asset-block')];
  const src = (e) => (e.querySelector('img')?.getAttribute('src') || '').startsWith('data:image/png');
  return { n: as.length, inA: as.filter((e) => document.getElementById(a).contains(e)).length, got: as.filter(src).map((e) => (['aA', 'aTop', 'aBot'].includes(e.id) ? e.id : 'new')).sort() };
}, s);
async function pickHost(page, s) {
  const r = await waitStableRect(page, `#${s.b}`);
  await page.mouse.click(r.cx, r.cy); await frames2(page);
  expect(await page.evaluate((h) => window._activeFrame?.id === h && document.getElementById(h).classList.contains('selected'), s.host), '[전제] 진짜 클릭 = 그리드 고름').toBe(true);
}
/* 겹친 상자 가운데 점 · [전제] 그 점이 겹친 둘 다 안 · 맨 위 = z 큰 쪽 */
async function dropOn(page, ids) {
  return page.evaluate(({ ids, png }) => {
    const els = ids.map((i) => document.getElementById(i));
    const r = els[0].getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const inside = els.every((e) => { const q = e.getBoundingClientRect(); return x >= q.left && x <= q.right && y >= q.top && y <= q.bottom; });
    const z = els.map((e) => +getComputedStyle(e.style.position === 'absolute' ? e : e.closest('.row') || e).zIndex || 0);
    window.previewScratchDropAt(x, y);
    const mark = [...document.querySelectorAll('.sp2c-replace-target')].map((e) => e.id);
    const ok = window.commitScratchDropAt(x, y, png);
    if (ok) window.pushHistory?.('스크래치→섹션 변환');
    window.clearScratchDropGuides?.();
    return { ok, mark, inside, z };
  }, { ids, png: PNG });
}

for (const [tag, pick] of [['R1', false], ['R2', true]]) {
  test(`${tag} 칸 안 에셋 위에 겹친 글(글이 위) 에 놓기(그리드 ${pick ? '고름' : '안 고름'}) = 새 에셋 · 밑 에셋 그대로`, async ({ page }) => {
    const s = await scene(page, 'text');
    if (pick) await pickHost(page, s);
    const d = await dropOn(page, ['aA', 'tT']);
    expect({ ok: d.ok, inside: d.inside, topIsText: d.z[1] > d.z[0] }, '[전제] 놓기 됨 · 점 = aA·tT 겹친 데 · 글이 위(z)').toEqual({ ok: true, inside: true, topIsText: true });
    await settle(page);
    expect({ mark: d.mark, ...(await read(page, s)) }, `${tag} 새 에셋 칸 A · aA 그대로 · 테두리 0`).toEqual({ mark: [], n: 2, inA: 2, got: ['new'] });
    expect(s.errs).toEqual([]);
  });
}
test('R3 겹친 에셋 둘(aTop z3 · DOM 앞 / aBot z1 · DOM 뒤) 위 놓기 = 맨 위 보이는 aTop 교체', async ({ page }) => {
  const s = await scene(page, 'two');
  const d = await dropOn(page, ['aTop', 'aBot']);
  expect({ ok: d.ok, inside: d.inside, topFirst: d.z[0] > d.z[1] }, '[전제] 놓기 됨 · 겹친 데 · aTop 이 위(z)').toEqual({ ok: true, inside: true, topFirst: true });
  await settle(page);
  expect({ mark: d.mark, ...(await read(page, s)) }, 'R3 aTop 교체 · aBot 그대로 · 에셋 수 그대로').toEqual({ mark: ['aTop'], n: 2, inA: 2, got: ['aTop'] });
  expect(s.errs).toEqual([]);
});
test('K1 [대조 · #143b 그대로] 칸 안 에셋 하나 위 = 그 에셋 교체', async ({ page }) => {
  const s = await scene(page, 'one');
  const d = await dropOn(page, ['aA']);
  expect(d.ok, '[전제] 놓기 됨').toBe(true);
  await settle(page);
  expect({ mark: d.mark, ...(await read(page, s)) }, 'K1').toEqual({ mark: ['aA'], n: 1, inA: 1, got: ['aA'] });
  expect(s.errs).toEqual([]);
});
