/* icontext-236-text-parity-f4 — #236 T2-15510-08 아이콘 텍스트 = «글 블럭 + 옆 아이콘 칸»(지디 판 · 탑 261216 · 고칠 손 f6 · 앱 0 · 바탕 train 9074159cd)
 *   I1 [지킴] 아이콘 텍스트 고름 → 우측패널 Typography 절 칸 id 모음 = 글 블럭(body) 고름 때와 같음(같은 칸 id 꼴 · txt-*)
 *   I2 [빨] 아이콘 텍스트 글 두 번 눌러 고침 → 앞 두 글자만 고르고 Typography «굵게» 진짜 누름 → 그 두 글자만 굵음(나머지 그대로)
 *   IC [대조] 글 블럭(body)에서 같은 몸짓 = 앞 두 글자만 굵음 — 지금 초여야
 *   고르기 = 글 노드에 Range(손 끌기 대신 · 같은 selection) · 굵음 = 그 글자 부모 계산 font-weight ≥ 600 · 고정 대기 0
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    window.addTextBlock('body'); const tb = [...sec.querySelectorAll('.text-block')].pop(); tb.id = 'tT'; (tb.querySelector('[contenteditable]') || tb).textContent = '가나다라마바사';
    window.selectSection(sec); window.addIconTextBlock(); const it = [...sec.querySelectorAll('.icon-text-block')].pop(); it.id = 'tI'; it.querySelector('.itb-text').textContent = '가나다라마바사';
    window.deselectAll(); window.buildLayerPanel?.();
  });
  await f2(page);
  return errs;
}
const ED = { tI: '#tI .itb-text', tT: '#tT [class^="tb-"]' };
async function pick(page, id) { const t = page.locator(ED[id]).first(); await t.scrollIntoViewIfNeeded(); await t.click(); await f2(page); }
const typoIds = (page) => page.evaluate(() => { const S = [...document.querySelectorAll('#panel-right .prop-section[data-sec="typography"]')].find((e) => e.getClientRects().length);
  return S ? [...S.querySelectorAll('[id]')].filter((e) => e.getClientRects().length).map((e) => e.id).sort() : null; });
async function boldFirstTwo(page, id) {
  const t = page.locator(ED[id]).first(); await t.dblclick(); await f2(page);
  const ok = await page.evaluate((sel) => { const el = document.querySelector(sel); if (!el || el.getAttribute('contenteditable') !== 'true' && !el.isContentEditable) return 'not editable';
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); const n = w.nextNode(); if (!n) return 'no text'; el.focus(); const r = document.createRange(); r.setStart(n, 0); r.setEnd(n, 2); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return s.toString(); }, ED[id]);
  expect(ok, `[전제] ${id} 글 고침 들어감 · 앞 두 글자 고름`).toBe('가나');
  await page.locator('#panel-right #txt-bold-btn').click(); await f2(page);
  return page.evaluate((sel) => { const el = document.querySelector(sel), out = []; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) for (const ch of n.textContent) out.push([ch, parseInt(getComputedStyle(n.parentElement).fontWeight) >= 600]);
    return out.map(([c, b]) => (b ? c.toUpperCase() + '*' : c)).join(''); }, ED[id]);
}
test('I1 [지킴] #236 아이콘 텍스트 Typography 칸 id = 글 블럭과 같음', async ({ page }) => {
  const errs = await scene(page);
  await pick(page, 'tT'); const a = await typoIds(page);
  await pick(page, 'tI'); const b = await typoIds(page);
  expect(a && a.length > 0, `[전제] 글 블럭 Typography 칸 읽힘(${a && a.length})`).toBe(true);
  expect({ onlyText: (a || []).filter((x) => !(b || []).includes(x)), onlyIcon: (b || []).filter((x) => !(a || []).includes(x)) }, '#236 I1 아이콘 텍스트 Typography 칸 id 다름').toEqual({ onlyText: [], onlyIcon: [] });
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('I2 [빨] #236 아이콘 텍스트 글 일부 굵게 = 그 부분만', async ({ page }) => {
  const errs = await scene(page);
  await pick(page, 'tI');
  expect(await boldFirstTwo(page, 'tI'), '#236 I2 앞 두 글자만 굵음(* = 굵음)').toBe('가*나*다라마바사');
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('IC [대조] 글 블럭 글 일부 굵게 = 그 부분만', async ({ page }) => {
  const errs = await scene(page);
  await pick(page, 'tT');
  expect(await boldFirstTwo(page, 'tT'), '[대조] 글 블럭 앞 두 글자만 굵음').toBe('가*나*다라마바사');
  expect(errs, errs.join(' | ')).toEqual([]);
});
