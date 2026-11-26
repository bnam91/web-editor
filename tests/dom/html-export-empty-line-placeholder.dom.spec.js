/* html-export-empty-line-placeholder — 0.9.13(275 곁 · 지디 «재라»): 그리드 칸 빈 줄(.grd-h1/.grd-body:empty::before «제목을 입력하세요» 등)·
 *   line-host 빈 줄(.ln-row > .grd-line:empty::before «글자를 입력하세요» · 비교 칸 줄 «내용을 입력하세요.»)이 단독 HTML 배송본에 그려지나.
 *   E0 [전제·음성] 편집 캔버스 = 안내 그림 · E1 배송본 = 빈 줄 ::before 에 «입력하세요» 글자 0(높이용 ZWSP 는 괜찮다 — PNG 클론 규칙 .ln-row > .grd-line:empty::before '\200b' 와 같은 꼴) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

test('E0·E1 빈 줄 안내 — 편집 캔버스 보임 · HTML 배송본 안 보임', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await bootApp(page);
  const r = await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec);
    window.addGridBlock({ cols: [{ width: 1, lines: [{ type: 'h1', text: '' }, { type: 'body', text: '' }] }, { width: 1, lines: [{ type: 'body', text: '있음' }] }] });
    window.selectSection(sec);
    const b = new Set(document.querySelectorAll('.comparison-block')); window.addComparisonBlock(); const el = [...document.querySelectorAll('.comparison-block')].find((x) => !b.has(x));
    window.updateComparisonBlock(el.id, { cols: [{ title: 'A', rows: [{ type: 'text', text: '', lines: [{ type: 'body', text: '' }, { type: 'body', text: '둘째' }] }] }, { title: 'B', rows: [{ type: 'text', text: 'b' }] }] });
    window.deselectAll();
    await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
    const live = [...c.querySelectorAll('.grd-line:empty')].map((n) => getComputedStyle(n, '::before').content);
    let blob = null;
    const oC = URL.createObjectURL, oR = URL.revokeObjectURL, oClick = HTMLAnchorElement.prototype.click;
    URL.createObjectURL = (x) => { blob = x; return 'blob:__stub__'; }; URL.revokeObjectURL = () => {}; HTMLAnchorElement.prototype.click = function () {};
    try { await (window.__admin._forceState({ ok: true, isAdmin: true }), window.exportHTMLFile()); } finally { URL.createObjectURL = oC; URL.revokeObjectURL = oR; HTMLAnchorElement.prototype.click = oClick; }
    return { live, html: blob ? await blob.text() : null };
  });
  expect(r.live.filter((s) => /입력하세요/.test(s)).length, `[전제·음성] 편집 캔버스 빈 줄 안내 ${JSON.stringify(r.live)}`).toBeGreaterThanOrEqual(3);
  expect(r.html, '[전제] 배송본이 나왔다').toBeTruthy();
  const p2 = await page.context().newPage();
  await p2.setContent(r.html, { waitUntil: 'load' });
  const out = await p2.evaluate(() => [...document.querySelectorAll('#canvas .grd-line:empty')].map((n) => getComputedStyle(n, '::before').content));
  await p2.close();
  expect(out.length, '[전제] 배송본에 빈 줄이 있다').toBeGreaterThanOrEqual(3);
  expect(out.filter((s) => /입력하세요/.test(s)), `배송본 빈 줄 안내 ${JSON.stringify(out)}`).toEqual([]);
  expect(errs).toEqual([]);
});
