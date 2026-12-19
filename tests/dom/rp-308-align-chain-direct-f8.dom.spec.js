/* rp-308-align-chain-direct-f8 — ★범위T #308(지디 #287 판 «정렬 사슬 = 직계만» 정본 · 탑 261219 · 빨 손 f8 · 앱 0 · 바탕 train 3f73f59f1)
 *   원문 장면(시트 #308 G): sec_6oi6c_wktvt0d · tb_6oi6c_87myjyn = 섹션 Layout 정렬 + 텍스트 사슬 켠 채 정렬 → 프레임 블럭 안 글이 따라감
 *   지금: prop-section.js 일괄 정렬 = collectBulkAlignTargets(sec) — 끝 «회귀 방어» sec.querySelectorAll('.text-block') 전수 → 사슬 켬이면 프레임 안 글도 text-align
 *   D1 ★ 섹션(직계 글 A · Stack 프레임 안 글 B) 고름 → 사슬 켬(aria-pressed true) 확인 → #sec-align-right 진짜 누름
 *        = A 글자 정렬 right(따라감 · 대조) · B 글자 정렬 = 누르기 전 그대로(직계 아님 = 안 따라감)
 *   D2 [지킴] ⌘Z 한 번 = A 앞 정렬 · B 그대로
 *   고정 대기 0 · 진짜 마우스 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const f2 = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function scene(page) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  const where = await page.evaluate(async () => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); sec.id = 's308'; window.deselectAll(); window.selectSection(sec);
    window.addTextBlock('body', { content: '직계 글' }); const a = [...sec.querySelectorAll('.text-block')].pop(); a.id = 'tA';
    window.deselectAll(); window.selectSection(sec); window.addFrameBlock();
    const f = [...sec.querySelectorAll('.frame-block:not([data-text-frame])')].pop(); f.id = 'f308';
    /* addTextBlock 은 Stack 프레임 안에 안 넣음(자유배치·fullWidth 만) → 섹션에 지은 글 틀(text-frame)째 프레임 안으로 옮김 = «프레임 블럭 안 글» */
    window._activeFrame = null; window.deselectAll(); window.selectSection(sec); window.addTextBlock('body', { content: '프레임 안 글' });
    const b = [...sec.querySelectorAll('.text-block')].filter((x) => x !== a).pop(); b.id = 'tB'; f.appendChild(b.closest('.frame-block[data-text-frame]') || b);
    window.rebindAll?.(); window.deselectAll(); window.selectSection(sec); window.clearHistory?.();
    const outer = (x) => x?.parentElement?.closest('.frame-block:not([data-text-frame])')?.id || null;   // 글 틀(text-frame) 넘어 둘레 프레임
    return { aDirect: !!a.closest('#s308') && outer(a) === null, bInFrame: outer(document.getElementById('tB')) === 'f308', fDirect: !!f.closest('#s308') };
  });
  expect(where, '[전제] A = 섹션 직계 · B = 프레임 안').toEqual({ aDirect: true, bInFrame: true, fDirect: true });
  await page.locator('#sec-align-right').waitFor({ state: 'attached' });
  await f2(page);
  return errs;
}
const ta = (page) => page.evaluate(() => Object.fromEntries(['tA', 'tB'].map((id) => { const b = document.getElementById(id), e = b.querySelector('.tb-content, [contenteditable]') || b; return [id, getComputedStyle(e).textAlign]; })));
async function press(page, sel) {
  const p = await page.evaluate((s) => { const e = document.querySelector(s); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, sel);
  expect(await page.evaluate(({ s, x, y }) => { const h = document.elementFromPoint(x, y), e = document.querySelector(s); return !!h && (h === e || e.contains(h)); }, { s: sel, ...p }), `[전제] 누를 점 임자 = ${sel}`).toBe(true);
  await page.mouse.click(p.x, p.y); await f2(page);
}
async function alignRight(page) {
  const chain = '#panel-right .prop-section[data-sec="layout"] [data-align-text-chain]';
  expect(await page.locator(chain).count(), '[전제] 섹션 Layout 사슬 단추').toBe(1);
  if ((await page.locator(chain).getAttribute('aria-pressed')) !== 'true') await press(page, chain);
  await expect(page.locator(chain), '[전제] 사슬 켬').toHaveAttribute('aria-pressed', 'true');
  await press(page, '#sec-align-right');
}

test('D1 ★#308 섹션 정렬 + 사슬 켬 = 직계 글만 따라감 · 프레임 안 글 그대로', async ({ page }) => {
  const errs = await scene(page);
  const before = await ta(page);
  expect(before.tA, '[전제] A 처음 right 아님').not.toBe('right');
  await alignRight(page);
  const after = await ta(page);
  expect({ A: after.tA, B: after.tB }, `★#308 A = right(직계) · B = 앞 ${before.tB}(직계 아님 · 지디 #287 «직계만»)`).toEqual({ A: 'right', B: before.tB });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('D2 [지킴] ⌘Z 한 번 = A 앞 정렬 · B 그대로', async ({ page }) => {
  const errs = await scene(page);
  const before = await ta(page);
  await alignRight(page);
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.keyboard.press('Meta+z'); await f2(page);
  expect(await ta(page), '⌘Z = 누르기 전').toEqual(before);
  expect(errs, errs.join(' | ')).toEqual([]);
});
