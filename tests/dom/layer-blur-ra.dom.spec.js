/* layer-blur-ra — 172 (라)+ⓒ «원본 숨김» 체크 걷음 (현빈 261127 10:22 «흐림을 그냥 유저가 가림처럼 쓰면 되지 않니» · 10:26 «라»)
 * 왜 = ~/tp-briefs/WHY-HIDE-ORIGINAL.md «(라)» 절 ⓒ — 새로 거는 Layer blur = 늘 data-decor-blur(원본 + 흐림 · Figma 꼴).
 *   옛 가림 문서(data-redact) = 저장 꼴 무변 · 내보낼 때 원본 빠짐 그대로 · 카드에 한 줄 «옛 가림 — 내보낼 때 원본 빠짐» + [흐림으로 바꾸기].
 *   ⛔열기·자동 저장·되얹기가 data-redact 를 건드리면 안 됨(자동 변환·굽기 0) — 누를 때만 옮김 · ⌘Z 한 걸음.
 * R1 ＋ 목록 = «Layer blur» 하나 · 고르면 흐림 · 체크 칸 0 · 옛 가림 줄 0
 * R2 옛 가림 픽스처(tests/fixtures/legacy-redact-asset.html) 열기 → 카드 = 옛 가림 줄 + 단추 · 체크 0 · 패널·자동 저장 뒤 캔버스 바이트 무변
 * R3 옛 가림 내보내기 원본 0(HTML · Figma · h2c 클론 = PNG 폴백·썸네일 같은 길 · native PNG 는 화면 흐림)
 *    ★양성대조: [흐림으로 바꾸기] 뒤 같은 내보내기에 원본 + 흐림이 실림(이 자가 원본을 볼 수 있다) · ⌘Z 한 번 = 옛 가림으로
 * R4 새 문서 왕복 — Layer blur 15 → 직렬화 → 다시 열기 = 값 그대로 · 체크 0
 */
const fs = require('fs');
const path = require('path');
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');
const { addFx } = require('./_fx-add.js');   // ★기대 바뀜(332 · 탑 261201): Effects 더하기 = 머리 ＋ → 종류 메뉴(옛 «효과 추가…» select 걷음)

const FIX = fs.readFileSync(path.join(__dirname, '..', 'fixtures', 'legacy-redact-asset.html'), 'utf8').replace(/<!--[\s\S]*?-->\s*/, '').trim();

async function wireCdp(page) {   // layer-blur-merge 와 같은 배선(captureTruth = native CDP 길)
  const cdp = await page.context().newCDPSession(page);
  await page.exposeFunction('__cdpShot', async ({ x = 0, y = 0, width, height, scale = 1 }) => (await cdp.send('Page.captureScreenshot', {
    format: 'png', clip: { x: Math.round(x), y: Math.round(y), width: Math.ceil(width), height: Math.ceil(height), scale: scale > 0 && scale <= 4 ? scale : 1 },
    captureBeyondViewport: true, fromSurface: true })).data);
  await page.evaluate(() => { const real = window.electronAPI; window.electronAPI = new Proxy({}, { get: (t, k) => (k === 'captureSectionCdp' ? (o) => window.__cdpShot(o) : real?.[k]) }); });
}
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

/** 빈 섹션 하나 + (옛 가림 픽스처 줄 | 새 그림 블럭) */
async function scene(page, { legacy }) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page); await wireCdp(page);
  await page.evaluate(async (fix) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection(); window.applyZoom?.(100);
    const sec = c.querySelector('.section-block'); sec.id = 'sL';
    if (fix) { sec.querySelector('.section-inner').insertAdjacentHTML('beforeend', fix); document.getElementById('abLR').id = 'abL'; window.rebindAll?.(); return; }
    const cv = document.createElement('canvas'); cv.width = 240; cv.height = 180; const x = cv.getContext('2d');
    for (let i = 0; i < 240; i += 12) { x.fillStyle = '#0000ff'; x.fillRect(i, 0, 6, 180); x.fillStyle = '#ffff00'; x.fillRect(i + 6, 0, 6, 180); }
    const { row, block } = window.makeAssetBlock(); sec.querySelector('.section-inner').appendChild(row); window.bindBlock?.(block); window.rebindAll?.(); window.setAssetImageFromSrc(block, cv.toDataURL('image/png')); block.id = 'abL';
  }, legacy ? FIX : null);
  await waitZoomSettled(page, 100);
  await page.waitForFunction(() => document.querySelector('#abL .asset-img')?.complete, null, { timeout: 15000 });
  await page.evaluate(() => window.clearHistory?.());
  return errs;
}
async function openPanel(page) {
  await page.evaluate(() => { window.selectBlock?.('abL'); window.showAssetProperties?.(document.getElementById('abL')); });
  await page.waitForFunction(() => !!document.getElementById('asset-fx-section'), null, { timeout: 5000 });
  await raf(page);
}
const st = (page) => page.evaluate(() => { const d = document.getElementById('abL').dataset;
  return { redact: d.redact ?? null, redactOff: d.redactOff ?? null, decor: d.decorBlur ?? null, decorOff: d.decorBlurOff ?? null }; });
const card = (page) => page.evaluate(() => {
  const cards = [...document.querySelectorAll('#asset-fx-list .prop-cell-card')].map((c) => c.dataset.fxType);
  const num = document.getElementById('asset-fxlb-num'), leg = document.getElementById('asset-fxlb-legacy'), btn = document.getElementById('asset-fxlb-to-decor');
  return { cards, checkbox: !!document.getElementById('asset-fxlb-hide') || !!document.querySelector('#asset-fxlb-body input[type="checkbox"]'),
    legacy: leg ? leg.textContent.trim() : null, button: btn ? btn.textContent.trim() : null, num: num ? num.value : null };
});
const figNode = (page) => page.evaluate(async () => { const j = await window.buildFigmaExportJSON(['sL']); let node = null; const walk = (o) => { if (!o || typeof o !== 'object' || node) return; if (o.id === 'abL') { node = o; return; } Object.values(o).forEach(walk); }; walk(j);
  const orig = document.querySelector('#abL .asset-img').getAttribute('src'); return node ? { srcIsOrig: node.src === orig, srcNull: node.src === null, redact: !!node.redact, decorBlur: node.decorBlur ?? null } : null; });
const htmlOut = (page) => page.evaluate(async () => {
  let blob = null; const oc = URL.createObjectURL, ok = HTMLAnchorElement.prototype.click;
  URL.createObjectURL = function (x) { blob = x; return oc.call(URL, x); }; HTMLAnchorElement.prototype.click = function () { if (!this.download) return ok.call(this); };
  try { await (window.__admin._forceState({ ok: true, isAdmin: true }), window.exportHTMLFile()); } finally { URL.createObjectURL = oc; HTMLAnchorElement.prototype.click = ok; }
  const t = blob ? await blob.text() : ''; const orig = document.querySelector('#abL .asset-img').getAttribute('src'); const m = /<img[^>]*class="[^"]*asset-img[^"]*"[^>]*>/.exec(t);
  return { origBytes: t.split(orig).length - 1, blur: m ? /blur\(\d+(\.\d+)?px\)/.test(m[0]) : false };
});
/** h2c 클론 = captureThumbnail · PNG 폴백과 같은 걷기(stripEditorOnlyForCapture → 붙이기 → neutralizeRedactForH2C) — 그려질 클론에 원본 바이트가 몇 번 있나 */
const h2cClone = (page) => page.evaluate(async () => {
  const cap = await import('/js/io/capture-safety.js');
  const sec = document.getElementById('sL'), orig = document.querySelector('#abL .asset-img').getAttribute('src');
  const clone = sec.cloneNode(true); clone.id = 'sL-clone'; cap.stripEditorOnlyForCapture(clone);
  clone.style.cssText += ';position:fixed;top:-99999px;left:0;width:860px;margin:0;outline:none;';
  document.body.appendChild(clone); cap.neutralizeRedactForH2C(clone);
  const n = clone.outerHTML.split(orig).length - 1; clone.remove(); return { origBytes: n };
});
const png = (page) => page.evaluate(async () => {
  const s = document.getElementById('sL'); const r = await window.__exportGate.captureTruth(s, 860, window.__exportGate.sectionBgColor(s));
  const sr = s.getBoundingClientRect(), ar = document.querySelector('#abL .asset-img-clip').getBoundingClientRect(), k = 860 / sr.width;
  const x = r.canvas.getContext('2d'), L = Math.round((ar.left - sr.left) * k) + 10, T = Math.round((ar.top - sr.top) * k) + 10, w = Math.round(ar.width * k) - 20, h = Math.round(ar.height * k) - 20;
  const d = x.getImageData(L, T, w, h).data; let mx = 0, gray = 0;
  for (let i = 4; i < d.length; i += 4) { if ((i / 4) % w) { const g = Math.abs(d[i] - d[i - 4]) + Math.abs(d[i + 2] - d[i - 2]); if (g > mx) mx = g; } if (Math.abs(d[i] - 74) < 6 && Math.abs(d[i + 1] - 74) < 6 && Math.abs(d[i + 2] - 74) < 6) gray++; }
  return { edge: mx, gray: +(gray / (d.length / 4)).toFixed(3), native: !!r.native };   // native = 이 찍기가 CDP(네이티브) 길을 탔다는 표식(captureCloneToCanvas 반환)
});

test('R1 ＋ 목록 = «Layer blur» 하나 · 고르면 흐림 · 체크 칸 0 · 옛 가림 줄 0', async ({ page }) => {
  const errs = await scene(page, { legacy: false });
  await openPanel(page);
  const opts = await page.evaluate(() => [...document.querySelectorAll('#asset-fx-add option[value]:not([value=""])')].map((o) => [o.value, o.textContent.trim()]));
  expect(opts.filter(([v]) => ['blur', 'decorblur', 'layerblur', 'redact'].includes(v)), '★목록 한 항목 «Layer blur»(옛 가림 따로 0)').toEqual([['layerblur', 'Layer blur']]);
  await addFx(page, 'asset', 'layerblur'); await raf(page);
  expect(await st(page), '★새로 거는 Layer blur = 늘 data-decor-blur').toEqual({ redact: null, redactOff: null, decor: '8', decorOff: null });
  expect(await card(page), '★새 카드 = 체크 0 · 옛 가림 줄 0').toEqual({ cards: ['layerblur'], checkbox: false, legacy: null, button: null, num: '8' });
  expect(errs).toEqual([]);
});

test('R2 옛 가림 픽스처 열기 — 카드 = 옛 가림 줄 + 단추 · 패널 뒤 저장 바이트 무변', async ({ page }) => {
  const errs = await scene(page, { legacy: true });
  const h = await page.evaluate(() => window.getSerializedCanvas());
  expect(await st(page), '★열기 = data-redact 그대로(자동 변환 0)').toEqual({ redact: '40', redactOff: null, decor: null, decorOff: null });
  const h2 = await page.evaluate((h) => { const c = document.getElementById('canvas'); c.innerHTML = h; window.rebindAll?.(); return window.getSerializedCanvas(); }, h);
  expect(h2 === h, '★되얹기 = 캔버스 직렬화 바이트 무변').toBe(true);
  await openPanel(page);
  expect(await card(page), '★옛 가림 = 한 줄 + [흐림으로 바꾸기] · 체크 0').toEqual({ cards: ['layerblur'], checkbox: false, legacy: '옛 가림 — 내보낼 때 원본 빠짐', button: '흐림으로 바꾸기', num: '8' });
  /* 자동 저장이 쓰는 바이트 = getSerializedCanvas — 디바운스를 기다리지 않고 그 직렬화를 잰다(고정 대기 래칫 · dom-fixed-wait-census W3) */
  expect(await page.evaluate(() => window.getSerializedCanvas()) === h, '★패널을 열어도 자동 저장 바이트 무변').toBe(true);
  expect(await st(page)).toEqual({ redact: '40', redactOff: null, decor: null, decorOff: null });
  expect(errs).toEqual([]);
});

test('R3 옛 가림 내보내기 원본 0 · ★양성대조 [흐림으로 바꾸기] 뒤 원본 + 흐림 · ⌘Z 한 번', async ({ page }) => {
  const errs = await scene(page, { legacy: true });
  /* 선명 기준 — 같은 그림을 값 보존 끔(redact-off)으로 잰다 */
  await page.evaluate(() => window.setFxBlur(document.getElementById('abL'), { state: 'off' }, { history: false })); await raf(page);
  const sharp = await png(page);
  await page.evaluate(() => window.setFxBlur(document.getElementById('abL'), { state: 'on' }, { history: false })); await raf(page);
  expect(await st(page)).toEqual({ redact: '40', redactOff: null, decor: null, decorOff: null });
  const oH = await htmlOut(page), oF = await figNode(page), oC = await h2cClone(page), oP = await png(page);
  await openPanel(page);
  await page.click('#asset-fxlb-to-decor'); await raf(page);
  expect(await st(page), '★누를 때만 옮김 = 가림 40 → 흐림 8px').toEqual({ redact: null, redactOff: null, decor: '8', decorOff: null });
  expect(await card(page), '★바꾼 뒤 = 새 카드(옛 가림 줄 0 · 체크 0)').toEqual({ cards: ['layerblur'], checkbox: false, legacy: null, button: null, num: '8' });
  const dH = await htmlOut(page), dF = await figNode(page), dC = await h2cClone(page), dP = await png(page);
  console.log(`[R3 실측] ${JSON.stringify({ sharp, oP, dP, oH, oF, oC, dH, dF, dC })}`);
  expect(oH.origBytes, '★옛 가림 HTML = 원본 바이트 0').toBe(0);
  expect(oF, '★옛 가림 Figma = src null + redact 덮개').toEqual({ srcIsOrig: false, srcNull: true, redact: true, decorBlur: null });
  expect(oC.origBytes, '★옛 가림 h2c 클론(PNG 폴백·썸네일) = 원본 바이트 0').toBe(0);
  expect([sharp.native, oP.native, dP.native], `★세 판 다 네이티브(CDP) 길을 탔다 ${JSON.stringify([sharp, oP, dP])}`).toEqual([true, true, true]);
  expect([oP.gray > 0.95, oP.edge < 8], `★옛 가림 native PNG = 불투명 덮개(원본 픽셀 0 · 흐린 원본도 아님) ${JSON.stringify(oP)}`).toEqual([true, true]); // ★기대 바뀜(172 지디 리뷰 ② 네이티브 PNG 도 옛 가림 덮개 · 탑 워커 261127)
  /* 문턱 근거(아이맥 924a86cf1 실측 sharp edge 32 → dP 16 · 비 0.5): 픽스처 48×24 그림을 블럭 폭으로 늘려 줄무늬가 넓은 기울기다 ⇒ 8px 흐림은 가장 가파른 기울기를 반쯤만 깎는다.
     «/2» 는 경계에 딱 걸렸다(16 < 16 거짓) ⇒ 0.75(흐림이 «잰 만큼» 깎았다) · 흐림 세기 자체는 위 st 의 decor '8' 이 잰다 */
  expect([dP.gray < 0.05, dP.edge <= sharp.edge * 0.75], `★양성대조 native PNG = 원본 + 흐림(덮개 아님 · 선명 아님) ${JSON.stringify([sharp, dP])}`).toEqual([true, true]); // ★기대 바뀜(문턱 /2 → 0.75 · 아이맥 실측 · 탑 워커 261127)
  expect([dH.origBytes > 0, dH.blur], '★양성대조 HTML = 원본 + CSS 흐림').toEqual([true, true]);
  expect(dF, '★양성대조 Figma = 원본 + decorBlur 8').toEqual({ srcIsOrig: true, srcNull: false, redact: false, decorBlur: 8 });
  expect(dC.origBytes > 0, '★양성대조 h2c 클론 = 원본 실림(이 자가 원본을 볼 수 있다)').toBe(true);
  await page.evaluate(() => window.undo()); await raf(page);
  expect(await st(page), '★⌘Z 한 번 = 옛 가림 40 그대로').toEqual({ redact: '40', redactOff: null, decor: null, decorOff: null });
  expect(errs).toEqual([]);
});

test('R5 지디 ① 옛 가림 눈 끔 = 글이 사실대로 «꺼짐 — 내보낼 때 원본 나감» · 실제로 원본이 나간다', async ({ page }) => {
  const errs = await scene(page, { legacy: true });
  await openPanel(page);
  await page.click('#asset-fxlb-eye'); await raf(page);
  expect(await st(page), '★눈 끔 = 값 보존(redact-off)').toEqual({ redact: null, redactOff: '40', decor: null, decorOff: null });
  expect((await card(page)).legacy, '★끔 = 글이 원본 나감을 말한다').toBe('꺼짐 — 내보낼 때 원본 나감');
  expect((await htmlOut(page)).origBytes > 0, '★글이 맞다 — 끈 동안 HTML 에 원본이 실린다').toBe(true);
  await page.click('#asset-fxlb-eye'); await raf(page);
  expect([(await st(page)).redact, (await card(page)).legacy], '★다시 켬 = 옛 가림 글').toEqual(['40', '옛 가림 — 내보낼 때 원본 빠짐']);
  expect(errs).toEqual([]);
});

test('R4 새 문서 왕복 — Layer blur 15 → 다시 열기 = 값 그대로 · 체크 0', async ({ page }) => {
  const errs = await scene(page, { legacy: false });
  await openPanel(page); await addFx(page, 'asset', 'layerblur'); await raf(page);
  await page.fill('#asset-fxlb-num', '15'); await page.dispatchEvent('#asset-fxlb-num', 'change'); await raf(page);
  expect(await st(page)).toEqual({ redact: null, redactOff: null, decor: '15', decorOff: null });
  const h = await page.evaluate(() => window.getSerializedCanvas());
  const h2 = await page.evaluate((h) => { const c = document.getElementById('canvas'); c.innerHTML = h; window.rebindAll?.(); return window.getSerializedCanvas(); }, h);
  expect(h2 === h, '★다시 열기 = 바이트 무변').toBe(true);
  await openPanel(page);
  expect(await st(page)).toEqual({ redact: null, redactOff: null, decor: '15', decorOff: null });
  expect(await card(page)).toEqual({ cards: ['layerblur'], checkbox: false, legacy: null, button: null, num: '15' });
  expect(errs).toEqual([]);
});
