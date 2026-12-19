/* rp-206-card-typo-std-typo.dom.spec.js — #206 카드 Typography = 8910 표준 Typography 절 꼴(공용 부품 · 글꼴·굵기 · 현빈 «지금 0.9.15») 빨 먼저 · 시험 손 typo ≠ 고칠 손 s0pos · 앱 0 · train 282b1a50f 위
 *   옛 빨 54ad0473d(f5 · train 9074159cd) 옮김 + [지킴 2] 패널 다른 블럭 갔다 돌아와도 글꼴 목록 열림·errs 0(옛 고침 1c4776cc7 이 잡은 꼴)
 *   지금 = prop-simple-card.js:532 buildTypographySectionHtml({ p:'cvb-title', showFont:false, showWeight:false, … }) → 카드 Typography 절 = 크기만
 *   ★카드 Typography 절 안 = 표준 글꼴 고르개(*-font-trigger) · 굵기(*-font-weight) 보임 · 굵기 고르면 카드 제목 굵기 · 글꼴 고르면 카드 제목 글꼴 바뀜
 *   칸 id 는 짓지 않는다(접두 고칠 손 몫) — 절 안 «-font-trigger / -font-weight» 꼴(공용 부품 id 규칙)로 찾음
 *   [양성대조] 글 블럭 Typography 절 = 같은 두 칸 보임 · 굵기 고르면 글 굵기 바뀜 · [지킴] 카드 제목 크기 칸 그대로 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function add(page, fn, cls) {
  return page.evaluate(([fn, cls]) => { window.deselectAll(); const sec = [...document.querySelectorAll('#canvas .section-block')].pop(); window.selectSection?.(sec); window._activeFrame = null;
    const pre = new Set(document.querySelectorAll(`#canvas ${cls}`)); (new Function(fn))(); const b = [...document.querySelectorAll(`#canvas ${cls}`)].find((e) => !pre.has(e));
    window.deselectAll(); window.selectBlock?.(b.id); b.scrollIntoView({ block: 'center' }); return b.id; }, [fn, cls]);
}
const typoParts = (page) => page.evaluate(() => {
  const s = document.querySelector('#panel-right .prop-section[data-sec="typography"]'); if (!s) return null;
  const vis = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).display !== 'none';
  const trig = [...s.querySelectorAll('[id$="-font-trigger"]')].find(vis), wt = [...s.querySelectorAll('select[id$="-font-weight"]')].find(vis);
  return { trigger: trig?.id || null, weight: wt?.id || null, size: !!s.querySelector('#cvb-title-number, [id$="-size-number"]') };
});
const styleOf = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); return e ? { w: getComputedStyle(e).fontWeight, f: getComputedStyle(e).fontFamily } : null; }, sel);
async function pickWeight(page, id) { const cur = await page.locator(`#${id}`).inputValue(); await page.locator(`#${id}`).selectOption(cur === '800' ? '300' : '800'); await raf(page); return cur === '800' ? '300' : '800'; }
async function pickFont(page, trigId) {
  const p = trigId.replace(/-font-trigger$/, '');
  await page.locator(`#${trigId}`).click(); await raf(page);
  /* 값 있는 글꼴 칸만(첫 자식 = 묶음 글 «기본» · 다음 = «기본 (시스템)» 값 '' = 덮음 지움이라 안 바뀜) · 지금 고른 것 말고 */
  const SEL = `#${p}-font-list .font-item[data-value]:not([data-value=""]):not(.selected)`;
  await page.waitForFunction((s) => document.querySelectorAll(s).length > 0, SEL, { timeout: 5000 }).catch(() => {});
  const items = page.locator(SEL);
  if (await items.count() < 1) return false;
  await items.first().click(); await raf(page); return true;
}

test('#206 카드 Typography = 표준 절(글꼴·굵기) · 고르면 카드 제목 바뀜 · 다시 골라도 목록 열림 · [양성대조] 글 블럭 같은 칸', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(() => { window.addSection(); });
  /* [양성대조] 글 블럭 */
  const t = await add(page, "window.addTextBlock('body')", '.text-block'); await raf(page);
  await rpTab(page, 'design');
  const T = await typoParts(page);
  expect(T && T.trigger && T.weight, `[양성대조 전제] 글 블럭 Typography = 글꼴·굵기 칸 ${JSON.stringify(T)}`).toBeTruthy();
  const tw = await pickWeight(page, T.weight);
  expect((await styleOf(page, `#${t} [class^="tb-"]`)).w, '[양성대조] 글 블럭 굵기 고름 = 글 굵기 바뀜').toBe(tw);
  /* 카드 */
  const c = await add(page, 'window.addCanvasBlock()', '.canvas-block'); await raf(page);
  await rpTab(page, 'design');
  const C = await typoParts(page);
  console.log('CARD TYPO', JSON.stringify(C));
  expect(C, '[전제] 카드 Typography 절 있음').not.toBe(null);
  expect.soft(C.size, '[지킴] 카드 Typography 크기 칸 그대로').toBe(true);
  expect.soft(C.trigger, '★카드 Typography = 표준 글꼴 고르개(-font-trigger) 보임').not.toBe(null);
  expect.soft(C.weight, '★카드 Typography = 표준 굵기(-font-weight) 보임').not.toBe(null);
  const title = `#${c} .cvb-card-title`;
  const s0 = await styleOf(page, title);
  if (C.weight) {
    const w = await pickWeight(page, C.weight);
    expect.soft((await styleOf(page, title)).w, `★카드 굵기 고름 = 카드 제목 굵기 ${w}`).toBe(w);
  }
  if (C.trigger) {
    const ok = await pickFont(page, C.trigger);
    const s2 = await styleOf(page, title);
    console.log('CARD FONT', JSON.stringify({ ok, s0, s2 }));
    expect.soft(ok && s2.f !== s0.f, `★카드 글꼴 고름 = 카드 제목 글꼴 바뀜(${s0.f} → ${s2.f})`).toBe(true);
  }
  /* [지킴 2] 다른 블럭(글) 갔다 카드로 돌아옴 = 패널 다시 그림 · 글꼴 목록 한 번 누르면 열림(두 번 붙어 바로 닫힘 0) · errs 0 */
  if (C.trigger) {
    await page.evaluate((id) => { window.deselectAll(); window.selectBlock?.(id); }, t); await raf(page);
    await page.evaluate((id) => { window.deselectAll(); window.selectBlock?.(id); }, c); await raf(page);
    await rpTab(page, 'design');
    const C2 = await typoParts(page);
    expect.soft(C2 && C2.trigger, '[지킴 2] 다시 고른 카드 = 글꼴 고르개 그대로').toBeTruthy();
    if (C2 && C2.trigger) {
      const p = C2.trigger.replace(/-font-trigger$/, '');
      await page.locator(`#${C2.trigger}`).click(); await raf(page);
      const open = await page.evaluate((p) => { const l = document.getElementById(`${p}-font-list`); return !!l && l.getClientRects().length > 0; }, p);
      expect.soft(open, '[지킴 2] 다시 고른 카드 글꼴 목록 = 한 번 누르면 열림').toBe(true);
    }
  }
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});
