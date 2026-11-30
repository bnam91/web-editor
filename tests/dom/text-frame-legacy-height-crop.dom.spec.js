/* text-frame-legacy-height-crop.dom.spec.js — 0.9.14 111 TEXT-FRAME-SHRINK-CROP-01 ⓐ(현빈 9500 · 지디 261129 GO)
 * 옛 문서에 인라인 height 가 남은 «흐름» 글 프레임이 그 높이로 글을 잘랐다(현빈 실측 649×104 · 내용 119 · 0.9.13 215 는 손잡이 «누르는 순간»에만 걷음).
 * 고침(지디 (나) 넓게): «열 때» 잘린 것만(내용 > 인라인) 215 의 몸으로 인라인 height → min-height(fixedH) — js/overlay-handles.js liftCroppedTextFramesOnOpen · 열기 길 셋(save-load).
 * 장면은 모두 «진짜 열기»(serializeProject → applyProjectData)를 거친다.
 * H1 [양성] 옛 픽스처(인라인 104 · H1 104px 긴 글) 열기 = 프레임이 글 높이만큼 · H2 [지킴] 잘림 아닌 옛 문서(인라인 900 > 내용) 열기 = 태그 바이트 그대로
 * H3 [지킴] 손 높이(data-fixed-h = min-height)는 하한 그대로 · H4 [음성] 떠 있는 글 · 자유 프레임 안 글은 인라인 104 그대로
 * H5 PNG(네이티브 CDP 길) · H6 HTML 내보내기 · H7 Figma JSON — 열기 뒤 늘어난 높이(★H5·H7 은 옛 코드도 초록 = 원래 안 잘림 · 지킴 칸)
 * H8 [지킴] 열기만으로 자동저장 예약·dirty·이력 걸음 0 · H9 글꼴 대기 = 대기 중엔 안 잼 · 준비 뒤 펴짐 + 이력 바닥 = 펴진 꼴(⌘Z 로 잘린 꼴 안 감)
 * ★뿌리(지디 (A)): rebindAll 프레임 복원이 글 프레임 min-height(손 높이 fixedH)를 인라인 height 로 박았다(save-load.js) — 글 프레임만 그 폴백을 뺀다
 * H10 [양성] 손 높이 글 프레임 → 저장·열기 → 글 늘림 = 안 잘림 · H11 같은 것 ⌘Z 길 · H12 같은 것 페이지 전환 길 · H13 [지킴] fixedH 하한(t13D-10) — 열고 글 줄여도 손 높이 밑으로 안 줄어듦
 * 지디 리뷰(cbede4257): H14 [양성 ①] flex 행·grid 안(옆 300 · 짧은 글 · 인라인 104) = 열기 바이트 0 · H15 [양성 ②] 이력 있는 페이지 갔다 오기 + 글꼴 대기 = 꼭대기 = 펴진 꼴
 * H16 [양성 ③] 글꼴 대기 중 다른 페이지로 간 뒤 늦은 콜백 = 지금 문서 손 0 · H17 [음성 ⑤] «내용 자르기» 끈 글 프레임(보임 = 잘림 아님) = 손 0
 * 지디 리뷰2(08f45eec9): H18 [양성 ❶] 열기(글꼴 대기) → 안 오른 편집 → 다른 페이지 → 돌아옴(대기) → 준비 = ⌘Z 한 번에 그 편집이 지워짐(바닥에 안 접힘)
 * H19 [양성 ❷] 글꼴 대기 중 입력(이력 안 오름) → 준비 = ⌘Z 로 그 입력이 지워짐 · H20 [음성 ④] 효과(광)로 CSS visible 인 글 프레임 = 열어도 손 0
 * 지디 리뷰3(88e9e1012): (H21 뺌 — 실측: 툴바 넣기는 «도형 추가» 칸을 만들어 접힘 꼴이 아님 · ❶ 접힘 꼴은 H18·H22 가 문다) · H22 [양성 ❶] 누른 채 준비 → 놓은 손짓의 click 편집 = ⌘Z 로 지워짐(재시도가 안 접음)
 * 지디 리뷰5(3f20c4930): H28 [양성 ❶] 숨은 글 프레임 → 편집 → ⌘Z → 보이기 = 올림(되돌리기 뒤 관찰 다시 걸림) · H26b [양성 ❷] fixedH 80(글보다 낮음) · data-height 104 → 열기 · 편집 ⌘Z 뒤 화면 = 올림 그대로(옛 = rebindAll 이 104 다시 박음)
 * 지디 리뷰4(f1bddeaa6): H26 [지킴 ❷ · 정리] 옛 data-height 글 프레임 ⌘Z 뒤 올림 그대로(★실측: 옛 판도 화면은 안 굳음 — 열 때 rebindAll 이 data-height 를 인라인으로 박고 올림이 그 값을 min-height 로 옮겨 ⌘Z 때 «옛 바닥»(minHeight == data-height) 갈래가 건너뜀 · 이 칸은 data-height 걷힘만 빨강) · H27 [양성 ❸] 열 때 숨은(display:none) 글 프레임 = 보이게 되면 올림
 * H23 [양성 ❸] 내용 있는 페이지 지우기 → 다음 장(잘린 옛 프레임) 펴짐 · 편집 ⌘Z 뒤에도 펴짐 · H24 [양성 ❷] 비동기 펴기 바로 뒤 편집 = 미저장으로 남음(버려지지 않음) */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled, ORIGIN } = require('./_root-harness.js');
const LONG = '고디터 꿀팁 — 프레임 폭을 줄여도 글이 잘리면 안 된다';

async function scene(page, { fixedH, inlineH = 104, extra = null, open = true, project = false } = {}) {
  await page.setViewportSize({ width: 1600, height: 1300 });
  const errs = await bootApp(page);
  if (project) {   // 프로젝트 id 가 있어야 자동저장이 돈다(autosave-max-wait-354 꼴) — 미저장 잼(H24·H25)용
    await page.goto(`${ORIGIN}/index.html?project=tf111-${Date.now()}`);
    await page.waitForFunction(() => typeof window.rebindAll === 'function' && typeof window.addSection === 'function', null, { timeout: 20000 });
    await page.waitForFunction(() => document.readyState === 'complete');
  }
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
/* 글꼴 대기 흉내 — status 'loading' + 붙든 ready · __fontsLoaded = status 만 loaded(ready 는 그대로 붙듦) · __relFonts = 둘 다 */
const pendFonts = (page) => page.evaluate(() => {
  let rel; const ready = new Promise((r) => { rel = r; });
  const setStatus = (v) => Object.defineProperty(document.fonts, 'status', { configurable: true, get: () => v });
  window.__fontsLoaded = () => setStatus('loaded');
  window.__relFonts = () => { setStatus('loaded'); rel(document.fonts); };
  setStatus('loading');
  Object.defineProperty(document.fonts, 'ready', { configurable: true, get: () => ready });
});
const settle = (page, ms = 300) => page.evaluate((ms) => new Promise((r) => setTimeout(r, ms)), ms);
const toNewPage = (page) => page.evaluate(async () => {   // addPage 의 async 전환이 끝날 때까지 · 돌아갈 id 를 __pA 에
  const id = window.state.currentPageId; window.__pA = id; window.addPage();
  for (let i = 0; i < 100 && window.state.currentPageId === id; i++) await new Promise((r) => setTimeout(r, 20));
  await new Promise((r) => setTimeout(r, 50));
});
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

test('H9 글꼴 대기 — 대기 중엔 안 잼 · 준비 뒤 펴짐 · 이력·dirty·자동저장 0(바닥 다시 찍기 없음 · 리뷰3 뒤)', async ({ page }) => {
  const errs = await scene(page, { open: false });
  await pendFonts(page);
  await reopen(page);
  const mid = await page.evaluate(() => document.getElementById('TF').style.height);
  expect(mid, '★글꼴 대기 중엔 안 잼(인라인 그대로)').toBe('104px');
  await page.evaluate(() => window.__relFonts());
  await page.evaluate(() => new Promise((r) => setTimeout(r, 300)));
  const d = await dims(page);
  expect(d.fH >= d.textH, `★준비 뒤 펴짐 ${JSON.stringify(d)}`).toBe(true);
  const st = await page.evaluate(() => ({ pos: window.historyPos, dirty: !!window.state?._canvasDirty, pending: !!window.__autoSaveDeferState?.().pending }));
  expect(st, '★이력 0 · dirty 0 · 자동저장 예약 0').toEqual({ pos: 0, dirty: false, pending: false });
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

test('H14 [양성 ①] flex 행·grid 안 글 프레임(인라인 104 · 짧은 글 · 옆 300 stretch) 열기 = 태그 바이트 0', async ({ page }) => {
  const errs = await scene(page, { open: false });
  const pre = await page.evaluate(() => {
    const tf = document.getElementById('TF'), ce = tf.querySelector('[class^="tb-"]'); ce.style.fontSize = '20px'; ce.textContent = '짧은 글'; tf.style.width = '300px';
    const inner = document.querySelector('#sA .section-inner');
    const box = (id, css) => { const w = document.createElement('div'); w.id = id; w.style.cssText = css; inner.appendChild(w); return w; };
    const pic = () => { const d = document.createElement('div'); d.style.cssText = 'width:300px;height:300px;flex:none;background:#ccc'; return d; };
    const fx = box('FX', 'display:flex;flex-direction:row;align-items:stretch;width:700px'); fx.appendChild(tf); fx.appendChild(pic());
    const gd = box('GD', 'display:grid;grid-template-columns:300px 300px;width:700px');
    const tf2 = tf.cloneNode(true); tf2.id = 'TF2'; tf2.querySelector('.text-block').id = 'T2'; gd.appendChild(tf2); gd.appendChild(pic());
    /* 옛 잼(인라인·최소 높이만 걷은 offsetHeight)이 «이웃 300»을 내용으로 읽는지 = 리뷰가 말한 장면이 서는지 */
    const oldMeasure = (el) => { const raw = el.getAttribute('style'); el.style.height = ''; el.style.minHeight = ''; const h = el.offsetHeight; el.setAttribute('style', raw); return h; };
    return [tf, tf2].map((el) => ({ h: el.offsetHeight, old: oldMeasure(el), text: el.querySelector('[class^="tb-"]').offsetHeight }));
  });
  for (const p of pre) {
    expect(p.h, `[전제] 인라인 104 ${JSON.stringify(pre)}`).toBe(104);
    expect(p.old > 104 && p.text < 104, `[전제] 옛 잼 = 이웃 stretch(>104) · 글은 < 104 ${JSON.stringify(pre)}`).toBe(true);
  }
  const s0 = await reopen(page);
  const s1 = await page.evaluate(() => window.serializeProject());
  expect(await page.evaluate(() => [document.getElementById('TF')?.parentElement?.id, document.getElementById('TF2')?.parentElement?.id]), '[전제] 열어도 행·grid 안').toEqual(['FX', 'GD']);
  expect(tfTag(s0, 'TF'), '[전제] 저장본 인라인 104').toContain('height: 104px');
  expect([tfTag(s1, 'TF'), tfTag(s1, 'TF2')], '★둘 다 태그 그대로(fixedH 0 · 인라인 104 그대로)').toEqual([tfTag(s0, 'TF'), tfTag(s0, 'TF2')]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('H15 [지킴] 이력 있는 페이지 갔다 오기 + 글꼴 대기 = 준비 뒤 펴짐 · 사용자 걸음 안 잃음(되살린 더미는 다시 안 찍음 · 리뷰2 ❶)', async ({ page }) => {
  const errs = await scene(page, { open: false });
  await page.evaluate(() => { document.getElementById('sA').dataset.step = '1'; window.pushHistory('a-step'); });
  expect(await page.evaluate(() => window.getHistoryTip().pos), '[전제] A 에 걸음').toBeGreaterThan(0);
  await toNewPage(page);
  await pendFonts(page);
  await page.evaluate(async () => { await window.switchPage(window.__pA); });
  const mid = await page.evaluate(() => ({ h: document.getElementById('TF')?.style.height, pos: window.getHistoryTip().pos }));
  expect(mid.h, '[전제] 돌아옴 · 대기 중엔 안 잼').toBe('104px');
  expect(mid.pos, '[전제] A 이력(바닥 아님)').toBeGreaterThan(0);
  await page.evaluate(() => window.__relFonts()); await settle(page);
  const d = await dims(page);
  expect(d.fH >= d.textH, `★준비 뒤 펴짐 ${JSON.stringify(d)}`).toBe(true);
  await page.evaluate(() => { document.getElementById('sA').dataset.probe = '2'; window.pushHistory('probe'); window.undo(); });
  expect(await page.evaluate(() => [document.getElementById('sA').dataset.step ?? null, document.getElementById('sA').dataset.probe ?? null]), '★⌘Z 한 번 = 방금 걸음만 · A 걸음 그대로').toEqual(['1', null]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('H16 [양성 ③] 글꼴 대기 중 다른 페이지로 간 뒤 늦은 콜백 = 지금 문서 손 0', async ({ page }) => {
  const errs = await scene(page, { open: false });
  await pendFonts(page);
  await reopen(page);   // A 열기 = 늦은 콜백 하나 걸림
  await page.evaluate(() => window.__fontsLoaded());   // status 만 loaded(ready 는 아직) → 다음 열기는 바로 잰다
  await toNewPage(page);
  const injected = await page.evaluate(async (LONG) => {   // B 에 옛 꼴 잘린 글 프레임을 «열기 아닌 길»로 넣는다(붙여넣기 흉내)
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); window.addTextBlock('h1', { content: LONG });
    const tf = [...sec.querySelectorAll('.frame-block[data-text-frame]')].pop(); tf.id = 'TFB'; tf.querySelector('[class^="tb-"]').style.fontSize = '104px'; tf.style.height = '104px';
    return tf.offsetHeight;
  }, LONG);
  expect(injected, '[전제] B 의 넣은 글 프레임 104').toBe(104);
  await page.evaluate(() => window.__relFonts()); await settle(page);
  expect(await page.evaluate(() => document.getElementById('TFB')?.style.height), '★A 열기의 늦은 콜백이 B 를 안 만짐').toBe('104px');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('H17 [음성 ⑤] 「내용 자르기」 켬(computed clip) = 열어도 손 0 · 끔(computed visible) = 기본과 같이 올림', async ({ page }) => {
  const errs = await scene(page, { open: false });
  const ov = await page.evaluate(() => { const tf = document.getElementById('TF'); const ov0 = getComputedStyle(tf).overflow; tf.dataset.clipContent = 'true'; return { ov0, ovOn: getComputedStyle(tf).overflow }; });
  expect(ov, '[전제] 기본 = 안 자름(ⓑ) · 켬 = 자름(computed overflow)').toEqual({ ov0: 'visible', ovOn: 'clip' });
  const s0 = await reopen(page);
  const s1 = await page.evaluate(() => window.serializeProject());
  expect(tfTag(s1), '★켬 = 태그 그대로(자르라는 창)').toBe(tfTag(s0));
  await page.evaluate(() => { document.getElementById('TF').dataset.clipContent = 'false'; });
  expect(await page.evaluate(() => getComputedStyle(document.getElementById('TF')).overflow), '[전제] 끔 = visible').toBe('visible');
  await reopen(page);
  const d = await dims(page);
  expect(d.fH >= d.textH, `★끔 = 기본과 같이 올림 ${JSON.stringify(d)}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('H18 [양성 ❶] 글꼴 대기 열기 → 안 오른 편집 → 다른 페이지 → 돌아옴(대기) → 준비 = ⌘Z 한 번에 그 편집이 지워짐', async ({ page }) => {
  const errs = await scene(page, { open: false });
  await pendFonts(page);
  await reopen(page);   // A 열기 = 미룸
  await page.evaluate(() => { window.pushHistory('e'); document.getElementById('sA').dataset.e = '1'; });   // push-before 꼴 — 바닥과 같아 칸이 안 생기고 편집은 라이브에만
  expect(await page.evaluate(() => window.getHistoryTip()), '[전제] 바닥 하나(편집은 아직 안 오름)').toMatchObject({ pos: 0, len: 1 });
  await toNewPage(page);
  await page.evaluate(async () => { await window.switchPage(window.__pA); });   // 돌아옴 = 되살린 더미 · 또 미룸
  expect(await page.evaluate(() => [document.getElementById('sA').dataset.e ?? null, document.getElementById('TF').style.height]), '[전제] 편집 살아 있음 · 대기 중').toEqual(['1', '104px']);
  await page.evaluate(() => window.__relFonts()); await settle(page);
  await page.evaluate(() => window.undo()); await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  expect(await page.evaluate(() => document.getElementById('sA').dataset.e ?? null), '★⌘Z 한 번에 그 편집이 지워짐(바닥에 접히지 않음)').toBe(null);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('H19 [양성 ❷] 글꼴 대기 중 입력(이력 안 오름) → 준비 = ⌘Z 로 그 입력이 지워짐', async ({ page }) => {
  const errs = await scene(page, { open: false });
  await pendFonts(page);
  await reopen(page);
  await page.evaluate(() => {   // 타이핑 흉내 — 키·입력 사건 + 글자 바뀜 · 이력엔 안 올림
    const ce = document.querySelector('#TF [class^="tb-"]');
    ce.dispatchEvent(new KeyboardEvent('keydown', { key: 'Z', bubbles: true }));
    ce.appendChild(document.createTextNode('ZQ입력'));
    ce.dispatchEvent(new InputEvent('input', { bubbles: true, data: 'ZQ입력', inputType: 'insertText' }));
  });
  expect(await page.evaluate(() => window.getHistoryTip()), '[전제] 바닥 하나').toMatchObject({ pos: 0, len: 1 });
  await page.evaluate(() => window.__relFonts()); await settle(page);
  const d = await dims(page);
  expect(d.fH >= d.textH, `[전제] 펴짐 ${JSON.stringify(d)}`).toBe(true);
  await page.evaluate(() => window.undo()); await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  expect(await page.evaluate(() => document.querySelector('#TF [class^="tb-"]')?.textContent.includes('ZQ입력')), '★⌘Z 로 입력이 지워짐(열기 바닥에 안 접힘)').toBe(false);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('H20 [지킴 ④] 효과(광 tb-glow) 글 프레임도 기본과 같이 올림(ⓑ 뒤 모든 글 프레임이 visible — 작은 상자 = 아래 블럭 위로 넘침)', async ({ page }) => {
  const errs = await scene(page, { open: false });
  const ov = await page.evaluate(() => { document.querySelector('#TF [class^="tb-"]').classList.add('tb-glow'); return getComputedStyle(document.getElementById('TF')).overflow; });
  expect(ov, '[전제] 광 = visible').toBe('visible');
  await reopen(page);
  const d = await dims(page);
  expect(d.fH >= d.textH, `★올림 ${JSON.stringify(d)}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

const ready = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

test('H22 [양성 ❶] 누른 채 글꼴 준비 → 놓은 손짓의 click 편집 = ⌘Z 로 지워짐', async ({ page }) => {
  const errs = await scene(page, { open: false });
  await pendFonts(page);
  await reopen(page);
  await page.evaluate(() => { const b = document.createElement('div'); b.id = 'PB'; b.style.cssText = 'position:fixed;left:4px;top:4px;width:24px;height:24px;z-index:99999;background:#f0f'; b.addEventListener('click', () => { document.getElementById('sA').dataset.clicked = '1'; }); document.body.appendChild(b); });
  await page.mouse.move(16, 16); await page.mouse.down();
  await page.evaluate(() => window.__relFonts()); await settle(page);
  expect(await page.evaluate(() => document.getElementById('TF').style.height), '[전제] 펴짐(누른 채)').toBe('');
  await page.mouse.up(); await settle(page, 200);
  expect(await page.evaluate(() => document.getElementById('sA').dataset.clicked ?? null), '[전제] click 편집 됨').toBe('1');
  await page.evaluate(() => window.undo()); await ready(page);
  expect(await page.evaluate(() => document.getElementById('sA')?.dataset.clicked ?? null), '★⌘Z 로 click 편집이 지워짐(놓은 뒤 재시도가 안 접음)').toBe(null);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('H23 내용 있는 페이지 지우기 → 다음 장 펴짐 · 편집 ⌘Z = 그 편집만', async ({ page }) => {
  const errs = await scene(page, { open: false });   // A = 잘린 옛 글 프레임(라이브)
  await toNewPage(page);
  await page.evaluate(async () => { await window.addSection(); window.confirm = () => true; await window.deletePage(window.state.currentPageId); });
  await ready(page);
  expect(await page.evaluate(() => [window.state.currentPageId === window.__pA, !!document.getElementById('TF')]), '[전제] A 로 옴').toEqual([true, true]);
  const d = await dims(page);
  expect(d.fH >= d.textH, `[전제] 펴짐 ${JSON.stringify(d)}`).toBe(true);
  await page.evaluate(() => { document.getElementById('sA').dataset.probe = '3'; window.pushHistory('probe'); window.undo(); });
  expect(await page.evaluate(() => document.getElementById('sA').dataset.probe ?? null), '★⌘Z 한 번 = 그 편집만 되돌림(바닥 다시 찍기 없음 · 리뷰3 뒤)').toBe(null);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('H24 [양성 ❷] 비동기 펴기 바로 뒤(다음 틱) 편집 = 미저장으로 남음(버려지지 않음)', async ({ page }) => {
  const errs = await scene(page, { open: false, project: true });
  await pendFonts(page);
  await reopen(page);
  await page.waitForFunction(() => !window.hasUnsavedChanges(), null, { timeout: 10000 });
  await page.evaluate(() => { document.fonts.ready.then(() => setTimeout(() => { document.getElementById('sA').dataset.k = '1'; }, 0)); window.__relFonts(); });
  await settle(page, 120);
  const st = await page.evaluate(() => ({ lifted: !document.getElementById('TF').style.height, k: document.getElementById('sA').dataset.k ?? null, unsaved: window.hasUnsavedChanges() }));
  expect([st.lifted, st.k], `[전제] 펴짐 · 편집 됨 ${JSON.stringify(st)}`).toEqual([true, '1']);
  expect(st.unsaved, '★펴기 바로 뒤 편집 = 미저장(억제 창이 삼키지 않음)').toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('H25 [지킴] 비동기 펴기만으론 미저장 0', async ({ page }) => {
  const errs = await scene(page, { open: false, project: true });
  await pendFonts(page);
  await reopen(page);
  await page.waitForFunction(() => !window.hasUnsavedChanges(), null, { timeout: 10000 });
  await page.evaluate(() => window.__relFonts()); await settle(page, 400);
  expect(await page.evaluate(() => [document.getElementById('TF').style.height, window.hasUnsavedChanges()]), '★펴짐 · 미저장 0').toEqual(['', false]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('H26 [지킴 ❷ · 정리] 옛 data-height(120 · 인라인 104) 글 프레임 열기 → 편집 ⌘Z 뒤에도 올림 그대로 · data-height 걷힘', async ({ page }) => {
  const errs = await scene(page, { open: false });
  await page.evaluate(() => { document.getElementById('TF').dataset.height = '120'; });   // 인라인(104)과 다른 옛 data-height — 같으면 rebindAll 의 «옛 바닥»(minHeight == data-height) 갈래가 우연히 건너뛴다
  await reopen(page);
  const d = await dims(page);
  expect(d.fH >= d.textH, `[전제] 열면 올림 ${JSON.stringify(d)}`).toBe(true);
  await page.evaluate(() => { document.getElementById('sA').dataset.probe = '6'; window.pushHistory('probe'); window.undo(); });
  const d2 = await dims(page);
  const dh = await page.evaluate(() => document.getElementById('TF').dataset.height ?? null);
  expect([d2.fH >= d2.textH, d2.styleH, dh], `★⌘Z(rebindAll) 뒤에도 올림 · 인라인 height 0 · data-height 0 ${JSON.stringify(d2)}`).toEqual([true, '', null]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('H27 [양성 ❸] 열 때 숨은(display:none) 글 프레임 = 보이게 되면 올림', async ({ page }) => {
  const errs = await scene(page, { open: false });
  await page.evaluate(() => { const tf = document.getElementById('TF'); const w = document.createElement('div'); w.id = 'HIDW'; w.style.display = 'none'; tf.parentElement.insertBefore(w, tf); w.appendChild(tf); });
  await reopen(page);
  expect(await page.evaluate(() => [document.getElementById('TF')?.parentElement?.id, document.getElementById('TF')?.style.height]), '[전제] 숨은 채 열림 · 못 잼(그대로)').toEqual(['HIDW', '104px']);
  await page.evaluate(() => { document.getElementById('HIDW').style.display = ''; });
  await page.waitForFunction(() => !document.getElementById('TF').style.height, null, { timeout: 3000 }).catch(() => {});
  const d = await dims(page);
  expect(d.fH >= d.textH, `★보이게 되면 올림 ${JSON.stringify(d)}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('H28 [양성 ❶] 숨은 글 프레임 → 편집 → ⌘Z → 보이기 = 올림(되돌리기 뒤 관찰 다시 걸림)', async ({ page }) => {
  const errs = await scene(page, { open: false });
  await page.evaluate(() => { const tf = document.getElementById('TF'); const w = document.createElement('div'); w.id = 'HIDW'; w.style.display = 'none'; tf.parentElement.insertBefore(w, tf); w.appendChild(tf); });
  await reopen(page);
  await page.evaluate(() => { document.getElementById('sA').dataset.probe = '7'; window.pushHistory('probe'); window.undo(); });
  expect(await page.evaluate(() => [document.getElementById('sA').dataset.probe ?? null, document.getElementById('TF')?.parentElement?.id, document.getElementById('TF')?.style.height]), '[전제] ⌘Z 됨 · 숨은 채 · 잘린 꼴').toEqual([null, 'HIDW', '104px']);
  await page.evaluate(() => { document.getElementById('HIDW').style.display = ''; });
  await page.waitForFunction(() => !document.getElementById('TF').style.height, null, { timeout: 3000 }).catch(() => {});
  const d = await dims(page);
  expect(d.fH >= d.textH, `★⌘Z 뒤 보이게 되면 올림 ${JSON.stringify(d)}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('H26b [양성 ❷] fixedH 80(글보다 낮음) · data-height 104 → 열기 · 편집 ⌘Z 뒤 화면 = 올림 그대로', async ({ page }) => {
  const errs = await scene(page, { open: false, fixedH: 80 });
  await page.evaluate(() => { document.getElementById('TF').dataset.height = '104'; });
  await reopen(page);
  const d = await dims(page);
  expect(d.fH >= d.textH, `[전제] 열면 올림 ${JSON.stringify(d)}`).toBe(true);
  await page.evaluate(() => { document.getElementById('sA').dataset.probe = '8'; window.pushHistory('probe'); window.undo(); });
  const d2 = await dims(page);
  expect([d2.fH >= d2.textH, d2.styleH], `★⌘Z(rebindAll) 뒤 화면 = 올림 그대로(옛 = data-height 104 를 다시 박아 잘림/넘침) ${JSON.stringify(d2)}`).toEqual([true, '']);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('H29 [양성 · 미카사 27판] 숨은 B안(잘린 옛 글 프레임) «B안으로 전환» → ⌘Z = 보이는 잘림 0 · ⌘⇧Z = B 올림', async ({ page }) => {
  const errs = await scene(page, { open: false });
  await page.evaluate(() => { window.createVariation(document.getElementById('sA')); });
  await reopen(page);
  const visCrop = () => page.evaluate(() => [...document.querySelectorAll('.frame-block[data-text-frame="true"]')].filter((tf) => tf.getClientRects().length).map((tf) => { const c = tf.querySelector('[class^="tb-"]'); return { fH: tf.offsetHeight, textH: c?.offsetHeight || 0 }; }).filter((d) => d.fH < d.textH));
  const bTf = () => page.evaluate(() => {   // B안의 «TF 사본» = A(sA)에서 TF 가 몇째 글 프레임인지와 같은 자리(사본은 id 를 새로 받는다 · 섹션엔 기본 글 프레임이 먼저 있다)
    const tfs = (sec) => [...sec.querySelectorAll('.frame-block[data-text-frame="true"]')];
    const idx = tfs(document.getElementById('sA')).indexOf(document.getElementById('TF'));
    const b = document.querySelector('.section-block[data-variation="B"]'); const tf = b && tfs(b)[idx]; const c = tf?.querySelector('[class^="tb-"]');
    return b ? { active: b.dataset.variationActive, fH: tf?.offsetHeight, textH: c?.offsetHeight, styleH: tf?.style.height } : null;
  });
  expect(await bTf(), '[전제] B안 숨음 · 잘린 옛 꼴').toMatchObject({ active: '0', styleH: '104px' });
  await page.evaluate(() => window.toggleVariation(document.getElementById('sA')));
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const b1 = await bTf();
  expect(b1.active === '1' && b1.fH >= b1.textH, `[전제] B 보임 · 올림 ${JSON.stringify(b1)}`).toBe(true);
  await page.evaluate(() => window.undo()); await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  expect(await visCrop(), '★⌘Z 뒤 보이는 글 프레임 잘림 0').toEqual([]);
  await page.evaluate(() => window.redo()); await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const b2 = await bTf();
  expect(b2.active === '1' && b2.fH >= b2.textH, `★⌘⇧Z = B 보임 · 올림 ${JSON.stringify(b2)}`).toBe(true);
  expect(await visCrop(), '★⌘⇧Z 뒤도 잘림 0').toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
