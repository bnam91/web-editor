/* gf-convert-out.dom.spec.js — 그리드=프레임모드 7 CONV-FWD 판정 3 «산출 동등»(PLAN ③-3 ③).
 * 자: 같은 섹션을 옛 그리드로 · 바꾼 뒤 새 호스트로 각각 내보낸다.
 *   PNG = 실앱 내보내기 길 그대로(exportSection 'png' 860 · CDP 캡처 = circle-clip-q11 Q7 과 같은 손) → 픽셀 차(어느 채널 > 48) 비율 ≤ 문턱.
 *   HTML = exportHTMLFile 이 낸 문서의 섹션 안 텍스트 노드(공백 아닌 것) 순서가 같다.
 *   문턱은 이 시험이 잰 값에서 온다(아래 PX_MAX 옆에 실측을 적는다).
 * ⛔고정 대기 0. 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/gf-convert-out.dom.spec.js --workers=1 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const T = (type, text, x) => ({ type, text, ...x });
const OPTS = {
  cols: [{ width: 1, bg: '#eeeeee', padding: 12, lines: [T('h2', '제목'), T('body', '본문 한 줄', { marginTop: 8 })] },
    { width: 2, align: 'center', lines: [T('label', '라벨'), { type: 'gap', height: 20 }, T('caption', '캡션', { color: '#ff0000' })] }],
  rows: [{ height: 'auto' }, { height: 120 }],
  cells: [[{}, { bg: '#123456' }], [{ lines: [T('h3', '셋째')], valign: 'middle', radius: 8 }, { lines: [T('h1', '큰 글')] }]],
  gap: 16,
};
const PX_MAX = 0.0005;   // 픽셀 차 비율 문턱 — 실측(5e6412ec · 두 장면) 0 픽셀 = 0.000% · CTL marginTop 버림 0.234% → 그 사이 안티앨리어스 여유
async function installCdpCapture(page) {
  const cdp = await page.context().newCDPSession(page);
  await page.exposeFunction('__cdpShot', async ({ x = 0, y = 0, width, height }) => {
    const r = await cdp.send('Page.captureScreenshot', { format: 'png', clip: { x: Math.round(x), y: Math.round(y), width: Math.ceil(width), height: Math.ceil(height), scale: 1 }, captureBeyondViewport: true, fromSurface: true });
    return r.data;
  });
  await page.evaluate(() => { const old = window.electronAPI; window.electronAPI = new Proxy({}, { get: (t, k) => (k === 'captureSectionCdp' ? (o) => window.__cdpShot(o) : old?.[k]) }); });
}
/* 픽셀은 페이지 안에 둔다(window.__px[key]) — 860×H×4 배열을 두 번 밖으로 나르던 것이 한 판 ~25s(문턱 30s) 의 주범이었다(«병합 없음» 시간 초과 실측) */
const png = (page, key) => page.evaluate(async (key) => {
  window.deselectAll?.();
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const url = await window.exportSection(document.querySelector('#canvas .section-block'), 'png', 860, { returnDataUrl: true });
  if (typeof url !== 'string' || !url.startsWith('data:image/png')) return { err: String(url).slice(0, 80) };
  const im = new Image(); im.src = url; await im.decode();
  const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const g = cv.getContext('2d'); g.drawImage(im, 0, 0);
  (window.__px ||= {})[key] = g.getImageData(0, 0, im.width, im.height).data;
  return { w: im.width, h: im.height };
}, key);
const pxDiff = (page) => page.evaluate(() => { const a = window.__px.a, b = window.__px.b; let bad = 0;
  for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) > 48 || Math.abs(a[i + 1] - b[i + 1]) > 48 || Math.abs(a[i + 2] - b[i + 2]) > 48) bad++;
  return bad; });
const htmlTexts = (page) => page.evaluate(async () => {
  const OB = window.Blob, oc = HTMLAnchorElement.prototype.click; let b = null;
  HTMLAnchorElement.prototype.click = function () {};
  window.Blob = function (p, o) { b = (p || []).join(''); return new OB(p, o); };
  /* C7c 7233679ed HTML-EXPORT-ADMIN-ONLY-01(export-html.js:100) — 관리자 켜기 = C7c 시험 꼴(block-opacity.dom.spec.js:88) */
  try { window.__admin._forceState({ ok: true, isAdmin: true }); await window.exportHTMLFile(); } catch (e) { b = 'THREW:' + (e && e.message); }
  window.Blob = OB; HTMLAnchorElement.prototype.click = oc;
  if (String(b).startsWith('THREW')) return b;
  const doc = new DOMParser().parseFromString(b, 'text/html');
  doc.querySelectorAll('script,style').forEach((e) => e.remove());
  const w = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT), out = [];
  for (let n = w.nextNode(); n; n = w.nextNode()) if (n.nodeValue.trim()) out.push(n.nodeValue.trim());
  return out;
});

const DV = (x) => ({ type: 'divider', ...x });   // 구분선 장면 — 굵기·%·정렬·색·위 여백(gf-convert-divider D1 과 같은 꼴)
const OPTS_DV = { ...OPTS, cols: [{ ...OPTS.cols[0], lines: [T('h2', '제목'), DV({ height: 30, color: '#ff8800', widthPct: 40, align: 'right' }), T('body', '본문 한 줄', { marginTop: 8 })] },
  { ...OPTS.cols[1], lines: [T('label', '라벨'), DV({ height: 2, widthPct: 60 }), DV({ marginTop: 0, height: 40 }), T('caption', '캡션', { color: '#ff0000' })] }] };
for (const [name, merges, opts, dsx] of [['병합 없음', null, OPTS], ['병합 1칸', [{ r: 0, c: 0, rs: 2, cs: 1 }], OPTS], ['구분선', null, OPTS_DV], ['칸 테두리', null, OPTS, { cellBorderWidth: '3', cellBorderStyle: 'dashed', cellBorderColor: '#ff0000' }], ['칸 사이 줄·외곽선', null, OPTS, { colRuleOn: '1', rowRuleOn: '1', colRuleWidth: '4', colRuleColor: '#ff0000', colRuleInset: '10', rowRuleWidth: '2', rowRuleColor: '#0000ff', rowRuleSpan: 'through', blockOutline: 'top,right,bottom,left', cellBorderStyle: 'dashed', cellBorderColor: '#00aa55' }]]) {   // 줄 + 칸 테두리 함께 = 거절(gf-convert-lines G3)
  test(`O1 ${name} — PNG 픽셀 차 ≤ 문턱 · HTML 텍스트 순서 같음`, async ({ page }) => {
    await page.setViewportSize({ width: 1500, height: 1400 });
    const errs = await bootApp(page);
    await installCdpCapture(page);
    const id = await page.evaluate(async ({ o, merges, dsx }) => {
      const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
      await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block'));
      const { block } = window.addGridBlock(o); block.dataset.rowGap = '10';
      if (merges) block.dataset.merges = JSON.stringify(merges);
      if (dsx) { Object.assign(block.dataset, dsx); }
      window.renderGridBlock(block); window.deselectAll();
      return block.id;
    }, { o: opts, merges, dsx });
    const a = await png(page, 'a'), ta = await htmlTexts(page);
    const res = await page.evaluate((id) => { const r = window.gfConvertGridToFrame(document.getElementById(id)); return r.ok || r.why; }, id);
    expect(res).toBe(true);
    const b = await png(page, 'b'), tb = await htmlTexts(page);
    expect(a.err || b.err || null).toBe(null);
    expect([b.w, b.h]).toEqual([a.w, a.h]);
    const bad = await pxDiff(page);
    const ratio = bad / (a.w * a.h);
    console.log(`[gf-out ${name}] ${a.w}×${a.h} 다른 픽셀 ${bad} = ${(ratio * 100).toFixed(3)}%`);
    expect(ratio).toBeLessThanOrEqual(PX_MAX);
    expect(Array.isArray(ta) ? ta.length : ta).toBeGreaterThan(5);
    expect(tb).toEqual(ta);
    expect(errs).toEqual([]);
  });
}
