/* frame-grid-9470-r1-reds.dom.spec.js — ⑦ 빨강 덧(대성 261210 · 바탕 be9fa3a20 = 빨강 기대 · 네갭 고침 뒤 초록) · 시험 = 샤샤
 *   G1~G4 GIF 절(탑 14052 교차): 새 그리드 호스트·머리띠 고름 = GIF 만들기(#open-anim-btn)가 표준 GIF 절(data-sec="gif" · 첫 접힘 · Template 앞) · Export 절 안 GIF 0
 *            · [지킴] 칸·칸 범위 고름 = GIF 단추·GIF 절 0
 *   M1 보통 프레임 회전 끌기(#ss-rotate-deg-scrub) 한 번 = pushHistory 한 번 · ⌘Z 한 번 = 앞 각도(지디 ⑦ 관리자 문 리뷰 r1 M1 · prop-frame.js wireRotRow 두 번 = merge 찌꺼기)
 *   M2 칸 선(.fg-lines) 든 새 그리드 저장본 열기만(+ 배율·창 크기 = 편집 아님) = 저장 예약 0(hasUnsavedChanges false · 'saving' 0) · 행동만(명부 단언 0 — 네갭 고침 = 감시 판정에만 층 술어 · 명부 넣으면 PNG·HTML 캡처에서 칸 선 사라짐 · 지디 수렴 · 대성 261210)
 *   M2b [양성대조 · 지킴] 칸 선 든 그리드 HTML 내보내기 = 칸 선 층(.fg-lines) 그대로 실림
 *   BL 패딩 제외 에셋(패딩 제외 토글 · 음수 margin) 프레임 안쪽 오른 변 자석에 붙게 코너 손잡이 끌기(가운데 선 = 칸만) → 붙은 뒤 data-full-bleed·음수 margin 그대로 · 폭만 바뀜(지디 #2 · overlay-handles.js cellMagnetResize 콜백)
 *   값 넣기·고름·끌기 = 진짜 마우스·키 · 관리자 켬 = __admin._forceState(새 그리드 차림)
 * ⛔고정 대기 0 · 공유 하네스 손 0 · 인텔 = 문법만(판 = 인텔 줄) */
const { test, expect } = require('@playwright/test');
const { bootApp, openPos, ROOT, ORIGIN } = require('./_root-harness.js');
const fs = require('fs'), path = require('path');
/* M2 자 고침(M2d 양성대조 빨강 = 하네스 bootApp 판은 자동저장 감시가 안 섬 · 대성 261210): 프로젝트 id 로 열고 가짜 electronAPI 가 save* 부름을 적는 판(frame-grid-webflow-autosave boot 꼴 그대로) */
const PID = 'proj_1700000013000';
const MIME = { '.js': 'application/javascript', '.mjs': 'application/javascript', '.css': 'text/css', '.html': 'text/html', '.svg': 'image/svg+xml', '.png': 'image/png' };
async function bootSave(page) {
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await page.setViewportSize({ width: 1500, height: 1100 });
  await page.addInitScript(() => { window.__saves = []; window.electronAPI = new Proxy({}, { get: (_, k) => ((...a) => {
    if (/^save/i.test(String(k))) window.__saves.push({ k: String(k), at: Date.now() }); return Promise.resolve(null); }) }); });
  await page.route(`${ORIGIN}/**`, async (r) => { const u = new URL(r.request().url()); const f = path.join(ROOT, decodeURIComponent(u.pathname));
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.fulfill({ status: 404, body: '' });
    return r.fulfill({ contentType: MIME[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }); });
  await page.goto(`${ORIGIN}/index.html?project=${PID}`);
  await page.waitForFunction(() => typeof window.rebindAll === 'function' && typeof window.addFrameGrid === 'function', null, { timeout: 20000 });
  await page.evaluate(async () => { window.__admin?._forceState?.({ ok: true, isAdmin: true }); window.confirm = () => true; window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove()); await window.addSection(); window.deselectAll(); window._activeFrame = null; });
  return errs;
}
/* 조용 = 더러움·예약 0 + save* 수 2초(4×500ms) 그대로 — webflow-autosave «2초 조용» 꼴 */
async function quiet(page, msg) {
  await expect.poll(() => page.evaluate(() => window.hasUnsavedChanges()), { message: `[차림:${msg} 더러움 0]`, timeout: 20000 }).toBe(false);
  let prev = -1, still = 0;
  await expect.poll(async () => { const n = await page.evaluate(() => window.__saves.length); still = n === prev ? still + 1 : 0; prev = n; return still; }, { message: `[차림:${msg} save 2초 조용]`, timeout: 20000, intervals: [500] }).toBeGreaterThanOrEqual(4);
}

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));
async function boot(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    window.__admin?._forceState?.({ ok: true, isAdmin: true }); window.confirm = () => true; window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); window.deselectAll(); window._activeFrame = null;
  });
  return errs;
}
const ctr = (page, id) => page.evaluate((id) => { const r = document.getElementById(id).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, id);
async function grid(page, { lines = false } = {}) {
  const s = await page.evaluate((lines) => {
    const sec = document.querySelector('#canvas .section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const host = window.addFrameGrid({ cols: 2, rows: 2, colGap: 24, rowGap: 16, cellPad: 8 }); const h = document.getElementById(host);
    if (lines) { const m = { col: { on: true, w: 2, color: '#111827' }, row: { on: true, w: 2, color: '#111827' }, box: { w: 1, color: '#111827' } };
      if (window.frameGridSetLines) window.frameGridSetLines(h, m); else { h.dataset.gridLines = JSON.stringify(m); window.frameGridLinesSyncAll?.(sec); } }
    const cells = [...h.children].filter((k) => window.isFrameGridCell(k)).sort((a, b) => (+a.dataset.gr - +b.dataset.gr) || (+a.dataset.gc - +b.dataset.gc)).map((k) => k.id);
    window.rebindAll?.({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.();
    h.scrollIntoView({ block: 'center', behavior: 'instant' });
    return { host, cells };
  }, lines);
  await settle(page);
  return s;
}
const hostPicked = (page, host) => page.evaluate((host) => { const h = document.getElementById(host); return h.classList.contains('selected') && window._activeFrame === h; }, host);
async function pickHost(page, s) { const p = await ctr(page, s.cells[3]); await page.mouse.click(p.x, p.y); await frames2(page); expect(await hostPicked(page, s.host), '[차림:호스트 고름]').toBe(true); }

/* GIF 단추·절 자리 — 단추 있나 · 든 절 키 · 접힘 · Template 절 앞인가 · Export 절 안 GIF 수 */
const gifLook = (page) => page.evaluate(() => {
  const b = document.querySelector('#panel-right #open-anim-btn'); const sec = b?.closest('.prop-section[data-sec]');
  const fold = sec?.querySelector(':scope > .prop-sec-head [data-fold-for]');
  const tpl = document.querySelector('#panel-right .prop-section[data-sec="template"]');
  const exp = [...document.querySelectorAll('#panel-right .prop-section[data-sec="export"]')];
  return { btn: !!b, sec: sec?.dataset.sec ?? null, folded: fold ? fold.getAttribute('aria-expanded') === 'false' : null,
    beforeTpl: !!(sec && tpl && (sec.compareDocumentPosition(tpl) & Node.DOCUMENT_POSITION_FOLLOWING)),
    gifSecs: document.querySelectorAll('#panel-right .prop-section[data-sec="gif"]').length,
    gifInExport: exp.reduce((n, e) => n + e.querySelectorAll('#open-anim-btn').length, 0) };
});
const GIF_WANT = { btn: true, sec: 'gif', folded: true, beforeTpl: true, gifSecs: 1, gifInExport: 0 };
const GIF_NONE = { btn: false, sec: null, folded: null, beforeTpl: false, gifSecs: 0, gifInExport: 0 };

test('G1 새 그리드 호스트 고름 = GIF 만들기 = 표준 GIF 절(gif · 첫 접힘 · Template 앞) · Export 안 GIF 0', async ({ page }) => {
  const errs = await boot(page); const s = await grid(page);
  await pickHost(page, s);
  expect(await gifLook(page), 'G1 호스트 GIF 절').toEqual(GIF_WANT);
  expect(errs).toEqual([]);
});
test('G2 머리띠(행 band) 고름 = GIF 만들기 = 표준 GIF 절 · Export 안 GIF 0', async ({ page }) => {
  const errs = await boot(page); const s = await grid(page);
  await pickHost(page, s);
  const sel = '#ss-handles-overlay .fg-band[data-axis="row"][data-i="0"]';
  const r = await page.evaluate((sel) => { const e = document.querySelector(sel); if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2, own: document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2) === e }; }, sel);
  expect(r && r.own, '[차림:행 머리띠 누를 점 임자]').toBe(true);
  await page.mouse.click(r.x, r.y); await frames2(page);
  expect(await page.evaluate((h) => window.frameGridBandSel?.()?.host?.id === h, s.host), '[차림:머리띠 고름]').toBe(true);
  expect(await gifLook(page), 'G2 머리띠 GIF 절').toEqual(GIF_WANT);
  expect(errs).toEqual([]);
});
test('G3 [지킴] 칸 고름 = GIF 단추·GIF 절 0', async ({ page }) => {
  const errs = await boot(page); const s = await grid(page);
  await pickHost(page, s);
  const p = await ctr(page, s.cells[0]); await page.mouse.click(p.x, p.y); await frames2(page);
  expect(await page.evaluate((c) => window._activeFrame?.id === c, s.cells[0]), '[차림:칸 고름]').toBe(true);
  expect(await gifLook(page), 'G3 칸 = GIF 0').toEqual(GIF_NONE);
  expect(errs).toEqual([]);
});
test('G4 [지킴] 칸 범위(⇧) 고름 = GIF 단추·GIF 절 0', async ({ page }) => {
  const errs = await boot(page); const s = await grid(page);
  await pickHost(page, s);
  const p = await ctr(page, s.cells[0]); await page.mouse.click(p.x, p.y); await frames2(page);
  const q = await ctr(page, s.cells[1]); await page.keyboard.down('Shift'); await page.mouse.click(q.x, q.y); await page.keyboard.up('Shift'); await frames2(page);
  expect(await page.evaluate((h) => document.getElementById(h).querySelectorAll(':scope > .fg-cell-selected').length, s.host), '[차림:범위 둘]').toBe(2);
  expect(await gifLook(page), 'G4 범위 = GIF 0').toEqual(GIF_NONE);
  expect(errs).toEqual([]);
});

test('M1 보통 프레임 회전 아이콘 끌기 한 번 = pushHistory 한 번 · ⌘Z 한 번 = 앞 각도', async ({ page }) => {
  const errs = await boot(page);
  const id = await page.evaluate(async () => {
    const c = document.getElementById('canvas'), sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const b = new Set(c.querySelectorAll('.frame-block')); await window.addFrameBlock(); const f = [...c.querySelectorAll('.frame-block')].find((e) => !b.has(e)); f.id = f.id || 'm1f';
    window.deselectAll(); f.classList.add('selected'); window._activeFrame = f; window.showFrameProperties(f); window.clearHistory?.(); window.pushHistory?.();
    f.scrollIntoView({ block: 'center', behavior: 'instant' }); return f.id;
  });
  await openPos(page); await frames2(page);
  const deg0 = await page.evaluate((id) => document.getElementById(id).dataset.rotateDeg ?? '0', id);
  await page.evaluate(() => { window.__m1push = 0; const o = window.pushHistory; window.pushHistory = (...a) => { window.__m1push++; return o?.(...a); }; });
  const l = page.locator('#panel-right #ss-rotate-deg-scrub'); await l.scrollIntoViewIfNeeded(); const r = await l.boundingBox();
  expect(r, '[차림:회전 끌기 아이콘 보임]').toBeTruthy();
  const x = r.x + r.width / 2, y = r.y + r.height / 2;
  await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + 15, y, { steps: 3 }); await page.mouse.move(x + 30, y, { steps: 3 }); await page.mouse.up(); await frames2(page);
  const deg1 = await page.evaluate((id) => document.getElementById(id).dataset.rotateDeg ?? '0', id);
  expect(deg1, '[차림:끌기로 각도 바뀜]').not.toBe(deg0);
  const push = await page.evaluate(() => window.__m1push);
  await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); await settle(page);
  const degU = await page.evaluate((id) => document.getElementById(id)?.dataset.rotateDeg ?? '0', id);
  expect({ push, undoBack: degU === deg0 }, `M1 끌기 한 번 = 이력 한 칸(받음 ${push}) · ⌘Z 한 번 = 앞 각도 ${deg0}(받음 ${degU})`).toEqual({ push: 1, undoBack: true });
  expect(errs).toEqual([]);
});

test('M2 칸 선 든 새 그리드 저장본 열기만 · 배율·창 크기 바꿈(편집 아님) = 저장 예약 0', async ({ page }) => {
  const errs = await bootSave(page); const s = await grid(page, { lines: true });
  expect(await page.evaluate((h) => !!document.getElementById(h).querySelector('.fg-lines'), s.host), '[차림:칸 선 층 있음]').toBe(true);
  const saved = await page.evaluate(() => window.serializeProject());
  await page.evaluate(async (o) => { window.deselectAll(); window._activeFrame = null; document.getElementById('canvas').innerHTML = ''; await window.applyProjectData(JSON.parse(o)); }, saved);
  await settle(page);
  expect(await page.evaluate(() => document.querySelectorAll('#canvas .fg-lines').length), '[전제] 열기 뒤 칸 선 층(.fg-lines) 그려짐(저장본엔 없음 · 열 때 관찰자가 붙임)').toBeGreaterThan(0);
  await quiet(page, '열기 뒤');
  await page.evaluate(() => { const ind = document.getElementById('autosave-indicator'); window.__m2saving = 0; if (!ind) return; const d = Object.getOwnPropertyDescriptor(Element.prototype, 'className');
    Object.defineProperty(ind, 'className', { configurable: true, get() { return d.get.call(this); }, set(v) { if (v === 'saving') window.__m2saving++; d.set.call(this, v); } }); });
  await page.evaluate(() => window.applyZoom?.(80)); await settle(page);
  await page.setViewportSize({ width: 1300, height: 1000 }); await settle(page);
  await page.evaluate(() => window.applyZoom?.(100)); await settle(page);
  const st = await page.evaluate((h) => ({ lines: !!document.getElementById(h).querySelector('.fg-lines'), dirty: window.hasUnsavedChanges(), saving: window.__m2saving }), s.host);
  expect(st, 'M2 열기만 = 저장 0').toEqual({ lines: true, dirty: false, saving: 0 });
  expect(errs).toEqual([]);
});

test('BL 패딩 제외 에셋(data-full-bleed · 음수 margin) 이웃 폭 자석 코너 끌기 = data-full-bleed·음수 margin 그대로 · 폭만 바뀜', async ({ page }) => {
  const errs = await boot(page);
  const s = await page.evaluate(async () => {
    const c = document.getElementById('canvas'), sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const b = new Set(c.querySelectorAll('.frame-block')); await window.addFrameBlock(); const f = [...c.querySelectorAll('.frame-block')].find((e) => !b.has(e)); f.id = f.id || 'blf';
    f.style.paddingLeft = '24px'; f.style.paddingRight = '24px'; f.dataset.padX = '24';
    const add = () => { const before = new Set(f.querySelectorAll('.asset-block')); window.deselectAll(); window.selectSection(sec); window._activeFrame = f; window.addAssetBlock?.(); return [...f.querySelectorAll('.asset-block')].find((e) => !before.has(e)); };
    const nb = add(), ab = add(); if (!nb || !ab) return null;
    nb.id = nb.id || 'bln'; ab.id = ab.id || 'bla';
    nb.style.width = '400px'; nb.style.height = '120px'; ab.style.height = '160px';
    window.rebindAll?.({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.();
    ab.scrollIntoView({ block: 'center', behavior: 'instant' });
    return { f: f.id, nb: nb.id, ab: ab.id };
  });
  expect(s, '[차림:stack 프레임 안 에셋 둘(이웃 400 · 패딩 제외 에셋)]').toBeTruthy();
  await settle(page);
  const look = () => page.evaluate((id) => { const e = document.getElementById(id); return { fb: e.dataset.fullBleed ?? null, padx: e.dataset.usePadx ?? null, ml: e.style.marginLeft, mr: e.style.marginRight, w: Math.round(e.getBoundingClientRect().width), on: document.querySelector('#panel-right #asset-padx-toggle')?.checked ?? null }; }, s.ab);
  const neg = (b) => parseFloat(b.ml) < 0 && parseFloat(b.mr) < 0;
  /* 진짜 클릭으로 에셋 고름(프레임 → 안 블럭 = 97 한 겹씩) → 에셋 패널 «패딩 제외»(#asset-padx-toggle) 진짜 클릭 */
  for (let i = 0; i < 3 && !(await page.evaluate((id) => document.getElementById(id).classList.contains('selected'), s.ab)); i++) { const p = await ctr(page, s.ab); await page.mouse.click(p.x, p.y); await frames2(page); }
  expect(await page.evaluate((id) => document.getElementById(id).classList.contains('selected'), s.ab), '[차림:에셋 고름]').toBe(true);
  const tried = [await look()];
  for (let i = 0; i < 2 && !neg(tried[tried.length - 1]); i++) {   // 에셋 «패딩 제외» 토글 진짜 클릭(켬/끔 뜻 = 앱 · 음수 margin 서면 멈춤)
    const sw = page.locator('#panel-right label:has(#asset-padx-toggle)').first(); await sw.scrollIntoViewIfNeeded(); const r = await sw.boundingBox();
    await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2); await frames2(page); tried.push(await look());
  }
  const b0 = tried[tried.length - 1];
  expect(neg(b0), `[차림:패딩 제외 = 음수 margin · 토글 자취 ${JSON.stringify(tried)}]`).toBe(true);
  /* 자석 과녁 = 보통 프레임 «안쪽 오른 변»(smart-guides.js:465-469 resizeSnap · 가운데 선 = 칸만 13131 · 이웃 폭 과녁 아님 · 네갭 가름 대성 261210) */
  const inR = await page.evaluate((id) => { const f = document.getElementById(id), r = f.getBoundingClientRect(), cs = getComputedStyle(f); return r.right - parseFloat(cs.borderRightWidth) - parseFloat(cs.paddingRight); }, s.f);
  const h = await page.evaluate(() => { const e = document.querySelector('#ss-handles-overlay .asset-overlay-handle.se'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  expect(h, '[차림:에셋 코너 손잡이 se]').toBeTruthy();
  const right0 = await page.evaluate((id) => document.getElementById(id).getBoundingClientRect().right, s.ab);
  await page.evaluate(() => { window.__blSnap = []; const o = window.cellMagnetResize; window.cellMagnetResize = (...a) => { const r = o?.(...a); window.__blSnap.push({ hand: a[2], w: r ? r.w : null }); return r; }; });   // 붙음 = 자석 값 ≠ 손 값(실제로 끌어당김 · resizeSnap 은 늘 {w,h} 돌려줌 → «값 있음»은 헛초록)
  const dx = (inR - 3) - right0;
  await page.mouse.move(h.x, h.y); await page.mouse.down(); await page.mouse.move(h.x + dx / 2, h.y, { steps: 4 }); await page.mouse.move(h.x + dx, h.y, { steps: 4 }); await page.mouse.up(); await frames2(page);
  const b1 = await look();
  const snaps = await page.evaluate(() => window.__blSnap || []);
  /* 붙음 = 자석 값 ≠ 손 값(실제로 끌어당김) — be9 = 첫 자석 부름 콜백이 음수 margin 을 걷어 자리가 밀려 «안 붙음»도 결함의 꼴 → [전제] 아닌 본 단언 한 덩이(네갭 탐침 고침 판 = 849→…→780 끌어당김 · -32px 그대로 · 1 passed) */
  const pulled = snaps.filter((x) => x.w !== null && x.w !== x.hand).length;
  expect({ pulled: pulled > 0, fb: b1.fb, padx: b1.padx, ml: b1.ml, mr: b1.mr }, `BL 안쪽 오른 변 자석 붙음 + 패딩 제외 키·음수 margin 그대로(폭만 ${b0.w}→${b1.w} · 자석 부름 ${snaps.length} · 끌어당김 ${pulled} · 끝 ${JSON.stringify(snaps.slice(-2))})`).toEqual({ pulled: true, fb: b0.fb, padx: b0.padx, ml: b0.ml, mr: b0.mr });
  expect(errs).toEqual([]);
});

test('M2b [양성대조 · 지킴] 칸 선 든 그리드 HTML 내보내기 = 칸 선 층(.fg-lines) 실림', async ({ page }) => {
  const errs = await boot(page); const s = await grid(page, { lines: true });
  const html = await page.evaluate(async () => { const OB = window.Blob, oc = HTMLAnchorElement.prototype.click; let b = '';
    HTMLAnchorElement.prototype.click = function () {}; window.Blob = function (p, o) { b = (p || []).join(''); return new OB(p, o); };
    try { await window.exportHTMLFile(); } finally { window.Blob = OB; HTMLAnchorElement.prototype.click = oc; } return b; });
  expect({ big: html.length > 1000, lines: (html.match(/class="[^"]*\bfg-lines\b/g) || []).length }, 'M2b HTML 에 칸 선 층 그대로(그리드 하나 = 층 하나)').toEqual({ big: true, lines: 1 });
  expect(errs).toEqual([]);
});

/* M2c(대성 261210 · M2 양성대조 · be9 = 빨강 기대): 로드 창 «밖»에서 칸 선 층만 바뀜(층 걷힘 → 앱 그리기 frameGridLinesSync 가 다시 붙임 · 내용 손 0) = 저장 예약 0
   — be9 = 층 술어 없음 → 감시자가 «편집»으로 잡아 hasUnsavedChanges true 면 M2 결함 길이 산 것 · 고침 뒤 = 0 */
test('M2c 로드 뒤 칸 선 층만 다시 붙음(내용 손 0) = 저장 예약 0', async ({ page }) => {
  const errs = await bootSave(page); const s = await grid(page, { lines: true });
  const saved = await page.evaluate(() => window.serializeProject());
  await page.evaluate(async (o) => { window.deselectAll(); window._activeFrame = null; document.getElementById('canvas').innerHTML = ''; await window.applyProjectData(JSON.parse(o)); }, saved);
  await settle(page);
  expect(await page.evaluate(() => document.querySelectorAll('#canvas .fg-lines').length), '[전제] 열기 뒤 칸 선 층 있음').toBeGreaterThan(0);
  await quiet(page, '열기 뒤');
  await page.evaluate(() => { const ind = document.getElementById('autosave-indicator'); window.__m2saving = 0; if (!ind) return; const d = Object.getOwnPropertyDescriptor(Element.prototype, 'className');
    Object.defineProperty(ind, 'className', { configurable: true, get() { return d.get.call(this); }, set(v) { if (v === 'saving') window.__m2saving++; d.set.call(this, v); } }); });
  const re = await page.evaluate((h) => { const H = document.getElementById(h); H.querySelector(':scope > .fg-lines')?.remove(); window.frameGridLinesSync(H, true); return !!H.querySelector(':scope > .fg-lines'); }, s.host);
  expect(re, '[차림:앱 그리기가 층 다시 붙임]').toBe(true);
  await settle(page);
  expect({ dirty: await page.evaluate(() => window.hasUnsavedChanges()), saving: await page.evaluate(() => window.__m2saving) }, 'M2c 층만 바뀜 = 저장 0').toEqual({ dirty: false, saving: 0 });
  expect(errs).toEqual([]);
});

/* M2d [양성대조 · 자 확인] M2c 와 같은 차림·같은 감시 훅 · 층 대신 «진짜 내용» 한 점(칸에 gap 블럭) 붙임 = 저장 예약이 서야 함 — 훅이 헛돌면 M2/M2c 초록은 증명 아님 */
test('M2d [양성대조] 로드 뒤 내용 한 점 붙임 = 저장 예약 섬(감시 훅 산 것 확인)', async ({ page }) => {
  const errs = await bootSave(page); const s = await grid(page, { lines: true });
  const saved = await page.evaluate(() => window.serializeProject());
  await page.evaluate(async (o) => { window.deselectAll(); window._activeFrame = null; document.getElementById('canvas').innerHTML = ''; await window.applyProjectData(JSON.parse(o)); }, saved);
  await settle(page);
  await quiet(page, '열기 뒤');
  await page.evaluate(() => { const ind = document.getElementById('autosave-indicator'); window.__m2saving = 0; if (!ind) return; const d = Object.getOwnPropertyDescriptor(Element.prototype, 'className');
    Object.defineProperty(ind, 'className', { configurable: true, get() { return d.get.call(this); }, set(v) { if (v === 'saving') window.__m2saving++; d.set.call(this, v); } }); });
  await page.evaluate((c) => { const g = document.createElement('div'); g.className = 'gap-block'; g.dataset.type = 'gap'; g.style.height = '40px'; document.getElementById(c).appendChild(g); }, s.cells[0]);
  await settle(page);
  await expect.poll(() => page.evaluate(() => window.hasUnsavedChanges() || window.__m2saving > 0), { message: 'M2d 내용 한 점 = 저장 예약 섬(훅 산 것)', timeout: 5000 }).toBe(true);
  expect(errs).toEqual([]);
});

/* TP1~TP3(지디 판정 · 대성 261210 · be9 빨강 기대): 칸·범위 고름 = Template 몸 «블록 템플릿으로 저장» 다섯(blk-tpl-toggle·name·folder·tags·save) aria-disabled + 까닭 «칸 하나는 템플릿이 되지 않아요» · 눌러도 템플릿 0
   · [지킴] 호스트 고름 = 펼침 → 이름 → 저장 = 템플릿 +1 · 템플릿 수 = saveBlockAsTemplate 부름 수(frame-std-f1 T-10 꼴 · 하네스는 파일 저장 못 잼) */
/* ★기대 갈음(#199 T1-15360-5-2 · typo 8d24f70e7 · 탑 261216 · 뜻 바뀜): 몸 «블록 템플릿으로 저장»(blk-tpl-*) 걷힘 → 칸 = 머리 «컴포넌트로 저장»(#ss-tpl-toggle) 막힘 + 같은 까닭 · 몸 펼침 단추 없음 · 호스트 = 머리 길로 저장(saveAsTemplate) · 단언 수 그대로 */
const TPL_IDS = ['ss-tpl-toggle', 'blk-tpl-toggle'];
const TPL_WHY = "A single cell can't be a template";  // ★뜻 바뀜 까닭(지디 261225 A 한→영 미리 GO · f8): 앱 글 한→영 — 같은 칸·같은 뜻
const tplSpy = (page) => page.evaluate(() => { const o = window.saveAsTemplate; window.__tplCalls = []; window.saveAsTemplate = (...a) => { window.__tplCalls.push([a[0]?.id, a[1]]); return o?.(...a); }; });   // 머리 «컴포넌트로 저장» 문(prop-frame.js ss-tpl-save-btn → saveAsTemplate)
const tplLook = (page) => page.evaluate(({ ids, why }) => Object.fromEntries(ids.map((id) => { const e = document.querySelector('#panel-right #' + id); if (!e) return [id, '없음'];
  const ts = []; for (let a = e; a && a.id !== 'panel-right'; a = a.parentElement) if (a.title) ts.push(a.title);
  return [id, { off: e.disabled === true || e.getAttribute('aria-disabled') === 'true', why: ts.join(' | ').includes(why) }]; })), { ids: TPL_IDS, why: TPL_WHY });
async function clickIfShown(page, sel) { const l = page.locator(sel).first(); if (!(await l.count()) || !(await l.isVisible())) return false; await l.scrollIntoViewIfNeeded(); const r = await l.boundingBox(); await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2); await frames2(page); return true; }
async function tplTry(page) {   // 진짜 손 — 펼침 누름 · 폼 보이면 이름 치고 저장 누름
  await clickIfShown(page, '#panel-right #ss-tpl-toggle');
  if (await clickIfShown(page, '#panel-right #ss-tpl-name')) await page.keyboard.type('ng-tpl');
  await clickIfShown(page, '#panel-right #ss-tpl-save-btn');
  return page.evaluate(() => (window.__tplCalls || []).length);
}
const TPL_OFF = { 'ss-tpl-toggle': { off: true, why: true }, 'blk-tpl-toggle': '없음' };
for (const range of [false, true]) {
  test(`TP${range ? 2 : 1} ${range ? '칸 범위(⇧)' : '칸'} 고름 = 블록 템플릿 저장 다섯 막힘 + 까닭 · 눌러도 템플릿 0`, async ({ page }) => {
    const errs = await boot(page); const s = await grid(page);
    await pickHost(page, s);
    const p = await ctr(page, s.cells[0]); await page.mouse.click(p.x, p.y); await frames2(page);
    if (range) { const q = await ctr(page, s.cells[1]); await page.keyboard.down('Shift'); await page.mouse.click(q.x, q.y); await page.keyboard.up('Shift'); await frames2(page);
      expect(await page.evaluate((h) => document.getElementById(h).querySelectorAll(':scope > .fg-cell-selected').length, s.host), '[차림:범위 둘]').toBe(2); }
    else expect(await page.evaluate((c) => window._activeFrame?.id === c, s.cells[0]), '[차림:칸 고름]').toBe(true);
    await tplSpy(page);
    const look = await tplLook(page);
    const n = await tplTry(page);
    expect({ look, n }, `TP${range ? 2 : 1} 다섯 막힘+까닭 · 템플릿 0`).toEqual({ look: TPL_OFF, n: 0 });
    expect(errs).toEqual([]);
  });
}
test('TP3 [지킴] 호스트 고름 = 블록 템플릿 펼침 → 이름 → 저장 = 템플릿 +1', async ({ page }) => {
  const errs = await boot(page); const s = await grid(page);
  await pickHost(page, s);
  await tplSpy(page);
  const n = await tplTry(page);
  expect(await page.evaluate(() => window.__tplCalls), 'TP3 호스트 = 그 호스트·그 이름으로 저장 한 번').toEqual([[s.host, 'ng-tpl']]);
  expect(n).toBe(1);
  expect(errs).toEqual([]);
});

/* BL2 — BL 차림 그대로(같은 스크립트 몸) · 본 단언만 다름 */
test('BL2 패딩 제외 에셋 줄였다가 자석으로 꽉 참(≥860)에 맞춤 = 폭 calc(…) 그대로(px 로 안 굳음) · 음수 margin', async ({ page }) => {
  const errs = await boot(page);
  const s = await page.evaluate(async () => {
    const c = document.getElementById('canvas'), sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const b = new Set(c.querySelectorAll('.frame-block')); await window.addFrameBlock(); const f = [...c.querySelectorAll('.frame-block')].find((e) => !b.has(e)); f.id = f.id || 'blf';
    f.style.paddingLeft = '24px'; f.style.paddingRight = '24px'; f.dataset.padX = '24';
    const add = () => { const before = new Set(f.querySelectorAll('.asset-block')); window.deselectAll(); window.selectSection(sec); window._activeFrame = f; window.addAssetBlock?.(); return [...f.querySelectorAll('.asset-block')].find((e) => !before.has(e)); };
    const nb = add(), ab = add(); if (!nb || !ab) return null;
    nb.id = nb.id || 'bln'; ab.id = ab.id || 'bla';
    nb.style.width = '400px'; nb.style.height = '120px'; ab.style.height = '160px';
    window.rebindAll?.({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.();
    ab.scrollIntoView({ block: 'center', behavior: 'instant' });
    return { f: f.id, nb: nb.id, ab: ab.id };
  });
  expect(s, '[차림:stack 프레임 안 에셋 둘(이웃 400 · 패딩 제외 에셋)]').toBeTruthy();
  await settle(page);
  const look = () => page.evaluate((id) => { const e = document.getElementById(id); return { fb: e.dataset.fullBleed ?? null, padx: e.dataset.usePadx ?? null, ml: e.style.marginLeft, mr: e.style.marginRight, w: Math.round(e.getBoundingClientRect().width), on: document.querySelector('#panel-right #asset-padx-toggle')?.checked ?? null }; }, s.ab);
  const neg = (b) => parseFloat(b.ml) < 0 && parseFloat(b.mr) < 0;
  /* 진짜 클릭으로 에셋 고름(프레임 → 안 블럭 = 97 한 겹씩) → 에셋 패널 «패딩 제외»(#asset-padx-toggle) 진짜 클릭 */
  for (let i = 0; i < 3 && !(await page.evaluate((id) => document.getElementById(id).classList.contains('selected'), s.ab)); i++) { const p = await ctr(page, s.ab); await page.mouse.click(p.x, p.y); await frames2(page); }
  expect(await page.evaluate((id) => document.getElementById(id).classList.contains('selected'), s.ab), '[차림:에셋 고름]').toBe(true);
  const tried = [await look()];
  for (let i = 0; i < 2 && !neg(tried[tried.length - 1]); i++) {   // 에셋 «패딩 제외» 토글 진짜 클릭(켬/끔 뜻 = 앱 · 음수 margin 서면 멈춤)
    const sw = page.locator('#panel-right label:has(#asset-padx-toggle)').first(); await sw.scrollIntoViewIfNeeded(); const r = await sw.boundingBox();
    await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2); await frames2(page); tried.push(await look());
  }
  const b0 = tried[tried.length - 1];
  expect(neg(b0), `[차림:패딩 제외 = 음수 margin · 토글 자취 ${JSON.stringify(tried)}]`).toBe(true);
  /* 자석 과녁 = 보통 프레임 «안쪽 오른 변»(smart-guides.js:465-469 resizeSnap · 가운데 선 = 칸만 13131 · 이웃 폭 과녁 아님 · 네갭 가름 대성 261210) */
  const inR = await page.evaluate((id) => { const f = document.getElementById(id), r = f.getBoundingClientRect(), cs = getComputedStyle(f); return r.right - parseFloat(cs.borderRightWidth) - parseFloat(cs.paddingRight); }, s.f);
  const h = await page.evaluate(() => { const e = document.querySelector('#ss-handles-overlay .asset-overlay-handle.se'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  expect(h, '[차림:에셋 코너 손잡이 se]').toBeTruthy();
  const right0 = await page.evaluate((id) => document.getElementById(id).getBoundingClientRect().right, s.ab);
  await page.evaluate(() => { window.__blSnap = []; const o = window.cellMagnetResize; window.cellMagnetResize = (...a) => { const r = o?.(...a); window.__blSnap.push({ hand: a[2], w: r ? r.w : null }); return r; }; });   // 붙음 = 자석 값 ≠ 손 값(실제로 끌어당김 · resizeSnap 은 늘 {w,h} 돌려줌 → «값 있음»은 헛초록)
  const dx = (inR - 3) - right0;
  await page.mouse.move(h.x, h.y); await page.mouse.down(); await page.mouse.move(h.x + dx / 2, h.y, { steps: 4 }); await page.mouse.move(h.x + dx, h.y, { steps: 4 }); await page.mouse.up(); await frames2(page);
  const b1 = await look();
  const snaps = await page.evaluate(() => window.__blSnap || []);
  /* BL2 둘째 끌기(탑 리뷰 잔손 · 대성 261210): 같은 se 손잡이로 바깥(처음 오른 변 +40)까지 = 꽉 참(≥860) 자리 → 폭 = calc(…) 꼴(옛 applyAssetFullBleed 세트) · 음수 margin · px 로 굳으면 빨강 */
  const h2 = await page.evaluate(() => { const e = document.querySelector('#ss-handles-overlay .asset-overlay-handle.se'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  expect(h2, '[차림:둘째 끌기 손잡이 se]').toBeTruthy();
  const right1b = await page.evaluate((id) => document.getElementById(id).getBoundingClientRect().right, s.ab);
  const dx2 = (right0 + 40) - right1b;
  await page.mouse.move(h2.x, h2.y); await page.mouse.down(); await page.mouse.move(h2.x + dx2 / 2, h2.y, { steps: 4 }); await page.mouse.move(h2.x + dx2, h2.y, { steps: 4 }); await page.mouse.up(); await frames2(page);
  const b2 = await page.evaluate((id) => { const e = document.getElementById(id); return { w: e.style.width, ml: e.style.marginLeft, mr: e.style.marginRight, px: Math.round(e.getBoundingClientRect().width) }; }, s.ab);
  console.log('BL2 기록 ' + JSON.stringify({ b0, b1, b2 }));
  expect({ calc: /calc\(/.test(b2.w), ml: b2.ml, mr: b2.mr }, `BL2 꽉 참 = 폭 calc(…) · 음수 margin(받음 ${JSON.stringify(b2)})`).toEqual({ calc: true, ml: b0.ml, mr: b0.mr });
  expect(errs).toEqual([]);
});

/* BL3·BL4(지디 BL2 꼴 OK · 대성 261210 · 바탕 = 네갭 머리 3a81c34d2 초록 기대): 최대폭 끌기 = 풀블리드 세트 복원 · padX 출처만 쥔 때 음수 margin 짝 · 최대폭 밑 손 0
   BL3 패딩 제외 에셋 = 꽉 참(오른 변 바깥으로 +40) 끌어 놓음 → 폭 style·음수 margin = 쥐기 전과 같음
   BL4 [대조] 패딩 제외 아닌 에셋 = 꽉 참 끌어 놓음 → 옛 그대로(폭 style '' · margin 손 0 '') */
async function blSetup(page, padOn) {
  const s = await page.evaluate(async () => {
    const c = document.getElementById('canvas'), sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const b = new Set(c.querySelectorAll('.frame-block')); await window.addFrameBlock(); const f = [...c.querySelectorAll('.frame-block')].find((e) => !b.has(e)); f.id = f.id || 'bl3f';
    f.style.paddingLeft = '24px'; f.style.paddingRight = '24px'; f.dataset.padX = '24';
    const before = new Set(f.querySelectorAll('.asset-block')); window.deselectAll(); window.selectSection(sec); window._activeFrame = f; window.addAssetBlock?.();
    const ab = [...f.querySelectorAll('.asset-block')].find((e) => !before.has(e)); if (!ab) return null; ab.id = ab.id || 'bl3a'; ab.style.height = '160px';
    window.rebindAll?.({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.();
    ab.scrollIntoView({ block: 'center', behavior: 'instant' }); return { f: f.id, ab: ab.id };
  });
  expect(s, '[차림:stack 프레임(패딩 24) 안 에셋]').toBeTruthy();
  await settle(page);
  const look = () => page.evaluate((id) => { const e = document.getElementById(id), f = e.closest('.frame-block'), cs = getComputedStyle(f); return { sw: e.style.width, ml: e.style.marginLeft, mr: e.style.marginRight, padx: e.dataset.usePadx ?? null, w: Math.round(e.getBoundingClientRect().width), fi: Math.round(f.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)) }; }, s.ab);   // fi = 프레임 안쪽 폭(꽉 참 견줌 · 화면 px 문턱 숫자 0)
  const neg = (b) => parseFloat(b.ml) < 0 && parseFloat(b.mr) < 0;
  for (let i = 0; i < 3 && !(await page.evaluate((id) => document.getElementById(id).classList.contains('selected'), s.ab)); i++) { const p = await ctr(page, s.ab); await page.mouse.click(p.x, p.y); await frames2(page); }
  expect(await page.evaluate((id) => document.getElementById(id).classList.contains('selected'), s.ab), '[차림:에셋 고름]').toBe(true);
  const tried = [await look()];
  for (let i = 0; i < 2 && neg(tried[tried.length - 1]) !== padOn; i++) {   // 에셋 «패딩 제외» 토글 진짜 클릭(원하는 쪽 = 음수 margin 있음/없음 설 때까지)
    const sw = page.locator('#panel-right label:has(#asset-padx-toggle)').first(); await sw.scrollIntoViewIfNeeded(); const r = await sw.boundingBox();
    await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2); await frames2(page); tried.push(await look());
  }
  const b0 = tried[tried.length - 1];
  expect(neg(b0), `[차림:패딩 제외 ${padOn ? '켬 = 음수 margin' : '끔 = 음수 margin 0'} · 자취 ${JSON.stringify(tried)}]`).toBe(padOn);
  return { s, look, b0 };
}
async function dragFull(page, s) {   // se 손잡이 → 오른 바깥 +200(꽉 참 ≥860 · 폭 상한 860 에서 멈춤 · BL4 첫 판 748→788 = 덜 끎) · 놓음
  const h = await page.evaluate(() => { const e = document.querySelector('#ss-handles-overlay .asset-overlay-handle.se'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  expect(h, '[차림:에셋 코너 손잡이 se]').toBeTruthy();
  await page.mouse.move(h.x, h.y); await page.mouse.down(); await page.mouse.move(h.x + 100, h.y, { steps: 6 }); await page.mouse.move(h.x + 200, h.y, { steps: 6 }); await page.mouse.up(); await frames2(page);
}
test('BL3 패딩 제외 에셋 꽉 참 끌어 놓음 = 폭 style·음수 margin 쥐기 전과 같음', async ({ page }) => {
  const errs = await boot(page);
  const { s, look, b0 } = await blSetup(page, true);
  await dragFull(page, s);
  const b1 = await look();
  expect({ sw: b1.sw, ml: b1.ml, mr: b1.mr }, `BL3 놓은 뒤 = 쥐기 전(${JSON.stringify(b0)} → ${JSON.stringify(b1)})`).toEqual({ sw: b0.sw, ml: b0.ml, mr: b0.mr });
  expect(errs).toEqual([]);
});
test('BL4 [대조] 패딩 제외 아닌 에셋 꽉 참 끌어 놓음 = 옛 그대로(폭 style \'\' · margin 손 0)', async ({ page }) => {
  const errs = await boot(page);
  const { s, look, b0 } = await blSetup(page, false);
  await dragFull(page, s);
  const b1 = await look();
  expect(b1.w >= b1.fi, `[차림:꽉 참 닿음(프레임 안쪽 폭 ${b1.fi} 이상 · 받음 ${b1.w})]`).toBe(true);
  expect({ sw: b1.sw, ml: b1.ml, mr: b1.mr }, `BL4 꽉 참 = 폭 '' · margin 손 0(${JSON.stringify(b0)} → ${JSON.stringify(b1)})`).toEqual({ sw: '', ml: b0.ml, mr: b0.mr });
  expect(errs).toEqual([]);
});
