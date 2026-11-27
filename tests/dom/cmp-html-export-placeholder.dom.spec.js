/* cmp-html-export-placeholder — 0.9.13 275 HTML-EXPORT-CMP-PLACEHOLDER-SHOWN-01: 단독 HTML 배송본(exportHTMLFile)이 비교 블럭 빈 제목·빈 행의
 *   CSS 안내(«제목을 입력하세요»·«내용을 입력하세요.» = :empty::before)를 그리지 않는다(PNG 와 같게 · 데이터는 원래 빈 글).
 *   H1 배송본을 새 창에 열면 빈 행·빈 제목 ::before content = none
 *   H0 [전제·음성] 편집 캔버스에선 같은 칸이 안내를 그린다(자는 맞다 · 안내 자체는 안 지움) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

test('H0·H1 편집 캔버스 = 안내 보임 · HTML 배송본 = 안내 없음', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await bootApp(page);
  const r = await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec);
    const b = new Set(document.querySelectorAll('.comparison-block')); window.addComparisonBlock(); const el = [...document.querySelectorAll('.comparison-block')].find((x) => !b.has(x));
    window.updateComparisonBlock(el.id, { cols: [{ title: '', rows: [{ type: 'text', text: '' }, { type: 'text', text: '있음' }] }, { title: 'B', rows: [{ type: 'text', text: '' }, { type: 'text', text: 'b1' }] }] });
    window.deselectAll();
    await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
    const row = el.querySelector('.cmp-row:not(.cmp-img):empty'), hd = el.querySelector('.cmp-hd:empty');
    const live = [row && getComputedStyle(row, '::before').content, hd && getComputedStyle(hd, '::before').content];
    let blob = null;
    const oC = URL.createObjectURL, oR = URL.revokeObjectURL, oClick = HTMLAnchorElement.prototype.click;
    URL.createObjectURL = (x) => { blob = x; return 'blob:__stub__'; }; URL.revokeObjectURL = () => {}; HTMLAnchorElement.prototype.click = function () {};
    try { await (window.__admin._forceState({ ok: true, isAdmin: true }), window.exportHTMLFile()); } finally { URL.createObjectURL = oC; URL.revokeObjectURL = oR; HTMLAnchorElement.prototype.click = oClick; }
    return { live, html: blob ? await blob.text() : null, id: el.id };
  });
  expect(r.live, '[전제·음성] 편집 캔버스는 안내를 그린다').toEqual(['"내용을 입력하세요."', '"제목을 입력하세요"']);
  expect(r.html, '[전제] 배송본이 나왔다').toBeTruthy();
  const p2 = await page.context().newPage();
  await p2.setContent(r.html, { waitUntil: 'load' });
  const out = await p2.evaluate((id) => {
    const el = document.getElementById(id);
    if (!el) return null;
    return [...el.querySelectorAll('.cmp-row:not(.cmp-img):empty, .cmp-hd:empty')].map((n) => getComputedStyle(n, '::before').content);
  }, r.id);
  await p2.close();
  expect(out && out.length, '[전제] 배송본에 빈 칸이 있다').toBeGreaterThan(0);
  expect([...new Set(out)], '배송본 빈 칸 안내 = 없음').toEqual(['none']);
  expect(errs).toEqual([]);
});
