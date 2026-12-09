/* gf-convert-export.dom.spec.js — 그리드=프레임모드 30 GRID-FRAME-GAP-EXPORT-01 «옛 PNG·HTML 내보내기 ↔ 바꾼 프레임 그리드» 대조(대성 261127 · 범위 = PNG·HTML · Figma 밖)
 *   실측(9ab78cad6 · 손 0 · 인텔): 장면 셋(글 두 칸 · 그리드 밑 블럭 G19 · 자유 프레임 안 + 밑 블럭)
 *     PNG(export-gate captureTruth = 내보내기와 같은 클론 export-image.js prepareCloneForCapture) 860·780 = 옛·새 다른 픽셀 0
 *     HTML(exportHTMLFile → 새 쪽에 열어 찍음) = 글 상자 자리 같음 · 다른 픽셀 ~9.9k = 글꼴만:
 *       옛 .grd-line 은 글꼴 칸이 없어 내보낸 HTML 의 body{font-family:'Noto Sans KR'}(export-html.js 자체 style)를 물려받음 — 앱(Pretendard)과 다름(옛 판 결함 · 바꿈 탓 아님)
 *       새 글 블럭은 tb-* 에 Pretendard 묶음이 인라인 = 앱과 같음
 *   X1 PNG 860·780 — 바꾸기 전 = 뒤(다른 픽셀 0 · 크기 같음) × 장면 셋
 *   X2 HTML — 글 상자 자리(줄마다 ±1) 옛 = 새 · 바꾼 HTML 에 grd-*·data-gf-* 0
 *   X3 HTML 글꼴 — 바꾼 글 블럭 글꼴 첫 이름 = 앱 화면 글꼴 첫 이름(Pretendard) · [기록만] 옛 .grd-line 은 Noto Sans KR(판정 대기 · 단언 안 함)
 * ⛔고정 대기 0. 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/gf-convert-export.dom.spec.js --workers=1 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const T = (type, text) => ({ type, text });
const OPTS = { cols: [{ width: 1, lines: [T('h2', '제목'), T('body', '첫 칸 본문 글 두 줄이 되도록 조금 길게 씁니다')] }, { width: 2, lines: [T('h3', '오른 제목'), T('body', '오른쪽 본문')] }], rows: [{ height: 'auto' }], cells: [[{}, {}]], gap: 16 };
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 80)))));

async function wireCdp(page) {   // section-clip-content.dom.spec.js 와 같은 꼴 — 네이티브 캡처를 CDP 로
  const cdp = await page.context().newCDPSession(page);
  await page.exposeFunction('__cdpShot', async ({ x = 0, y = 0, width, height, scale = 1 }) => (await cdp.send('Page.captureScreenshot', {
    format: 'png', clip: { x: Math.round(x), y: Math.round(y), width: Math.ceil(width), height: Math.ceil(height), scale: scale > 0 && scale <= 4 ? scale : 1 }, captureBeyondViewport: true, fromSurface: true })).data);
  await page.evaluate(() => { const real = window.electronAPI; window.electronAPI = new Proxy({}, { get: (t, k) => (k === 'captureSectionCdp' ? (o) => window.__cdpShot(o) : real?.[k]) }); });
}
async function scene(page, kind) {
  await page.setViewportSize({ width: 1500, height: 1300 });
  const errs = await bootApp(page); await wireCdp(page);
  await page.evaluate(async ({ kind, o }) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); sec.style.backgroundColor = '#ffffff'; window.deselectAll(); window.selectSection(sec);
    let fr = null;
    if (kind === 'freeKids') { window.addFrameBlock(); fr = [...document.querySelectorAll('#canvas .frame-block:not([data-text-frame])')].pop(); window.deselectAll(); window.selectSection(sec); }
    const { row, block } = window.addGridBlock(o); block.id = 'gX';
    if (kind !== 'plain') { window.addGridChild(block, 'body'); window.addGridChild(block, 'h2'); block.dataset.childGap = '40'; window.applyGridChildGap(block); }
    if (fr) { fr.appendChild(block); row.remove(); block.style.position = 'absolute'; block.style.left = '20px'; block.style.top = '30px'; window.fitGridWidthToFreeFrame(block, fr); }
    window.rebindAll({ preserveHistory: true }); window.deselectAll();
  }, { kind, o: OPTS });
  await raf(page);
  return errs;
}
const convert = async (page) => { const r = await page.evaluate(() => { const f = window.gfConvertGridToFrame(document.getElementById('gX')); window.deselectAll(); return f.ok ? 'ok' : f.why; }); await raf(page); return r; };
const pngOf = (page) => page.evaluate(async () => { const out = {}; const s = document.querySelector('#canvas .section-block');
  for (const w of [860, 780]) { const r = await window.__exportGate.captureTruth(s, w, window.__exportGate.sectionBgColor(s)); out[w] = r.canvas.toDataURL('image/png'); } return out; });
/* 관리자 문(export-html.js:101 · C7c 7233679ed HTML-EXPORT-ADMIN-ONLY-01) — 관리자 켜기 = gf-convert-out.dom.spec.js:46 꼴 · GF_NOADMIN=1 = 양성대조(안 켬 → Blob 0 바이트 = 빨강이어야 함 · 대성 261209) */
const GF_ADMIN = process.env.GF_NOADMIN !== '1';
const htmlOf = (page) => page.evaluate(async (admin) => { if (admin) window.__admin._forceState({ ok: true, isAdmin: true }); const OB = window.Blob, oc = HTMLAnchorElement.prototype.click; let b = ''; HTMLAnchorElement.prototype.click = function () {};
  window.Blob = function (p, o) { b = (p || []).join(''); return new OB(p, o); }; try { await window.exportHTMLFile(); } finally { window.Blob = OB; HTMLAnchorElement.prototype.click = oc; } return b; }, GF_ADMIN);
async function openHtml(context, html) {   // 내보낸 문서를 새 쪽에 열어 글 줄 상자·글꼴을 잰다(옛 = .grd-line · 새 = tb-*)
  const p = await context.newPage(); await p.setViewportSize({ width: 1000, height: 900 }); await p.setContent(html, { waitUntil: 'load' });
  const out = await p.evaluate(async () => { await document.fonts.ready; return [...document.querySelectorAll('.grd-line, [class^="tb-"]')].filter((e) => !e.dataset.isPlaceholder && !e.closest('[data-text-frame] [data-is-placeholder]'))
    .map((e) => { const r = e.getBoundingClientRect(); return { t: e.textContent.trim(), r: [r.left, r.top, r.width, r.height].map(Math.round), ff: getComputedStyle(e).fontFamily.split(',')[0].replace(/["']/g, '').trim() }; }); });
  await p.close(); return out;
}
const diff = (page, a, b) => page.evaluate(async ([a, b]) => {
  const ld = async (u) => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return { w: i.width, h: i.height, d: g.getImageData(0, 0, i.width, i.height).data }; };
  const A = await ld(a), B = await ld(b); if (A.w !== B.w || A.h !== B.h) return { size: `${A.w}x${A.h} ≠ ${B.w}x${B.h}`, px: -1 };
  let n = 0; for (let i = 0; i < A.d.length; i += 4) if (Math.abs(A.d[i] - B.d[i]) + Math.abs(A.d[i + 1] - B.d[i + 1]) + Math.abs(A.d[i + 2] - B.d[i + 2]) > 24) n++;
  return { size: `${A.w}x${A.h}`, px: n };
}, [a, b]);

for (const kind of ['plain', 'kids', 'freeKids']) {
  test(`X1 PNG 860·780 — ${kind} 바꾸기 전 = 뒤(다른 픽셀 0)`, async ({ page }) => {
    const errs = await scene(page, kind);
    const p0 = await pngOf(page);
    expect(await convert(page)).toBe('ok');
    const p1 = await pngOf(page);
    for (const w of [860, 780]) { const d = await diff(page, p0[w], p1[w]); expect(d.px, `${kind} ${w} ${d.size}`).toBe(0); }
    expect(errs).toEqual([]);
  });
}

test('X2 HTML — 글 상자 자리 옛 = 새(±1) · 바꾼 HTML 에 grd-*·data-gf-* 0', async ({ page, context }) => {
  const errs = await scene(page, 'kids');
  const h0 = await htmlOf(page);
  expect(await convert(page)).toBe('ok');
  const h1 = await htmlOf(page);
  expect([h0.length > 1000, h1.length > 1000], '[전제] 옛·새 HTML 둘 다 찍힘(0 바이트끼리 같음 = 판정 없음 · 대성 261209)').toEqual([true, true]);
  const [a, b] = [await openHtml(context, h0), await openHtml(context, h1)];
  const lines = (xs) => xs.filter((x) => x.t && x.t !== '제목을 입력하세요');
  const A = lines(a), B = lines(b);
  expect(B.map((x) => x.t), '글 차례').toEqual(A.map((x) => x.t));
  A.forEach((x, i) => x.r.forEach((v, j) => expect(Math.abs(B[i].r[j] - v), `«${x.t}» 상자 ${x.r} vs ${B[i].r}`).toBeLessThanOrEqual(1)));
  expect(h1.match(/class="[^"]*\bgrd-[a-z-]+/g) || []).toEqual([]);
  expect(h1.match(/data-gf-[a-z-]+/g) || []).toEqual([]);
  expect(errs).toEqual([]);
});

test('X3 HTML 글꼴 — 바꾼 글 블럭 = 앱 화면 글꼴 · [기록] 옛 .grd-line 내보낸 글꼴', async ({ page, context }) => {
  const errs = await scene(page, 'plain');
  const app = await page.evaluate(() => getComputedStyle(document.querySelector('#gX .grd-line')).fontFamily.split(',')[0].replace(/["']/g, '').trim());
  const h0 = await htmlOf(page);
  expect(await convert(page)).toBe('ok');
  const b = (await openHtml(context, await htmlOf(page))).filter((x) => x.t && x.t !== '제목을 입력하세요');
  const a = (await openHtml(context, h0)).filter((x) => x.t && x.t !== '제목을 입력하세요');
  test.info().annotations.push({ type: '기록', description: `앱 ${app} · 옛 HTML ${[...new Set(a.map((x) => x.ff))].join('/')} · 새 HTML ${[...new Set(b.map((x) => x.ff))].join('/')}` });
  expect(b.length).toBe(4);
  expect([...new Set(b.map((x) => x.ff))]).toEqual([app]);
  expect(errs).toEqual([]);
});
