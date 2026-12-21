/* shape-quad-export-pos-331-f4 — 331 «자리 맞음»(지디 · 탑 261216 · 샤샤 시험 틈 덧 · 앱 0 · 바탕 shape 가지 머리 5c61c8edc)
 *   P [지킴 · f3 5c61c8edc 초] 사변형(오른아래 꼭짓점을 가운데로 끈) 에셋·도형 → PNG 실앱 길(exportSection · CDP) 의 사변형 그림 자리 = 캔버스 화면 자리 ±1px
 *        · 바깥 상자(PNG 그 색 픽셀 bbox ↔ 화면에 칠해진 그 색 픽셀 bbox · 섹션 CSS px · 둘째 판) · 꼭짓점 넷(꼭짓점에서 가운데 쪽 1px 점 둘레 1.5px 안에 그 색 픽셀 있음)
 *   돈 사변형 = 밖(#340 몫) · 색 = PNG 안 다각형 무게중심 점 색 */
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
const pngMask = (page) => page.evaluate(async () => {
  window.deselectAll?.(); const b = document.getElementById('qB'), t = b.querySelector('.shape-block') || b, sec = b.closest('.section-block');
  const S = sec.getBoundingClientRect(), R = t.getBoundingClientRect(), kz = S.width / sec.offsetWidth;
  const m = /^polygon\((.*)\)$/.exec(t.style.clipPath || getComputedStyle(t).clipPath || ''); if (!m) return { err: 'clip-path 없음' };
  const q = [...m[1].matchAll(/(-?[\d.]+)%\s+(-?[\d.]+)%/g)].map((p) => [+p[1], +p[2]]);
  const V = q.map(([px, py]) => [(R.left + (px / 100) * R.width - S.left) / kz, (R.top + (py / 100) * R.height - S.top) / kz]);   // 섹션 CSS px
  const url = await window.exportSection(sec, 'png', 860, { returnDataUrl: true });
  if (typeof url !== 'string' || !url.startsWith('data:image/png')) return { err: String(url).slice(0, 80) };
  const im = new Image(); im.src = url; await im.decode(); const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const g = cv.getContext('2d'); g.drawImage(im, 0, 0);
  const k = im.width / sec.offsetWidth, D = g.getImageData(0, 0, im.width, im.height).data;
  const cx = V.reduce((a, v) => a + v[0], 0) / V.length, cy = V.reduce((a, v) => a + v[1], 0) / V.length;
  const at = (x, y) => { const i = (Math.floor(y) * im.width + Math.floor(x)) * 4; return [D[i], D[i + 1], D[i + 2]]; };
  const C = at(cx * k, cy * k); const same = (p) => Math.abs(p[0] - C[0]) + Math.abs(p[1] - C[1]) + Math.abs(p[2] - C[2]) <= 30;
  const bx = [Math.min(...V.map((v) => v[0])), Math.min(...V.map((v) => v[1])), Math.max(...V.map((v) => v[0])), Math.max(...V.map((v) => v[1]))];
  let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; const pad = 6;
  for (let y = Math.max(0, Math.floor((bx[1] - pad) * k)); y < Math.min(im.height, Math.ceil((bx[3] + pad) * k)); y++) for (let x = Math.max(0, Math.floor((bx[0] - pad) * k)); x < Math.min(im.width, Math.ceil((bx[2] + pad) * k)); x++) { const i = (y * im.width + x) * 4; if (Math.abs(D[i] - C[0]) + Math.abs(D[i + 1] - C[1]) + Math.abs(D[i + 2] - C[2]) <= 30) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } }
  const png = [x0 / k, y0 / k, (x1 + 1) / k, (y1 + 1) / k];
  const corner = V.map(([vx, vy]) => { const dx = cx - vx, dy = cy - vy, L = Math.hypot(dx, dy) || 1; const px = vx + dx / L, py = vy + dy / L; let hit = false;
    for (let oy = -1.5; oy <= 1.5 && !hit; oy += 0.5) for (let ox = -1.5; ox <= 1.5 && !hit; ox += 0.5) { const X = (px + ox) * k, Y = (py + oy) * k; if (X >= 0 && Y >= 0 && X < im.width && Y < im.height && same(at(X, Y))) hit = true; } return hit; });
  return { color: C, screenBox: bx.map((v) => Math.round(v * 10) / 10), pngBox: png.map((v) => Math.round(v * 10) / 10), corner, k };
});
for (const kind of ['asset', 'shape']) test(`P [지킴] ${kind} 사변형 PNG(CDP) 그림 자리 = 화면 자리 ±1px(바깥 상자 · 꼭짓점 넷)`, async ({ page }) => {
  const errs = await scene(page, kind); await fill(page, kind); await installCdpCapture(page);
  if (kind === 'asset') { await page.evaluate(() => window.applyZoom?.(100)); await waitZoomSettled(page, 100); await page.evaluate(() => document.getElementById('qB').scrollIntoView({ block: 'center' })); await f2(page); }   /* 셋째 판: 에셋도 100%(기본 줌 = 화면 1px ≈ 2.5 CSS px 라 칠 자 거침 · 도형은 장면이 이미 100%) */
  await makeQuad(page); await page.mouse.move(2, 2); await f2(page);
  const r = await pngMask(page);
  /* 둘째 판: 화면 자 = 다각형 수식 대신 화면에 칠해진 픽셀(같은 색 규칙) bbox — 에셋 그림이 상자 안쪽 2px 들어가 그려져 수식 bbox 와 갈림(첫 판 오른 550 vs 548) */
  const sb = await page.evaluate(() => { const b = document.getElementById('qB'), t = b.querySelector('.shape-block') || b, sec = b.closest('.section-block'); const S = sec.getBoundingClientRect(), R = t.getBoundingClientRect(); return { S: [S.left, S.top], kz: S.width / sec.offsetWidth, R: [Math.floor(R.left) - 4, Math.floor(R.top) - 4, Math.ceil(R.width) + 8, Math.ceil(R.height) + 8] }; });
  const shot = await page.screenshot({ clip: { x: Math.max(0, sb.R[0]), y: Math.max(0, sb.R[1]), width: sb.R[2], height: sb.R[3] } });
  const live = await page.evaluate(async ([s64, x0, y0, C, S, kz]) => { const im = new Image(); im.src = 'data:image/png;base64,' + s64; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const D = g.getImageData(0, 0, im.width, im.height).data;
    let a = 1e9, b = 1e9, d = -1, e = -1; for (let y = 0; y < im.height; y++) for (let x = 0; x < im.width; x++) { const i = (y * im.width + x) * 4; if (Math.abs(D[i] - C[0]) + Math.abs(D[i + 1] - C[1]) + Math.abs(D[i + 2] - C[2]) <= 30) { a = Math.min(a, x); b = Math.min(b, y); d = Math.max(d, x); e = Math.max(e, y); } }
    const tx = (v) => Math.round(((x0 + v) - S[0]) / kz * 10) / 10, ty = (v) => Math.round(((y0 + v) - S[1]) / kz * 10) / 10; return [tx(a), ty(b), tx(d + 1), ty(e + 1)]; }, [shot.toString('base64'), Math.max(0, sb.R[0]), Math.max(0, sb.R[1]), r.color || [0, 0, 0], sb.S, sb.kz]);
  r.liveBox = live;
  console.log('POS331 ' + kind + ' ' + JSON.stringify(r));
  expect(r.err || null, '[전제] 내보내기·다각형 잼 됨').toBeNull();
  const boxOk = r.liveBox.every((v, i) => Math.abs(v - r.pngBox[i]) <= 1);
  expect({ box: boxOk, corners: r.corner }, `331 ${kind} PNG 자리(화면 칠 ${r.liveBox} · PNG ${r.pngBox} · 다각형 수식 ${r.screenBox} · 색 ${r.color})`).toEqual({ box: true, corners: [true, true, true, true] });
  expect(errs, errs.join(' | ')).toEqual([]);
});
