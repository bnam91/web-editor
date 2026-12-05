/* h2c-png-shadow.dom.spec.js — H2C-FALLBACK-TRANSPARENT-PNG-SHADOW-01(지디 261206 GO ⓐ에셋 먼저 ⓑ배경 칠 = 사각 ⓒspread 실측 ⓓ세 소비자 ⓔtainted·decode 실패 = 사각)
 * html2canvas 폴백에서 투명 PNG 에셋 그림자 = 알파 윤곽(화면 filter drop-shadow 와 같은 꼴). 지금 ⒞ = 사각(box-shadow / 빈 상자).
 * 잼 = 소비자 순서 그대로(클론 → neutralizeObjectFitForH2C → bakeAlphaShadowsForH2C(새) → prepFxShadowsForH2C → html2canvas) · 픽셀(빨강 그림자).
 * 덧 단언(지디): 구운 그림은 클론 안에서만(라이브 DOM·저장 문서 손 0) · 캔버스 크기 상한 넘으면 사각. 새 저장 키 0. */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');

async function scene(page, { bg = '' } = {}) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const s = await window.addSection(); s.id = 'sP'; window.applyZoom?.(100); });
  await waitZoomSettled(page, await page.evaluate(() => window.currentZoom));
  await page.evaluate(async (bg) => {
    const sec = document.getElementById('sP'); window.deselectAll(); window.selectSection(sec);
    const before = new Set(sec.querySelectorAll('.asset-block')); window.addAssetBlock('standard');
    const ab = [...sec.querySelectorAll('.asset-block')].find((e) => !before.has(e)); ab.id = 'AP';
    /* ★폭 300 가운데 — 표준 에셋은 섹션 꽉 차 상자 오른쪽 밖 띠가 캡처 밖이었다(인텔 ae027224f 실측 out 0 · 사각 box-shadow 있는데도) */
    ab.style.width = '300px'; ab.style.maxWidth = '300px'; ab.style.marginLeft = 'auto'; ab.style.marginRight = 'auto';
    const W = Math.round(ab.offsetWidth), H = Math.round(ab.offsetHeight);
    /* 상자와 같은 비율의 투명 PNG · 가운데 불투명 검정 원(반지름 = 짧은 변 30%) — 잘림(cover) 없이 그대로 들어가게 */
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
    g.fillStyle = '#000000'; g.beginPath(); g.arc(W / 2, H / 2, Math.min(W, H) * 0.3, 0, Math.PI * 2); g.fill();
    window.setAssetImageFromSrc(ab, cv.toDataURL('image/png'));
    const img = ab.querySelector('.asset-img'); if (img && !img.complete) await new Promise((r) => { img.onload = r; img.onerror = r; });
    if (bg) { ab.dataset.bg = bg; ab.style.backgroundColor = bg; }
    window.setFxShadow(ab, { state: 'on', x: 8, y: 8, blur: 0, color: '#ff0000', op: 100 }, { history: false });
    window.deselectAll(); window.clearHistory?.();
  }, bg);
  return errs;
}
/** 소비자 순서 그대로 찍고 픽셀: ring = 원 오른쪽 둘레 바로 밖(상자 안 · 그림자 원이 8px 밀려 덮는 자리) · out = 상자 오른쪽 밖 띠(사각 그림자만 칠하는 자리) */
const cap = (page, opts = {}) => page.evaluate(async (opts) => {
  const sec = document.getElementById('sP'), clone = sec.cloneNode(true); clone.id = 'sP_c'; clone.style.width = sec.offsetWidth + 'px'; document.body.appendChild(clone);
  const cs = await import(new URL('js/io/capture-safety.js', document.baseURI).href), hp = await import(new URL('js/io/h2c-prep.js', document.baseURI).href);
  await cs.neutralizeObjectFitForH2C(clone);
  const baked = typeof hp.bakeAlphaShadowsForH2C === 'function' ? await hp.bakeAlphaShadowsForH2C(clone, opts) : null;
  hp.prepFxShadowsForH2C(clone);
  const ab = clone.querySelector('#AP'), cr = clone.getBoundingClientRect(), r = ab.getBoundingClientRect();
  const W = r.width, H = r.height, cx = r.left - cr.left + W / 2, cy = r.top - cr.top + H / 2, rad = Math.min(W, H) * 0.3;
  const canvas = await window.html2canvas(clone, { scale: 1, useCORS: true, backgroundColor: '#ffffff', logging: false });
  const red = (x, y, w, h) => { const d = canvas.getContext('2d').getImageData(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 150 && d[i + 1] < 90 && d[i + 2] < 90) n++; return n; };
  const out = { W: Math.round(W), H: Math.round(H), baked, ring: red(cx + rad + 1, cy + 2, 5, 4), out: red(r.right - cr.left + 1, r.top - cr.top + 10, 6, H - 20), boxes: clone.querySelectorAll('[data-h2c-fxsh]').length,
    boxShadow: ab.style.boxShadow || '' };
  clone.remove(); return out;
}, opts);

test('A1 ★투명 PNG 에셋 그림자 = 알파 윤곽 — 원 둘레 밖(상자 안) 빨강 > 0 · 상자 밖 사각 띠 빨강 0', async ({ page }) => {
  const errs = await scene(page);
  const r = await cap(page);
  expect({ ring: r.ring > 0, out: r.out }, `★알파 윤곽 그림자 · ${JSON.stringify(r)}`).toEqual({ ring: true, out: 0 });
  expect(errs).toEqual([]);
});

test('A2 [지킴] 배경 칠 있는 에셋 = 상자가 곧 윤곽 → 사각 그대로(상자 밖 띠 빨강 > 0)', async ({ page }) => {
  await scene(page, { bg: '#ffffff' });
  const r = await cap(page);
  expect(r.out > 0, `★배경 칠 = 사각 · ${JSON.stringify(r)}`).toBe(true);
});

test('A4 [지킴] decode 실패(못 읽는 그림) = 사각 그대로 · 오류 0', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => { const img = document.querySelector('#AP .asset-img'); img.src = 'http://127.0.0.1:9/none.png'; });
  const r = await cap(page);
  expect({ baked: r.baked ?? 0, rect: r.out > 0 || r.boxes > 0 || /px/.test(r.boxShadow) }, `★실패 = 사각 · ${JSON.stringify(r)}`).toEqual({ baked: 0, rect: true });
  expect(errs).toEqual([]);
});

test('A5 ★구운 그림 = 클론 안에서만 — 라이브 DOM 에 표식 0 · 저장 문서 바이트 그대로 · 구운 블럭에 사각 두 겹 0', async ({ page }) => {
  await scene(page);
  const s0 = await page.evaluate(() => window.serializeProject());
  const r = await cap(page);
  expect({ baked: r.baked, boxes: r.boxes, boxShadow: r.boxShadow }, `★구움 1 · ⒞ 사각 0 · ${JSON.stringify(r)}`).toEqual({ baked: 1, boxes: 1, boxShadow: '' });
  expect(await page.evaluate(() => document.querySelectorAll('#canvas [data-h2c-fxsh], #canvas [data-h2c-alpha]').length), '★라이브 DOM 표식 0').toBe(0);
  expect(await page.evaluate(() => window.serializeProject()), '★저장 문서 바이트 그대로').toBe(s0);
});

test('A6 ★캔버스 크기 상한 넘으면 굽지 않고 사각(메모리)', async ({ page }) => {
  await scene(page);
  const r = await cap(page, { maxPx: 100 });
  expect({ baked: r.baked, rect: r.out > 0 }, `★상한 넘음 = 사각 · ${JSON.stringify(r)}`).toEqual({ baked: 0, rect: true });
});
