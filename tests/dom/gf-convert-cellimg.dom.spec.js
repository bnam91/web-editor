/* gf-convert-cellimg.dom.spec.js — 그리드=프레임모드 변환기 이미지 1조각: 옛 «칸 배경 그림»(bgImg·bgFit·bgPos · grid-block.js:3031 롱핸드) → 칸 프레임 Fill 이미지(대성 261127)
 *   새 = 칸 프레임 dataset.bgImg(원본 그대로) + bgSize(frame-bg.js:35 cover|contain) + bgPos(:41) · 되돌리면 옛 칸 bgImg·bgFit·bgPos 그대로
 *   범위: auto 행만 — 고정 높이 행 + 그림(행 트랙이 칸 폭×그림 비율로 자람 · grid-block.js E157 bgRows) = 거절 남김 · 합친 칸 아래 숨은 칸 배경 = 거절 그대로
 *   I1 cover · bgPos left top — 바꿈 · 칸 프레임 bgImg/bgSize/bgPos · PNG 860·780 옛 = 새 다른 픽셀 0(EXPORT-01 자)
 *   I2 contain · bgPos right bottom — 같음(contain 은 그림이 칸을 다 못 덮음 = 되풀이 안 함까지 잼)
 *   I3 저장 다시 열기(innerHTML 다시 · rebindAll) — 칸 프레임 값·PNG 무변 · 되돌리면 옛 모델 칸 꾸밈 같음
 *   I4 goya-asset:// 원본 — 바꿈·다시 열기·되돌림 뒤 글자 그대로(손실 0)
 *   I5 [거절 남김] 고정 높이 행 칸 배경 그림 · 합친 칸 아래 숨은 칸 배경 그림 — 거절 · DOM 무변
 *   I6 바꾼 뒤 사람이 칸 프레임 그림을 바꾸면(패널 길 = dataset.bgImg + applyFrameBgImageInline · 맞춤만 바꿈) — 되돌림 거절 «꾸밈을 바꾼 칸»(조용히 옛 그림으로 안 돌아감 · 대성 261127)
 * ⛔고정 대기 0. 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/gf-convert-cellimg.dom.spec.js --workers=1 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 80)))));
async function wireCdp(page) {   // section-clip-content · gf-convert-export 와 같은 꼴
  const cdp = await page.context().newCDPSession(page);
  await page.exposeFunction('__cdpShot', async ({ x = 0, y = 0, width, height, scale = 1 }) => (await cdp.send('Page.captureScreenshot', {
    format: 'png', clip: { x: Math.round(x), y: Math.round(y), width: Math.ceil(width), height: Math.ceil(height), scale: scale > 0 && scale <= 4 ? scale : 1 }, captureBeyondViewport: true, fromSurface: true })).data);
  await page.evaluate(() => { const real = window.electronAPI; window.electronAPI = new Proxy({}, { get: (t, k) => (k === 'captureSectionCdp' ? (o) => window.__cdpShot(o) : real?.[k]) }); });
}
/* 옛 그리드 — 왼 칸에 배경 그림(4사분면 색 그림 80×40 · 자리·크기 차이가 픽셀로 드러남) · 오른 칸 글 · 행은 opt.rows */
async function scene(page, cell, opt = {}) {
  await page.setViewportSize({ width: 1500, height: 1300 });
  const errs = await bootApp(page); await wireCdp(page);
  await page.evaluate(async ({ cell, opt }) => {
    const T3 = (type, text) => ({ type, text });
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); sec.style.backgroundColor = '#ffffff'; window.deselectAll(); window.selectSection(sec);
    const cv = document.createElement('canvas'); cv.width = 80; cv.height = 40; const g = cv.getContext('2d');
    [['#e03030', 0, 0], ['#30a030', 40, 0], ['#3050e0', 0, 20], ['#e0c020', 40, 20]].forEach(([col, x, y]) => { g.fillStyle = col; g.fillRect(x, y, 40, 20); });
    const src = cell.bgImg === 'GEN' ? cv.toDataURL('image/png') : cell.bgImg;
    const cells = opt.merge ? [[{ ...cell, bgImg: undefined }, { ...cell, bgImg: src }]] : [[{ ...cell, bgImg: src }, {}]];
    const o = { cols: [{ width: 1, lines: [T3('h2', '배경 칸'), T3('body', '첫 줄\n둘째 줄\n셋째 줄\n넷째 줄')] }, { width: 1, lines: [T3('body', '오른 칸')] }], rows: opt.rows || [{ height: 'auto' }], cells, gap: 16 };
    const { block } = window.addGridBlock(o); block.id = 'gX';
    if (opt.merge) block.dataset.merges = JSON.stringify([{ r: 0, c: 0, rs: 1, cs: 2 }]);
    window.renderGridBlock(block); window.rebindAll({ preserveHistory: true }); window.deselectAll();
    window.__src = src;
  }, { cell, opt });
  return errs;
}

const pngOf = (page) => page.evaluate(async () => { const out = {}; const s = document.querySelector('#canvas .section-block');
  for (const w of [860, 780]) { const r = await window.__exportGate.captureTruth(s, w, window.__exportGate.sectionBgColor(s)); out[w] = r.canvas.toDataURL('image/png'); } return out; });
const diff = (page, a, b) => page.evaluate(async ([a, b]) => {
  const ld = async (u) => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return { w: i.width, h: i.height, d: g.getImageData(0, 0, i.width, i.height).data }; };
  const A = await ld(a), B = await ld(b); if (A.w !== B.w || A.h !== B.h) return { size: `${A.w}x${A.h} ≠ ${B.w}x${B.h}`, px: -1 };
  let n = 0; for (let i = 0; i < A.d.length; i += 4) if (Math.abs(A.d[i] - B.d[i]) + Math.abs(A.d[i + 1] - B.d[i + 1]) + Math.abs(A.d[i + 2] - B.d[i + 2]) > 24) n++;
  return { size: `${A.w}x${A.h}`, px: n };
}, [a, b]);
const cellOf = (page) => page.evaluate(() => { const h = document.getElementById('gX'); const fc = h && [...h.children].find((e) => e.dataset.gr === '0' && e.dataset.gc === '0');
  return fc ? { bgImg: fc.dataset.bgImg ?? null, bgSize: fc.dataset.bgSize ?? null, bgPos: fc.dataset.bgPos ?? null, srcSame: fc.dataset.bgImg === window.__src } : null; });
const modelCell = (page) => page.evaluate(() => { const m = window.getGridModel(document.getElementById('gX')); const k = (m.cells[0] && m.cells[0][0]) || {}; const c = m.cols[0] || {};
  const pick = (q) => (k[q] !== undefined ? k[q] : c[q]); return { bgImg: pick('bgImg') ?? null, bgFit: pick('bgFit') ?? null, bgPos: pick('bgPos') ?? null, srcSame: pick('bgImg') === window.__src }; });
const convert = async (page) => { const r = await page.evaluate(() => { const f = window.gfConvertGridToFrame(document.getElementById('gX')); window.deselectAll(); return f.ok ? 'ok' : f.why.join(' | '); }); await raf(page); return r; };
const back = async (page) => { const r = await page.evaluate(() => { const b = window.gfConvertFrameToGrid(document.getElementById('gX')); return b.ok ? 'ok' : b.why.join(' | '); }); await raf(page); return r; };
const reopen = async (page) => { await page.evaluate(() => { const cv = document.getElementById('canvas'); cv.innerHTML = cv.innerHTML; window.rebindAll({ preserveHistory: true }); window.deselectAll(); }); await raf(page); };

for (const [name, fit, pos] of [['I1 cover · left top', 'cover', 'left top'], ['I2 contain · right bottom', 'contain', 'right bottom']]) {
  test(`${name} — 칸 프레임 Fill 이미지 · PNG 옛 = 새`, async ({ page }) => {
    const errs = await scene(page, { bgImg: 'GEN', bgFit: fit, bgPos: pos });
    expect(await modelCell(page), '[전제] 옛 칸 꾸밈').toEqual({ bgImg: expect.stringMatching(/^data:image\/png/), bgFit: fit, bgPos: pos, srcSame: true });
    const p0 = await pngOf(page);
    expect(await convert(page)).toBe('ok');
    expect(await cellOf(page)).toEqual({ bgImg: expect.stringMatching(/^data:image\/png/), bgSize: fit, bgPos: pos, srcSame: true });
    const p1 = await pngOf(page);
    for (const w of [860, 780]) { const d = await diff(page, p0[w], p1[w]); expect(d.px, `${w} ${d.size}`).toBe(0); }
    expect(errs).toEqual([]);
  });
}

test('I3 저장 다시 열기 — 칸 프레임 값·PNG 무변 · 되돌리면 옛 칸 꾸밈 같음', async ({ page }) => {
  const errs = await scene(page, { bgImg: 'GEN', bgFit: 'contain', bgPos: 'right bottom' });
  const m0 = await modelCell(page), p0 = await pngOf(page);
  expect(await convert(page)).toBe('ok');
  const c1 = await cellOf(page);
  await reopen(page);
  expect(await cellOf(page), '다시 연 칸 프레임').toEqual(c1);
  const p2 = await pngOf(page);
  for (const w of [860, 780]) { const d = await diff(page, p0[w], p2[w]); expect(d.px, `다시 연 뒤 ${w} ${d.size}`).toBe(0); }
  expect(await back(page)).toBe('ok');
  expect(await modelCell(page), '되돌린 옛 칸').toEqual(m0);
  expect(errs).toEqual([]);
});

test('I4 goya-asset:// 원본 — 바꿈·다시 열기·되돌림 뒤 글자 그대로', async ({ page }) => {
  const SRC = 'goya-asset://ds-test-cellimg-0001.png';
  const errs = await scene(page, { bgImg: SRC, bgFit: 'cover', bgPos: 'center top' });
  expect((await modelCell(page)).bgImg, '[전제] 옛 렌더러가 받는 원본').toBe(SRC);
  expect(await convert(page)).toBe('ok');
  expect((await cellOf(page)).bgImg).toBe(SRC);
  await reopen(page);
  expect((await cellOf(page)).bgImg).toBe(SRC);
  expect(await back(page)).toBe('ok');
  expect(await modelCell(page)).toEqual({ bgImg: SRC, bgFit: 'cover', bgPos: 'center top', srcSame: true });
  expect(errs.filter((e) => !/goya-asset|ERR_|Failed to load/.test(e))).toEqual([]);
});

for (const [name, opt, want] of [['고정 높이 행', { rows: [{ height: 160 }] }, '고정 높이'], ['합친 칸 아래 숨은 칸', { merge: true }, '숨은 칸 배경 그림']]) {
  test(`I5 [거절 남김] ${name} 배경 그림 — 거절 · DOM 무변`, async ({ page }) => {
    const errs = await scene(page, { bgImg: 'GEN', bgFit: 'cover', bgPos: 'center center' }, opt);
    const r = await page.evaluate(() => { const b = document.getElementById('gX'), html = b.outerHTML, x = window.gfConvertGridToFrame(b); return { ok: x.ok, why: (x.why || []).join(' | '), same: b.isConnected && b.outerHTML === html }; });
    expect([r.ok, r.same]).toEqual([false, true]);
    expect(r.why).toContain(want);
    expect(errs).toEqual([]);
  });
}

for (const [name, edit] of [
  ['그림 바꿈', (fc, other) => { fc.dataset.bgImg = other; window.applyFrameBgImageInline(fc); }],
  ['맞춤만 contain → cover', (fc) => { fc.dataset.bgSize = 'cover'; window.applyFrameBgImageInline(fc); }],
]) {
  test(`I6 바꾼 뒤 칸 프레임 ${name} — 되돌림 거절 «꾸밈을 바꾼 칸»`, async ({ page }) => {
    const errs = await scene(page, { bgImg: 'GEN', bgFit: 'contain', bgPos: 'right bottom' });
    expect(await convert(page)).toBe('ok');
    const r = await page.evaluate((src) => { const h = document.getElementById('gX'); const fc = [...h.children].find((e) => e.dataset.gr === '0' && e.dataset.gc === '0');
      const cv = document.createElement('canvas'); cv.width = 20; cv.height = 20; cv.getContext('2d').fillRect(0, 0, 20, 20);
      (new Function('fc', 'other', `(${src})(fc, other)`))(fc, cv.toDataURL('image/png'));
      const html = h.outerHTML, b = window.gfConvertFrameToGrid(h); return { ok: b.ok, why: (b.why || []).join(' | '), same: h.isConnected && h.outerHTML === html }; }, edit.toString());
    expect([r.ok, r.same]).toEqual([false, true]);
    expect(r.why).toContain('꾸밈을 바꾼 칸');
    expect(errs).toEqual([]);
  });
}
