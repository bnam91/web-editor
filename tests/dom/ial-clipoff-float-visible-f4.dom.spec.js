/* ial-clipoff-float-visible-f4 — IAL D′ 설계 ③(지디 ⓐ · 탑 261216 · 앱 0 · 바탕 ial/0915 = train cdeae20b7)
 *   섹션 직속 떠 있는 빨강 에셋이 가장자리(오른·왼·위·아래)에 걸침 · Clip 끔 = 섹션 data-overflow-visible="true"(저장 키 · 차림)
 *   X(Clip 끔) [빨] 내보내기는 Clip 상관없이 늘 잘림 — HTML(새 쪽 띄움) 밖 점 빨강 아님 · PNG(실앱 CDP 길) 크기 = 섹션 · 두 길 안 점 = 빨강
 *        지금 = HTML Clip 끔 오른·왼·위 밖 점 = 빨강(안 자름) · 아래 = 이웃 섹션 있으면 그 섹션이 덮어 초 · 마지막 섹션(XL · 넷째 판) = 빨 확정
 *   X(Clip 켬) [지킴] 같은 내보내기 = 잘림
 *   L-off [지킴] 편집 화면 Clip 끔 → 밖 점 = 빨강(보임 · 바탕에서 이미 됨 · 지디 판 «빨» 으로 짰으나 바탕 초라 지킴으로)
 *   L-on [지킴] 편집 화면 Clip 켬 → 밖 잘림
 *   편집 화면 점 = 섹션 상자 rAF 두 번 같을 때 잼(첫 판 = 스크롤 멈추기 전 잼 → 위 섹션 파랑 · 버림) · 위아래 섹션 = 파랑 바탕 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const f2 = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const RED = [220, 30, 30], GRN = [30, 170, 60];
const near = (a, b) => !!a && !!b && a.every((v, i) => Math.abs(v - b[i]) <= 24);
const BLUE = [40, 80, 200];
const EDGE = { right: (W, H) => ({ l: W - 60, t: 60, out: [W + 40, 120], inn: [W - 20, 120] }), left: () => ({ l: -140, t: 60, out: [-40, 120], inn: [20, 120] }),
  top: () => ({ l: 300, t: -80, out: [400, -40], inn: [400, 20] }), bottom: (W, H) => ({ l: 300, t: H - 40, out: [400, H + 40], inn: [400, H - 20] }) };
async function scene(page, edge = 'right', clipOff = false, last = false) {
  await page.setViewportSize({ width: 1440, height: 1400 });   // 셋째 판: 900 이면 아래 가장자리 밖 점(+40)이 찍기 밖
  const errs = await bootApp(page);
  const geo = await page.evaluate(({ RED, GRN, edge, clipOff, last, EDGE }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    const sec = (id, bg, h) => `<div class="section-block" id="${id}" data-section="1" style="background-color:${bg}"><div class="section-hitzone"></div><div class="section-inner" id="${id}-in"><div class="gap-block" data-type="gap" style="height:${h}px"></div></div></div>`;
    c.insertAdjacentHTML('beforeend', sec('sA', 'rgb(40, 80, 200)', 200) + sec('sD', '#ffffff', 400) + (last ? '' : sec('sC', 'rgb(40, 80, 200)', 200)));   // last = 아래 이웃 섹션 없음(넷째 판 · 지디 덧)
    window.rebindAll?.(); window.applyZoom?.(100); const s = document.getElementById('sD');
    if (clipOff) s.dataset.overflowVisible = 'true';
    const src = (rgb) => { const cv = document.createElement('canvas'); cv.width = cv.height = 4; const g = cv.getContext('2d'); g.fillStyle = `rgb(${rgb})`; g.fillRect(0, 0, 4, 4); return cv.toDataURL('image/png'); };
    const mk = (id, rgb, l, t, w, h) => { window.deselectAll?.(); window.selectSection?.(s); const b = new Set(document.querySelectorAll('#canvas .asset-block')); window.addAssetBlock(); const a = [...document.querySelectorAll('#canvas .asset-block')].find((e) => !b.has(e));
      a.id = id; window.setAssetImageFromSrc(a, src(rgb)); a.style.width = w + 'px'; a.style.height = h + 'px';
      const O = window.OverlayFloat; O.enterFloat(O.posElOf(a)); const p = O.posElOf(a); p.style.left = l + 'px'; p.style.top = t + 'px'; p.dataset.offsetX = String(l); p.dataset.offsetY = String(t); window._overlaySecClip?.(p); };   // 앱이 움직임 끝에 부르는 크롭 값 쓰기(overlay-float.js _secClip)
    const W = s.offsetWidth, H = s.offsetHeight, e = new Function('return ' + EDGE[edge])()(W, H);
    mk('dOut', RED, e.l, e.t, 200, 120);
    mk('dIn', GRN, 80, 220, 160, 100);
    window.deselectAll?.();
    return { W, H, out: e.out, inn: e.inn, clip: getComputedStyle(document.getElementById('dOut')).clipPath };
  }, { RED, GRN, edge, clipOff, last, EDGE: Object.fromEntries(Object.entries(EDGE).map(([k, f]) => [k, f.toString()])) });
  await f2(page);
  return { errs, geo };
}
async function installCdpCapture(page) {   /* circle-clip-q11 Q7 손 — 실앱 PNG = main capture-section-cdp */
  const cdp = await page.context().newCDPSession(page);
  await page.exposeFunction('__cdpShot', async ({ x = 0, y = 0, width, height }) => {
    const r = await cdp.send('Page.captureScreenshot', { format: 'png', clip: { x: Math.round(x), y: Math.round(y), width: Math.ceil(width), height: Math.ceil(height), scale: 1 }, captureBeyondViewport: true, fromSurface: true });
    return r.data;
  });
  await page.evaluate(() => { const old = window.electronAPI; window.electronAPI = new Proxy({}, { get: (t, k) => (k === 'captureSectionCdp' ? (o) => window.__cdpShot(o) : old?.[k]) }); });
}
/* 섹션 좌표(px · 섹션 왼위 0) 점들 */
const png = (page) => page.evaluate(async () => {
  window.deselectAll?.(); const sec = document.getElementById('sD'), W = sec.offsetWidth;
  const url = await window.exportSection(sec, 'png', 860, { returnDataUrl: true });
  if (typeof url !== 'string' || !url.startsWith('data:image/png')) return { err: String(url).slice(0, 80) };
  const im = new Image(); im.src = url; await im.decode(); const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const g = cv.getContext('2d'); g.drawImage(im, 0, 0);
  const k = im.width / W, at = (x, y) => [...g.getImageData(Math.floor(x * k), Math.floor(y * k), 1, 1).data].slice(0, 3);
  return { inR: at(W - 20, 120), inG: at(160, 270), w: im.width };
});
async function shotPx(pg, x, y) { const b = await pg.screenshot({ clip: { x: Math.round(x), y: Math.round(y), width: 1, height: 1 } });
  return pg.evaluate(async (s) => { const im = new Image(); im.src = 'data:image/png;base64,' + s; await im.decode(); const c = document.createElement('canvas'); c.width = c.height = 1; const g = c.getContext('2d'); g.drawImage(im, 0, 0); return [...g.getImageData(0, 0, 1, 1).data].slice(0, 3); }, b.toString('base64')); }
async function html(page, pts) {
  const body = await page.evaluate(async () => { const OB = window.Blob, oc = HTMLAnchorElement.prototype.click; let b = null; HTMLAnchorElement.prototype.click = function () {};
    window.Blob = function (p, o) { b = (p || []).join(''); return new OB(p, o); }; try { await (window.__admin._forceState({ ok: true, isAdmin: true }), window.exportHTMLFile()); } catch (e) { b = 'THREW:' + (e && e.message); } window.Blob = OB; HTMLAnchorElement.prototype.click = oc; return b; });
  expect(String(body).startsWith('THREW'), '내보내기가 던졌다: ' + String(body).slice(0, 200)).toBe(false);
  const p2 = await page.context().newPage(); await p2.setViewportSize({ width: 1440, height: 900 });
  await p2.route('**/*', (r) => r.fulfill({ contentType: 'text/html', body })); await p2.goto('http://export.dprime.test/x.html');
  const S = await p2.evaluate(() => { const s = document.getElementById('sD'); if (!s) return null; s.scrollIntoView({ block: 'center' }); const r = s.getBoundingClientRect(); return { l: r.left, t: r.top, k: r.width / (s.offsetWidth || r.width), hasOut: !!document.getElementById('dOut') }; });
  if (!S) { await p2.close(); return { err: '섹션 없음' }; }
  await f2(p2);
  const o = { S }; for (const [k, p] of Object.entries(pts)) o[k] = await shotPx(p2, S.l + p[0] * S.k, S.t + p[1] * S.k);
  await p2.close(); return o;
}
const STABLE_TRIES = 40;
const live = async (page, pts) => { await page.evaluate(() => { window.deselectAll?.(); document.getElementById('sD').scrollIntoView({ block: 'center' }); }); await page.mouse.move(2, 2);
  let S = null;   // 둘째 판: 스크롤·배율 맞추기가 늦게 멈춤 → 섹션 상자가 rAF 두 번 연속 같을 때 잼(첫 판 = 안 점이 위 섹션 파랑 · zprobe 와 같은 꼴 · 고정 대기 0)
  for (let t = 0; t < STABLE_TRIES; t++) { await f2(page); const q = await page.evaluate(() => { const s = document.getElementById('sD'), r = s.getBoundingClientRect(); return { l: Math.round(r.left), t: Math.round(r.top), k: r.width / s.offsetWidth }; }); if (S && S.l === q.l && S.t === q.t) break; S = q; }
  const o = {}; for (const [k, p] of Object.entries(pts)) o[k] = await shotPx(page, S.l + p[0] * S.k, S.t + p[1] * S.k); return o; };
const pngAt = (page, pts) => page.evaluate(async (pts) => {
  window.deselectAll?.(); const sec = document.getElementById('sD'), W = sec.offsetWidth, H = sec.offsetHeight;
  const url = await window.exportSection(sec, 'png', 860, { returnDataUrl: true });
  if (typeof url !== 'string' || !url.startsWith('data:image/png')) return { err: String(url).slice(0, 80) };
  const im = new Image(); im.src = url; await im.decode(); const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const g = cv.getContext('2d'); g.drawImage(im, 0, 0);
  const k = im.width / W, o = { size: [im.width, im.height], sec: [Math.round(W * k), Math.round(H * k)] };
  for (const [n, p] of Object.entries(pts)) o[n] = [...g.getImageData(Math.floor(p[0] * k), Math.floor(p[1] * k), 1, 1).data].slice(0, 3);
  return o;
}, pts);
for (const edge of ['right', 'left', 'top', 'bottom']) {
  test(`L-off [지킴] 편집 Clip 끔 · ${edge} 걸친 떠 있는 것 = 섹션 밖 부분 보임`, async ({ page }) => {
    const { errs, geo } = await scene(page, edge, true);
    const L = await live(page, { out: geo.out, inn: geo.inn });
    expect(near(L.inn, RED), `[전제] 편집 화면 안 점 = 빨강(${L.inn})`).toBe(true);
    expect(near(L.out, RED), `[지킴] IAL D′ ③ 편집 Clip 끔 ${edge} 밖 점 = 빨강(보임 · ${L.out} · clip ${geo.clip})`).toBe(true);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
  test(`L-on [지킴] 편집 Clip 켬 · ${edge} 밖 잘림`, async ({ page }) => {
    const { errs, geo } = await scene(page, edge, false);
    const L = await live(page, { out: geo.out, inn: geo.inn });
    expect({ inn: near(L.inn, RED), out: near(L.out, RED) }, `[지킴] 편집 Clip 켬 ${edge}(안 ${L.inn} · 밖 ${L.out})`).toEqual({ inn: true, out: false });
    expect(errs, errs.join(' | ')).toEqual([]);
  });
  for (const clipOff of [false, true]) test(`X ${clipOff ? '[빨]' : '[지킴]'} 내보내기 Clip ${clipOff ? '끔' : '켬'} · ${edge} = HTML·PNG 늘 잘림`, async ({ page }) => {
    const { errs, geo } = await scene(page, edge, clipOff); await installCdpCapture(page);
    const H = await html(page, { out: geo.out, inn: geo.inn }), P = await pngAt(page, { inn: geo.inn });
    console.log('DX', edge, clipOff, JSON.stringify({ H, P }));
    expect(H.err || P.err || null, '[전제] 내보내기 둘 됨').toBeNull();
    expect({ htmlIn: near(H.inn, RED), htmlOut: near(H.out, RED), pngIn: near(P.inn, RED), pngSize: P.size.join() === P.sec.join() }, `${clipOff ? 'IAL D′ 내보내기는 늘 자름' : '[지킴]'} 내보내기 Clip ${clipOff ? '끔' : '켬'} ${edge}(HTML 안 ${H.inn} 밖 ${H.out} · PNG 안 ${P.inn} 크기 ${P.size} 섹션 ${P.sec})`).toEqual({ htmlIn: true, htmlOut: false, pngIn: true, pngSize: true });
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
/* 넷째 판(지디 덧 · 탑 261216) — 아래 가장자리 = 아래 이웃 섹션 없는 장면(sD 가 마지막 섹션): 위 X bottom 초가 «이웃이 덮어서»인지 가름 · 빨이면 같은 빨 */
for (const clipOff of [false, true]) test(`XL ${clipOff ? '[빨?]' : '[지킴]'} 내보내기 Clip ${clipOff ? '끔' : '켬'} · bottom · 마지막 섹션(아래 이웃 0) = HTML·PNG 늘 잘림`, async ({ page }) => {
  const { errs, geo } = await scene(page, 'bottom', clipOff, true); await installCdpCapture(page);
  expect(await page.evaluate(() => !document.getElementById('sC') && document.getElementById('sD') === [...document.querySelectorAll('#canvas .section-block')].pop()), '[전제] sD = 마지막 섹션').toBe(true);
  const H = await html(page, { out: geo.out, inn: geo.inn }), P = await pngAt(page, { inn: geo.inn });
  console.log('DXL', clipOff, JSON.stringify({ H, P }));
  expect(H.err || P.err || null, '[전제] 내보내기 둘 됨').toBeNull();
  expect({ htmlIn: near(H.inn, RED), htmlOut: near(H.out, RED), pngIn: near(P.inn, RED), pngSize: P.size.join() === P.sec.join() }, `${clipOff ? 'IAL D′ 내보내기는 늘 자름' : '[지킴]'} 마지막 섹션 Clip ${clipOff ? '끔' : '켬'} bottom(HTML 안 ${H.inn} 밖 ${H.out} · PNG 안 ${P.inn} 크기 ${P.size} 섹션 ${P.sec})`).toEqual({ htmlIn: true, htmlOut: false, pngIn: true, pngSize: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});
