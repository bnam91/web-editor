/* figma-fx-shadow.dom.spec.js — FIGMA-EXPORT-SHADOW-REFLECTION-SHAPES-01(지디 261206 설계 OK ⓐ~ⓓ) 보내는 쪽
 * 도형·에셋·프레임·벡터 그림자 → Figma JSON 그 블럭 effects(DROP_SHADOW/INNER_SHADOW · 끈 줄 뺌) · 그림자 없으면 effects 칸 없음(옛 JSON 바이트)
 * 반사 = 안 보냄 + 알림(figmaGrainNotice 꼴). 그림자 값 = fxShadowsOf 한 함수(옛 6키·줄 둘 다). 새 저장 키 0. */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');

const SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M2 2h20v20H2z" fill="#000000"/></svg>';
async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (svg) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); sec.id = 'sF';
    const add = (fn, id) => { const before = new Set(sec.querySelectorAll('*')); window.deselectAll(); window.selectSection(sec); const r = fn();
      const el = (r && r.nodeType === 1 ? r : null) || [...sec.querySelectorAll('.shape-block, .asset-block, .frame-block, .vector-block')].find((e) => !before.has(e)); el.id = id; return el; };
    add(() => window.addShapeBlock('rectangle'), 'SH');
    add(() => window.addAssetBlock('standard'), 'AS');
    add(() => window.addFrameBlock(), 'FR');
    add(() => window.addVectorBlock(svg), 'VB');
    window.deselectAll(); window.clearHistory?.();
  }, SVG);
  await waitZoomSettled(page, await page.evaluate(() => window.currentZoom));
  return errs;
}
/** Figma JSON 에서 id 로 노드 하나 — 어느 깊이든 */
const nodeOf = (page, id) => page.evaluate((id) => { let hit = null; const walk = (v) => { if (hit || v == null || typeof v !== 'object') return; if (v.id === id && typeof v.type === 'string') { hit = v; return; } Object.values(v).forEach(walk); };
  walk(window.buildFigmaExportJSON(null)); return hit; }, id);
const DROP = (x, y, blur, spread, a, rgb = [0, 0, 0]) => ({ type: 'DROP_SHADOW', color: { r: rgb[0], g: rgb[1], b: rgb[2], a }, offset: { x, y }, radius: blur, spread, visible: true, blendMode: 'NORMAL' });

test('J1 ★도형 그림자 줄(drop 켬 · inner 켬 · drop 끔) → effects = DROP_SHADOW·INNER_SHADOW(끈 줄 뺌 · op → a · 색 0~1)', async ({ page }) => {
  await scene(page);
  await page.evaluate(() => window.setFxShadows(document.getElementById('SH'), [
    { type: 'drop', on: true, x: 2, y: 3, blur: 4, spread: 1, color: '#ff0000', op: 50 },
    { type: 'inner', on: true, x: 0, y: 1, blur: 2, spread: 0, color: '#000000', op: 25 },
    { type: 'drop', on: false, x: 9, y: 9, blur: 9, spread: 0, color: '#000000', op: 100 }], { history: false }));
  const n = await nodeOf(page, 'SH');
  expect(n?.type, '[전제] 도형 노드').toBe('shape');
  expect(n.effects, '★도형 effects').toEqual([DROP(2, 3, 4, 1, 0.5, [1, 0, 0]), { ...DROP(0, 1, 2, 0, 0.25), type: 'INNER_SHADOW' }]);
});

test('J2 ★에셋·프레임·벡터 그림자(옛 6키 길) → 그 노드 effects = DROP_SHADOW', async ({ page }) => {
  await scene(page);
  for (const id of ['AS', 'FR', 'VB']) await page.evaluate((id) => window.setFxShadow(document.getElementById(id), { state: 'on', x: 2, y: 2, blur: 4, color: '#000000', op: 50 }, { history: false }), id);
  for (const id of ['AS', 'FR', 'VB']) {
    const n = await nodeOf(page, id);
    expect(!!n, `[전제] ${id} 노드`).toBe(true);
    expect(n.effects, `★${id} effects = DROP_SHADOW`).toEqual([DROP(2, 2, 4, 0, 0.5)]);
  }
});

test('J3 [지킴] 그림자 없는 판 = 어느 노드에도 effects 칸 없음(옛 JSON 바이트 그대로)', async ({ page }) => {
  await scene(page);
  const s = await page.evaluate(() => JSON.stringify(window.buildFigmaExportJSON(null)));
  expect(s.length, '[전제] JSON').toBeGreaterThan(100);
  expect(s.includes('"effects"'), '★effects 칸 0').toBe(false);
});

test('J4 ★반사 = Figma 로 안 보냄 + 알림 한 줄(있을 때만) · 없으면 0', async ({ page }) => {
  await scene(page);
  const notice = () => page.evaluate(() => { const t = []; const o = window.showToast; window.showToast = (m) => t.push(String(m));
    let n; try { n = window.figmaReflectNotice?.(); } finally { window.showToast = o; } return { fn: typeof window.figmaReflectNotice, n, t }; });
  const z = await notice();
  expect({ fn: z.fn, n: z.n, toasts: z.t.length }, '★반사 없음 = 0 · 알림 0').toEqual({ fn: 'function', n: 0, toasts: 0 });
  await page.evaluate(() => { window.setFxReflect(document.getElementById('SH'), { state: 'on' }, { history: false }); window.setFxReflect(document.getElementById('VB'), { state: 'on' }, { history: false }); });
  const r = await notice();
  expect({ n: r.n, toast: r.t.some((m) => /반사 2곳/.test(m) && /피그마/.test(m)) }, `★반사 2곳 = 알림 한 줄 · ${JSON.stringify(r.t)}`).toEqual({ n: 2, toast: true });
  const s = await page.evaluate(() => JSON.stringify(window.buildFigmaExportJSON(null)));
  expect(/reflect/i.test(s), '★반사는 JSON 에 안 실림').toBe(false);
});

/* ④ html2canvas 폴백(브라우저·하네스·forceH2C) — 옛 6키 길(블럭/.vb-inner filter drop-shadow)은 h2c 가 filter 를 못 그려 그림자 0 → 사각 = box-shadow · 벡터 = svg filter */
const h2cReds = (page, id) => page.evaluate(async (id) => {
  const src = document.getElementById(id), sec = src.closest('.section-block');
  const clone = sec.cloneNode(true); clone.id = sec.id + '_c'; clone.style.width = '860px'; document.body.appendChild(clone);
  const m = await import(new URL('js/io/h2c-prep.js', document.baseURI).href);
  m.prepFxShadowsForH2C(clone);
  const el = clone.querySelector('#' + CSS.escape(id)), cr = clone.getBoundingClientRect(), r = el.getBoundingClientRect();
  const cv = await window.html2canvas(clone, { scale: 1, useCORS: true, backgroundColor: '#ffffff', logging: false });
  clone.remove();
  /* 블럭 오른쪽 밖 띠(그림자 오프셋 6 자리)만 센다 — 다른 블럭 칠과 안 섞이게 */
  const x0 = Math.round(r.right - cr.left), y0 = Math.round(r.top - cr.top), g = cv.getContext('2d').getImageData(x0, y0, 8, Math.max(1, Math.round(r.height))).data; let n = 0;
  for (let i = 0; i < g.length; i += 4) if (g[i] > 150 && g[i + 1] < 90 && g[i + 2] < 90) n++;
  return n;
}, id);

test('J5 ★html2canvas 폴백 — 에셋·떠 있는 프레임·벡터 그림자(옛 6키 filter 길)가 그려짐(빨강 그림자 띠 픽셀 > 0)', async ({ page }) => {
  await scene(page);
  await page.evaluate(() => {
    const fr = document.getElementById('FR'); fr.dataset.freeLayout = 'true'; fr.style.width = '200px'; fr.style.height = '80px'; fr.style.background = '#eeeeee';
    const as = document.getElementById('AS'); as.style.width = '200px';
    for (const id of ['AS', 'FR', 'VB']) window.setFxShadow(document.getElementById(id), { state: 'on', x: 6, y: 0, blur: 0, color: '#ff0000', op: 100 }, { history: false });
  });
  expect(await page.evaluate(() => typeof window.html2canvas), '[전제] html2canvas').toBe('function');
  for (const id of ['AS', 'FR', 'VB']) expect(await h2cReds(page, id), `★${id} 그림자 띠 빨강 픽셀(h2c 폴백)`).toBeGreaterThan(0);
});
