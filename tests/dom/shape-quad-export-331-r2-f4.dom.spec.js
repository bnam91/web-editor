/* shape-quad-export-331-r2-f4 — 331 R2(샤샤 REVIEW-e47c9e9d6 #12 · 지디 판 «진짜 잼» · 탑 261216 · 앱 0 · 바탕 f3 e47c9e9d6)
 *   모양 바꾼(오른아래 꼭짓점을 가운데로 끈) 에셋·도형이 든 섹션 → 내보낸 그림에서 오른아래 모서리 가까운 점(상자 92%·92%) = 안쪽 점(30%·30%) 색과 다름(잘림) · 같으면 네모 = 빨
 *   E1 [빨?] PNG 실앱 길(exportSection · captureSectionCdp = CDP Page.captureScreenshot · circle-clip-q11 Q7 손)
 *   E2 [빨?] PNG html2canvas 길(exportSection forceH2C — CDP 없는 빌드)
 *   E3 [빨?] HTML 내보내기(exportHTMLFile → 새 쪽에 띄워 화면 픽셀)
 *   [전제] 편집 화면에선 그 점 = 잘림 · EC [대조] 모양 안 바꾼 블럭 = 세 길 모두 그 점 = 가운데 색(네모 · 재는 자 맞음)
 *   Figma JSON = 손 0(탑) */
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
for (const kind of ['asset', 'shape']) {
  test(`E [빨?] ${kind} 사변형 → PNG(CDP) · PNG(html2canvas) · HTML 모서리 = 잘림`, async ({ page }) => {
    const errs = await scene(page, kind); await fill(page, kind); await installCdpCapture(page);
    const R0 = await rect(page), P0 = pts(R0);
    expect(near(await shotPx(page, ...P0.c), await shotPx(page, ...P0.k)), '[전제] 바꾸기 전 화면 모서리 점 = 가운데 색').toBe(true);
    await makeQuad(page); await page.mouse.move(2, 2); await f2(page);
    const R = await rect(page), P = pts(R), live = { c: await shotPx(page, ...P.c), k: await shotPx(page, ...P.k) };
    expect(cut(live), `[전제] 편집 화면 모서리 점 잘림(${JSON.stringify(live)})`).toBe('잘림');
    const got = { cdp: await png(page, false), h2c: await png(page, true), html: await html(page) };
    console.log(`R2 ${kind}`, JSON.stringify(got));
    expect({ cdp: cut(got.cdp), h2c: cut(got.h2c), html: cut(got.html) }, `R2 ${kind} 내보낸 모서리(${JSON.stringify(got)})`).toEqual({ cdp: '잘림', h2c: '잘림', html: '잘림' });
    expect(errs, errs.join(' | ')).toEqual([]);
  });
  test(`EC [대조] ${kind} 모양 안 바꿈 = 세 길 모서리 = 가운데 색(네모)`, async ({ page }) => {
    const errs = await scene(page, kind); await fill(page, kind); await installCdpCapture(page);
    const got = { cdp: await png(page, false), h2c: await png(page, true), html: await html(page) };
    expect({ cdp: cut(got.cdp), h2c: cut(got.h2c), html: cut(got.html) }, `[대조] ${kind}(${JSON.stringify(got)})`).toEqual({ cdp: '네모', h2c: '네모', html: '네모' });
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
