/* rp-340-rot-quad-export-f4.dom.spec.js — 범위 #340 SHAPE-MORPH-ROTATED-DISABLED-01 빨 둘째(현빈 261219 «PNG·HTML 내보내기 돌린 꼴 같음» · 시험 손 f4 · 고칠 손 f3 · 바탕 train 01ebcfe16 · 앱 0).
 * 장면: 에셋·도형 모양 바꿈(오른아래 꼭짓점을 가운데로 끔 = shape-quad-export-331-r2-f4 와 같은 손) → 패널 각도 칸 진짜 입력 30°(돌린 사변형).
 * 재는 점 = 몸 안 0 크기 탐침(왼위 기준 30%·30% = 안 · 92%·92% = 잘린 자리)의 화면 점(돌림 그대로 따름 · shape-quad-rotated-340-red 손).
 *   G  [지킴 · 01ebcfe16 ×1 = 초] 돌린 사변형 → PNG(CDP) · PNG(html2canvas) · HTML = 편집 화면과 같은 꼴(92% 점 = 잘림 · 30% 점 = 칠) — f3 #340 고침(export-image 같은 행렬)이 이 꼴을 깨지 않는지 지킴
 *   장면 = 사변형 «먼저» 만든 뒤 돌림(돌린 뒤 편집은 지금 막힘 = shape-quad-rot-331-r1-f4 R1 빨) · 사변형 에셋은 패널 각도 칸이 안 보여 회전 손잡이와 같은 문(_applyAbRotation)
 *   RC [대조] 같은 사변형 돌림 0 = 세 길 잘림(지금 초 · 331 R2 고침)
 *   [전제] 편집 화면 = 돌린 뒤에도 92% 점 잘림 · 30% 점 칠 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const ITEM = 'Edit shape (points)'; // ★기대 바뀜(#424 우클릭 메뉴 영어 73a5604be · 낱말만)
async function scene(page, kind) {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errs = await bootApp(page);
  await page.evaluate(async (kind) => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    const b0 = new Set(c.querySelectorAll('.asset-block, .frame-block'));
    if (kind === 'asset') window.addAssetBlock(); else window.addShapeBlock('rectangle');
    const b = [...c.querySelectorAll(kind === 'asset' ? '.asset-block' : '.frame-block')].find((e) => !b0.has(e) && (kind === 'asset' || e.querySelector('.shape-block')));
    b.id = 'qB'; window.deselectAll(); }, kind);
  if (kind === 'shape') { await page.evaluate(() => window.applyZoom?.(100)); await waitZoomSettled(page, 100); await page.evaluate(() => document.getElementById('qB').scrollIntoView({ block: 'center' })); }   // 둘째 판(탑 261216 · f3 1판): 줌 40% 에선 도형 화면 40px 라 -60 끌기가 상자 밖 → 100% 로 키움(끌기·기대 그대로)
  await f2(page);
  return errs;
}
const rect = (page) => page.evaluate(() => { const b = document.getElementById('qB'), t = b.querySelector('.shape-block') || b, r = t.getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width, h: r.height }; });
const quad = (page) => page.evaluate(() => { const b = document.getElementById('qB'); for (const e of [b, ...b.querySelectorAll('*')]) { const cp = getComputedStyle(e).clipPath; if (/^polygon/.test(cp)) return [...cp.matchAll(/(-?[\d.]+)%\s+(-?[\d.]+)%/g)].map((m) => [Math.round(+m[1]), Math.round(+m[2])]); } return null; });
const menuItems = (page) => page.evaluate(() => { const m = document.getElementById('block-context-menu'); return m && m.getClientRects().length ? [...m.children].filter((e) => e.getClientRects().length).map((e) => e.textContent.replace(/\s+/g, ' ').trim()) : null; });
const panelText = (page) => page.evaluate(() => document.getElementById('panel-right')?.innerText.replace(/\s+/g, ' ') || '');
async function openMenu(page) { const r = await rect(page); await page.mouse.click(r.l + r.w / 2, r.t + r.h / 2); await f2(page); await page.mouse.click(r.l + r.w / 2, r.t + r.h / 2, { button: 'right' }); await f2(page); }
async function enterEdit(page) {
  await openMenu(page);
  const items = await menuItems(page);
  expect(items, '[전제] 우클릭 = 블럭 메뉴 열림').not.toBeNull();
  expect(items.some((t) => t.startsWith(ITEM)), `우클릭 메뉴에 «${ITEM}» 없음(보이는 줄 ${JSON.stringify(items)})`).toBe(true);
  await page.locator('#block-context-menu > *', { hasText: ITEM }).first().click(); await f2(page);
}
async function dragPt(page, fx, fy, dx, dy, shift = false) {
  const r = await rect(page), x = r.l + fx * r.w, y = r.t + fy * r.h;
  if (shift) await page.keyboard.down('Shift');
  await page.mouse.move(x, y); await page.mouse.down();
  for (let i = 1; i <= 6; i++) await page.mouse.move(x + (dx * i) / 6, y + (dy * i) / 6);
  await page.mouse.up(); if (shift) await page.keyboard.up('Shift'); await f2(page);
  return r;
}

const FX = 0.92;
async function fill(page, kind) {
  await page.evaluate(({ kind }) => { const b = document.getElementById('qB'); if (kind === 'asset') { const cv = document.createElement('canvas'); cv.width = cv.height = 4; const g = cv.getContext('2d'); g.fillStyle = 'rgb(220, 30, 30)'; g.fillRect(0, 0, 4, 4); window.setAssetImageFromSrc(b, cv.toDataURL('image/png')); b.style.width = '240px'; b.style.height = '160px'; } else { const s = b.querySelector('.shape-block'); s.style.background = 'rgb(220, 30, 30)'; } }, { kind });
  await f2(page);
}
async function makeQuad(page) { await enterEdit(page); const r = await rect(page); await dragPt(page, 1, 1, -r.w / 2, -r.h / 2); await page.keyboard.press('Escape'); await f2(page);
  expect(await quad(page), '[전제] 사변형 됨').not.toBeNull(); }
const near = (a, b) => a && b && a.every((v, i) => Math.abs(v - b[i]) <= 24);
const FC = 0.3;   // 둘째 판: 안쪽 기준 점 = 30%·30%(첫 판 50%·50% = 끈 오른아래 꼭짓점 자리 = 새 모서리 위라 바탕이 나옴 · 탐침 p1)
const pts = (R) => ({ c: [R.l + FC * R.w, R.t + FC * R.h], k: [R.l + FX * R.w, R.t + FX * R.h] });
async function shotPx(pg, x, y) { const b = await pg.screenshot({ clip: { x: Math.round(x), y: Math.round(y), width: 1, height: 1 } });
  return pg.evaluate(async (s) => { const im = new Image(); im.src = 'data:image/png;base64,' + s; await im.decode(); const c = document.createElement('canvas'); c.width = c.height = 1; const g = c.getContext('2d'); g.drawImage(im, 0, 0); return [...g.getImageData(0, 0, 1, 1).data].slice(0, 3); }, b.toString('base64')); }
async function installCdpCapture(page) {   /* circle-clip-q11 Q7 · checker-asset-tone T8 과 같은 손 — 실앱 PNG = main capture-section-cdp */
  const cdp = await page.context().newCDPSession(page);
  await page.exposeFunction('__cdpShot', async ({ x = 0, y = 0, width, height }) => {
    const r = await cdp.send('Page.captureScreenshot', { format: 'png', clip: { x: Math.round(x), y: Math.round(y), width: Math.ceil(width), height: Math.ceil(height), scale: 1 }, captureBeyondViewport: true, fromSurface: true });
    return r.data;
  });
  await page.evaluate(() => { const old = window.electronAPI; window.electronAPI = new Proxy({}, { get: (t, k) => (k === 'captureSectionCdp' ? (o) => window.__cdpShot(o) : old?.[k]) }); });
}
const png = (page, forceH2C) => page.evaluate(async ({ forceH2C, FX, FC }) => {
  window.deselectAll?.(); const b = document.getElementById('qB'), t = b.querySelector('.shape-block') || b, sec = b.closest('.section-block'), S = sec.getBoundingClientRect(), R = t.getBoundingClientRect();
  const url = await window.exportSection(sec, 'png', 860, { returnDataUrl: true, ...(forceH2C ? { forceH2C: true } : {}) });
  if (typeof url !== 'string' || !url.startsWith('data:image/png')) return { err: String(url).slice(0, 80) };
  const im = new Image(); im.src = url; await im.decode(); const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const g = cv.getContext('2d'); g.drawImage(im, 0, 0);
  const k = im.width / S.width, at = (x, y) => [...g.getImageData(Math.floor((x - S.left) * k), Math.floor((y - S.top) * k), 1, 1).data].slice(0, 3);
  return { c: at(R.left + FC * R.width, R.top + FC * R.height), k: at(R.left + FX * R.width, R.top + FX * R.height) };
}, { forceH2C, FX, FC });
async function html(page) {
  const body = await page.evaluate(async () => { const OB = window.Blob, oc = HTMLAnchorElement.prototype.click; let b = null; HTMLAnchorElement.prototype.click = function () {};
    window.Blob = function (p, o) { b = (p || []).join(''); return new OB(p, o); }; try { await (window.__admin._forceState({ ok: true, isAdmin: true }), window.exportHTMLFile()); } catch (e) { b = 'THREW:' + (e && e.message); } window.Blob = OB; HTMLAnchorElement.prototype.click = oc; return b; });
  expect(String(body).startsWith('THREW'), '내보내기가 던졌다: ' + String(body).slice(0, 200)).toBe(false);
  const p2 = await page.context().newPage(); await p2.setViewportSize({ width: 1440, height: 900 });
  await p2.route('**/*', (r) => r.fulfill({ contentType: 'text/html', body })); await p2.goto('http://export.q331.test/x.html');
  const R = await p2.evaluate(() => { const b = document.getElementById('qB'); if (!b) return null; const t = b.querySelector('.shape-block') || b; t.scrollIntoView({ block: 'center' }); const r = t.getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width, h: r.height }; });
  if (!R) { await p2.close(); return { err: 'qB 없음' }; }
  await p2.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const P = pts(R), o = { c: await shotPx(p2, ...P.c), k: await shotPx(p2, ...P.k) }; await p2.close(); return o;
}
const cut = (o) => (o.err ? o.err : (near(o.c, o.k) ? '네모' : '잘림'));
const { rpTab } = require('./_comp-tab.js');
async function rotate(page, kind, deg) {   // shape-quad-rot-331-r1-f4 와 같은 손(패널 각도 칸 진짜 입력)
  const r = await rect(page); await page.mouse.click(r.l + r.w / 2, r.t + r.h / 2); await f2(page);
  const id = kind === 'asset' ? '#asset-rot-number' : '#shape-rot-num';
  const vis = () => page.evaluate((s) => !!document.querySelector('#panel-right ' + s)?.getClientRects().length, id);
  for (const k of ['design', 'component']) { if (await vis()) break; await rpTab(page, k); await f2(page); }
  if (await vis()) { const f = page.locator('#panel-right ' + id); await f.fill(String(deg)); await f.press('Tab'); await f2(page); }
  else await page.evaluate(({ kind, deg }) => { const b = document.getElementById('qB'); if (kind === 'asset') { b.dataset.rotation = String(deg); window._applyAbRotation(b); } else window.applyShapeRotation(b.querySelector('.shape-block'), deg); }, { kind, deg });   // 사변형 에셋 = 패널 각도 칸 안 보임(01ebcfe16 1판) → 회전 손잡이·패널이 쓰는 같은 문(shape-quad-rotated-340-red 장면 손)
  expect(await page.evaluate((k) => { const b = document.getElementById('qB'), t = k === 'asset' ? b : b.querySelector('.shape-block'); return t.dataset[k === 'asset' ? 'rotation' : 'shapeRotation'] ?? '0'; }, kind), `[전제] ${kind} 회전 ${deg}`).toBe(String(deg));
  await page.evaluate(() => window.deselectAll()); await page.mouse.move(2, 2); await f2(page);
}
/* 몸 안 탐침 화면 점(돌림 따름) — c = 30%·30% · k = 92%·92% */
const probes = (pg) => pg.evaluate(({ FC, FX }) => { const b = document.getElementById('qB'); const el = b.querySelector('.shape-block') || b;
  const at = (x, y) => { const p = document.createElement('i'); p.style.cssText = `position:absolute;left:${x}%;top:${y}%;width:0;height:0;margin:0;padding:0;border:0`; el.appendChild(p); const r = p.getBoundingClientRect(); p.remove(); return [r.left, r.top]; };
  return { c: at(FC * 100, FC * 100), k: at(FX * 100, FX * 100) }; }, { FC, FX });
const pngAt = (page, forceH2C, P) => page.evaluate(async ({ forceH2C, P }) => {
  window.deselectAll?.(); const sec = document.getElementById('qB').closest('.section-block'), S = sec.getBoundingClientRect();
  const url = await window.exportSection(sec, 'png', 860, { returnDataUrl: true, ...(forceH2C ? { forceH2C: true } : {}) });
  if (typeof url !== 'string' || !url.startsWith('data:image/png')) return { err: String(url).slice(0, 80) };
  const im = new Image(); im.src = url; await im.decode(); const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const g = cv.getContext('2d'); g.drawImage(im, 0, 0);
  const k = im.width / S.width, at = ([x, y]) => [...g.getImageData(Math.floor((x - S.left) * k), Math.floor((y - S.top) * k), 1, 1).data].slice(0, 3);
  return { c: at(P.c), k: at(P.k) };
}, { forceH2C, P });
async function htmlAt(page) {
  const body = await page.evaluate(async () => { const OB = window.Blob, oc = HTMLAnchorElement.prototype.click; let b = null; HTMLAnchorElement.prototype.click = function () {};
    window.Blob = function (p, o) { b = (p || []).join(''); return new OB(p, o); }; try { await (window.__admin._forceState({ ok: true, isAdmin: true }), window.exportHTMLFile()); } catch (e) { b = 'THREW:' + (e && e.message); } window.Blob = OB; HTMLAnchorElement.prototype.click = oc; return b; });
  expect(String(body).startsWith('THREW'), '내보내기가 던졌다: ' + String(body).slice(0, 200)).toBe(false);
  const p2 = await page.context().newPage(); await p2.setViewportSize({ width: 1440, height: 900 });
  await p2.route('**/*', (r) => r.fulfill({ contentType: 'text/html', body })); await p2.goto('http://export.q340.test/x.html');
  const ok = await p2.evaluate(() => { const b = document.getElementById('qB'); if (!b) return false; (b.querySelector('.shape-block') || b).scrollIntoView({ block: 'center' }); return true; });
  if (!ok) { await p2.close(); return { err: 'qB 없음' }; }
  await p2.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const P = await probes(p2), o = { c: await shotPx(p2, ...P.c), k: await shotPx(p2, ...P.k) }; await p2.close(); return o;
}
async function run(page, kind, deg) {
  const errs = await scene(page, kind); await fill(page, kind); await installCdpCapture(page);
  await makeQuad(page); await page.mouse.move(2, 2); await f2(page);
  if (deg) await rotate(page, kind, deg);
  await page.evaluate(() => document.getElementById('qB').scrollIntoView({ block: 'center' })); await f2(page);
  const P = await probes(page), live = { c: await shotPx(page, ...P.c), k: await shotPx(page, ...P.k) };
  expect(cut(live), `[전제] ${kind} ${deg}° 편집 화면 92% 점 잘림(${JSON.stringify(live)})`).toBe('잘림');
  const got = { cdp: await pngAt(page, false, P), h2c: await pngAt(page, true, P), html: await htmlAt(page) };
  console.log(`${kind} ${deg}°`, JSON.stringify({ live, got }));
  return { errs, got };
}
for (const kind of ['asset', 'shape']) {
  test(`G [지킴 · 01ebcfe16 초] ${kind} 사변형 돌림 30° → PNG(CDP) · PNG(html2canvas) · HTML = 화면과 같은 꼴(잘림)`, async ({ page }) => {
    const { errs, got } = await run(page, kind, 30);
    expect({ cdp: cut(got.cdp), h2c: cut(got.h2c), html: cut(got.html) }, `R ${kind} 30° 내보낸 꼴(${JSON.stringify(got)})`).toEqual({ cdp: '잘림', h2c: '잘림', html: '잘림' });
    expect(errs, errs.join(' | ')).toEqual([]);
  });
  test(`RC [대조] ${kind} 사변형 돌림 0 = 세 길 잘림`, async ({ page }) => {
    const { errs, got } = await run(page, kind, 0);
    expect({ cdp: cut(got.cdp), h2c: cut(got.h2c), html: cut(got.html) }, `RC ${kind} 0°(${JSON.stringify(got)})`).toEqual({ cdp: '잘림', h2c: '잘림', html: '잘림' });
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
