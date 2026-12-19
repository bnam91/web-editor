/* rp-309-frame-mode-label-f4 — #309 T6-15717-06 프레임 Mode 칩(#ss-layout-mode) 글 «Free / Stack» → «Freeform / Stack»(탑 261216 · 앱 0 · 바탕 train 200ed8b5e · 고칠 손 typo)
 *   R1 [빨] 칩 보이는 글 = Freeform · Stack · 칩마다 title·aria(있으면) = 같은 말로 시작(옛 «Free —» 0)
 *   G1 [지킴] 값 무변 — 칩 진짜 누름 = 저장 키 data-free-layout 'true'(Freeform) ↔ 'true' 아님(Stack) 그대로 · 누른 뒤 칩 글도 R1 꼴로 다시 그림
 *   ⛔버즈 프레임 흐린 칩(prop-frame.js:659 «Free») = 이 파일 밖(보통 프레임만) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { showComp, rpTab } = require('./_comp-tab.js');
const f2 = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const id = await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const b = new Set(document.querySelectorAll('#canvas .frame-block')); window.addFrameBlock(); const fr = [...document.querySelectorAll('#canvas .frame-block')].find((e) => !b.has(e) && !e.dataset.textFrame); fr.id = 'mF';
    window.deselectAll(); window.selectBlock?.('mF'); window.showFrameProperties?.(fr); return fr.id; });
  await f2(page);
  return errs;
}
const chips = (page) => page.evaluate(() => [...document.querySelectorAll('#panel-right #ss-layout-mode button')].map((b) => ({ text: b.textContent.trim(), title: b.getAttribute('title'), aria: b.getAttribute('aria-label') })));
const word = (c) => ({ text: c.text, title: !!c.title && (c.title === c.text || c.title.startsWith(c.text + ' ')), aria: c.aria == null || c.aria === c.text || c.aria.startsWith(c.text + ' ') });
const WANT = [{ text: 'Freeform', title: true, aria: true }, { text: 'Stack', title: true, aria: true }];
const free = (page) => page.evaluate(() => document.getElementById('mF').dataset.freeLayout === 'true');
test('R1 [빨] #309 프레임 Mode 칩 = Freeform · Stack · title·aria 같은 말', async ({ page }) => {
  const errs = await scene(page);
  await showComp(page, '#ss-layout-mode', { what: 'Mode 칩(kind · Component)' });
  const c = await chips(page);
  expect(c.length, `[전제] 칩 둘(${JSON.stringify(c)})`).toBe(2);
  expect(c.map(word), `#309 R1 칩 글·title·aria(지금 ${JSON.stringify(c)})`).toEqual(WANT);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('G1 [지킴] #309 칩 누름 = 저장 값 free/stack 그대로(data-free-layout)', async ({ page }) => {
  const errs = await scene(page);
  const f0 = await free(page);
  const flip = async (btnId) => { await (await showComp(page, btnId, { what: `Mode 칩 ${btnId}` })).click(); await f2(page); await rpTab(page, 'design'); };
  await flip(f0 ? '#ss-to-stack-btn' : '#ss-to-free-btn'); const f1 = await free(page);
  await flip(f1 ? '#ss-to-stack-btn' : '#ss-to-free-btn'); const f2v = await free(page);
  expect({ f0, f1, f2: f2v }, '#309 G1 두 번 누름 = 값 뒤집혔다 돌아옴(키 data-free-layout · 값 true/아님)').toEqual({ f0, f1: !f0, f2: f0 });
  expect(errs, errs.join(' | ')).toEqual([]);
});
