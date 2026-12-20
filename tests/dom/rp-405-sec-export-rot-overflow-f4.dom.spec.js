/* rp-405-sec-export-rot-overflow-f4.dom.spec.js — #405 섹션 내보내기가 ~130px 위로 밀려 머리 잘림(지디 · 미카사3 #340 실앱 곁 · 860×2468 vs 섹션 2153 · 옛 1578e7d49 도 같음)
 *   시험 손 f4 · 원인·공수 f9 · 바탕 train 34028fdb0 · 앱 0.
 * 장면: 줌 100 · 섹션 하나(바탕 초록 rgb(30,160,60)) · 첫 블럭 = 큰 에셋 B(파랑 700×420) · 끝 블럭 = 빨강 표지 에셋 M(240×400)
 *   R  [빨 짐작] B 30° 돌림 = 돌린 몸이 섹션 위·아래로 넘침(~147px) → 경로마다 따로:
 *        PNG(CDP = 실앱 길) · PNG(html2canvas) · JPG · HTML 파일
 *        ⑴ 높이 = 캔버스 섹션 높이(PNG/JPG = ceil(높이)×배율 ±2 · HTML = 섹션 높이/너비 비 ±0.01)
 *        ⑵ 위 끝 = 캔버스에서 초록이 보이는 섹션 맨 위 줄 점(y=4) → 내보낸 것도 초록(밀리면 파랑·빈칸)
 *        ⑶ 표지 M 가운데 = 빨강(밀리면 어긋남)
 *   K  [양성대조] B 돌림 0(넘침 없음) = 같은 단언 다 초 기대
 *   [전제] 캔버스 화면에서 두 점(초록·빨강)이 실제로 그 색 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled, waitStableRect } = require('./_root-harness.js');
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const GREEN = [30, 160, 60], RED = [220, 30, 30];
const near = (a, b, t = 40) => Array.isArray(a) && a.every((v, i) => Math.abs(v - b[i]) <= t);
async function shotPx(pg, x, y) { const b = await pg.screenshot({ clip: { x: Math.round(x), y: Math.round(y), width: 1, height: 1 } });
  return pg.evaluate(async (s) => { const im = new Image(); im.src = 'data:image/png;base64,' + s; await im.decode(); const c = document.createElement('canvas'); c.width = c.height = 1; const g = c.getContext('2d'); g.drawImage(im, 0, 0); return [...g.getImageData(0, 0, 1, 1).data].slice(0, 3); }, b.toString('base64')); }
async function installCdpCapture(page) {   /* rp-340-rot-quad-export-f4 · circle-clip-q11 Q7 손 — 실앱 PNG = main capture-section-cdp */
  const cdp = await page.context().newCDPSession(page);
  await page.exposeFunction('__cdpShot', async ({ x = 0, y = 0, width, height }) => {
    const r = await cdp.send('Page.captureScreenshot', { format: 'png', clip: { x: Math.round(x), y: Math.round(y), width: Math.ceil(width), height: Math.ceil(height), scale: 1 }, captureBeyondViewport: true, fromSurface: true });
    return r.data;
  });
  await page.evaluate(() => { const old = window.electronAPI; window.electronAPI = new Proxy({}, { get: (t, k) => (k === 'captureSectionCdp' ? (o) => window.__cdpShot(o) : old?.[k]) }); });
}
async function scene(page, deg) {
  await page.setViewportSize({ width: 1440, height: 1000 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); sec.id = 'qS'; sec.style.backgroundColor = 'rgb(30, 160, 60)'; window.deselectAll(); window.selectSection(sec);
    const img = (col) => { const cv = document.createElement('canvas'); cv.width = cv.height = 4; const g = cv.getContext('2d'); g.fillStyle = col; g.fillRect(0, 0, 4, 4); return cv.toDataURL('image/png'); };
    const add = (id, col, w, h) => { const pre = new Set(sec.querySelectorAll('.asset-block')); window.selectSection(sec); window.addAssetBlock(); const b = [...sec.querySelectorAll('.asset-block')].find((e) => !pre.has(e));
      b.id = id; window.setAssetImageFromSrc(b, img(col)); b.style.width = w + 'px'; b.style.height = h + 'px'; return b; };
    add('qB', 'rgb(40, 60, 220)', 700, 420); add('qM', 'rgb(220, 30, 30)', 240, 400);
    sec.querySelectorAll('.text-block').forEach((t) => (t.closest('.section-block') === sec) && t.remove());   // 새 섹션 기본 글 = 장면 밖
    window.deselectAll();
  });
  await page.evaluate(() => window.applyZoom?.(100)); await waitZoomSettled(page, 100);
  if (deg) await page.evaluate((d) => { const b = document.getElementById('qB'); b.dataset.rotation = String(d); window._applyAbRotation(b); }, deg);
  await page.evaluate(() => { const s = document.getElementById('qS'); s.scrollIntoView({ block: 'start' }); const w = document.getElementById('canvas-wrap'); if (w) w.scrollTop -= 40; }); await page.mouse.move(2, 2); await f2(page);   // 흔들림 굳힘 — 섹션 맨 위 줄이 창 위 띠(회색 36)에 안 깔리게 40 내려 봄(내보내기는 스크롤 무관)
  /* 흔들림 굳힘(TRIAGE2 R · 위 끝 점이 회색 36) — 고정 두 틀 대신: 섹션·표지 자리가 멎고 두 그림이 다 풀린 뒤 잼 */
  await waitStableRect(page, '#qS'); await waitStableRect(page, '#qM');
  await expect.poll(() => page.evaluate(() => [...document.querySelectorAll('#qB img, #qM img')].every((i) => i.complete && i.naturalWidth > 0)), { message: '[전제] B·M 그림 풀림' }).toBe(true);
  const info = await page.evaluate(() => { const S = document.getElementById('qS').getBoundingClientRect(), B = document.getElementById('qB').getBoundingClientRect(), M = document.getElementById('qM').getBoundingClientRect();
    /* 위 끝 점: 섹션 맨 위 y+4 줄에서 B·M 밖인 점(왼→오) */
    let top = null; for (let x = S.left + 6; x < S.right - 6; x += 12) { const hit = document.elementsFromPoint(x, S.top + 4)[0]; if (hit && hit.closest('#qS') && !hit.closest('#qB, #qM')) {   /* 흔들림 굳힘(TRIAGE2 R·K 회색 36) — 점 임자 = 섹션 몸(B·M·섹션 위 UI 층 밖) */ top = [x, S.top + 4]; break; } }
    return { S: { l: S.left, t: S.top, w: S.width, h: S.height }, Bh: B.height, Bt: B.top, M: [M.left + M.width / 2, M.top + M.height / 2], top }; });
  return { errs, info };
}
const PNG = (page, fmt, forceH2C, info) => page.evaluate(async ({ fmt, forceH2C, info }) => {
  window.deselectAll?.(); const sec = document.getElementById('qS');
  const url = await window.exportSection(sec, fmt, 860, { returnDataUrl: true, ...(forceH2C ? { forceH2C: true } : {}) });
  if (typeof url !== 'string' || !url.startsWith('data:image/')) return { err: String(url).slice(0, 80) };
  const im = new Image(); im.src = url; await im.decode(); const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const g = cv.getContext('2d'); g.drawImage(im, 0, 0);
  const S = info.S, k = im.width / S.w, at = ([x, y]) => [...g.getImageData(Math.floor((x - S.l) * k), Math.floor((y - S.t) * k), 1, 1).data].slice(0, 3);
  return { h: im.height, want: Math.round(Math.ceil(S.h) * k), top: at(info.top), mark: at(info.M) };
}, { fmt, forceH2C, info });
async function HTML(page, info) {
  const body = await page.evaluate(async () => { const OB = window.Blob, oc = HTMLAnchorElement.prototype.click; let b = null; HTMLAnchorElement.prototype.click = function () {};
    window.Blob = function (p, o) { b = (p || []).join(''); return new OB(p, o); }; try { await (window.__admin._forceState({ ok: true, isAdmin: true }), window.exportHTMLFile()); } catch (e) { b = 'THREW:' + (e && e.message); } window.Blob = OB; HTMLAnchorElement.prototype.click = oc; return b; });
  expect(String(body).startsWith('THREW'), 'HTML 내보내기가 던졌다: ' + String(body).slice(0, 200)).toBe(false);
  const p2 = await page.context().newPage(); await p2.setViewportSize({ width: 1440, height: 1000 });
  await p2.route('**/*', (r) => r.fulfill({ contentType: 'text/html', body })); await p2.goto('http://export.q405.test/x.html');
  const R = await p2.evaluate(() => { const s = document.getElementById('qS'); if (!s) return null; s.scrollIntoView({ block: 'start' }); const r = s.getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width, h: r.height }; });
  if (!R) { await p2.close(); return { err: 'qS 없음' }; }
  await p2.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const S = info.S, k = R.w / S.w, map = ([x, y]) => [R.l + (x - S.l) * k, R.t + (y - S.t) * k];
  const o = { ratio: +(R.h / R.w).toFixed(3), want: +(S.h / S.w).toFixed(3), top: await shotPx(p2, ...map(info.top)), mark: await shotPx(p2, ...map(info.M)) };
  await p2.close(); return o;
}
async function run(page, deg) {
  const { errs, info } = await scene(page, deg); await installCdpCapture(page);
  expect(info.top, '[전제] 섹션 맨 위 줄에 B·M 밖 점 있음').not.toBeNull();
  if (deg) expect(info.Bt < info.S.t || info.Bh > 420 + 100, `[전제] 돌린 B 가 섹션 위로 넘침(B 위 ${info.Bt} · 섹션 위 ${info.S.t} · B 높이 ${info.Bh})`).toBe(true);
  let scr = null;
  await expect.poll(async () => { scr = { top: await shotPx(page, ...info.top), mark: await shotPx(page, ...info.M) }; return near(scr.top, GREEN) && near(scr.mark, RED); }, { timeout: 5000 }).toBe(true).catch(() => {});   // 그려짐 기다림(한 번 찍은 화면 대신) · 끝내 아니면 아래 [전제] 가 그 값으로 빨강
  expect(near(scr.top, GREEN) && near(scr.mark, RED), `[전제] 캔버스 화면 = 위 끝 초록 · 표지 빨강 ${JSON.stringify(scr)}`).toBe(true);
  const out = { cdp: await PNG(page, 'png', false, info), h2c: await PNG(page, 'png', true, info), jpg: await PNG(page, 'jpg', false, info), html: await HTML(page, info) };
  const v = (o, img) => (o.err ? o.err : { 높이: img ? Math.abs(o.h - o.want) <= 2 || `${o.h}≠${o.want}` : Math.abs(o.ratio - o.want) <= 0.01 || `${o.ratio}≠${o.want}`, 위끝초록: near(o.top, GREEN) || String(o.top), 표지빨강: near(o.mark, RED) || String(o.mark) });
  const got = { cdp: v(out.cdp, 1), h2c: v(out.h2c, 1), jpg: v(out.jpg, 1), html: v(out.html, 0) };
  console.log('Q405', deg, JSON.stringify({ info, out }));
  const ok = { 높이: true, 위끝초록: true, 표지빨강: true };
  expect.soft(got.cdp, `PNG(CDP · 실앱 길) = 캔버스 섹션과 같음 (B ${deg}°)`).toEqual(ok);
  expect.soft(got.h2c, `PNG(html2canvas) = 캔버스 섹션과 같음 (B ${deg}°)`).toEqual(ok);
  expect.soft(got.jpg, `JPG = 캔버스 섹션과 같음 (B ${deg}°)`).toEqual(ok);
  expect.soft(got.html, `HTML = 캔버스 섹션과 같음 (B ${deg}°)`).toEqual(ok);
  expect(errs).toEqual([]);
}
test('R [빨 짐작] 돌린 큰 에셋이 섹션 밖으로 넘침 → PNG·JPG·HTML 이 캔버스 섹션과 같음(높이·위 끝·표지)', async ({ page }) => { await run(page, 30); });
test('K [양성대조] 넘침 없음(돌림 0) → 같은 단언 초', async ({ page }) => { await run(page, 0); });
