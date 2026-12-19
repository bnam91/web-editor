/* rp-197-export-page-pady-f5.dom.spec.js — #197 회귀(intel-미카사3 regress-train ✘ · 지디 판 · f5 · train b42d2846b 위 · 앱 0 · 고칠 손 typo)
 *   원문 갈래: Page 상하 패딩(197번 · css/editor-canvas.css #canvas padding-block: var(--page-pady) · 값 = save-load.js canvasEl.style --page-pady)
 *   ★Page Padding Y 40 문서 → HTML 내보내기(exportHTMLFile 가로챔 · block-opacity 꼴) → 새 페이지로 엶 = 첫 섹션 위 40 · 끝 섹션 아래 40(PNG·미리보기와 같은 뜻)
 *   [전제] 편집기 캔버스 = 위·아래 40 · [지표] 편집기 :root·body·#canvas 인라인 CSS 변수 중 내보낸 파일 #canvas 에서 값 빈 것 목록(console «VARS-MISSING»)
 *   고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const gaps = (page) => page.evaluate(() => { const c = document.getElementById('canvas'); const s = [...c.querySelectorAll(':scope > .section-block')].filter((e) => e.getClientRects().length);
  if (!s.length) return null; const cr = c.getBoundingClientRect(); return { top: Math.round(s[0].getBoundingClientRect().top - cr.top), bottom: Math.round(cr.bottom - s[s.length - 1].getBoundingClientRect().bottom), n: s.length }; });

test('#197 ★Page Padding Y 40 → HTML 내보내기 = 첫 섹션 위 40 · 끝 섹션 아래 40', async ({ page, context }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { window.applyZoom?.(100); const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    for (const t of ['첫 섹션', '끝 섹션']) { const s = await window.addSection(); window.deselectAll(); window.selectSection(s); window._activeFrame = null; window.addTextBlock('body', { content: t }); }
    window.deselectAll(); window.showPageProperties?.(); });
  await raf(page);
  /* v2(첫 판 [전제] 16/16 · state.pageSettings 갈아 끼우기로는 --page-pady 안 섬): 사람 길 = Page 패널 Padding Y 칸(#page-pady-number) 40 타자 */
  const f = page.locator('#panel-right #page-pady-number'); await f.scrollIntoViewIfNeeded(); const fb = await f.boundingBox();
  await page.mouse.click(fb.x + Math.min(12, fb.width / 3), fb.y + fb.height / 2); await page.keyboard.press('ControlOrMeta+a'); await page.keyboard.type('40'); await page.keyboard.press('Enter');
  await expect.poll(() => page.evaluate(() => document.getElementById('canvas').style.getPropertyValue('--page-pady').trim()), { message: '[전제] --page-pady = 40px' }).toBe('40px');
  await raf(page);
  expect(await gaps(page), '[전제] 편집기 캔버스 = 위·아래 40').toEqual({ top: 40, bottom: 40, n: 2 });
  const vars = await page.evaluate(() => { const names = new Set(); for (const el of [document.documentElement, document.body, document.getElementById('canvas')]) for (let i = 0; i < el.style.length; i++) { const p = el.style[i]; if (p.startsWith('--')) names.add(p); } return [...names]; });
  const html = await page.evaluate(async () => {
    const origCreate = URL.createObjectURL, origClick = HTMLAnchorElement.prototype.click; let captured = null;
    URL.createObjectURL = (b) => { captured = b; return 'blob:f5-197'; }; HTMLAnchorElement.prototype.click = function () {};
    try { await (window.__admin?._forceState?.({ ok: true, isAdmin: true }), window.exportHTMLFile()); } finally { URL.createObjectURL = origCreate; HTMLAnchorElement.prototype.click = origClick; }
    return captured ? await captured.text() : null; });
  expect(typeof html, '[전제] 내보낸 HTML 가로챔').toBe('string');
  const p2 = await context.newPage(); await p2.setViewportSize({ width: 1500, height: 1100 });
  await p2.route('**/*', (r) => r.abort()); await p2.setContent(html, { waitUntil: 'domcontentloaded' }); await raf(p2);
  const g = await gaps(p2);
  const missing = await p2.evaluate((vs) => { const c = document.getElementById('canvas') || document.body; const cs = getComputedStyle(c); return vs.filter((v) => !cs.getPropertyValue(v).trim()); }, vars);
  console.log('VARS-EDITOR ' + JSON.stringify(vars)); console.log('VARS-MISSING ' + JSON.stringify(missing));
  await p2.close();
  expect.soft(g, '★내보낸 HTML = 첫 섹션 위 40 · 끝 섹션 아래 40').toEqual({ top: 40, bottom: 40, n: 2 });
  expect.soft(missing.includes('--page-pady'), '★--page-pady 가 내보낸 파일에 정의됨').toBe(false);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});
