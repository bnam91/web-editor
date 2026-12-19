/* rp-320-edit-drag-text-select-f5.dom.spec.js — #320 «꼴 지킴»(지디 판 ⓐ · 막음 · f5 · 시험만 · ng 005ec0cfd 위 · 고칠 손 typo)
 *   원문 근거 = 실앱 대본(미카사 · 허브 mikasa/t320-005ec0cfd · s169 320-1/2): 슬라이드 칸 글 편집 들어감(13자 전체 고름) → 편집 중 가로 끌기 = 글자 고름 0자 · 블럭 자리 그대로
 *   장면: 새 슬라이드 → 가운데 더블클릭 둘(칸 진입) → 본문 글 → 그 글 더블클릭(편집 · contentEditable) → 글 안 왼쪽에서 오른쪽으로 18 걸음 끌기
 *   P1 ★끄는 동안 mousedown·mousemove 가 우리 핸들러에서 막히지 않음(window 버블 단에서 본 defaultPrevented 0)
 *   P2 ★놓은 뒤 글 선택 > 0자(편집 중 끌어 글 고르기 = 주요 길) · 블럭 자리 그대로
 *   [대조] 편집 아닌 칸 글 = 이 시험 밖(끌기 = 블럭 옮김 · #311 길)
 *   P3 ★(덧 · 샤샤 리뷰 d9f833db8 · 지디 #311 꼴 지킴) 편집 중 글 13자 코드로 고름 → 그 안 한 점 진짜 mousedown → 직후 고름 접힘(collapsed · 닻 = 그 점 근처) · [대조] 쉬프트 누른 채 = 안 접힘 · 바탕 a02d344ab = 안 접힘(빨)
 *   고정 대기 0(rAF · 조건) */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled, waitStableRect } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const centerRect = async (page, sel) => { await page.evaluate((s) => document.querySelector(s).scrollIntoView({ block: 'center' }), sel); return waitStableRect(page, sel); };
async function enterEdit(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); await window.addSection();
    window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window.applyZoom?.(100);
    const before = new Set(document.querySelectorAll('.slide-block')); window.addSlideBlock();
    [...document.querySelectorAll('.slide-block')].find((e) => !before.has(e)).dataset.t320 = 'slide';
  });
  await waitZoomSettled(page, 100);
  const sr = await centerRect(page, '[data-t320="slide"]'); const sx = sr.left + sr.width / 2, sy = sr.top + sr.height / 2;
  await page.mouse.dblclick(sx, sy);
  await expect.poll(() => page.evaluate(() => document.querySelector('[data-t320="slide"]')?.classList.contains('selected')), { message: '[전제] 더블클릭 하나 = 슬라이드 고름' }).toBe(true);
  await page.mouse.dblclick(sx, sy);
  await expect.poll(() => page.evaluate(() => !!window._activeFrame?.classList.contains('sld-cell')), { message: '[전제] 더블클릭 둘 = 칸 진입' }).toBe(true);
  const inSlide = await page.evaluate(() => { const before = new Set(document.querySelectorAll('.text-block')); window.addTextBlock('body');
    const t = [...document.querySelectorAll('.text-block')].find((e) => !before.has(e)); t.dataset.t320 = 'text'; return !!t.closest('[data-t320="slide"]'); });
  expect(inSlide, '[전제] 글 = 슬라이드 칸 안').toBe(true);
  const tr = await centerRect(page, '[data-t320="text"]');
  await page.mouse.dblclick(tr.left + tr.width / 2, tr.top + tr.height / 2);
  await expect.poll(() => page.evaluate(() => { const e = document.activeElement; return !!e && e.isContentEditable && !!e.closest('[data-t320="text"]'); }), { message: '[전제] 글 편집 들어감(contentEditable)' }).toBe(true);
  return errs;
}
test('#320 ★슬라이드 칸 글 편집 중 끌기 = 글 고름(막힘 0)', async ({ page }) => {
  const errs = await enterEdit(page);
  const pos0 = await page.evaluate(() => { const r = document.querySelector('[data-t320="text"]').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top)]; });
  const e = await page.evaluate(() => { const ce = document.activeElement; const r = ce.getBoundingClientRect(); getSelection().removeAllRanges();
    window.__t320 = { md: 0, mm: 0, n: 0 }; const spy = (ev) => { if (ev.type === 'mousedown') window.__t320.md += ev.defaultPrevented ? 1 : 0; else { window.__t320.n++; window.__t320.mm += ev.defaultPrevented ? 1 : 0; } };
    window.addEventListener('mousedown', spy); window.addEventListener('mousemove', spy);
    return { x0: r.left + 10, x1: Math.min(r.right - 6, r.left + 220), y: r.top + r.height / 2 }; });
  await page.mouse.move(e.x0, e.y); await page.mouse.down(); await page.mouse.move(e.x1, e.y, { steps: 18 }); await page.mouse.up(); await raf(page);
  const r = await page.evaluate(() => ({ ...window.__t320, sel: (getSelection()?.toString() || '').length }));
  const pos1 = await page.evaluate(() => { const r = document.querySelector('[data-t320="text"]').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top)]; });
  expect.soft({ mdPrevented: r.md, mmPrevented: r.mm }, `★편집 중 끌기 mousedown·mousemove 막힘 0(move ${r.n}번)`).toEqual({ mdPrevented: 0, mmPrevented: 0 });
  expect.soft(r.sel, '★놓은 뒤 글 선택 > 0자(실앱 0자)').toBeGreaterThan(0);
  expect.soft(pos1, '블럭 자리 그대로').toEqual(pos0);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});

test('#320 ★편집 중 고른 글 안 누름 = 고름 접힘(새 고름 시작 · 끌기 아님) · [대조] 쉬프트 = 안 접힘', async ({ page }) => {
  const errs = await enterEdit(page);
  const pick = () => page.evaluate(() => { const ce = document.activeElement, S = getSelection(); S.selectAllChildren(ce);
    const rs = [...S.getRangeAt(0).getClientRects()].filter((r) => r.width > 0); const r = rs[0];
    return { len: S.toString().length, x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  const after = (pt) => page.evaluate(([x, y]) => { const S = getSelection(), c = document.caretRangeFromPoint(x, y);
    return { collapsed: S.isCollapsed, len: S.toString().length, nearAnchor: !!c && S.anchorNode === c.startContainer && Math.abs(S.anchorOffset - c.startOffset) <= 1 }; }, [pt.x, pt.y]);
  const a = await pick();
  expect(a.len, '[전제] 편집 중 글 코드로 고름(13자 안팎 · 0 아님)').toBeGreaterThan(0);
  await page.mouse.move(a.x, a.y); await page.mouse.down();
  const r = await after(a);
  await page.mouse.up(); await raf(page);
  expect.soft(r, `★고른 글 안 mousedown 직후 = 고름 접힘 · 닻 = 누른 점(${JSON.stringify(r)})`).toEqual({ collapsed: true, len: 0, nearAnchor: true });
  const b = await pick();
  await page.keyboard.down('Shift'); await page.mouse.move(b.x, b.y); await page.mouse.down();
  const q = await page.evaluate(() => getSelection().isCollapsed);
  await page.mouse.up(); await page.keyboard.up('Shift'); await raf(page);
  expect.soft(q, '[대조] 쉬프트 누른 채 mousedown = 고름 안 접힘').toBe(false);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});
