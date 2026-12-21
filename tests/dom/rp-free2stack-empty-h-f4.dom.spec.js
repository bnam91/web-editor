/* rp-free2stack-empty-h-f4.dom.spec.js — 빈 Freeform 프레임 → Stack 변환이 높이 520 을 지킨다(지디 · 현빈 · 0.9.15 작음 · 바탕 train 41f2bde97 · 고칠 손 f7 · 시험만)
 *   장면 = 빈 Freeform 프레임(자식 0 · style height 520 · min-height 520 · data-height 520) · 변환 = Mode «Stack» 칩 진짜 누름(#ss-to-stack-btn → prop-frame.js _convertFreeLayoutToStack)
 *   R1 [빨] 변환 뒤 style.minHeight 520px · data-height 520 · style.height 비움 · 그려진 높이 ≥ 520(지금 = 셋 다 지움 → 붕괴)
 *   R2 [지킴] ⌘Z 한 번 = Free 520 처음 그대로(free · height · minHeight · data-height)
 *   R3 [빨] 변환 뒤 스택 바(.ss-stack-bar) 진짜 끌기 +80(캔버스 px) = min-height 600px
 *   K  [지킴] 콘텐츠 든 Free 프레임 변환 = 지금 꼴 그대로(프레임 style·data 키 + 자식 style — train 값 박음) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { showComp, rpTab } = require('./_comp-tab.js');
const f2 = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function scene(page, { content = false } = {}) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const b = new Set(document.querySelectorAll('#canvas .frame-block')); window.addFrameBlock(); const fr = [...document.querySelectorAll('#canvas .frame-block')].find((e) => !b.has(e) && !e.dataset.textFrame); fr.id = 'mF';
    window.deselectAll(); window.selectBlock?.('mF'); window.showFrameProperties?.(fr); });
  await f2(page);
  if (await page.evaluate(() => document.getElementById('mF').dataset.freeLayout !== 'true')) { await (await showComp(page, '#ss-to-free-btn', { what: 'Freeform 칩' })).click(); await f2(page); await rpTab(page, 'design'); }
  await page.evaluate((content) => {
    const fr = document.getElementById('mF');
    [...fr.children].filter((k) => !k.classList.contains('frame-resize-handle')).forEach((k) => k.remove());
    if (content) { window._activeFrame = fr; window.addTextBlock?.(); window._activeFrame = null; }
    fr.style.height = '520px'; fr.style.minHeight = '520px'; fr.dataset.height = '520';
    window.pushHistory?.('장면');
    window.deselectAll(); window.selectBlock?.('mF'); window.showFrameProperties?.(fr);
  }, content);
  await f2(page);
  return errs;
}
const frameSel = (page, id) => page.evaluate((i) => { const f = document.getElementById(i); window.deselectAll(); f.classList.add('selected'); window._activeFrame = f; window.showFrameProperties(f); window.hideFrameHandles?.(); window.showFrameHandles?.(f); }, id);   /* v5: showHandlesFor = 블럭 손잡이 길(프레임 크기 손잡이 0) → 프레임 손잡이 = showFrameHandles(같은 프레임이면 그냥 돌아가니 먼저 hide) */   // rp-248 frameSel 꼴(selectBlock 은 프레임 못 고름)
const dragBar = async (page, dy) => { await page.evaluate(() => document.getElementById('mF').scrollIntoView({ block: 'center' })); await f2(page);   // 고정 바 = 스크롤 뒤 다음 그림에 자리 맞춤
  const p = await page.evaluate(() => { const b = [...document.querySelectorAll('#ss-handles-overlay .ss-stack-bar.ss-sel')].find((x) => x.getClientRects().length); if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });   /* ★기대 바뀜(#441 · f4 261220): 바가 프레임 아래 변 바깥 → 누를 점 = 고른 스택 바 rect 가운데(rp-248 14adc02b7 꼴) */
  expect(p, '[전제] 고른 스택 프레임 아래 바 보임').not.toBeNull();
  await page.mouse.move(p.x, p.y - 1); await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.mouse.move(p.x, p.y + dy, { steps: 10 }); await page.mouse.up(); await f2(page); };   // rp-248 dragBar 꼴(프레임 아래 변 −2px)
const st = (page) => page.evaluate(() => { const f = document.getElementById('mF'); return { free: f.dataset.freeLayout === 'true', height: f.style.height, minHeight: f.style.minHeight, dataH: f.dataset.height ?? null, drawn: f.offsetHeight }; });
const toStack = async (page) => { await (await showComp(page, '#ss-to-stack-btn', { what: 'Stack 칩' })).click(); await f2(page); await rpTab(page, 'design'); };
test('R1 [빨] 빈 Freeform 520 → Stack = min-height 520 · data-height 520 · height 비움 · 안 무너짐', async ({ page }) => {
  const errs = await scene(page);
  const s0 = await st(page);
  expect(s0, '[전제] 빈 Freeform 520').toMatchObject({ free: true, height: '520px', minHeight: '520px', dataH: '520' });
  await toStack(page);
  const s1 = await st(page);
  console.log('[R1]', JSON.stringify({ s0, s1 }));
  expect(s1.free, '[전제] Stack 으로 바뀜').toBe(false);
  expect({ minHeight: s1.minHeight, dataH: s1.dataH, height: s1.height, keep: s1.drawn >= 520 }, 'R1 ★변환 뒤 높이 520 유지').toEqual({ minHeight: '520px', dataH: '520', height: '', keep: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('R2 [지킴] ⌘Z 한 번 = Free 520 처음 그대로', async ({ page }) => {
  await scene(page);
  const s0 = await st(page);
  await toStack(page);
  await page.evaluate(() => { document.activeElement?.blur?.(); });
  await page.keyboard.press('Meta+z'); await f2(page);
  const s2 = await st(page);
  console.log('[R2]', JSON.stringify({ s0, s2 }));
  expect({ ...s2, drawn: undefined }, 'R2 ★⌘Z 한 번 = 처음').toEqual({ ...s0, drawn: undefined });
});
test('R3 [빨] 변환 뒤 스택 바 진짜 끌기 +80 = min-height 600px', async ({ page }) => {
  await scene(page);
  await toStack(page);
  await frameSel(page, 'mF'); await f2(page);
  const z = await page.evaluate(() => { const f = document.getElementById('mF'); return f.getBoundingClientRect().height / f.offsetHeight; });
  await dragBar(page, 80 * z);
  const s3 = await st(page);
  console.log('[R3]', JSON.stringify({ z, s3 }));
  expect(s3.minHeight, 'R3 ★바 +80 = 600').toBe('600px');
});
test('K [지킴] 콘텐츠 든 Free 프레임 변환 = 지금 꼴 그대로', async ({ page }) => {
  await scene(page, { content: true });
  const n = await page.evaluate(() => document.querySelectorAll('#mF > :not(.frame-resize-handle)').length);
  expect(n, '[전제] 자식 하나').toBe(1);
  await toStack(page);
  const k = await page.evaluate(() => { const f = document.getElementById('mF'); const keys = Object.keys(f.dataset).filter((x) => !/id$/i.test(x)).sort().map((x) => `${x}=${f.dataset[x]}`);
    return { style: f.getAttribute('style'), keys, kids: [...f.children].filter((k) => !k.classList.contains('frame-resize-handle')).map((k) => k.getAttribute('style')) }; });
  console.log('[K]', JSON.stringify(k));
  expect(k, 'K ★콘텐츠 든 프레임 변환 꼴 바뀜').toEqual(K_WANT);
});
const K_WANT = { style: "background: rgb(239, 239, 239); padding: 0px; width: 860px; max-width: 100%; margin: 0px auto;", keys: ["bg=#EFEFEF", "fullWidth=true", "padY=0", "width=860"], kids: ["height: 231px;", "background: transparent; width: 339px; box-sizing: border-box; flex-shrink: 0; align-self: center;", "height: 231px;"] };   // train 41f2bde97 값(인텔 첫 판 · 갭 231·자식·남은 높이 231)
