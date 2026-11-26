/* fx-gradient-gaze — FX-GRADIENT-GAZE-01 v1(현빈 261121 가안 «계산 그라데이션» · 지디 안 A): 색 고르기 그라데이션 탭 «홀로그램» 원형 프리셋 + «세기»
 *   프리셋 = 무지갯빛 정지점 묶음(js/fx/holo-palette.js · 배지와 같은 색)을 «기존 그라데이션 칠»에 넣는다 ⇒ PNG·HTML·Figma 가 기존 그라데이션 길로 나감.
 *   세기 = 모든 정지점 투명도를 한 번에(그라데이션 길 안 ⇒ Figma 정지점 알파도 나감). 블렌드 = v1 없음(덮개·플러그인 명령 필요 → 다음 판).
 * ★전제 바뀜(261123): 아래 «gold» = 이제 «neon»(Holo 11) · «oil» = «rose» · 원뿔 = «gold»(Holo 02) — 상수 LIN8 머리 주석
 * G1 도형 — 칠 스와치 → 그라데이션 탭 → «gold» 진짜 클릭 → 도형 SVG linearGradient 정지 8 = gold 7색(끝 = 첫 색) · Figma JSON gradientDef 정지 8 같은 색
 * G2 도형 «세기» 50 → SVG 정지 stop-opacity 전부 0.5 · Figma JSON 정지 opacity 0.5
 * G3 텍스트 — 글자색 스와치 → 그라데이션 탭 → «aurora» → 글자 그라데이션(background-clip:text) = aurora 색 · Figma JSON 글자 그라데이션 정지 = aurora
 * G4 내보내기 — PNG 도형 자리에 색이 여럿(무지갯빛 · 단색 아님) · HTML 에 그 정지 색
 * ★v3(261121 «별도 이펙트»): 프리셋·세기는 Effects «홀로그램» 카드로 옮김(G1~G4 의 클릭 자리만 카드로) · G5 카드 ✕ = 넣기 전 칠(단색) · G6 색 고르기 그라데이션 탭에 그 칠이 보임 · 프리셋 줄 0 · G7 눈 끔 = 넣기 전 칠 · 켬 = 다시
 * G8 [채점 ③] 세기 0 = 넣기 전 칠 그대로(단색 · 키는 남음) · 100 = 홀로 그대로
 * G9 [채점 ③ · 근사 수] 넣기 전 칠이 그라데이션(선형 빨강→파랑) — 세기 50 렌더 vs (세기 0 렌더 + 세기 100 렌더)/2 화소 차: 선형 프리셋(같은 꼴·각도 = 정확해야) · 원뿔 프리셋(근사 · 수만 남김)
 * 양성대조(실측 · 채점 ③): _patches/holo-cover-CTL.patch(섞기 바탕 걷음 = 옛 투명도 셈) → G2·G8 빨강 · G9 초록(근사 수를 남기는 칸 · 선형 정확 단언만)
 * 양성대조: _patches/gaze-preset-CTL.patch(프리셋 클릭·세기 배선 걷음) → G1~G4 빨강.
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');
const { addFx, fxAddKeys } = require('./_fx-add.js');   // ★기대 바뀜(시안 v10): 텍스트 효과 추가 = ＋ 메뉴 · 도형·에셋 = 고르개(공용 꼴)
/* captureTruth(PNG 길)는 electronAPI.captureSectionCdp 로 찍는다 — 하네스 electronAPI 는 «모든 키가 함수»인 Proxy 라 그대로 두면 null → base64,null → ci.onerror(Event).
   CDP Page.captureScreenshot 으로 갈아 끼운다(slide-frame-cells wireCdp 꼴 · 지디 Electron 전수 261122 «page.evaluate: Event» 11건 = 이 배선 빠짐). */
async function wireCdp(page) {
  const cdp = await page.context().newCDPSession(page);
  await page.exposeFunction('__cdpShot', async ({ x = 0, y = 0, width, height, scale = 1 }) => (await cdp.send('Page.captureScreenshot', {
    format: 'png', clip: { x: Math.round(x), y: Math.round(y), width: Math.ceil(width), height: Math.ceil(height), scale: scale > 0 && scale <= 4 ? scale : 1 },
    captureBeyondViewport: true, fromSurface: true })).data);
  await page.evaluate(() => { const real = window.electronAPI; window.electronAPI = new Proxy({}, { get: (t, k) => (k === 'captureSectionCdp' ? (o) => window.__cdpShot(o) : real?.[k]) }); });
}

const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
/* ★전제 바뀜(현빈 261123 GradientGaze 16 재현 · dcf6c72d4): 옛 «gold»(선형 금속 7색 고리)·«aurora»(7색 고리)·«oil»(선형) 값이 플러그인 값으로 갈림 — key 는 그대로라 «gold» = 이제 Holo 02 원뿔(SVG linearGradient 가 아니라 덮개).
   선형 SVG 정지 길을 재던 칸은 같은 꼴(선형 · 정지 8 · 끝 = 첫 색)인 «neon»(Holo 11)으로 · 원뿔 칸(G9)은 «gold»(Holo 02) · G4 는 선형 «rose»(Holo 03) · G3 aurora 는 새 값(Holo 05 · 5색 · 고리 아님) — 값 출처 js/fx/holo-palette.js = 미카사 261123 표 ① */
const LIN8 = ['#9156ca', '#f8bdda', '#afc8b9', '#3498bb', '#10ecaf', '#4441b3', '#fcb3f4', '#9156ca'];   // neon = Holo 11 정지 8(끝 = 첫 색)
const AURORA = ['#fec6b4', '#b6d0f7', '#e2c1f9', '#f1f9bf', '#fafcfe'];   // aurora = Holo 05

/* FX-GRADIENT-GAZE-01 v3(현빈 261121 «별도 이펙트»): 홀로그램 = 도형·글자 Effects 드롭다운 «홀로그램» 카드(프리셋 16 + 세기) — 색 고르기 안 프리셋 줄은 걷음 */
async function holo(page, kind, key) {
  const P = kind === 'shape' ? 'shape' : 'txt';
  await page.waitForFunction((P) => !!(document.getElementById(`${P}-fxholo-card`) || document.getElementById(`${P}-fx-add`) || document.getElementById(`${P}-fx-add-btn`)), P, { timeout: 5000 });
  if (!(await page.$(`#${P}-fxholo-card`))) { await addFx(page, P, 'holo'); await raf(page); }
  await page.evaluate((P) => { const b = document.getElementById(`${P}-fxholo-body`); if (b && b.hidden) document.getElementById(`${P}-fxholo-head`).click(); }, P);
  const sw = page.locator(`#${P}-fxholo-sws [data-holo="${key}"]`); await sw.scrollIntoViewIfNeeded(); await sw.click(); await raf(page);
}
async function scene(page, kind) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page); await wireCdp(page);
  await page.evaluate(async (kind) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection(); window.applyZoom?.(100);
    const sec = c.querySelector('.section-block'); sec.id = 'sG'; window.deselectAll(); window.selectSection(sec);
    if (kind === 'shape') { const before = new Set(sec.querySelectorAll('.shape-block')); window.addShapeBlock('rectangle'); [...sec.querySelectorAll('.shape-block')].find((x) => !before.has(x)).id = 'shG'; }
    else { const before = new Set(sec.querySelectorAll('.text-block')); window.addTextBlock('h1'); const tb = [...sec.querySelectorAll('.text-block')].find((x) => !before.has(x)); tb.id = 'tbG'; const e = tb.querySelector('[class^="tb-"]'); e.textContent = 'HOLOGRAM'; delete e.dataset.isPlaceholder; }
    window.clearHistory?.();
  }, kind);
  await waitZoomSettled(page, 100);
  const id = kind === 'shape' ? 'shG' : 'tbG';
  const xy = await page.evaluate((id) => { const e = document.getElementById(id); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + Math.min(30, r.width / 2), r.top + r.height / 2]; }, id);
  await page.mouse.click(xy[0], xy[1]); await raf(page);
  await page.evaluate(({ id, kind }) => { const el = document.getElementById(id); if (kind === 'shape' ? !document.getElementById('shape-color-color') : !document.getElementById('txt-color')) (kind === 'shape' ? window.showShapeProperties : window.showTextProperties)?.(el); }, { id, kind });
  const P = kind === 'shape' ? 'shape' : 'txt';
  await page.waitForFunction((P) => !!(document.getElementById(`${P}-fx-add`) || document.getElementById(`${P}-fx-add-btn`)), P, { timeout: 5000 });
  const opts = await fxAddKeys(page, P);
  expect(opts, '[전제] Effects 드롭다운에 «홀로그램»').toContain('holo');   // ★기대 바뀜(v3 261121 «별도 이펙트»): 옛 전제 = 색 고르기 그라데이션 탭 프리셋 16
  return errs;
}
const shapeStops = (page) => page.evaluate(() => [...document.querySelectorAll('#shG svg linearGradient stop')].map((s) => ({ c: (s.getAttribute('stop-color') || '').toLowerCase(), o: s.getAttribute('stop-opacity') })));
const figNode = (page, id) => page.evaluate(async (id) => { const j = await window.buildFigmaExportJSON(['sG']); let n = null; const w = (o) => { if (!o || typeof o !== 'object' || n) return; if (o.id === id) { n = o; return; } Object.values(o).forEach(w); }; w(j); return n; }, id);
const defStops = (d) => [...String(d || '').matchAll(/<stop[^>]*stop-color="([^"]+)"[^>]*stop-opacity="([^"]+)"/g)].map((m) => ({ color: m[1], opacity: parseFloat(m[2]) }));   // gradientDef = SVG <linearGradient> 글
const hexOf = (c) => { const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c || ''); return m ? '#' + [m[1], m[2], m[3]].map((x) => (+x).toString(16).padStart(2, '0')).join('') : String(c || '').toLowerCase(); };

test('G1 도형 «neon»(Holo 11 선형) → SVG 정지 8 = neon · Figma 같은 색', async ({ page }) => {
  const errs = await scene(page, 'shape');
  await holo(page, 'shape', 'neon');
  const st = await shapeStops(page);
  expect(st.map((s) => hexOf(s.c)), '★SVG 정지 = neon 고리').toEqual(LIN8);
  const n = await figNode(page, 'shG');
  const fs = defStops(n?.gradientDef).map((s) => hexOf(s.color));
  expect(fs, `★Figma gradientDef ${JSON.stringify(n?.gradientDef)?.slice(0, 200)}`).toEqual(LIN8);
  expect(errs).toEqual([]);
});

/* ★기대 바뀜(미카사 채점 261121 ③ · 지디 승인 «세기 = 덮는 정도»): 옛 G2 = «세기 50 → 정지 투명도 0.5»(0 이면 흰 도형) — 이제 정지 색 = 넣기 전 칠(단색) 위에 홀로 50% · 불투명 */
const mixHex = (h, b, k) => { const p = (x) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16)); const a = p(h), c = p(b); return '#' + a.map((v, i) => Math.round(v * k + c[i] * (1 - k)).toString(16).padStart(2, '0')).join(''); };
const near = (x, y, d = 2) => { const p = (z) => [1, 3, 5].map((i) => parseInt(z.slice(i, i + 2), 16)); const a = p(x), b = p(y); return a.every((v, i) => Math.abs(v - b[i]) <= d); };
test('G2 도형 «세기» 50 → 정지 색 = 넣기 전 칠 위 홀로 50%(불투명) · Figma 같은 색', async ({ page }) => {
  const errs = await scene(page, 'shape');
  const base = await page.evaluate(() => document.getElementById('shG').dataset.shapeColor);
  await holo(page, 'shape', 'neon');
  await page.locator('#shape-fxholo-num').fill('50'); await page.locator('#shape-fxholo-num').dispatchEvent('change'); await raf(page); await raf(page);   // 카드 «세기»
  const want = LIN8.map((g) => mixHex(g, hexOf(base), 0.5));
  const st = await shapeStops(page);
  expect(st.length === 8 && st.every((x, i) => near(hexOf(x.c), want[i]) && Math.abs(parseFloat(x.o ?? '1') - 1) < 0.01), `★SVG 정지 = 넣기 전 ${base} 위 neon 50% · 불투명 ${JSON.stringify(st)}`).toBe(true);
  const n = await figNode(page, 'shG');
  const fd = defStops(n?.gradientDef);
  expect(fd.length === 8 && fd.every((x, i) => near(hexOf(x.color), want[i]) && Math.abs(x.opacity - 1) < 0.01), `★Figma 정지 ${JSON.stringify(fd)}`).toBe(true);
  expect(errs).toEqual([]);
});

test('G3 텍스트 «aurora» → 글자 그라데이션 · Figma 글자 정지', async ({ page }) => {
  const errs = await scene(page, 'text');
  await holo(page, 'text', 'aurora');
  const css = await page.evaluate(() => { const e = document.querySelector('#tbG [class^="tb-"]'); return { bg: e.style.backgroundImage, clip: getComputedStyle(e).backgroundClip || getComputedStyle(e).webkitBackgroundClip }; });
  const cols = [...css.bg.matchAll(/rgba?\([^)]*\)|#[0-9a-f]{6}/gi)].map((m) => hexOf(m[0]));
  expect([cols, css.clip], `★글자 그라데이션 = aurora ${css.bg.slice(0, 160)}`).toEqual([AURORA, 'text']);
  const n = await figNode(page, 'tbG');
  const s = JSON.stringify(n || {});
  expect(AURORA.every((c) => s.toLowerCase().includes(c.slice(1)) || s.toLowerCase().includes(c)), `★Figma 글자에 aurora 색 ${s.slice(0, 240)}`).toBe(true);
  expect(errs).toEqual([]);
});

test('G4 PNG 무지갯빛 · HTML 정지 색', async ({ page }) => {
  const errs = await scene(page, 'shape');
  const hues = () => page.evaluate(async () => { const s = document.getElementById('sG'); const r = await window.__exportGate.captureTruth(s, 860, window.__exportGate.sectionBgColor(s));
    const sr = s.getBoundingClientRect(), b = document.getElementById('shG').getBoundingClientRect(), k = 860 / sr.width; const x = r.canvas.getContext('2d');
    const d = x.getImageData(Math.round((b.left - sr.left) * k) + 6, Math.round((b.top - sr.top) * k) + 6, Math.round(b.width * k) - 12, Math.round(b.height * k) - 12).data; const set = new Set();
    for (let i = 0; i < d.length; i += 4 * 7) set.add(((d[i] >> 4) << 8) | ((d[i + 1] >> 4) << 4) | (d[i + 2] >> 4)); return set.size; });
  const h0 = await hues();
  await holo(page, 'shape', 'rose');
  const h1 = await hues();
  expect(h1 > h0 + 8, `★PNG 색 가짓수 ${h0} → ${h1}`).toBe(true);
  const html = await page.evaluate(async () => { let blob = null; const oc = URL.createObjectURL, ok = HTMLAnchorElement.prototype.click; URL.createObjectURL = function (x) { blob = x; return oc.call(URL, x); }; HTMLAnchorElement.prototype.click = function () { if (!this.download) return ok.call(this); }; try { await (window.__admin._forceState({ ok: true, isAdmin: true }), window.exportHTMLFile()); } finally { URL.createObjectURL = oc; HTMLAnchorElement.prototype.click = ok; } return blob ? (await blob.text()).toLowerCase() : ''; });
  expect(['#50e6c1', '#985be7', '#f057a2'].every((c) => html.includes(c) || html.includes(hexOf(c))), '★HTML 에 rose 정지 색').toBe(true);
  expect(errs).toEqual([]);
});

test('G5 카드 ✕ = 넣기 전 칠로(단색 · 그라데이션 키 없음) · ⌘Z 1번 = 다시 홀로그램', async ({ page }) => {
  const errs = await scene(page, 'shape');
  const before = await page.evaluate(() => { const b = document.getElementById('shG'); return { c: b.dataset.shapeColor, g: b.dataset.shapeGradient || null, col: b.querySelector('svg').style.color }; });
  await holo(page, 'shape', 'neon');
  expect(await page.evaluate(() => !!document.getElementById('shG').dataset.shapeGradient), '[전제] 홀로그램 칠').toBe(true);
  await page.click('#shape-fxholo-del'); await raf(page);
  const after = await page.evaluate(() => { const b = document.getElementById('shG'); return { c: b.dataset.shapeColor, g: b.dataset.shapeGradient || null, col: b.querySelector('svg').style.color, key: b.dataset.fxHolo || null, card: !!document.getElementById('shape-fxholo-card') }; });
  expect(after, `★✕ = 넣기 전 칠 ${JSON.stringify({ before, after })}`).toEqual({ ...before, key: null, card: false });
  await page.keyboard.press(process.platform === 'darwin' ? 'Meta+z' : 'Control+z'); await raf(page);
  expect(await page.evaluate(() => { const b = document.getElementById('shG'); return [!!b.dataset.fxHolo, !!b.dataset.shapeGradient]; }), '★⌘Z 1번 = 다시 홀로그램').toEqual([true, true]);
  expect(errs).toEqual([]);
});

test('G6 색 고르기 그라데이션 탭에 홀로그램 칠이 보임 · 탭 안 프리셋 줄 0', async ({ page }) => {
  const errs = await scene(page, 'shape');
  await holo(page, 'shape', 'neon');
  await page.locator('#shape-color-color').scrollIntoViewIfNeeded(); await page.locator('#shape-color-color').locator('xpath=..').click();
  await page.waitForFunction(() => !!document.querySelector('.goya-cp-popover'), null, { timeout: 5000 });
  await page.click('.goya-cp-tab[data-tab="gradient"]'); await raf(page);
  const r = await page.evaluate(() => { const pop = document.querySelector('.goya-cp-popover');
    const thumbs = [...pop.querySelectorAll('.goya-cp-grad-thumb')];
    return { holo: pop.querySelectorAll('[data-holo]').length, n: thumbs.length, hex: (pop.querySelector('[data-el="gradStopHex"]')?.value || '').toLowerCase() }; });
  expect([r.holo, r.n, LIN8.map((c) => c.slice(1)).includes(r.hex)], `★탭 = neon 정지 8 · 프리셋 줄 0 ${JSON.stringify(r)}`).toEqual([0, 8, true]);
  expect(errs).toEqual([]);
});

test('G7 눈 끔 = 넣기 전 칠 · 키 보존 · 켬 = 다시 같은 프리셋', async ({ page }) => {
  const errs = await scene(page, 'shape');
  await holo(page, 'shape', 'neon');
  await page.click('#shape-fxholo-eye'); await raf(page);
  const off = await page.evaluate(() => { const b = document.getElementById('shG'); return { g: !!b.dataset.shapeGradient, key: JSON.parse(b.dataset.fxHolo || '{}') }; });
  expect([off.g, off.key.off, off.key.k], `★끔 ${JSON.stringify(off)}`).toEqual([false, 1, 'neon']);
  await page.click('#shape-fxholo-eye'); await raf(page);
  const st = await shapeStops(page);
  expect(st.map((s) => hexOf(s.c)), '★켬 = neon 다시').toEqual(LIN8);
  expect(errs).toEqual([]);
});

test('G8 세기 0 = 넣기 전 칠 그대로 · 100 = 홀로', async ({ page }) => {
  const errs = await scene(page, 'shape');
  const before = await page.evaluate(() => { const b = document.getElementById('shG'); return { c: b.dataset.shapeColor, g: b.dataset.shapeGradient || null }; });
  await holo(page, 'shape', 'neon');
  const setA = async (v) => { await page.locator('#shape-fxholo-num').fill(String(v)); await page.locator('#shape-fxholo-num').dispatchEvent('change'); await raf(page); await raf(page); };
  await setA(0);
  const z = await page.evaluate(() => { const b = document.getElementById('shG'); return { c: b.dataset.shapeColor, g: b.dataset.shapeGradient || null, key: !!b.dataset.fxHolo }; });
  expect(z, '★세기 0 = 넣기 전 칠(흰 도형 아님) · 키 남음').toEqual({ ...before, key: true });
  await setA(100);
  expect((await shapeStops(page)).map((x) => hexOf(x.c)), '★100 = neon 그대로').toEqual(LIN8);
  expect(errs).toEqual([]);
});

/* 선택을 풀고(손잡이·테두리 덮개 없이) 도형 자리 화면을 찍는다 — 원뿔은 SVG 가 아니라 .shape-conic-ov 덮개라 화면으로 잰다 · 세기는 카드와 같은 문(setFxHolo) */
async function shotErr(page) {
  const setA = (v) => page.evaluate(async (v) => { const m = await import('/js/effects-holo.js'); m.setFxHolo(document.getElementById('shG'), { a: v }, { history: false }); window.deselectAll?.(); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); }, v);
  const shot = async () => (await page.locator('#shG').screenshot()).toString('base64');
  await setA(0); const p0 = await shot(); await setA(100); const p1 = await shot(); await setA(50); const pm = await shot();
  return page.evaluate(async ([p0, p1, pm]) => {
    const px = async (b) => { const im = new Image(); await new Promise((r) => { im.onload = r; im.src = 'data:image/png;base64,' + b; }); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); return { d: x.getImageData(0, 0, im.width, im.height).data, W: im.width, H: im.height }; };
    const [A, B, Mm] = await Promise.all([px(p0), px(p1), px(pm)]);
    const a = A.d, b = B.d, m = Mm.d, W = Mm.W, H = Mm.H, M = 3;   // 가장자리 3px 뺌(안티에일리어싱)
    let sum = 0, mx = 0, n = 0;
    for (let y = M; y < H - M; y++) for (let x = M; x < W - M; x++) { const i = (y * W + x) * 4; for (let j = 0; j < 3; j++) { const e = Math.abs(m[i + j] - (a[i + j] + b[i + j]) / 2); sum += e; mx = Math.max(mx, e); n++; } }
    return { mean: n ? +(sum / n).toFixed(2) : null, max: mx, n };
  }, [p0, p1, pm]);
}
test('G9 넣기 전 칠이 그라데이션 — 세기 50 근사 정도(화소 차)', async ({ page }) => {
  const errs = await scene(page, 'shape');
  await page.evaluate(() => { const el = document.getElementById('shG'); const m = { type: 'linear', angle: 90, stops: [{ color: '#ff0000', offset: 0, opacity: 1 }, { color: '#0000ff', offset: 1, opacity: 1 }] }; m.css = 'linear-gradient(90deg, #ff0000 0%, #0000ff 100%)'; window._applyShapeGradientFill(el, m); });
  await holo(page, 'shape', 'neon');   // 선형 프리셋 — 같은 꼴·각도(90°)라 같은 offset = 같은 화면 자리 ⇒ 정확해야
  const lin = await shotErr(page);
  await page.evaluate(() => { const el = document.getElementById('shG'); window.selectBlock?.('shG'); window.showShapeProperties?.(el); });   // 재기에서 선택을 풀었다 — 카드를 다시 연다
  await holo(page, 'shape', 'gold');   // 원뿔 프리셋(Holo 02) — 선형 바탕을 원뿔 offset 으로 표본 ⇒ 근사
  const con = await shotErr(page);
  console.log(`[G9 근사 수] 넣기 전 = 선형 빨강→파랑 90° · 세기 50 렌더 vs (0 렌더 + 100 렌더)/2 — 선형 neon 평균 ${lin.mean}·최대 ${lin.max} · 원뿔 gold 평균 ${con.mean}·최대 ${con.max} (채널 0..255 · 화소 ${lin.n / 3}/${con.n / 3})`);
  expect(lin.n > 0 && con.n > 0, '[전제] 잰 화소').toBe(true);
  expect(lin.mean <= 3, `★같은 꼴·각도는 정확해야(평균 ${lin.mean})`).toBe(true);
  expect(errs).toEqual([]);
});
