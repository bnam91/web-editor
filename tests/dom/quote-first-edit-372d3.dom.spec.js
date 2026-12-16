/* quote-first-edit-372d3 — 372 회송 🟥 D3(지디 · 미카사 76판 · 열차 fe3887e13)
 *   «새 인용구 넣고 첫 편집(바로 들어간 편집) 안에서 몇 글자 고르고 B = 무반응 · 선택 풀림» 2회 재현 · 나갔다 다시 들어가면 됨
 *   FE1 새 인용구(안내문구) → 더블클릭 편집 → 'AAA BBB CCC' 타이핑 → 같은 편집 안에서 BBB 고름 → B ⇒ BBB 만 굵게 · 블럭 전체 bold 무변
 *   FE2 같은 꼴 H(형광펜) ⇒ BBB 만 span.tb-hl
 *   (진단 줄) B 단추 click 이 닿았나 · 누른 뒤 패널 단추가 같은 노드인가
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js quote-first-edit-372d3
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
const probeClicks = (page, btnId) => page.evaluate((btnId) => {
  window.__fe = { clicks: 0, btn0: document.getElementById(btnId) };
  document.addEventListener('click', (e) => { if (e.target?.closest?.('#' + btnId)) window.__fe.clicks++; }, true);
}, btnId);
const probeRead = (page, btnId) => page.evaluate((btnId) => ({ clicks: window.__fe.clicks, sameBtn: window.__fe.btn0 === document.getElementById(btnId) }), btnId);
const fmtOf = (page, id, sel) => page.evaluate(([id, sel]) => {
  const b = document.getElementById(id); const body = b.querySelector('.tb-qt-body');
  return { text: body.textContent, got: [...body.querySelectorAll(sel)].map(e => e.textContent), whole: b.dataset.bold ?? b.dataset.highlight ?? null };
}, [id, sel]);

for (const [name, btnId, sel] of [['B', 'qt-typo-bold-btn', 'b, strong'], ['H', 'qt-typo-highlight-btn', 'span.tb-hl']]) {
  test(`FE ${name} — 새 인용구 첫 편집 안에서 BBB 고르고 ${name} ⇒ BBB 만 · 블럭 전체 무변`, async ({ page }) => {
    const errs = await setup(page);
    const id = await addFreshQuote(page); expect(id).toBeTruthy();
    await firstEditTypeAndSelect(page, id, 'AAA BBB CCC', 4, 3);
    await probeClicks(page, btnId);
    await clickField(page, '#' + btnId);
    await expect.poll(() => fmtOf(page, id, sel).then(x => x.got.length), { timeout: 3000 }).toBeGreaterThan(0).catch(() => {});
    console.log(`[FE ${name} 진단]`, JSON.stringify(await probeRead(page, btnId)));
    expect(await fmtOf(page, id, sel), `★${name}: 고른 글자만`).toEqual({ text: 'AAA BBB CCC', got: ['BBB'], whole: null });
    await page.evaluate((id) => window.renderQuoteBlock(document.getElementById(id)), id);
    expect(await fmtOf(page, id, sel), `★${name}: 다시 그린 뒤에도`).toEqual({ text: 'AAA BBB CCC', got: ['BBB'], whole: null });
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
