/* gf-convert-imgline.dom.spec.js — 그리드=프레임모드 변환기 이미지 2조각 ㉠: 옛 «이미지 줄»(사각 · 그림 든 줄 · grid-block.js:2460-2590) → 칸 프레임 안 에셋 블럭(대성 261127)
 *   새 = .asset-block(dataset.imgSrc 원본 그대로 · block-factory.js:150 makeAssetBlock + image-handling.js:770 setAssetImageFromSrc)
 *        폭 = 옛 widthPct% · 높이 = 옛 틀 높이(그림 비율 그대로 · 사각 줄은 width 100%·height auto) · 모서리 · 위 여백 · 줄 정렬(widthPct<100 일 때 좌우 auto)
 *   범위 밖 = 거절 남김: 자른 줄(height + imgSizePct/PosX/PosY) · 원형(imgShape circle · 원형 조각) — 빈 이미지 자리(체커) = E 줄(대성 261203)
 *   L1 꽉 폭 그림 줄 + 앞뒤 글 — PNG 860·780 옛 = 새 다른 픽셀 0(EXPORT-01 자) · 에셋 imgSrc = 원본
 *   L2 widthPct 50 · 정렬 가운데/오른 · 모서리 12 · 위 여백 20 — 같음
 *   L3 저장 다시 열기 — 에셋 값·PNG 무변 · 되돌리면 옛 줄 그대로
 *   L4 goya-asset:// 원본 — 바꿈·다시 열기·되돌림 뒤 글자 그대로(손실 0)
 *   L5 [거절 남김] 빈 자리 · 자른 줄 · 원형 — 거절 · DOM 무변
 *   L6 바꾼 뒤 사람이 에셋 그림·높이를 바꾸면 — 되돌림 거절 «꼴을 바꾼 줄»(조용히 옛 그림으로 안 돌아감)
 *   L7 패널(대성 261128 ①) — 바꾸기 전 고른 것(옛 그리드 · 아무것도 안 고름)의 패널이 바꾼 뒤에도 그대로 · 에셋 속성 패널이 안 뜸(setAssetImageFromSrc 끝 showAssetProperties) · 보이는 패널 머리 id = 호스트(섹션 패널 아님) · 덧붙는 고름 = 품은 섹션만(레이어 줄 길 layer-panel-items.js:881-882)
 *   L8 [알려진 차이 · 대성 261203 ㉮] 바꾼 뒤 열 비율 1:1 → 2:1 · 호스트 폭 좁힘 → 새 에셋 = 폭만 따라가고 높이는 px 그대로(앱 에셋 규약 — rebindAll 이 인라인 aspect-ratio 를 px 높이로 잠금 save-load.js:1429-1440 · 옛 틀은 그림 비율로 높이가 따라감) · 되돌림 = 옛 줄 그대로
 *   L9 고정 높이 행 안 이미지 줄(대성 261128) — 바꿈 · PNG 옛 = 새
 *   E1·E2 빈 이미지 자리 줄(체커 · grid-block.js:2469-2496) → 칸 안 빈 에셋(그림 없음) — PNG 860·780 옛 = 새(체커는 편집용 무늬 · 배송본엔 상자만) · 되돌리면 옛 줄 그대로
 *   E3 다시 열기 뒤 되돌림 · E4 바꾼 뒤 빈 에셋에 그림을 넣으면 되돌림 거절 «꼴을 바꾼 줄»(조용히 빈 자리로 0)
 * ⛔고정 대기 0. 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/gf-convert-imgline.dom.spec.js --workers=1 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 80)))));
async function wireCdp(page) {   // gf-convert-cellimg 와 같은 꼴
  const cdp = await page.context().newCDPSession(page);
  await page.exposeFunction('__cdpShot', async ({ x = 0, y = 0, width, height, scale = 1 }) => (await cdp.send('Page.captureScreenshot', {
    format: 'png', clip: { x: Math.round(x), y: Math.round(y), width: Math.ceil(width), height: Math.ceil(height), scale: scale > 0 && scale <= 4 ? scale : 1 }, captureBeyondViewport: true, fromSurface: true })).data);
  await page.evaluate(() => { const real = window.electronAPI; window.electronAPI = new Proxy({}, { get: (t, k) => (k === 'captureSectionCdp' ? (o) => window.__cdpShot(o) : real?.[k]) }); });
}
/* 옛 그리드 — 왼 칸: 제목 · 이미지 줄(img) · 본문 · 오른 칸 글. img.imgSrc 'GEN' = 4사분면 색 그림 80×40(자리·크기 차이가 픽셀로 드러남) */
async function scene(page, img, opt = {}) {
  await page.setViewportSize({ width: 1500, height: 1300 });
  const errs = await bootApp(page); await wireCdp(page);
  await page.evaluate(async ({ img, opt }) => {
    const T3 = (type, text) => ({ type, text });
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); sec.style.backgroundColor = '#ffffff'; window.deselectAll(); window.selectSection(sec);
    const cv = document.createElement('canvas'); cv.width = 80; cv.height = 40; const g = cv.getContext('2d');
    [['#e03030', 0, 0], ['#30a030', 40, 0], ['#3050e0', 0, 20], ['#e0c020', 40, 20]].forEach(([col, x, y]) => { g.fillStyle = col; g.fillRect(x, y, 40, 20); });
    const L = { type: 'image', ...img }; if (L.imgSrc === 'GEN') L.imgSrc = cv.toDataURL('image/png');
    const o = { cols: [{ width: 1, lines: [T3('h2', '그림 칸'), L, T3('body', '그림 밑 본문')] }, { width: 1, lines: [T3('body', '오른 칸')] }], rows: opt.rows || [{ height: 'auto' }], cells: [[{}, {}]], gap: 16 };
    const { block } = window.addGridBlock(o); block.id = 'gX';
    window.renderGridBlock(block); window.rebindAll({ preserveHistory: true }); window.deselectAll();
    window.__src = L.imgSrc; window.__line = L;
    await Promise.all([...block.querySelectorAll('img')].map((i) => i.decode().catch(() => {})));
  }, { img, opt });
  await raf(page);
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
const assetOf = (page) => page.evaluate(() => { const h = document.getElementById('gX'); const fc = h && [...h.children].find((e) => e.dataset.gr === '0' && e.dataset.gc === '0');
  const ab = fc && fc.querySelector('.asset-block'); return ab ? { imgSrc: ab.dataset.imgSrc ?? null, srcSame: ab.dataset.imgSrc === window.__src, n: fc.querySelectorAll('.asset-block').length } : null; });
const modelLine = (page) => page.evaluate(() => { const m = window.getGridModel(document.getElementById('gX')); const k = (m.cells[0] && m.cells[0][0]) || {};
  const lines = (k.lines && k.lines.length ? k.lines : (m.cols[0] || {}).lines) || []; return lines.find((l) => l.type === 'image') || null; });
const convert = async (page) => { const r = await page.evaluate(() => { const f = window.gfConvertGridToFrame(document.getElementById('gX')); window.deselectAll(); return f.ok ? 'ok' : f.why.join(' | '); }); await raf(page); return r; };
const back = async (page) => { const r = await page.evaluate(() => { const b = window.gfConvertFrameToGrid(document.getElementById('gX')); return b.ok ? 'ok' : b.why.join(' | '); }); await raf(page); return r; };
const reopen = async (page) => { await page.evaluate(async () => { const cv = document.getElementById('canvas'); cv.innerHTML = cv.innerHTML; window.rebindAll({ preserveHistory: true }); window.deselectAll();
  await Promise.all([...cv.querySelectorAll('img')].map((i) => i.decode().catch(() => {}))); }); await raf(page); };

for (const [name, img] of [
  ['L1 꽉 폭', { imgSrc: 'GEN' }],
  ['L2 widthPct 50 · 가운데 · 모서리 12 · 위 여백 20', { imgSrc: 'GEN', widthPct: 50, align: 'center', radius: 12, marginTop: 20 }],
  ['L2 widthPct 40 · 오른', { imgSrc: 'GEN', widthPct: 40, align: 'right' }],
]) {
  test(`${name} — 칸 안 에셋 · PNG 옛 = 새`, async ({ page }) => {
    const errs = await scene(page, img);
    const p0 = await pngOf(page);
    expect(await convert(page)).toBe('ok');
    expect(await assetOf(page)).toEqual({ imgSrc: expect.stringMatching(/^data:image\/png/), srcSame: true, n: 1 });
    const p1 = await pngOf(page);
    for (const w of [860, 780]) { const d = await diff(page, p0[w], p1[w]); expect(d.px, `${w} ${d.size}`).toBe(0); }
    expect(errs).toEqual([]);
  });
}

test('L3 저장 다시 열기 — 에셋 값·PNG 무변 · 되돌리면 옛 줄 그대로', async ({ page }) => {
  const errs = await scene(page, { imgSrc: 'GEN', widthPct: 60, align: 'right', radius: 8 });
  const l0 = await modelLine(page), p0 = await pngOf(page);
  expect(await convert(page)).toBe('ok');
  const a1 = await assetOf(page);
  await reopen(page);
  expect(await assetOf(page), '다시 연 에셋').toEqual(a1);
  const p2 = await pngOf(page);
  for (const w of [860, 780]) { const d = await diff(page, p0[w], p2[w]); expect(d.px, `다시 연 뒤 ${w} ${d.size}`).toBe(0); }
  expect(await back(page)).toBe('ok');
  expect(await modelLine(page), '되돌린 옛 줄').toEqual(l0);
  expect(errs).toEqual([]);
});

test('L4 goya-asset:// 원본 — 바꿈·다시 열기·되돌림 뒤 글자 그대로', async ({ page }) => {
  const SRC = 'goya-asset://ds-test-imgline-0001.png';
  const errs = await scene(page, { imgSrc: SRC, widthPct: 70 });
  expect((await modelLine(page)).imgSrc, '[전제] 옛 줄 원본').toBe(SRC);
  expect(await convert(page)).toBe('ok');
  expect((await assetOf(page)).imgSrc).toBe(SRC);
  await reopen(page);
  expect((await assetOf(page)).imgSrc).toBe(SRC);
  expect(await back(page)).toBe('ok');
  expect(await modelLine(page)).toEqual({ type: 'image', imgSrc: SRC, widthPct: 70 });
  expect(errs.filter((e) => !/goya-asset|ERR_|Failed to load/.test(e))).toEqual([]);
});

for (const [name, img, want] of [
  ['자른 줄(height + imgSizePct)', { imgSrc: 'GEN', height: 120, imgSizePct: 150, imgPosX: -10 }, '자른 이미지'],
  ['원형', { imgSrc: 'GEN', imgShape: 'circle', height: 120 }, '원형 이미지'],
]) {
  test(`L5 [거절 남김] ${name} — 거절 · DOM 무변`, async ({ page }) => {
    const errs = await scene(page, img);
    const r = await page.evaluate(() => { const b = document.getElementById('gX'), html = b.outerHTML, x = window.gfConvertGridToFrame(b); return { ok: x.ok, why: (x.why || []).join(' | '), same: b.isConnected && b.outerHTML === html }; });
    expect([r.ok, r.same]).toEqual([false, true]);
    expect(r.why).toContain(want);
    expect(errs).toEqual([]);
  });
}

for (const [name, edit] of [
  ['그림 바꿈', (ab, other) => window.setAssetImageFromSrc(ab, other)],
  ['높이 바꿈', (ab) => { ab.style.height = (parseFloat(ab.style.height) + 30) + 'px'; }],
]) {
  test(`L6 바꾼 뒤 에셋 ${name} — 되돌림 거절 «꼴을 바꾼 줄»(조용히 옛 그림 0)`, async ({ page }) => {
    const errs = await scene(page, { imgSrc: 'GEN', widthPct: 80 });
    expect(await convert(page)).toBe('ok');
    const r = await page.evaluate((src) => { const h = document.getElementById('gX'); const ab = h.querySelector('.asset-block');
      const cv = document.createElement('canvas'); cv.width = 20; cv.height = 20; cv.getContext('2d').fillRect(0, 0, 20, 20);
      (new Function('ab', 'other', `(${src})(ab, other)`))(ab, cv.toDataURL('image/png')); window.deselectAll();
      const html = h.outerHTML, b = window.gfConvertFrameToGrid(h); return { ok: b.ok, why: (b.why || []).join(' | '), same: h.isConnected && h.outerHTML === html }; }, edit.toString());
    expect([r.ok, r.same]).toEqual([false, true]);
    expect(r.why).toContain('꼴을 바꾼 줄');
    expect(errs).toEqual([]);
  });
}

for (const [name, pre] of [['옛 그리드를 고른 채', 'gX'], ['아무것도 안 고른 채', null]]) {
  test(`L7 ${name} 바꿈 — 패널 그대로 · 에셋 속성 패널 안 뜸`, async ({ page }) => {
    const errs = await scene(page, { imgSrc: 'GEN', widthPct: 60 });
    const panel = () => page.evaluate(() => { const b = document.getElementById('rp-block-id-badge');
      return { badge: b && b.style.display !== 'none' ? b.textContent : null, asset: !!document.getElementById('asset-h-slider'), sel: [...document.querySelectorAll('#canvas .selected')].map((e) => e.id) }; });
    await page.evaluate((id) => { window.deselectAll(); if (id) window.selectBlock(id); }, pre);
    await raf(page);
    const p0 = await panel();
    const r = await page.evaluate(() => (window.gfConvertGridToFrame(document.getElementById('gX')).ok ? 'ok' : 'no'));
    await raf(page);
    expect(r).toBe('ok');
    const p1 = await panel();
    expect(p1.asset, `바꾼 뒤 패널 ${JSON.stringify(p1)} · 앞 ${JSON.stringify(p0)}`).toBe(false);
    // 고른 것 그대로(옛 그리드 id = 호스트 id gX) · 덧붙는 것 = 호스트를 품은 섹션뿐(프레임 고름 = 섹션도 고름 · 앱 길 layer-panel-items.js:881-882)
    const secId = await page.evaluate(() => document.getElementById('gX').closest('.section-block').id);
    expect(p1.sel.filter((id) => !(p0.sel.length && id === secId)), '고른 것 그대로').toEqual(p0.sel);
    // 패널 = 바꾼 블럭(호스트) 패널 · 섹션 패널 아님(대성 261203) — 보이는 패널 머리 id 표(blockHeaderHTML · _helpers.js:498)
    const ids = await page.evaluate(() => [...document.querySelectorAll('.prop-block-id')].filter((e) => e.offsetParent).map((e) => e.dataset.copyId));
    expect(ids, '보이는 패널 머리 id').toEqual(pre ? [pre] : []);
    expect(errs).toEqual([]);
  });
}

for (const [name, change] of [
  ['열 비율 1:1 → 2:1', () => window.frameGridSetColRatio(document.getElementById('gX'), '2:1')],
  ['호스트 폭 좁힘(섹션 안쪽 왼 여백 300)', () => { document.querySelector('#canvas .section-block .section-inner').style.paddingLeft = '300px'; }],
]) {
  test(`L8 [알려진 차이] 바꾼 뒤 ${name} — 새 에셋 폭만 따라감 · 높이 px 그대로 · 되돌림 옛 줄 그대로`, async ({ page }) => {
    const errs = await scene(page, { imgSrc: 'GEN', widthPct: 80 });
    const l0 = await modelLine(page);
    expect(await convert(page)).toBe('ok');
    const box = (sel) => page.evaluate((sel) => { const e = document.querySelector(sel); const r = e.getBoundingClientRect(), z = r.width / e.offsetWidth; return [r.width / z, r.height / z].map(Math.round); }, sel);
    const b0 = await box('#gX .asset-block');
    await page.evaluate(`(${change.toString()})()`);
    await raf(page);
    const bn = await box('#gX .asset-block');
    expect(bn[0], `폭이 바뀌어야 잼이 산다 ${b0} → ${bn}`).not.toBe(b0[0]);
    expect(bn[1], `높이 px 그대로 ${b0} → ${bn}`).toBe(b0[1]);
    expect(await back(page)).toBe('ok');
    expect(await modelLine(page), '되돌린 옛 줄').toEqual(l0);
    expect(errs).toEqual([]);
  });
}

test('L9 고정 높이 행 안 이미지 줄 — 바꿈 · PNG 옛 = 새', async ({ page }) => {
  const errs = await scene(page, { imgSrc: 'GEN', widthPct: 70, align: 'center' }, { rows: [{ height: 160 }] });
  const p0 = await pngOf(page);
  expect(await convert(page)).toBe('ok');
  const p1 = await pngOf(page);
  for (const w of [860, 780]) { const d = await diff(page, p0[w], p1[w]); expect(d.px, `${w} ${d.size}`).toBe(0); }
  expect(errs).toEqual([]);
});

/* ── E 빈 이미지 자리 줄(체커) — 대성 261203 GO · 빨강 먼저 ── */
const emptyOf = (page) => page.evaluate(() => { const h = document.getElementById('gX'); const fc = h && [...h.children].find((e) => e.dataset.gr === '0' && e.dataset.gc === '0');
  return fc ? { n: fc.querySelectorAll('.asset-block').length, img: fc.querySelectorAll('.asset-block.has-image, .asset-block img').length, slot: fc.querySelectorAll('.grd-img-empty').length } : null; });
for (const [name, img] of [
  ['E1 빈 자리 · 칸 채움(높이 없음)', {}],
  ['E2 빈 자리 · 높이 160 · widthPct 50 · 가운데 · 모서리 12 · 위 여백 20', { height: 160, widthPct: 50, align: 'center', radius: 12, marginTop: 20 }],
]) {
  test(`${name} — 칸 안 빈 에셋 · PNG 옛 = 새 · 되돌리면 옛 줄 그대로`, async ({ page }) => {
    const errs = await scene(page, img);
    const l0 = await modelLine(page), p0 = await pngOf(page);
    expect(await convert(page)).toBe('ok');
    expect(await emptyOf(page)).toEqual({ n: 1, img: 0, slot: 0 });
    const p1 = await pngOf(page);
    for (const w of [860, 780]) { const d = await diff(page, p0[w], p1[w]); expect(d.px, `${w} ${d.size}`).toBe(0); }
    expect(await back(page)).toBe('ok');
    expect(await modelLine(page), '되돌린 옛 줄').toEqual(l0);
    expect(errs).toEqual([]);
  });
}

test('E3 빈 자리 — 저장 다시 열기 뒤 되돌림 = 옛 줄 그대로', async ({ page }) => {
  const errs = await scene(page, { widthPct: 60, align: 'right', radius: 8 });
  const l0 = await modelLine(page);
  expect(await convert(page)).toBe('ok');
  await reopen(page);
  expect(await emptyOf(page)).toEqual({ n: 1, img: 0, slot: 0 });
  expect(await back(page)).toBe('ok');
  expect(await modelLine(page), '되돌린 옛 줄').toEqual(l0);
  expect(errs).toEqual([]);
});

test('E4 빈 자리 바꾼 뒤 그림을 넣으면 — 되돌림 거절 «꼴을 바꾼 줄» · DOM 무변', async ({ page }) => {
  const errs = await scene(page, {});
  expect(await convert(page)).toBe('ok');
  const r = await page.evaluate(() => { const h = document.getElementById('gX'), ab = h.querySelector('.asset-block');
    const cv = document.createElement('canvas'); cv.width = 20; cv.height = 20; cv.getContext('2d').fillRect(0, 0, 20, 20);
    window.setAssetImageFromSrc(ab, cv.toDataURL('image/png')); window.deselectAll();
    const html = h.outerHTML, b = window.gfConvertFrameToGrid(h); return { ok: b.ok, why: (b.why || []).join(' | '), same: h.isConnected && h.outerHTML === html }; });
  expect([r.ok, r.same]).toEqual([false, true]);
  expect(r.why).toContain('꼴을 바꾼 줄');
  expect(errs).toEqual([]);
});
