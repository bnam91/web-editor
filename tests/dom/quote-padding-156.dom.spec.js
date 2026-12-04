/* quote-padding-156.dom.spec.js — 156 QUOTE-PADDING-KEYS-01(지디 261204 GO · 판정 다섯) 인용구 패딩 (인텔 · 대성 큐 · 아이맥 DOM 0)
 *   장면 = tests/dom/quote-block.dom.spec.js 와 같은 꼴(블럭 = window.addQuoteBlock · 하네스 = _root-harness.bootApp · 패널 = 진짜 클릭) · 현빈 프로젝트 0
 *   D1 패널 Padding 슬롯 두 칸(qt-padx-number · qt-pady-number) — 좌우 20 · 상하 10 → 블럭 계산 padding · dataset.padX/padY
 *   D2a ⌘Z 한 번 = 바꾸기 전(키 없음 · cssText 에 padding 0) · D2b 다시 그리기(로드 꼴 = 섹션 innerHTML → rebindAll)해도 값 그대로(⌘Z 없음 · r156d)
 *   D3 슬라이드 모드(Layout 머리 .ui-lay-slide) 켜면 두 칸에 슬라이더(data-lay-for)
 *   D4 양성대조 — 키 없는 인용구(옛 파일) = 다시 그려도 outerHTML 바이트 그대로 · cssText 에 padding 0
 *   D5 자식 있는 인용구(qt-children) = 패딩이 블럭(그릇 포함)에 · qt-inner 엔 0(판정 ③)
 *   D6 상자 = 패딩만큼 커짐(높이 + 2·padY · 폭 안쪽 − 2·padX) */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect, waitZoomSettled } = require('./_root-harness.js');
const { clickAt } = require('./_click-at.js');

async function setup(page, opts = {}) {
  await page.setViewportSize({ width: 1700, height: 1200 });
  const errs = await bootApp(page);
  await scene(page, opts);
  return errs;
}
async function scene(page, opts = {}) {
  await page.evaluate((o) => {
    const c = document.getElementById('canvas');
    c.querySelectorAll('.section-block').forEach(s => s.remove());
    c.insertAdjacentHTML('beforeend', '<div class="section-block" data-section="1" id="sQ"><div class="section-hitzone"></div><div class="section-inner"><div class="gap-block" data-type="gap" style="height:40px"></div></div></div>');
    window.rebindAll && window.rebindAll();
    window.applyZoom && window.applyZoom(100);
    window.deselectAll && window.deselectAll();
    window.selectSection(document.getElementById('sQ'));
    window.addQuoteBlock(o);                       // ★컴포넌트 드롭다운이 부르는 그 함수
    window.__qt = [...document.querySelectorAll('#sQ .quote-block')].pop();
    window.buildLayerPanel && window.buildLayerPanel();
    window.deselectAll && window.deselectAll();
  }, opts);
  await waitZoomSettled(page, 100);   // ★전환이 멎은 뒤에 스크롤한다
  await page.evaluate(() => window.__qt && window.__qt.scrollIntoView({ block: 'center' }));
  await page.waitForFunction(() => !!window.__qt && window.__qt.isConnected, null, { timeout: 5000 });
}

/** 진짜 클릭으로 블럭을 골라 패널을 연다(사람이 하는 순서 · 공용 루프를 지난다). */
async function openPanel(page) {
  await page.evaluate(() => { window.__qt.dataset.pnl = '1'; });
  const r = await waitStableRect(page, '[data-pnl="1"]');
  await clickAt(page, r.cx, r.cy, { sel: '[data-pnl="1"]' }, { label: 'QT1 블럭 고르기' });
  await page.waitForFunction(() => !!document.getElementById('qt-shape-group'), null, { timeout: 5000 })
    .catch(() => { throw new Error('고르기가 ★인용구 패널을 못 열었다 — 공용 루프(block-drag.js) 합류를 보라'); });
}


const pad = (page) => page.evaluate(() => { const b = window.__qt, cs = getComputedStyle(b), inner = b.querySelector(':scope > .qt-inner');
  return { css: b.style.cssText, l: cs.paddingLeft, r: cs.paddingRight, t: cs.paddingTop, b: cs.paddingBottom, x: b.dataset.padX ?? null, y: b.dataset.padY ?? null, h: b.offsetHeight,
    inner: inner ? getComputedStyle(inner).padding : null }; });
const setNum = (page, id, v) => page.evaluate(([id, v]) => { const n = document.getElementById(id); n.value = String(v); n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); }, [id, v]);

test('D1 ★패널 Padding 슬롯 두 칸 — 좌우 20 · 상하 10 → 블럭 padding · dataset', async ({ page }) => {
  const errs = await setup(page);
  await openPanel(page);
  const ids = await page.evaluate(() => ['qt-padx-number', 'qt-pady-number'].map((id) => !!document.getElementById(id)));
  expect(ids, '★패널에 qt-padx-number · qt-pady-number').toEqual([true, true]);
  await setNum(page, 'qt-padx-number', 20); await setNum(page, 'qt-pady-number', 10);
  await expect.poll(() => pad(page).then((p) => [p.x, p.y, p.l, p.r, p.t, p.b])).toEqual(['20', '10', '20px', '20px', '10px', '10px']);
  expect(errs).toEqual([]);
});

/* ★D2 가름(r156d 진단 · 대성 인텔 3dfe5f2ae ×5): 옛 D2 = 바꿈 → 섹션 innerHTML 다시 쓰기 + rebindAll → ⌘Z 순서 — rebindAll 이 이력을 비워(pos 0 len 1 «초기 상태» · 실 로드와 같은 꼴)
   ⌘Z 가 할 것이 없었다(DOM 차이 0) = 시험 순서 결함 · 앱 이력은 패딩 commit 을 잡음(DXa ⌘Z 5/5 키 없음). ⇒ 두 칸으로 가름 · 누름 점·단언 뜻 그대로 */
test('D2a ★⌘Z 한 번 = 바꾸기 전(키 없음 · cssText 에 padding 0)', async ({ page }) => {
  const errs = await setup(page);
  await openPanel(page);
  const p0 = await pad(page);
  expect([p0.x, p0.y, /padding/.test(p0.css)], '[전제] 새 블럭 = 키 없음 · cssText 에 padding 0').toEqual([null, null, false]);
  await setNum(page, 'qt-padx-number', 24);
  await expect.poll(() => pad(page).then((p) => p.x)).toBe('24');
  await page.keyboard.press('Meta+z');
  await expect.poll(() => page.evaluate(() => { const b = document.querySelector('#sQ .quote-block'); return [b.dataset.padX ?? null, /padding/.test(b.style.cssText)]; }), '⌘Z 한 번 = 키 없음 · padding 0').toEqual([null, false]);
  expect(errs).toEqual([]);
});

test('D2b ★다시 그리기(로드 꼴 = 섹션 innerHTML → rebindAll)해도 값 그대로 · ⌘Z 없음', async ({ page }) => {
  const errs = await setup(page);
  await openPanel(page);
  await setNum(page, 'qt-padx-number', 24);
  await expect.poll(() => pad(page).then((p) => p.x)).toBe('24');
  await page.evaluate(() => { const s = document.getElementById('sQ'), h = s.innerHTML; s.innerHTML = h; window.rebindAll && window.rebindAll(); window.__qt = s.querySelector('.quote-block'); });
  const p1 = await pad(page);
  expect([p1.x, p1.l, p1.r], '다시 그리기 뒤 값·겉 그대로').toEqual(['24', '24px', '24px']);
  const tip = await page.evaluate(() => { const t = window.getHistoryTip?.(); return t ? { pos: t.pos ?? t.historyPos ?? null, len: t.len ?? t.length ?? null, action: t.action ?? null } : null; });
  expect(tip, '다시 쓰기 + rebindAll 뒤 이력 = «초기 상태» 한 칸(실 로드와 같은 꼴 · r156d DXb)').toEqual({ pos: 0, len: 1, action: '초기 상태' });
  expect(errs).toEqual([]);
});

test('D3 ★슬라이드 모드 — 두 칸에 슬라이더', async ({ page }) => {
  const errs = await setup(page);
  await openPanel(page);
  const btn = page.locator('#panel-right .ui-lay-slide').first();
  await expect(btn, '[전제] Layout 머리 슬라이드 단추').toBeVisible();
  await btn.click();
  await expect.poll(() => page.evaluate(() => ['qt-padx-number', 'qt-pady-number'].map((id) => !!document.querySelector('#panel-right input[type="range"][data-lay-for="' + id + '"]')))).toEqual([true, true]);
  expect(errs).toEqual([]);
});

test('D4 양성대조 — 키 없는 인용구(옛 파일) = 다시 그려도 outerHTML 바이트 그대로 · padding 0', async ({ page }) => {
  const errs = await setup(page);
  const r = await page.evaluate(() => { const b = window.__qt; const a = b.outerHTML; window.renderQuoteBlock(b); const c = b.outerHTML; window.renderQuoteBlock(b); return { same: a === c && c === b.outerHTML, pad: /padding/.test(b.style.cssText), keys: [b.dataset.padX ?? null, b.dataset.padY ?? null] }; });
  expect(r).toEqual({ same: true, pad: false, keys: [null, null] });
  expect(errs).toEqual([]);
});

test('D5 ★자식 있는 인용구 — 패딩 = 블럭(그릇 포함) · qt-inner 0(판정 ③)', async ({ page }) => {
  const errs = await setup(page);
  await page.evaluate(() => window.addQuoteChild(window.__qt, 'body'));
  await expect.poll(() => page.evaluate(() => !!window.__qt.querySelector(':scope > .qt-children') && !!window.__qt.querySelector(':scope > .qt-inner')), '[전제] 자식 그릇 · qt-inner').toBe(true);
  await page.evaluate(() => { window.__qt.dataset.padX = '16'; window.__qt.dataset.padY = '12'; window.renderQuoteBlock(window.__qt); });
  const p = await pad(page);
  expect([p.l, p.t, p.inner], '블럭 padding 16/12 · qt-inner 0').toEqual(['16px', '12px', '0px']);
  expect(errs).toEqual([]);
});

test('D6 상자 = 패딩만큼 — 높이 + 2·padY', async ({ page }) => {
  const errs = await setup(page);
  const h0 = await page.evaluate(() => window.__qt.offsetHeight);
  await page.evaluate(() => { window.__qt.dataset.padY = '30'; window.renderQuoteBlock(window.__qt); });
  const h1 = await page.evaluate(() => window.__qt.offsetHeight);
  expect(h1 - h0, '높이 = +60').toBe(60);
  expect(errs).toEqual([]);
});
