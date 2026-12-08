/* ial-03-layer-leak.dom.spec.js — 0.9.13 188행 IAL-03 ① «떠 있는 상자가 .section-inner 흐름 줄 사이에 낀» 새는 길(태양 워커 261126).
 *   길 = 레이어 패널 끌기: 섹션 직속 떠 있는 줄(글 프레임 ss_ · 도형)을 흐름 줄 사이에 놓으면 drop 의 insertIntoSec 가
 *        «흐름 순서 바꾸기»로 .section-inner 에 넣었다(떠 있음·absolute 는 그대로) ⇒ gepsa 꼴(ss_ 가 흐름 줄 사이) · ⌘[ ⌘] 가 지나침.
 *   레이어 HTML5 끌기는 하네스에서 dragover rAF 가 안 선다 → 지시선을 세우고 실제 drop 핸들러를 합성 이벤트로 태운다(free-frame-grid-width-exits ⑤ 와 같은 꼴).
 *   L1 떠 있는 글을 흐름 줄 사이에 놓음 → 섹션 직속 그대로 · 떠 있음 · 화면 자리 그대로 · 흐름 순서 무변 · 떠 있는 것 중 맨 뒤 · ⌘] 가 먹음 · ⌘Z 한 번
 *   ★306: 토막 목록 = 위 줄이 DOM 뒤 ⇒ L1 흐름 사이 = 토막 맨 위(DOM 맨 뒤) · L2 맨 끝 = 토막 맨 아래(DOM 맨 앞)
 *   L2 맨 끝에 놓음 → 떠 있는 것 중 맨 아래 · L3 둘 골라(다중) 흐름 사이 → 둘 다 섹션 직속 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');
const raf = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); sec.id = 'sL'; window.applyZoom?.(100);
    const inner = sec.querySelector('.section-inner');
    const add = (fn, tag) => { const before = new Set(inner.children); window.deselectAll(); window.selectSection(sec); fn(); const u = [...inner.children].find((x) => !before.has(x)); u.dataset.probe = tag; return u; };
    add(() => window.addTextBlock('body'), 'A'); add(() => window.addTextBlock('body'), 'B');
    const t = add(() => window.addTextBlock('body'), 'T'); const s = add(() => window.addShapeBlock('rectangle'), 'S');
    const OF = window.OverlayFloat; [t, s].forEach((u, i) => { OF.enterFloat(u); const x = 60 + i * 200, y = 40 + i * 30; u.style.left = x + 'px'; u.style.top = y + 'px'; u.dataset.offsetX = x; u.dataset.offsetY = y; });
    window.deselectAll(); window.clearHistory?.(); window.buildLayerPanel();
  });
  await waitZoomSettled(page, 100);
  return errs;
}
/* 지시선을 «tag 줄 앞»(없으면 맨 끝)에 세우고 drop — 실제 핸들러 */
const layerDrop = (page, tags, beforeTag) => page.evaluate(([tags, beforeTag]) => {
  window.buildLayerPanel();
  const sec = document.getElementById('sL'), kids = sec._layerEl.querySelector('.layer-children');
  const unit = (tag) => sec.querySelector(`[data-probe="${tag}"]`);
  const rowOf = (tag) => [...kids.children].find((r) => r._dragTarget === unit(tag));
  const units = tags.map(unit);
  window.layerDragSrc = rowOf(tags[0]) || { _dragTarget: units[0] };
  window.layerMultiDragTargets = units.length > 1 ? units : null;
  const ind = document.createElement('div'); ind.className = 'layer-drop-indicator';
  if (beforeTag) kids.insertBefore(ind, rowOf(beforeTag)); else kids.appendChild(ind);
  kids.dispatchEvent(new Event('drop', { bubbles: true, cancelable: true }));
}, [tags, beforeTag]);
const st = (page) => page.evaluate(() => {
  const sec = document.getElementById('sL'), inner = sec.querySelector('.section-inner');
  return {
    flow: [...inner.querySelectorAll('[data-probe]')].map((x) => x.dataset.probe),
    floats: [...sec.children].map((x) => x.dataset.probe).filter(Boolean),
    ov: [...sec.querySelectorAll('[data-probe="T"], [data-probe="S"]')].map((x) => x.dataset.overlayBlock ?? null),
  };
});
const rectOf = (page, tag) => page.evaluate((tag) => { const r = document.querySelector(`#sL [data-probe="${tag}"]`).getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width)]; }, tag);

test('L1 떠 있는 줄을 흐름 줄 사이에 놓음 → 섹션 직속 · 떠 있음 · 화면 자리 그대로 · 흐름 무변 · ⌘] 먹음 · ⌘Z 한 번', async ({ page }) => {
  const errs = await scene(page);
  const s0 = await st(page);
  expect(s0, '[전제] 흐름 A B · 섹션 직속 T S').toEqual({ flow: ['A', 'B'], floats: ['T', 'S'], ov: ['true', 'true'] });
  // ★기대 바뀜(306 · 현빈 11505 Figma 레이어 꼴): 떠 있는 토막 목록 = 위 줄이 DOM 뒤 · 토막은 흐름 줄 «아래»에 그려진다 ⇒ 흐름 줄 사이에 놓음 = 토막 맨 위(DOM 맨 뒤) — 맨 아래였던 T 를 끈다
  const r0 = await rectOf(page, 'T');
  await layerDrop(page, ['T'], 'B'); await raf(page);
  const s1 = await st(page), r1 = await rectOf(page, 'T');
  console.log('[L1 실측]', JSON.stringify({ s1, r0, r1 }));
  expect(s1, '★T 는 흐름(.section-inner)에 안 들어감 · 섹션 직속 떠 있는 것 중 맨 위(DOM 맨 뒤 · S T) · 흐름 A B 무변').toEqual({ flow: ['A', 'B'], floats: ['S', 'T'], ov: ['true', 'true'] });
  expect(r1, '★화면 자리·폭 그대로').toEqual(r0);
  await page.evaluate(() => { window.deselectAll(); window.selectShapeBlock(document.querySelector('#sL [data-probe="S"] .shape-block') || document.querySelector('#sL [data-probe="S"]')); });
  await page.keyboard.press('Meta+BracketRight'); await raf(page);
  expect((await st(page)).floats, '★⌘] = 한 칸 앞으로(지나치지 않음)').toEqual(['T', 'S']);
  await page.evaluate(() => window.undo()); await raf(page);
  await page.evaluate(() => window.undo()); await raf(page);
  expect((await st(page)).floats, '★⌘Z 두 번 = ⌘] · 레이어 놓기 하나씩').toEqual(['T', 'S']);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('L2 떠 있는 줄을 맨 끝에 놓음 → 떠 있는 것 중 맨 아래(DOM 맨 앞) · 섹션 직속', async ({ page }) => {
  const errs = await scene(page);
  // ★기대 바뀜(306): 맨 끝(목록 맨 아래) = 토막 맨 아래(DOM 맨 앞) — 맨 위였던 S 를 끈다
  const r0 = await rectOf(page, 'S');
  await layerDrop(page, ['S'], null); await raf(page);
  expect(await st(page), '★S 맨 아래(DOM 맨 앞 · S T) · 흐름 무변').toEqual({ flow: ['A', 'B'], floats: ['S', 'T'], ov: ['true', 'true'] });
  expect(await rectOf(page, 'S'), '★화면 자리 그대로').toEqual(r0);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('L3 떠 있는 둘을 골라(다중) 흐름 줄 사이에 놓음 → 둘 다 섹션 직속 · 흐름 무변', async ({ page }) => {
  const errs = await scene(page);
  await layerDrop(page, ['T', 'S'], 'B'); await raf(page);
  const s = await st(page);
  expect([s.flow, s.floats.sort(), s.ov], '★둘 다 섹션 직속 떠 있음 · 흐름 A B').toEqual([['A', 'B'], ['S', 'T'], ['true', 'true']]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* L4 (225 곁 · 지디 덤) — 행에 혼자 든 블럭 X 를 띄운(또는 띄웠다 끈) 행 바로 위 머리글 H 에서 ⌘](한 칸 앞으로 = 흐름에서 한 칸 아래) 첫 번 → 화면상 바로 움직임(빈 행 지나감 0) */
const SVG = '<svg viewBox="0 0 24 24"><rect width="24" height="24" fill="currentColor"/></svg>';
for (const back of [false, true]) {
  test(`L4 행에 혼자 든 블럭을 띄운${back ? ' 뒤 끈' : ''} 행 옆 머리글 ⌘] 첫 번 = 화면상 바로 움직임`, async ({ page }) => {
    await page.setViewportSize({ width: 1500, height: 1100 });
    const errs = await bootApp(page);
    await page.evaluate(async ([svg, back]) => {
      const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
      const sec = await window.addSection(); sec.id = 'sK'; window.applyZoom?.(100);
      const inner = sec.querySelector('.section-inner');
      const add = (fn) => { const before = new Set(inner.children); window.deselectAll(); window.selectSection(sec); fn(); return [...inner.children].find((x) => !before.has(x)); };
      const h = add(() => window.addTextBlock('h1')); h.dataset.probe = 'H';
      const t = add(() => window.addTextBlock('body')); t.dataset.probe = 'T';
      const { row, block } = window.makeIconifyBlock('mdi:star', svg, 64); block.id = 'xX'; row.dataset.probe = 'R';
      inner.insertBefore(row, t);
      window.rebindAll?.();
      const OF = window.OverlayFloat; OF.enterFloat(OF.posElOf(block)); if (back) OF.exitFloat(OF.posElOf(block));
      window.deselectAll(); window.clearHistory?.();
    }, [SVG, back]);
    await waitZoomSettled(page, 100);
    const st = () => page.evaluate(() => { const h = document.querySelector('#sK [data-probe="H"]'); return { top: Math.round(h.getBoundingClientRect().top), order: [...document.querySelector('#sK .section-inner').children].map((x) => x.dataset.probe || (x.classList.contains('row') && !x.children.length ? 'EMPTY-ROW' : null)).filter(Boolean) }; });
    const s0 = await st();
    await page.evaluate(() => { const tb = document.querySelector('#sK [data-probe="H"] .text-block'); window.deselectAll(); window.selectBlock(tb.id); });
    await page.keyboard.press('Meta+BracketRight'); await raf(page);
    const s1 = await st();
    console.log(`[L4 ${back} 실측]`, JSON.stringify({ s0, s1 }));
    expect(s0.order.includes('EMPTY-ROW'), '[전제] 흐름에 빈 행 없음').toBe(false);
    expect(s1.top > s0.top, `★⌘] 첫 번에 H 가 화면상 아래로 ${s0.top} → ${s1.top}`).toBe(true);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
