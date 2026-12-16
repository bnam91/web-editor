/* rp-25-layer-multi-drag-free-frame-f4 — 갈래 F #25 LAYER-MULTI-DRAG-INTO-FREE-FRAME-01 빨(탑 261217 · 원문 대성 list --full «레이어 패널에서 여럿(⌘·⇧ 고름)을 끌어 «자유 프레임» 줄 사이에 놓으면 프레임 안 사이 선 대신 프레임 아래…» · 앱 0 · 바탕 train aece5f46a)
 *   점(LANE-GH-PREP): js/panels/layer-panel-items.js:899 _layerIntoSrc — layerMultiDragTargets > 1 이면 null(받기 거절) → 바깥 처리기로 빠짐
 *   장면 = free-frame-ordered-drop(300) 그대로 + 밖 흐름 글 둘 TF·TG · 손 = locator.dragTo(300 spec 실측: 잡고 끄는 손은 drop 안 쏨)
 *   R1 [빨] 레이어 줄 TF 누름 + TG ⌘누름(둘 고름) → TF 줄을 자유 프레임 P 의 B 줄 위 띠로 끌어 놓기 = TF·TG 둘 다 P 자식
 *   RC [대조] TF 하나만 고른 채 같은 놓기 = TF 가 P 자식(300 O4 꼴 · 지금 초) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function setup(page) {
  await page.setViewportSize({ width: 1600, height: 1300 });
  const errs = await bootApp(page);
  await page.evaluate(() => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const kid = (id, x, y, bg) => `<div class="frame-block" id="${id}" data-offset-x="${x}" data-offset-y="${y}" style="position:absolute;left:${x}px;top:${y}px;width:200px;height:150px;background:${bg}"></div>`;
    c.insertAdjacentHTML('beforeend', `<div class="section-block" id="sA" data-section="1"><div class="section-hitzone"></div><div class="section-inner" id="inA">
      <div class="gap-block" id="g0" data-type="gap" style="height:40px"></div>
      <div class="frame-block" id="P" data-free-layout="true" style="width:860px;height:320px;position:relative;background:#eee">${kid('A', 20, 20, '#0a0')}${kid('B', 120, 80, '#c00')}${kid('C', 220, 40, '#00c')}</div>
      <div class="gap-block" id="gEnd" data-type="gap" style="height:40px"></div></div></div>`);
    const sec = document.getElementById('sA');
    for (const [id, txt] of [['TF', '옮길 글 하나'], ['TG', '옮길 글 둘']]) { window.deselectAll(); window.selectSection(sec); window._activeFrame = null; window.addTextBlock('body', { content: txt }); const tb = [...sec.querySelectorAll('.text-block')].pop(); tb.closest('.frame-block[data-text-frame]').id = id; }
    window.applyPageSettings(); window.rebindAll(); window.deselectAll(); window.buildLayerPanel(); window.clearHistory?.();
    document.querySelectorAll('#layer-panel-body .collapsed').forEach((el) => el.classList.remove('collapsed'));
  });
  await mark(page);
  return errs;
}
const mark = (page) => page.evaluate(() => {
  const all = [...document.querySelectorAll('#layer-panel-body *')];
  const rowOf = (id) => all.find((el) => el._dragTarget?.id === id && el.getAttribute('draggable') === 'true') || all.find((el) => el._dragTarget?.id === id);
  document.querySelectorAll('[data-lt]').forEach((e) => e.removeAttribute('data-lt'));
  for (const id of ['A', 'B', 'C', 'D', 'TF', 'TG']) rowOf(id)?.setAttribute('data-lt', 'row-' + id);
});
const L = (k) => `#layer-panel-body [data-lt="${k}"]`;
const parents = (page) => page.evaluate(() => ({ TF: document.getElementById('TF')?.parentElement?.id || document.getElementById('TF')?.parentElement?.className?.split(' ')[0], TG: document.getElementById('TG')?.parentElement?.id || document.getElementById('TG')?.parentElement?.className?.split(' ')[0] }));
test('R1 [빨] #25 레이어 여럿(TF·TG) 고름 → 자유 프레임 P 의 B 줄 위 띠로 끌어 놓기 = 둘 다 P 자식', async ({ page }) => {
  const errs = await setup(page);
  await page.locator(L('row-TF')).click(); await raf(page);
  await page.keyboard.down('Meta'); await page.locator(L('row-TG')).click(); await page.keyboard.up('Meta'); await raf(page); await mark(page);
  const sel = await page.evaluate(() => ['TF', 'TG'].filter((i) => document.getElementById(i).classList.contains('selected') || document.getElementById(i).querySelector('.selected')));
  expect(sel, '[전제] 레이어 ⌘누름으로 TF·TG 둘 고름').toEqual(['TF', 'TG']);
  expect(await parents(page), '[전제] 처음 TF·TG = P 밖').not.toEqual({ TF: 'P', TG: 'P' });
  await page.locator(L('row-TF')).dragTo(page.locator(L('row-B')), { targetPosition: { x: 30, y: 2 } }); await raf(page);
  expect(await parents(page), '#25 여럿 끌어 자유 프레임 줄 사이 = 둘 다 P 안').toEqual({ TF: 'P', TG: 'P' });
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('RC [대조] TF 하나만 같은 놓기 = TF 가 P 자식(300 O4 꼴)', async ({ page }) => {
  const errs = await setup(page);
  await page.locator(L('row-TF')).dragTo(page.locator(L('row-B')), { targetPosition: { x: 30, y: 2 } }); await raf(page);
  expect((await parents(page)).TF, '[대조] 하나 끌기 = P 안').toBe('P');
  expect(errs, errs.join(' | ')).toEqual([]);
});
/* R2 [빨] (탑·typo 261217 · nit ① «섞인 고름» · 67f069ce8 이 연 새 길) 레이어 TF(P 밖 · 섹션) 누름 + C(P 안) ⌘누름 → TF 줄을 C 줄 위 띠(y:2 · R1 과 같은 띠 꼴)로 끌어 놓기
 *   길 = 끈 줄 TF 가 P 밖 → _bindLayerInto(R1 같은 길) · srcs = [TF, C] · 띠 기준 줄 = C(고른 것) → 지금 before null → P 레이어 맨 위로 튐
 *   기대(지디 판 ⓐ 261217 · #25·#359) = 다중 끌기는 고른 것끼리 «원래 레이어 차례»(패널 위→아래 펼친 차례 · 끈 줄 특별 대우 0) → C 가 TF 위 → P 레이어 = C,TF,B,A
 *   (첫 판 기대 TF,C,B,A = typo «TF 위 C» → 지디 판으로 갈음) · 처음 = 위 장면 그대로(P DOM A,B,C · 레이어 C,B,A)
 *   (첫 손 세 판 = P 안 줄끼리 끌기 → «레이어 차례 바꾸기» 처리기라 이 길 못 탐 · 탐침 t25-r2-probe-f4.log) */
const pRows = (page) => page.evaluate(() => { const P = document.getElementById('P'); const all = [...document.querySelectorAll('#layer-panel-body *')].filter((el) => el.getAttribute('draggable') === 'true' && el._dragTarget && el._dragTarget.parentElement === P && el.offsetParent);
  return [...new Map(all.map((el) => [el._dragTarget.id, el.getBoundingClientRect().top])).entries()].sort((a, b) => a[1] - b[1]).map(([id]) => id); });
const expand = (page) => page.evaluate(() => { window.buildLayerPanel?.(); document.querySelectorAll('#layer-panel-body .collapsed').forEach((el) => el.classList.remove('collapsed')); });
test('R2 [빨] #25 섞인 고름(TF 밖 + C 안) → TF 를 C 줄 위 띠로 = TF·C 가 C 자리 · 원래 레이어 차례(레이어 C,TF,B,A)', async ({ page }) => {
  const errs = await setup(page);
  const before = await pRows(page);
  expect(before, '[전제] P 레이어 줄 = C,B,A(자유 = 뒤집힌 목록)').toEqual(['C', 'B', 'A']);
  await page.locator(L('row-TF')).click(); await raf(page);
  await page.keyboard.down('Meta'); await page.locator(L('row-C')).click(); await page.keyboard.up('Meta'); await raf(page); await mark(page);
  const sel = await page.evaluate(() => ['TF', 'C'].filter((i) => document.getElementById(i).classList.contains('selected') || document.getElementById(i).querySelector('.selected')));
  expect(sel, '[전제] 레이어 누름 + ⌘누름으로 TF·C 둘 고름').toEqual(['TF', 'C']);
  expect(await page.evaluate(() => { const t = (k) => document.querySelector(`#layer-panel-body [data-lt="${k}"]`).getBoundingClientRect().top; return t('row-C') < t('row-TF'); }), '[전제] 원래 레이어 차례(패널 위→아래) = C 가 TF 위').toBe(true);
  const lbl = page.evaluate(() => { window.__lbl = []; const o = window.pushHistory; window.pushHistory = function (l) { window.__lbl.push(String(l)); return o.apply(this, arguments); }; }); await lbl;
  await page.locator(L('row-TF')).dragTo(page.locator(L('row-C')), { targetPosition: { x: 30, y: 2 } }); await raf(page);
  const dom = await page.evaluate(() => [...document.getElementById('P').children].map((e) => e.id).join(',')), hist = await page.evaluate(() => window.__lbl.join('|'));
  await expand(page); await raf(page); await mark(page);
  const after = await pRows(page);
  expect(await page.evaluate(() => document.getElementById('TF')?.parentElement?.id), `[전제] TF 가 P 안으로 들어감(이력 «${hist}»)`).toBe('P');
  expect(after, `#25 R2 섞인 고름 C 줄 위 = TF·C 가 C 자리(처음 ${before.join(',')} → 지금 ${after.join(',')} · DOM ${dom} · 이력 «${hist}» · 기대 C,TF,B,A = 원래 레이어 차례 C 위 TF)`).toEqual(['C', 'TF', 'B', 'A']);
  expect(errs, errs.join(' | ')).toEqual([]);
});
/* R2b [빨] (탑 261217 · R2 가 «맨 위로 튐» 을 못 가름 → 기준 = 가운데 줄 B) 레이어 TF(P 밖) 누름 + B(P 안) ⌘누름 → TF 줄을 B 줄 위 띠(y:2)로 끌어 놓기
 *   기대(지디 판 ⓐ) = B 가 있던 높이 · 고른 것끼리 원래 레이어 차례(B 가 TF 위) → P 레이어 C,B,TF,A (첫 판 기대 C,TF,B,A = 끈 줄 먼저 → 갈음)
 *   ★첫 실측(67f069ce8 인텔 ×1) = C,B,TF,A(DOM A,TF,B,C) — 맨 위로 튐 아님 · 높이는 맞고 TF·B 서로 차례가 뒤집힘(R2 C,TF,B,A 도 같은 뒤집힘) */
test('R2b [빨] #25 섞인 고름(TF 밖 + B 안) → TF 를 B 줄 위 띠로 = B 높이 · 원래 레이어 차례(레이어 C,B,TF,A)', async ({ page }) => {
  const errs = await setup(page);
  const before = await pRows(page);
  expect(before, '[전제] P 레이어 줄 = C,B,A(자유 = 뒤집힌 목록)').toEqual(['C', 'B', 'A']);
  await page.locator(L('row-TF')).click(); await raf(page);
  await page.keyboard.down('Meta'); await page.locator(L('row-B')).click(); await page.keyboard.up('Meta'); await raf(page); await mark(page);
  const sel = await page.evaluate(() => ['TF', 'B'].filter((i) => document.getElementById(i).classList.contains('selected') || document.getElementById(i).querySelector('.selected')));
  expect(sel, '[전제] 레이어 누름 + ⌘누름으로 TF·B 둘 고름').toEqual(['TF', 'B']);
  expect(await page.evaluate(() => { const t = (k) => document.querySelector(`#layer-panel-body [data-lt="${k}"]`).getBoundingClientRect().top; return t('row-B') < t('row-TF'); }), '[전제] 원래 레이어 차례(패널 위→아래) = B 가 TF 위').toBe(true);
  await page.evaluate(() => { window.__lbl = []; const o = window.pushHistory; window.pushHistory = function (l) { window.__lbl.push(String(l)); return o.apply(this, arguments); }; });
  await page.locator(L('row-TF')).dragTo(page.locator(L('row-B')), { targetPosition: { x: 30, y: 2 } }); await raf(page);
  const dom = await page.evaluate(() => [...document.getElementById('P').children].map((e) => e.id).join(',')), hist = await page.evaluate(() => window.__lbl.join('|'));
  await expand(page); await raf(page); await mark(page);
  const after = await pRows(page);
  expect(await page.evaluate(() => document.getElementById('TF')?.parentElement?.id), `[전제] TF 가 P 안으로 들어감(이력 «${hist}»)`).toBe('P');
  expect(after, `#25 R2b 섞인 고름 B 줄 위 = B 높이에 TF 위 B(처음 ${before.join(',')} → 지금 ${after.join(',')} · DOM ${dom} · 이력 «${hist}» · 기대 C,B,TF,A = 원래 레이어 차례 B 위 TF)`).toEqual(['C', 'B', 'TF', 'A']);
  expect(errs, errs.join(' | ')).toEqual([]);
});
/* R3 [빨?] (지디 판 ⓐ 261217 · #25·#359 덧 · 탑) 같은 부모 셋 고름 → 가운데 끌기 = 고른 것끼리 원래 레이어 차례
 *   장면 = setup + P 넷째 자식 D(DOM A,B,C,D → 레이어 D,C,B,A) · A·B·C 고름(A 누름 · B·C ⌘누름) → B 줄을 D 줄 위 띠로 끌어 놓기
 *   기대 = 고른 셋이 원래 레이어 차례(C,B,A) 그대로 D 위로 → P 레이어 C,B,A,D (끈 줄 B 먼저 = B,C,A,D 아님 · B 하나만 = B,D,C,A 아님) */
test('R3 [빨?] #25·#359 같은 부모 A·B·C 고름 → B 를 D 줄 위로 끌기 = 원래 레이어 차례(레이어 C,B,A,D)', async ({ page }) => {
  const errs = await setup(page);
  await page.evaluate(() => { const P = document.getElementById('P'); P.insertAdjacentHTML('beforeend', '<div class="frame-block" id="D" data-offset-x="320" data-offset-y="60" style="position:absolute;left:320px;top:60px;width:200px;height:150px;background:#c0c"></div>'); window.rebindAll(); window.deselectAll(); window.clearHistory?.(); });
  await expand(page); await raf(page); await mark(page);
  const before = await pRows(page);
  expect(before, '[전제] P 레이어 줄 = D,C,B,A').toEqual(['D', 'C', 'B', 'A']);
  await page.locator(L('row-A')).click(); await raf(page);
  await page.keyboard.down('Meta'); await page.locator(L('row-B')).click(); await page.locator(L('row-C')).click(); await page.keyboard.up('Meta'); await raf(page); await mark(page);
  const sel = await page.evaluate(() => ['A', 'B', 'C', 'D'].filter((i) => document.getElementById(i).classList.contains('selected')));
  expect(sel, '[전제] 레이어 ⌘누름으로 A·B·C 셋 고름(D 안 고름)').toEqual(['A', 'B', 'C']);
  await page.evaluate(() => { window.__lbl = []; const o = window.pushHistory; window.pushHistory = function (l) { window.__lbl.push(String(l)); return o.apply(this, arguments); }; });
  await page.locator(L('row-B')).dragTo(page.locator(L('row-D')), { targetPosition: { x: 30, y: 2 } }); await raf(page);
  const dom = await page.evaluate(() => [...document.getElementById('P').children].map((e) => e.id).join(',')), hist = await page.evaluate(() => window.__lbl.join('|'));
  await expand(page); await raf(page); await mark(page);
  const after = await pRows(page);
  expect(await page.evaluate(() => ['A', 'B', 'C', 'D'].map((i) => document.getElementById(i)?.parentElement?.id)), '[전제] A·B·C·D 그대로 P 자식').toEqual(['P', 'P', 'P', 'P']);
  expect(after, `#25·#359 R3 같은 부모 셋 B 끌어 D 위 = 원래 레이어 차례(처음 ${before.join(',')} → 지금 ${after.join(',')} · DOM ${dom} · 이력 «${hist}» · 기대 C,B,A,D)`).toEqual(['C', 'B', 'A', 'D']);
  expect(errs, errs.join(' | ')).toEqual([]);
});
