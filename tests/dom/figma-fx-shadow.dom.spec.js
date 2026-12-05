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
    /* ★sel = 그 종류 블럭 자신 — addShapeBlock 은 도형을 frame-block 래퍼 안에 넣고 아무것도 안 돌려줘서, 종류를 안 가르면 래퍼(frame)를 집는다(지혜맥 J1 «Received frame» · 장면 버그) */
    const add = (fn, id, sel) => { const before = new Set(sec.querySelectorAll('*')); window.deselectAll(); window.selectSection(sec); const r = fn();
      const el = (r && r.nodeType === 1 && r.matches(sel) ? r : null) || [...sec.querySelectorAll(sel)].find((e) => !before.has(e)); el.id = id; return el; };
    add(() => window.addShapeBlock('rectangle'), 'SH', '.shape-block');
    add(() => window.addAssetBlock('standard'), 'AS', '.asset-block');
    add(() => window.addFrameBlock(), 'FR', '.frame-block');
    add(() => window.addVectorBlock(svg), 'VB', '.vector-block');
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

test('J4 ★반사 = Figma 로 안 보냄 + 문구(figmaReflectText · 두 길 _msgs 가 쓰는 함수) — 있을 때만 · 없으면 빈칸', async ({ page }) => {
  await scene(page);
  expect(await page.evaluate(() => typeof window.figmaReflectText), '[전제] 문구 함수').toBe('function');
  expect(await page.evaluate(() => window.figmaReflectText()), '★반사 없음 = 빈칸').toBe('');
  await page.evaluate(() => { window.setFxReflect(document.getElementById('SH'), { state: 'on' }, { history: false }); window.setFxReflect(document.getElementById('VB'), { state: 'on' }, { history: false }); });
  expect(await page.evaluate(() => window.figmaReflectText()), '★반사 2곳 문구').toMatch(/반사 2곳.*피그마/);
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
  /* 블럭 상자 ±20px 안의 빨강을 센다 — 장면에 빨강 칠은 그림자뿐 · ⛔블럭 오른쪽 밖 띠만 세면 내용이 상자 안쪽에 든 벡터(24 중 2~22)는 그림자도 상자 안이라 0(인텔 디버그 실측: VB 빨강 600 = 상자 안) */
  const x0 = Math.max(0, Math.round(r.left - cr.left) - 20), y0 = Math.max(0, Math.round(r.top - cr.top) - 20), g = cv.getContext('2d').getImageData(x0, y0, Math.round(r.width) + 40, Math.max(1, Math.round(r.height) + 40)).data; let n = 0;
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
  const diag = (id) => page.evaluate(async (id) => { const e = document.getElementById(id), t = e.classList.contains('vector-block') ? e.querySelector('.vb-inner') : e;
    return { fxShadow: e.dataset.fxShadow ?? null, rows: e.dataset.fxShadows ?? null, filter: t.style.filter || '', free: e.dataset.freeLayout || '', w: e.offsetWidth, h: e.offsetHeight }; }, id);
  for (const id of ['AS', 'FR', 'VB']) expect(await h2cReds(page, id), `★${id} 그림자 띠 빨강 픽셀(h2c 폴백) · ${JSON.stringify(await diag(id))}`).toBeGreaterThan(0);
});

test('J3b [지킴] 내보내기는 저장 문서를 안 바꾼다(serializeProject 바이트 전후 같음 · 지디 ⓐ)', async ({ page }) => {
  await scene(page);
  await page.evaluate(() => window.setFxShadow(document.getElementById('AS'), { state: 'on', x: 2, y: 2, blur: 4, color: '#000000', op: 50 }, { history: false }));
  const s0 = await page.evaluate(() => window.serializeProject());
  await page.evaluate(() => window.buildFigmaExportJSON(null));
  expect(await page.evaluate(() => window.serializeProject()), '★저장 문서 바이트 그대로').toBe(s0);
});

test('J6 ★r1 ① 도형(타원) 옛 6키 그림자 = h2c 폴백이 네모 box-shadow 를 안 붙임', async ({ page }) => {
  await scene(page);
  await page.evaluate(() => { const b = window.addShapeBlock('ellipse'); const el = b?.nodeType === 1 ? b : [...document.querySelectorAll('#sF .shape-block')].pop(); el.id = 'EL';
    window.setFxShadow(el, { state: 'on', x: 6, y: 0, blur: 0, color: '#ff0000', op: 100 }, { history: false }); });
  expect(await page.evaluate(() => { const e = document.getElementById('EL'); return { rows: e.dataset.fxShadows === undefined, key: e.dataset.fxShadow }; }), '[전제] 옛 6키(줄 아님)').toEqual({ rows: true, key: 'on' });
  const bs = await page.evaluate(async () => { const sec = document.getElementById('sF'), clone = sec.cloneNode(true); clone.id = 'sF_c'; document.body.appendChild(clone);
    const m = await import(new URL('js/io/h2c-prep.js', document.baseURI).href); m.prepFxShadowsForH2C(clone);
    const v = { bs: clone.querySelector('#EL').style.boxShadow, boxes: clone.querySelectorAll('[data-h2c-fxsh]').length }; clone.remove(); return v; });
  expect(bs, '★타원에 네모 box-shadow 없음 · 그림자 상자 0').toEqual({ bs: '', boxes: 0 });
});

test('J7 ★r1 ② 늘인 벡터(preserveAspectRatio none) 그림자 — h2c 손질 뒤 내용 크기·자리 그대로(±0.5)', async ({ page }) => {
  await scene(page);
  await page.evaluate(() => { const b = document.getElementById('VB'); b.dataset.stretch = '1'; b.dataset.strokeK = '1'; b.dataset.w = '200'; b.dataset.h = '50'; window.renderVector(b);
    window.setFxShadow(b, { state: 'on', x: 6, y: 0, blur: 0, color: '#ff0000', op: 100 }, { history: false }); });
  expect(await page.evaluate(() => document.querySelector('#VB .vb-inner svg')?.getAttribute('preserveAspectRatio')), '[전제] 늘인 벡터').toBe('none');
  const r = await page.evaluate(async () => { const sec = document.getElementById('sF'), clone = sec.cloneNode(true); clone.id = 'sF_c'; document.body.appendChild(clone);
    const box = () => { const p = clone.querySelector('#VB .vb-inner svg path').getBoundingClientRect(); return [p.left, p.top, p.width, p.height]; };
    const b0 = box(); const m = await import(new URL('js/io/h2c-prep.js', document.baseURI).href); m.prepFxShadowsForH2C(clone); const b1 = box(); clone.remove(); return { b0, b1 }; });
  expect(r.b1.map((v, i) => Math.abs(v - r.b0[i]) <= 0.5), `★내용 bbox 그대로 ${JSON.stringify(r.b0.map(Math.round))} → ${JSON.stringify(r.b1.map(Math.round))}`).toEqual([true, true, true, true]);
});

test('J8 ★r1 ③ 내보내기 알림 한 칸 — 반사·반전이 같이 있으면 마지막(보이는) 알림에 둘 다(덮어쓰기 0)', async ({ page }) => {
  await scene(page);
  await page.evaluate(() => { window.setFxReflect(document.getElementById('SH'), { state: 'on' }, { history: false }); document.getElementById('AS').dataset.flipH = '1';
    const g = document.createElement('div'); g.className = 'asset-grain'; g.dataset.grainIntensity = '50'; document.getElementById('AS').appendChild(g); });   // r2 ④ 그레인도 같은 한 줄
  const t = await page.evaluate(async () => { const toasts = []; const oT = window.showToast; window.showToast = (m) => toasts.push(String(m));
    const oC = URL.createObjectURL, oR = URL.revokeObjectURL, oClick = HTMLAnchorElement.prototype.click;
    URL.createObjectURL = () => 'blob:__stub__'; URL.revokeObjectURL = () => {}; HTMLAnchorElement.prototype.click = function () {};
    try { await window.exportFigmaJSON(); } finally { window.showToast = oT; URL.createObjectURL = oC; URL.revokeObjectURL = oR; HTMLAnchorElement.prototype.click = oClick; }
    return toasts; });
  const last = t[t.length - 1] || '';
  expect({ reflect: /반사/.test(last), flip: /반전/.test(last), grain: /그레인/.test(last) }, `★파일 길 마지막 알림 = 반사·반전·그레인 다 · 알림들 ${JSON.stringify(t)}`).toEqual({ reflect: true, flip: true, grain: true });
});

test('J8b ★r2 ④ 업로드 길 알림 한 칸 — 그레인·반사·반전이 마지막(보이는) 알림 한 줄에 다(그레인이 뒤에 따로 덮어쓰기 0)', async ({ page }) => {
  await scene(page);
  await page.evaluate(() => { window.setFxReflect(document.getElementById('SH'), { state: 'on' }, { history: false }); document.getElementById('AS').dataset.flipH = '1';
    const g = document.createElement('div'); g.className = 'asset-grain'; g.dataset.grainIntensity = '50'; document.getElementById('AS').appendChild(g); });
  const t = await page.evaluate(async () => { const toasts = []; const oT = window.showToast, oA = window.alert; window.showToast = (m) => toasts.push(String(m)); window.alert = () => {};
    try { await window.openFigmaUploadModal(); document.getElementById('figma-channel-input').value = 'test-ch';
      document.querySelectorAll('.figma-sec-cb').forEach((cb) => { cb.checked = true; });
      await window.doFigmaUpload(); } catch (e) { toasts.push('ERR ' + e.message); } finally { window.showToast = oT; window.alert = oA; }
    return toasts; });
  const last = t.filter((m) => /반사|반전|그레인/.test(m)).pop() || '', after = t.slice(t.lastIndexOf(last) + 1).filter((m) => /반사|반전|그레인/.test(m));
  expect({ reflect: /반사/.test(last), flip: /반전/.test(last), grain: /그레인/.test(last), after: after.length }, `★업로드 길 알림 한 줄 · 알림들 ${JSON.stringify(t)}`).toEqual({ reflect: true, flip: true, grain: true, after: 0 });
});

test('J5b ★r2 ②③ 자르기 프레임 그림자 상자 = 그 블럭 바로 앞 형제 · z-index 같음 · transform 같음(돌림)', async ({ page }) => {
  await scene(page);
  await page.evaluate(() => { const fr = document.getElementById('FR'); fr.dataset.freeLayout = 'true'; fr.style.width = '200px'; fr.style.height = '80px'; fr.style.zIndex = '80'; fr.style.transform = 'rotate(10deg)';
    window.setFxShadow(fr, { state: 'on', x: 6, y: 0, blur: 0, color: '#ff0000', op: 100 }, { history: false }); });
  const r = await page.evaluate(async () => { const sec = document.getElementById('sF'), clone = sec.cloneNode(true); clone.id = 'sF_c'; document.body.appendChild(clone);
    const m = await import(new URL('js/io/h2c-prep.js', document.baseURI).href); m.prepFxShadowsForH2C(clone);
    const fr = clone.querySelector('#FR'), cs = getComputedStyle(fr), sh = clone.querySelector('[data-h2c-fxsh]');
    const out = sh ? { before: sh.nextElementSibling === fr, z: getComputedStyle(sh).zIndex === cs.zIndex, tf: getComputedStyle(sh).transform === cs.transform } : null; clone.remove(); return out; });
  expect(r, '★그림자 상자 = 앞 형제 · z 같음 · transform 같음').toEqual({ before: true, z: true, tf: true });
});

test('J7b ★r2 덧 맞춤(meet) 벡터 그림자 — h2c 손질 뒤 내용 크기·자리 그대로(±0.5)', async ({ page }) => {
  await scene(page);
  await page.evaluate(() => window.setFxShadow(document.getElementById('VB'), { state: 'on', x: 6, y: 0, blur: 2, color: '#ff0000', op: 100 }, { history: false }));
  const r = await page.evaluate(async () => { const sec = document.getElementById('sF'), clone = sec.cloneNode(true); clone.id = 'sF_c'; document.body.appendChild(clone);
    const box = () => { const p = clone.querySelector('#VB .vb-inner svg path').getBoundingClientRect(); return [p.left, p.top, p.width, p.height]; };
    const b0 = box(); const m = await import(new URL('js/io/h2c-prep.js', document.baseURI).href); m.prepFxShadowsForH2C(clone); const b1 = box(); clone.remove(); return { b0, b1 }; });
  expect(r.b1.map((v, i) => Math.abs(v - r.b0[i]) <= 0.5), `★내용 bbox 그대로 ${JSON.stringify(r.b0.map(Math.round))} → ${JSON.stringify(r.b1.map(Math.round))}`).toEqual([true, true, true, true]);
});
