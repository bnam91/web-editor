/* liner-comp-tab.dom.spec.js — LINER-COMP-TAB-GREY-LATE-SECTION-01(지디 261205 · 쟝)
 *   결함: 13 라이너 고름 → Component 탭 흐림. Curve 절(special)은 liner-transform.js:631 window.placeTextPanelSection 으로 renderPanel «뒤» 덧붙어
 *         _panel-frame.js mountPanelTabs 의 panelHasComp(그릴 때 절 목록) 셈 밖.
 *   C1 라이너 고름 → Component 탭 켜짐(disabled 0 · aria-disabled 0 · title 0)
 *   C2 Design 에 Curve 절(#liner-controls-section) 그대로 · 보임(Design 일 때) — 몸 채우기(③~⑥)는 이 줄 밖
 *   C3 다른 범위 블럭 탭 바뀜 0 — Component 탭 흐림 = 패널에 Component 갈래 절(content · kind · special 중 GIF · Layout Guide 밖) 없음 (그릴 때 셈 = 지금 그린 패널 셈)
 *   장면 = liner-std.dom.spec.js 와 같은 실마우스 고름 · 다른 블럭 = check-census 추가식 + 그 요소에 누름 사건
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');

const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const tabState = (page) => page.evaluate(() => {
  const P = document.getElementById('panel-right'), b = P.querySelector('.prop-panel-tabs [data-rp-tab="component"]');
  const comp = [...P.querySelectorAll('.prop-section[data-sec]')].filter((s) => { const k = s.dataset.sec, t = s.querySelector(':scope > .prop-sec-head .prop-sec-title-text')?.textContent.trim();
    return k === 'content' || k === 'kind' || (k === 'special' && t !== 'GIF' && t !== 'Layout Guide'); }).map((s) => s.dataset.sec + (s.querySelector(':scope > .prop-sec-head .prop-sec-title-text') ? ':' + s.querySelector(':scope > .prop-sec-head .prop-sec-title-text').textContent.trim() : ''));
  return { tab: !!b, disabled: b ? b.disabled : null, aria: b ? b.getAttribute('aria-disabled') : null, title: b ? b.getAttribute('title') : null, comp };
});

async function linerScene(page) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection(); window.applyZoom?.(100);
    const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window.addLinerBlock('arc-up');
    const blk = sec.querySelector('.liner-block'); blk.id = 'lnS'; window.applyLiner(blk); window.clearHistory?.();
  });
  await waitZoomSettled(page, 100);
  const xy = await page.evaluate(() => { const e = document.getElementById('lnS'); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + 10]; });
  await page.mouse.click(xy[0], xy[1]); await raf(page);
  await page.waitForFunction(() => !!document.getElementById('liner-controls-section') && !!document.querySelector('#panel-right .prop-panel-tabs'), null, { timeout: 10000 });
  return errs;
}

test('C1 라이너 고름 → Component 탭 켜짐(disabled · aria-disabled · title 0)', async ({ page }) => {
  const errs = await linerScene(page);
  const s = await tabState(page);
  expect(s.comp, 'Component 갈래 절(Curve)').toContain('special:Curve');
  expect({ tab: s.tab, disabled: s.disabled, aria: s.aria, title: s.title }).toEqual({ tab: true, disabled: false, aria: null, title: null });
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ★기대 바뀜(366 C 차례 5 · Component 몸 ③~⑥ · 현빈 13086 짝 빨강 · 근거 _panel-frame.js:150 · 지디 12455 · 현빈 12829) — 옛 C2 «Design 에 Curve 보임»은 «몸 채우기 전» 기대(이 줄 머리 «몸 채우기(③~⑥)는 이 줄 밖»)
   ⇒ Curve(special) = Component 탭에서 보임 · Design 에선 안 보임 · 같은 요소(id 무변) */
test('C2 Curve 절 = Component 탭에서 보임 · Design 에선 안 보임(같은 요소)', async ({ page }) => {
  const errs = await linerScene(page);
  const rd = () => page.evaluate(() => { const P = document.getElementById('panel-right'), c = document.getElementById('liner-controls-section');
    if (!window.__c2) window.__c2 = c;
    return { shown: !!c && c.checkVisibility(), same: c === window.__c2, preset: !!document.getElementById('lnr-preset') }; });
  const d = await rd();
  await page.locator('#panel-right .prop-panel-tabs [data-rp-tab="component"]').click(); await raf(page);
  const k = await rd();
  expect({ d, k }).toEqual({ d: { shown: false, same: true, preset: true }, k: { shown: true, same: true, preset: true } });
  expect(errs, errs.join(' | ')).toEqual([]);
});

const OTHERS = [['04', "addTextBlock('body')", 'text-block'], ['06', "addTextBlock('label')", 'text-block'], ['10', 'addIconTextBlock()', 'icon-text-block'], ['12', 'addQuoteBlock()', 'quote-block'],
  ['14', "addAssetBlock('standard')", 'asset-block'], ['26', "addShapeBlock('polygon')", 'shape-block'], ['28', 'addFrameBlock()', 'frame-block'], ['69', 'addVectorBlock()', 'vector-block']];
for (const [nn, add, cls] of OTHERS) {
  test(`C3-${nn} 다른 블럭 탭 = 패널 Component 갈래 절 셈(바뀜 0)`, async ({ page }) => {
    await page.setViewportSize({ width: 1600, height: 1100 });
    const errs = await bootApp(page);
    await page.evaluate(async ([add, cls]) => {
      const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
      const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); (0, eval)(add);
      const b = [...sec.querySelectorAll('.' + cls)].pop(); b.id = 'oS'; window.deselectAll();
      b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(), o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 };
      b.dispatchEvent(new MouseEvent('mousedown', o)); b.dispatchEvent(new MouseEvent('mouseup', o)); b.dispatchEvent(new MouseEvent('click', o));
    }, [add, cls]);
    await page.waitForFunction(() => !!document.querySelector('#panel-right .prop-panel-tabs [data-rp-tab="component"]'), null, { timeout: 10000 }); await raf(page);
    const s = await tabState(page);
    expect({ nn, disabled: s.disabled, aria: s.aria, title: s.title }, 'comp 절 = ' + s.comp.join(',')).toEqual(s.comp.length
      ? { nn, disabled: false, aria: null, title: null } : { nn, disabled: true, aria: 'true', title: 'This block has no Component settings' });   // ★기대 바뀜(train 영어 낱말 빚 · c36ed65dc → 226da7816 · 지디 판 · 탑 261215 · 옛 «이 블럭은 Component 칸이 없어요»)
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
