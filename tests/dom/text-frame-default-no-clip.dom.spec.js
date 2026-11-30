/* text-frame-default-no-clip.dom.spec.js — 0.9.14 111 ⓑ(현빈 261129 16:59 «추천대로 진행해» · 지디)
 * 글 프레임은 기본 «안 자른다»(overflow visible) — 「내용 자르기」 켬·둥근 모서리만 자른다. 옛: 프레임 기본 자름(clip)이라 작은 상자·큰 글씨 획이 안 보이게 잘렸다.
 * 장면 = 잘린 옛 꼴(인라인 height 104 · H1 104px 긴 글) · 열기 «안 함»(열 때 올림 ⓐ 와 떼어 잰다).
 * N1 [양성] 화면 — computed overflow visible · 104 아래 글자 상자가 그대로 보임(clip 아님)
 * N2 [지킴] PNG(네이티브 CDP 길) — 104 아래 띠에 글 잉크(★옛 판도 초록 = 캡처 클론은 원래 안 잘랐다 · 111 H5 실측)
 * N3 [양성] HTML 내보내기 — 받는 화면 글 프레임 computed overflow visible
 * N4 [지킴] Figma JSON — 글 프레임은 프레임 노드로 안 나가고 글 노드만(자를 상자 0 · ★옛 판도 같음 — 실측: TF 노드 없음)
 * N5 [음성] 「내용 자르기」 켬 = 화면 clip · HTML clip
 * N6 [음성] 둥근 모서리(data-radius 12) = 화면 자름(radius 규칙) · N7 끔(clipContent='false') = visible
 * 지디 리뷰4(f1bddeaa6): N8 [양성 ❶] 내부 외곽선 × 효과 다섯(점·광·부드러운 그림자·기울임·자유변형 모서리) = visible · 술어 false(옛: 내부 외곽선 규칙 (0,4,0) 이 효과 (0,3,0) 을 이겨 잘림)
 * N9 [지킴] 내부 외곽선만 = 자름 · 술어 true */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');
const LONG = '고디터 꿀팁 — 프레임 폭을 줄여도 글이 잘리면 안 된다';

async function scene(page, { clip, radius } = {}) {
  await page.setViewportSize({ width: 1600, height: 1300 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ LONG, clip, radius }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); sec.id = 'sA'; window.applyZoom?.(100);
    window.deselectAll(); window.selectSection(sec); window.addTextBlock('h1', { content: LONG });
    const tb = [...sec.querySelectorAll('.text-block')].pop(); tb.id = 'T'; const tf = tb.closest('.frame-block[data-text-frame]'); tf.id = 'TF';
    tb.querySelector('[class^="tb-"]').style.fontSize = '104px';
    tf.style.height = '104px';
    if (clip) tf.dataset.clipContent = clip;
    if (radius) { tf.dataset.radius = String(radius); tf.style.borderRadius = radius + 'px'; }
    window.deselectAll(); window.clearHistory?.();
  }, { LONG, clip, radius });
  await waitZoomSettled(page, 100);
  return errs;
}
const ov = (page) => page.evaluate(() => getComputedStyle(document.getElementById('TF')).overflow);
async function exportHtml(page) {
  return page.evaluate(async () => {
    const oc = URL.createObjectURL, ok = HTMLAnchorElement.prototype.click; let cap = null;
    URL.createObjectURL = (b) => { cap = b; return 'blob:n3'; }; HTMLAnchorElement.prototype.click = function () {};
    try { await (window.__admin._forceState({ ok: true, isAdmin: true }), window.exportHTMLFile()); } finally { URL.createObjectURL = oc; HTMLAnchorElement.prototype.click = ok; }
    return cap ? await cap.text() : null;
  });
}
async function receivedOverflow(context, html) {
  const p2 = await context.newPage();
  await p2.route('**/*', (r) => r.abort());
  await p2.setContent(html, { waitUntil: 'domcontentloaded' });
  const got = await p2.evaluate(() => { const tf = document.getElementById('TF'); return tf ? getComputedStyle(tf).overflow : null; });
  await p2.close();
  return got;
}
test('N1 [양성] 화면 — 글 프레임 기본 computed overflow visible · 글 상자가 프레임 밖까지', async ({ page }) => {
  const errs = await scene(page);
  const r = await page.evaluate(() => { const tf = document.getElementById('TF'), c = tf.querySelector('[class^="tb-"]'); return { fH: tf.offsetHeight, textH: c.offsetHeight }; });
  expect(r.fH, '[전제] 상자 104').toBe(104);
  expect(r.textH > 200, `[전제] 글이 상자보다 큼 ${JSON.stringify(r)}`).toBe(true);
  expect(await ov(page), '★기본 = 안 자름(computed overflow) — 상자 밖 글이 보인다').toBe('visible');
  expect(errs, errs.join(' | ')).toEqual([]);
});

async function installCdpCapture(page) {
  const cdp = await page.context().newCDPSession(page);
  await page.exposeFunction('__cdpShot', async ({ x = 0, y = 0, width, height }) => (await cdp.send('Page.captureScreenshot', { format: 'png', clip: { x: Math.round(x), y: Math.round(y), width: Math.ceil(width), height: Math.ceil(height), scale: 1 }, captureBeyondViewport: true, fromSurface: true })).data);
  await page.evaluate(() => { const old = window.electronAPI; window.electronAPI = new Proxy({}, { get: (t, k) => (k === 'captureSectionCdp' ? (o) => window.__cdpShot(o) : k === 'captureSection' ? (() => Promise.resolve(null)) : old[k]) }); });
}
test('N2 [지킴] PNG(네이티브 CDP 길) — 104 아래 띠에 글 잉크', async ({ page }) => {
  const errs = await scene(page);
  await installCdpCapture(page);
  const r = await page.evaluate(async () => {
    const ex = await import('/js/io/export-image.js');
    if (!ex.isNativeCapture()) throw new Error('전제: 네이티브 길이 아니다');
    const sec = document.getElementById('sA'), tf = document.getElementById('TF');
    const sr = sec.getBoundingClientRect(), fr = tf.getBoundingClientRect(), z = sr.width / 860;
    const top = (fr.top - sr.top) / z, left = (fr.left - sr.left) / z, w = fr.width / z;
    const clone = await ex.prepareCloneForCapture(sec, 860, true); ex.renderComponentsInClone(clone);
    const { canvas, native } = await ex.captureCloneToCanvas(clone, 860, '#ffffff', true, sec); clone.remove();
    if (!native) throw new Error('전제: native 갈래를 안 탔다');
    const s = canvas.width / 860, g = canvas.getContext('2d');
    const y0 = Math.round((top + 130) * s), y1 = Math.round((top + 330) * s);
    const d = g.getImageData(Math.round(left * s), y0, Math.round(w * s), Math.max(1, y1 - y0)).data;
    let dark = 0; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] < 300) dark++;
    return { dark };
  });
  expect(r.dark > 200, `★104 아래 띠에 글 잉크 ${JSON.stringify(r)}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('N3 [양성] HTML 내보내기 — 받는 화면 글 프레임 computed overflow visible', async ({ page, context }) => {
  const errs = await scene(page);
  const html = await exportHtml(page);
  expect(typeof html, '[전제] 내보낸 HTML 을 가로챘다').toBe('string');
  expect(await receivedOverflow(context, html), '★받는 화면 = 안 자름').toBe('visible');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('N4 [지킴] Figma JSON — 글 프레임은 프레임 노드로 안 나가고 글 노드만(자를 상자 0)', async ({ page }) => {
  const errs = await scene(page);
  const r = await page.evaluate(async () => {
    let txt = null; const oc = URL.createObjectURL; URL.createObjectURL = (b) => { b.text().then((t) => { txt = t; }); return 'blob:n4'; }; const oa = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () {};
    try { await window.exportFigmaJSON(); } finally { URL.createObjectURL = oc; HTMLAnchorElement.prototype.click = oa; }
    for (let i = 0; i < 50 && txt === null; i++) await new Promise((res) => setTimeout(res, 20));
    const ids = []; const walk = (o) => { if (!o || typeof o !== 'object') return; if (o.id === 'TF' || o.id === 'T') ids.push(o.id + ':' + o.type); for (const v of Object.values(o)) walk(v); }; walk(JSON.parse(txt || '{}'));
    return ids;
  });
  console.log('[N4]', JSON.stringify(r));
  expect(r.some((x) => x.startsWith('T:')), `[전제] 글 노드 ${JSON.stringify(r)}`).toBe(true);
  expect(r.some((x) => x.startsWith('TF:')), '★글 프레임 노드 없음 = Figma 에 자를 상자 없음').toBe(false);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('N5 [음성] 「내용 자르기」 켬 = 화면·HTML 자름', async ({ page, context }) => {
  const errs = await scene(page, { clip: 'true' });
  expect(await ov(page), '★켬 = 자름(computed overflow)').toBe('clip');
  const html = await exportHtml(page);
  expect(await receivedOverflow(context, html), '★받는 화면도 자름').toBe('clip');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('N6 [음성] 둥근 모서리 글 프레임 = 자름(radius 규칙) · N7 끔(false) = 안 자름', async ({ page }) => {
  const errs = await scene(page, { radius: 12 });
  expect(await ov(page), '★둥근 = 자름').not.toBe('visible');
  await page.evaluate(() => { const tf = document.getElementById('TF'); delete tf.dataset.radius; tf.style.borderRadius = ''; tf.dataset.clipContent = 'false'; });
  expect(await ov(page), '★끔 = 안 자름').toBe('visible');
  expect(errs, errs.join(' | ')).toEqual([]);
});

const FX = { dot: 1, glow: 1, soft: 1, oblique: 1, corners: 1 };
test('N8 [양성 ❶] 내부 외곽선 × 효과 다섯 = 안 자름(computed visible) · 술어 false', async ({ page }) => {
  const errs = await scene(page);
  const got = {};
  for (const k of Object.keys(FX)) {
    got[k] = await page.evaluate((k) => {
      const tf = document.getElementById('TF'), tb = document.getElementById('T'), ce = tb.querySelector('[class^="tb-"]');
      const keep = [tb.getAttribute('data-fx-soft'), tb.getAttribute('data-fx-oblique'), tb.getAttribute('data-tf-corners')];
      ce.dataset.strokeOn = 'true'; ce.dataset.strokeAlign = 'inside';
      const FXs = {
        dot: () => { const sp = document.createElement('span'); sp.className = 'tb-dot'; sp.id = 'FXS'; sp.textContent = '점'; ce.appendChild(sp); },
        glow: () => { const sp = document.createElement('span'); sp.className = 'tb-glow'; sp.id = 'FXS'; sp.textContent = '광'; ce.appendChild(sp); },
        soft: () => { tb.dataset.fxSoft = 'on'; }, oblique: () => { tb.dataset.fxOblique = 'on'; }, corners: () => { tb.dataset.tfCorners = '1'; },
      };
      FXs[k]();
      const r = [getComputedStyle(tf).overflow, window.clipsContent?.(tf) ?? null];
      document.getElementById('FXS')?.remove(); delete tb.dataset.fxSoft; delete tb.dataset.fxOblique; delete tb.dataset.tfCorners;
      return r;
    }, k);
  }
  console.log('[N8]', JSON.stringify(got));
  for (const k of Object.keys(FX)) expect(got[k], `★내부 외곽선 + ${k} = 보임 · 술어 false`).toEqual(['visible', false]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('N9 [지킴] 내부 외곽선만 = 자름 · 술어 true', async ({ page }) => {
  const errs = await scene(page);
  const r = await page.evaluate(() => { const tf = document.getElementById('TF'), ce = tf.querySelector('[class^="tb-"]'); ce.dataset.strokeOn = 'true'; ce.dataset.strokeAlign = 'inside'; return [getComputedStyle(tf).overflow, window.clipsContent?.(tf) ?? null]; });
  expect(r, '★내부 외곽선만 = 자름').toEqual(['clip', true]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
