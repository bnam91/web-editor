/* quote-undo-418 — 줄 418(미카사 83판 Q3 · 옛것): 새 인용구 첫 칸에 글 치기 → 서식(B) → ⌘Z 한 번 = 서식만 걷혀야 하는데 글까지 걷힌다
 *   U0 대조 — 글만 치고 Esc → ⌘Z 한 번 ⇒ 안내문구로 돌아옴(글 커밋이 한 걸음) · 고친 뒤에도 초록이어야 한다
 *   U1 첫 편집 안에서 BBB 고르고 B → ⌘Z 한 번 ⇒ 글 'AAA BBB CCC' 그대로 · 굵게 0
 *   U2 글 치고 Esc(편집 끝) → B(블럭 전체) → ⌘Z 한 번 ⇒ 글 그대로 · dataset.bold 없음
 *   ⛔편집과 ⌘Z 사이 page.screenshot 0(CDP 스샷이 이력 한 칸을 만든다)
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js quote-undo-418
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');

const SEC = '<div class="section-block" id="sA" data-section="1" data-name="sA" style="background-color:#ffffff"><div class="section-hitzone"></div><div class="section-inner" id="inA"></div></div>';

async function setup(page) {
  await page.setViewportSize({ width: 1600, height: 1000 });
  const errs = await bootApp(page);
  await page.evaluate((sec) => {
    const c = document.getElementById('canvas');
    c.querySelectorAll('.section-block').forEach(s => s.remove());
    c.insertAdjacentHTML('beforeend', sec);
    window.rebindAll?.(); window.deselectAll?.(); window.applyZoom?.(100);
    document.getElementById('sA').classList.add('selected');
  }, SEC);
  await page.waitForFunction(() => document.getElementById('sA')?.classList.contains('selected'));
  return errs;
}
/* 새 인용구 = 글 없음(안내문구) · addQuoteBlock 이 고르고 패널을 띄운다 */
const addFreshQuote = (page) => page.evaluate(() => {
  const before = new Set([...document.querySelectorAll('#canvas [id]')].map(e => e.id));
  document.getElementById('sA').classList.add('selected');
  window.addQuoteBlock();
  const fresh = [...document.querySelectorAll('#canvas .quote-block')].filter(e => !before.has(e.id));
  return fresh.length ? fresh[fresh.length - 1].id : null;
});
async function box(page, sel) {
  await page.locator(sel).first().scrollIntoViewIfNeeded();
  const b = await waitStableRect(page, sel).then((r) => ({ x: r.left, y: r.top, width: r.width, height: r.height }));
  if (!b) throw new Error('no box: ' + sel);
  return b;
}
async function clickField(page, sel) {
  const b = await box(page, sel);
  await page.mouse.click(b.x + Math.min(12, b.width / 3), b.y + b.height / 2);
}
/* 첫 편집: 더블클릭(안내문구 전체 골라짐) → 타이핑으로 바꿈 → 같은 편집 안에서 끝에서 skip 칸 왼쪽 · ⇧← n 칸 */
async function firstEditTypeAndSelect(page, id, text, skip, n) {
  const host = `#${id} .tb-qt-body`;
  await page.waitForFunction((id) => document.getElementById(id)?.classList.contains('selected') && !!document.getElementById('qt-typo-bold-btn'), id);
  const b = await box(page, host);
  await page.mouse.dblclick(b.x + b.width / 2, b.y + b.height / 2);
  await page.waitForFunction((h) => document.querySelector(h)?.getAttribute('contenteditable') === 'true', host);
  await page.keyboard.type(text);
  await page.evaluate((h) => { const el = document.querySelector(h); const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let last = null; for (let x = w.nextNode(); x; x = w.nextNode()) if (x.nodeValue.trim()) last = x;
    const r = document.createRange(); r.setStart(last, last.nodeValue.length); r.collapse(true);
    const s = getSelection(); s.removeAllRanges(); s.addRange(r); }, host);
  for (let i = 0; i < skip; i++) await page.keyboard.press('ArrowLeft');
  for (let i = 0; i < n; i++) await page.keyboard.press('Shift+ArrowLeft');
  await page.waitForFunction((k) => getSelection().toString().length === k, n);
  const p = await page.evaluate(([hs, id]) => { const s = getSelection(); const h = document.querySelector(hs);
    return { str: s.toString(), inHost: !!h && h.contains(s.anchorNode), ce: h?.getAttribute('contenteditable'), dsText: document.getElementById(id).dataset.text ?? null }; }, [host, id]);
  expect(p, '[전제] 첫 편집 안 · 글 아직 dataset 에 안 들어감 · BBB 골라짐').toEqual({ str: 'BBB', inHost: true, ce: 'true', dsText: null });
}
const TEXT = 'AAA BBB CCC';
const st = (page, id) => page.evaluate((id) => {
  const b = document.getElementById(id); const body = b?.querySelector('.tb-qt-body');
  return { ds: b?.dataset.text ?? null, bold: b?.dataset.bold ?? null, partB: body ? body.querySelectorAll('b, strong').length : -1 };
}, id);
async function typeFirst(page, id) {
  const host = `#${id} .tb-qt-body`;
  await page.waitForFunction((id) => document.getElementById(id)?.classList.contains('selected') && !!document.getElementById('qt-typo-bold-btn'), id);
  const b = await box(page, host);
  await page.mouse.dblclick(b.x + b.width / 2, b.y + b.height / 2);
  await page.waitForFunction((h) => document.querySelector(h)?.getAttribute('contenteditable') === 'true', host);
  await page.keyboard.type(TEXT);
}
async function escOut(page, id) {
  await page.keyboard.press('Escape');
  await page.waitForFunction((id) => document.getElementById(id)?.dataset.text === 'AAA BBB CCC'
    && document.querySelector(`#${id} .tb-qt-body`)?.getAttribute('contenteditable') !== 'true', id);
}
async function undoOnce(page) {
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.keyboard.press('Meta+z');
}

test('U0 대조 — 글만 치고 Esc → ⌘Z 한 번 ⇒ 안내문구(글 커밋 한 걸음)', async ({ page }) => {
  const errs = await setup(page);
  const id = await addFreshQuote(page); expect(id).toBeTruthy();
  await typeFirst(page, id);
  await escOut(page, id);
  await undoOnce(page);
  await expect.poll(() => st(page, id), { timeout: 3000 }).toEqual({ ds: null, bold: null, partB: 0 });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('U1 첫 편집 안 BBB 고르고 B → ⌘Z 한 번 ⇒ 굵게만 걷힘 · 글 그대로', async ({ page }) => {
  const errs = await setup(page);
  const id = await addFreshQuote(page); expect(id).toBeTruthy();
  await firstEditTypeAndSelect(page, id, TEXT, 4, 3);
  await clickField(page, '#qt-typo-bold-btn');
  await expect.poll(() => st(page, id), { timeout: 3000, message: '[전제] BBB 만 굵게' }).toEqual({ ds: TEXT, bold: null, partB: 1 });
  await undoOnce(page);
  await expect.poll(() => st(page, id), { timeout: 3000, message: '★⌘Z 한 번 = 서식만' }).toEqual({ ds: TEXT, bold: null, partB: 0 });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('U2 글 치고 Esc → B(블럭 전체) → ⌘Z 한 번 ⇒ 굵게만 걷힘 · 글 그대로', async ({ page }) => {
  const errs = await setup(page);
  const id = await addFreshQuote(page); expect(id).toBeTruthy();
  await typeFirst(page, id);
  await escOut(page, id);
  await page.waitForFunction(() => !!document.getElementById('qt-typo-bold-btn'));
  await clickField(page, '#qt-typo-bold-btn');
  await expect.poll(() => st(page, id), { timeout: 3000, message: '[전제] 블럭 전체 굵게' }).toEqual({ ds: TEXT, bold: '1', partB: 0 });
  await undoOnce(page);
  await expect.poll(() => st(page, id), { timeout: 3000, message: '★⌘Z 한 번 = 서식만' }).toEqual({ ds: TEXT, bold: null, partB: 0 });
  expect(errs, errs.join(' | ')).toEqual([]);
});
