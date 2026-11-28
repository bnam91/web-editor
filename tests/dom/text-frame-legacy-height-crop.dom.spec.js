/* text-frame-legacy-height-crop.dom.spec.js — 0.9.14 111 TEXT-FRAME-SHRINK-CROP-01 ⓐ(현빈 9500 · 지디 261129 GO)
 * 옛 문서에 인라인 height 가 남은 «흐름» 글 프레임이 그 높이로 글을 잘랐다(현빈 실측 649×104 · 내용 119 · 0.9.13 215 는 손잡이 «누르는 순간»에만 걷음).
 * 고침(지디 (나) 넓게): «열 때» 잘린 것만(내용 > 인라인) 215 의 몸으로 인라인 height → min-height(fixedH) — js/overlay-handles.js liftCroppedTextFramesOnOpen · 열기 길 셋(save-load).
 * 장면은 모두 «진짜 열기»(serializeProject → applyProjectData)를 거친다.
 * H1 [양성] 옛 픽스처(인라인 104 · H1 104px 긴 글) 열기 = 프레임이 글 높이만큼 · H2 [지킴] 잘림 아닌 옛 문서(인라인 900 > 내용) 열기 = 태그 바이트 그대로
 * H3 [지킴] 손 높이(data-fixed-h = min-height)는 하한 그대로 · H4 [음성] 떠 있는 글 · 자유 프레임 안 글은 인라인 104 그대로
 * H5 PNG(네이티브 CDP 길) · H6 HTML 내보내기 · H7 Figma JSON — 열기 뒤 늘어난 높이(★H5·H7 은 옛 코드도 초록 = 원래 안 잘림 · 지킴 칸)
 * H8 [지킴] 열기만으로 자동저장 예약·dirty·이력 걸음 0 · H9 글꼴 대기 = 대기 중엔 안 잼 · 준비 뒤 펴짐 + 이력 바닥 = 펴진 꼴(⌘Z 로 잘린 꼴 안 감)
 * ★뿌리(지디 (A)): rebindAll 프레임 복원이 글 프레임 min-height(손 높이 fixedH)를 인라인 height 로 박았다(save-load.js) — 글 프레임만 그 폴백을 뺀다
 * H10 [양성] 손 높이 글 프레임 → 저장·열기 → 글 늘림 = 안 잘림 · H11 같은 것 ⌘Z 길 · H12 같은 것 페이지 전환 길 · H13 [지킴] fixedH 하한(t13D-10) — 열고 글 줄여도 손 높이 밑으로 안 줄어듦 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');
const LONG = '고디터 꿀팁 — 프레임 폭을 줄여도 글이 잘리면 안 된다';

async function scene(page, { fixedH, inlineH = 104, extra = null, open = true } = {}) {
  await page.setViewportSize({ width: 1600, height: 1300 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ LONG, fixedH, inlineH, extra }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); sec.id = 'sA'; window.applyZoom?.(100);
    window.deselectAll(); window.selectSection(sec); window.addTextBlock('h1', { content: LONG });
    const tb = [...sec.querySelectorAll('.text-block')].pop(); tb.id = 'T'; const tf = tb.closest('.frame-block[data-text-frame]'); tf.id = 'TF';
    tb.querySelector('[class^="tb-"]').style.fontSize = '104px';
    tf.style.height = inlineH + 'px';   // ★옛 문서 꼴(옛 손잡이가 남긴 인라인 height)
    if (fixedH) { tf.dataset.fixedH = String(fixedH); tf.style.minHeight = fixedH + 'px'; }
    if (extra === 'others') {   // 떠 있는 글 · 자유 프레임 안 글(둘 다 인라인 104)
      const ov = tf.cloneNode(true); ov.id = 'OV'; ov.querySelector('.text-block').id = 'T2'; ov.dataset.overlayBlock = 'true'; ov.style.position = 'absolute'; ov.style.left = '20px'; ov.style.top = '20px'; ov.style.width = '400px'; sec.appendChild(ov);
      const fr = document.createElement('div'); fr.className = 'frame-block'; fr.dataset.freeLayout = 'true'; fr.style.cssText = 'width:700px;height:500px;position:relative';
      const ff = tf.cloneNode(true); ff.id = 'FFT'; ff.querySelector('.text-block').id = 'T3'; ff.style.position = 'absolute'; ff.style.left = '0px'; ff.style.top = '0px'; ff.style.width = '400px';
      fr.appendChild(ff); sec.querySelector('.section-inner').appendChild(fr);
    }
    window.deselectAll(); window.clearHistory?.();
  }, { LONG, fixedH, inlineH, extra });
  await waitZoomSettled(page, 100);
  if (open) await reopen(page);
  return errs;
}
/* 진짜 열기 — 저장 문자열을 applyProjectData 로(파일 열기와 같은 길) · 들어가기 전 저장본을 돌려준다 */
async function reopen(page) {
  const s0 = await page.evaluate(async () => { const s = window.serializeProject(); await window.applyProjectData(JSON.parse(s)); return s; });
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  return s0;
}
const tfTag = (s, id = 'TF') => { const p = JSON.parse(s); const m = p.pages[0].canvas.match(new RegExp('<div[^>]*\\bid="' + id + '"[^>]*>')); return m && m[0]; };
const dims = (page, id = 'TF') => page.evaluate((id) => { const tf = document.getElementById(id), c = tf.querySelector('[class^="tb-"]'); return { fH: tf.offsetHeight, textH: c.offsetHeight, styleH: tf.style.height }; }, id);

test('H1 [양성] 옛 픽스처(인라인 height 104) 열기 = 프레임이 글 높이만큼 · 잘림 0', async ({ page }) => {
  const errs = await scene(page);
  const d = await dims(page);
  expect(d.textH > 200, `[전제] 글이 여러 줄(${d.textH})`).toBe(true);
  expect(d.fH >= d.textH, `★프레임 높이 ${d.fH} ≥ 글 높이 ${d.textH}(옛 = 104 로 잘림)`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('H2 [지킴] 잘림 아닌 옛 문서(인라인 900 > 내용) 열기 = 글 프레임 태그 바이트 그대로', async ({ page }) => {
  const errs = await scene(page, { inlineH: 900, open: false });
  const s0 = await reopen(page);
  const s1 = await page.evaluate(() => window.serializeProject());
  expect(tfTag(s0), '[전제] 저장본에 인라인 900').toContain('height: 900px');
  expect(tfTag(s1), '★태그 그대로(인라인 900 · fixedH 0 · 같은 style 원문)').toBe(tfTag(s0));
  expect((await dims(page)).fH, '★보이는 높이 900 그대로').toBe(900);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('H3 [지킴] 손 높이(data-fixed-h = min-height 500)는 하한 그대로', async ({ page }) => {
  const errs = await scene(page, { fixedH: 500 });
  const d = await dims(page);
  expect(d.fH, '★손 높이 하한 500').toBeGreaterThanOrEqual(500);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('H4 [음성] 떠 있는 글 · 자유 프레임 안 글은 열어도 인라인 104 그대로', async ({ page }) => {
  const errs = await scene(page, { extra: 'others' });
  const got = await page.evaluate(() => ['OV', 'FFT'].map((id) => { const e = document.getElementById(id); return e ? [e.offsetHeight, e.style.height, e.dataset.fixedH ?? null] : null; }));
  expect(got, '★둘 다 인라인 104 그대로(이 고침 밖)').toEqual([[104, '104px', null], [104, '104px', null]]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* PNG — 앱이 실제로 쓰는 네이티브 CDP 길(block-opacity B8 · text-highlight-bar H8 꼴) */
async function installCdpCapture(page) {
  const cdp = await page.context().newCDPSession(page);
  await page.exposeFunction('__cdpShot', async ({ x = 0, y = 0, width, height }) => (await cdp.send('Page.captureScreenshot', { format: 'png', clip: { x: Math.round(x), y: Math.round(y), width: Math.ceil(width), height: Math.ceil(height), scale: 1 }, captureBeyondViewport: true, fromSurface: true })).data);
  await page.evaluate(() => { const old = window.electronAPI; window.electronAPI = new Proxy({}, { get: (t, k) => (k === 'captureSectionCdp' ? (o) => window.__cdpShot(o) : k === 'captureSection' ? (() => Promise.resolve(null)) : old[k]) }); });
}
test('H5 PNG(네이티브 CDP 길) — 옛 104px 아래 줄에도 글 잉크', async ({ page }) => {
  const errs = await scene(page);
  await installCdpCapture(page);
  const r = await page.evaluate(async () => {
    const ex = await import('/js/io/export-image.js');
    if (!ex.isNativeCapture()) throw new Error('전제: 네이티브 길이 아니다');
    const sec = document.getElementById('sA'), tf = document.getElementById('TF');
    const sr = sec.getBoundingClientRect(), fr = tf.getBoundingClientRect(), z = sr.width / 860;
    const top = (fr.top - sr.top) / z, left = (fr.left - sr.left) / z, w = fr.width / z, textH = tf.querySelector('[class^="tb-"]').offsetHeight;
    const clone = await ex.prepareCloneForCapture(sec, 860, true); ex.renderComponentsInClone(clone);
    const { canvas, native } = await ex.captureCloneToCanvas(clone, 860, '#ffffff', true, sec); clone.remove();
    if (!native) throw new Error('전제: native 갈래를 안 탔다');
    const s = canvas.width / 860, g = canvas.getContext('2d');
    const y0 = Math.round((top + 130) * s), y1 = Math.round((top + Math.min(textH, 330)) * s);   // 옛 잘림(104) 아래 띠
    const d = g.getImageData(Math.round(left * s), y0, Math.round(w * s), Math.max(1, y1 - y0)).data;
    let dark = 0; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] < 300) dark++;
    return { dark, band: [y0, y1], canvasH: canvas.height };
  });
  console.log('[H5]', JSON.stringify(r));
  expect(r.dark > 200, `★104px 아래 줄에 글 잉크(어두운 픽셀 ${r.dark})`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('H6 HTML 내보내기 — 받는 화면 글 프레임 높이 = 글 높이', async ({ page, context }) => {
  const errs = await scene(page);
  const html = await page.evaluate(async () => {
    const origCreate = URL.createObjectURL, origClick = HTMLAnchorElement.prototype.click;
    let captured = null;
    URL.createObjectURL = (b) => { captured = b; return 'blob:h6'; };
    HTMLAnchorElement.prototype.click = function () {};
    try { await (window.__admin._forceState({ ok: true, isAdmin: true }), window.exportHTMLFile()); } finally { URL.createObjectURL = origCreate; HTMLAnchorElement.prototype.click = origClick; }
    return captured ? await captured.text() : null;
  });
  expect(typeof html, '[전제] 내보낸 HTML 을 가로챘다').toBe('string');
  const p2 = await context.newPage();
  await p2.route('**/*', (r) => r.abort());
  await p2.setViewportSize({ width: 1200, height: 1300 });
  await p2.setContent(html, { waitUntil: 'domcontentloaded' });
  const got = await p2.evaluate(() => { const tf = document.getElementById('TF'); const c = tf?.querySelector('[class^="tb-"]'); return tf ? { fH: tf.offsetHeight, textH: c.offsetHeight } : null; });
  await p2.close();
  expect(got, '[전제] 받는 화면에 글 프레임').not.toBeNull();
  expect(got.textH > 200, `[전제] 여러 줄 ${got.textH}`).toBe(true);
  expect(got.fH >= got.textH, `★받는 화면 프레임 ${got.fH} ≥ 글 ${got.textH}(옛 = 104)`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('H7 Figma JSON — 글 프레임(또는 글) 노드 높이 = 글 높이', async ({ page }) => {
  const errs = await scene(page);
  const r = await page.evaluate(async () => {
    let txt = null; const oc = URL.createObjectURL; URL.createObjectURL = (b) => { b.text().then((t) => { txt = t; }); return 'blob:h7'; }; const oa = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () {};
    try { await window.exportFigmaJSON(); } finally { URL.createObjectURL = oc; HTMLAnchorElement.prototype.click = oa; }
    for (let i = 0; i < 50 && txt === null; i++) await new Promise((res) => setTimeout(res, 20));
    const j = JSON.parse(txt || '{}'); const hits = [];
    const walk = (o) => { if (!o || typeof o !== 'object') return; if (o.id === 'TF' || o.id === 'T') hits.push({ id: o.id, type: o.type, h: o.height }); for (const v of Object.values(o)) walk(v); }; walk(j);
    return { hits, textH: document.querySelector('#TF [class^="tb-"]').offsetHeight };
  });
  console.log('[H7]', JSON.stringify(r));
  const hs = r.hits.filter((x) => typeof x.h === 'number');
  expect(hs.length > 0, `[전제] Figma JSON 에 글 프레임/글 노드 ${JSON.stringify(r)}`).toBe(true);
  expect(Math.max(...hs.map((x) => x.h)) >= r.textH - 1, `★노드 높이 ≥ 글 높이 ${JSON.stringify(r)}(옛 = 104)`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('H8 [지킴] 열기만으로 자동저장 예약·dirty·이력 걸음 0', async ({ page }) => {
  const errs = await scene(page, { open: false });
  await reopen(page);
  await page.evaluate(() => new Promise((r) => setTimeout(r, 300)));
  const st = await page.evaluate(() => ({ lifted: !document.getElementById('TF').style.height, pos: window.historyPos, dirty: !!window.state?._canvasDirty, pending: !!window.__autoSaveDeferState?.().pending }));
  expect(st.lifted, '[전제] 펴짐').toBe(true);
  expect(st, '★이력 0 · dirty 0 · 자동저장 예약 0').toEqual({ lifted: true, pos: 0, dirty: false, pending: false });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('H9 글꼴 대기 — 대기 중엔 안 잼 · 준비 뒤 펴짐 · 이력 바닥 = 펴진 꼴', async ({ page }) => {
  const errs = await scene(page, { open: false });
  await page.evaluate(() => {
    let rel; const ready = new Promise((r) => { rel = r; });
    window.__relFonts = () => { Object.defineProperty(document.fonts, 'status', { configurable: true, get: () => 'loaded' }); rel(document.fonts); };
    Object.defineProperty(document.fonts, 'status', { configurable: true, get: () => 'loading' });
    Object.defineProperty(document.fonts, 'ready', { configurable: true, get: () => ready });
  });
  await reopen(page);
  const mid = await page.evaluate(() => document.getElementById('TF').style.height);
  expect(mid, '★글꼴 대기 중엔 안 잼(인라인 그대로)').toBe('104px');
  await page.evaluate(() => window.__relFonts());
  await page.evaluate(() => new Promise((r) => setTimeout(r, 300)));
  const d = await dims(page);
  expect(d.fH >= d.textH, `★준비 뒤 펴짐 ${JSON.stringify(d)}`).toBe(true);
  const st = await page.evaluate(() => ({ pos: window.historyPos, dirty: !!window.state?._canvasDirty, pending: !!window.__autoSaveDeferState?.().pending }));
  expect(st, '★이력 0 · dirty 0 · 자동저장 예약 0').toEqual({ pos: 0, dirty: false, pending: false });
  /* 바닥 = 펴진 꼴: 편집 한 걸음 → ⌘Z → 여전히 펴짐 */
  await page.evaluate(() => { document.getElementById('sA').dataset.probe = '1'; window.pushHistory?.('probe'); window.undo(); });
  const d2 = await dims(page);
  expect(d2.fH >= d2.textH, `★⌘Z 뒤에도 펴짐(바닥이 잘린 꼴 아님) ${JSON.stringify(d2)}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ── 뿌리: 손 높이(fixedH = min-height 300) 짧은 글 프레임 · 인라인 height 없음(t13D-10 · 215 가 남기는 꼴) ── */
const SHORT = '짧은 글', MANY = '줄 하나<br>줄 둘<br>줄 셋<br>줄 넷<br>줄 다섯';
async function handScene(page) {
  await page.setViewportSize({ width: 1600, height: 1300 });
  const errs = await bootApp(page);
  await page.evaluate(async (SHORT) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); sec.id = 'sA'; window.applyZoom?.(100);
    window.deselectAll(); window.selectSection(sec); window.addTextBlock('h1', { content: SHORT });
    const tb = [...sec.querySelectorAll('.text-block')].pop(); tb.id = 'T'; const tf = tb.closest('.frame-block[data-text-frame]'); tf.id = 'TF';
    tf.style.height = ''; tf.dataset.fixedH = '300'; tf.style.minHeight = '300px';
    window.deselectAll(); window.clearHistory?.();
  }, SHORT);
  await waitZoomSettled(page, 100);
  return errs;
}
const setText = (page, html) => page.evaluate((html) => { document.querySelector('#TF [class^="tb-"]').innerHTML = html; }, html);
async function grownOk(page, label) {
  const pre = await dims(page);
  expect(pre.styleH, `★${label}: 인라인 height 0(손 높이는 min-height 하한일 뿐)`).toBe('');
  await setText(page, MANY);
  const d = await dims(page);
  expect(d.textH > 300, `[전제] 늘린 글이 손 높이보다 큼 ${JSON.stringify(d)}`).toBe(true);
  expect(d.fH >= d.textH, `★${label}: 글 늘림 = 안 잘림 ${JSON.stringify(d)}`).toBe(true);
}

test('H10 [양성] 손 높이 글 프레임 → 저장·열기 → 글 늘림 = 안 잘림', async ({ page }) => {
  const errs = await handScene(page);
  await reopen(page);
  await grownOk(page, '열기');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('H11 [양성] 손 높이 글 프레임 → 편집 ⌘Z → 글 늘림 = 안 잘림', async ({ page }) => {
  const errs = await handScene(page);
  await page.evaluate(() => { document.getElementById('sA').dataset.probe = '1'; window.pushHistory('probe'); window.undo(); });
  expect(await page.evaluate(() => window.getHistoryTip().pos), '[전제] ⌘Z 로 바닥').toBe(0);
  await grownOk(page, '⌘Z');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('H12 [양성] 손 높이 글 프레임 → 페이지 전환 갔다 오기 → 글 늘림 = 안 잘림', async ({ page }) => {
  const errs = await handScene(page);
  await page.evaluate(async () => {   // switchPage 는 async(다른 spec 도 await) — addPage 의 전환이 끝난 뒤 돌아온다
    const id = window.state.currentPageId; window.addPage();
    for (let i = 0; i < 100 && window.state.currentPageId === id; i++) await new Promise((r) => setTimeout(r, 20));
    await new Promise((r) => setTimeout(r, 50)); await window.switchPage(id);
  });
  expect(await page.evaluate(() => !!document.getElementById('TF')), '[전제] 돌아옴').toBe(true);
  await grownOk(page, '페이지 전환');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('H13 [지킴] fixedH 하한 — 열고 글 줄여도 손 높이(300) 밑으로 안 줄어듦', async ({ page }) => {
  const errs = await handScene(page);
  await setText(page, MANY); await reopen(page);
  await setText(page, SHORT);
  const d = await dims(page);
  expect(d.textH < 300, `[전제] 줄인 글 < 300 ${JSON.stringify(d)}`).toBe(true);
  expect(d.fH, `★손 높이 하한 300 ${JSON.stringify(d)}`).toBeGreaterThanOrEqual(300);
  expect(errs, errs.join(' | ')).toEqual([]);
});
