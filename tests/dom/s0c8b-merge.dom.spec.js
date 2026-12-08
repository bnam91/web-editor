/* s0c8b-merge.dom.spec.js — S0 + C8b 합칠 때 지킴 둘(탑 · 지디 판정) · ⛔앱 손 0 · srv 안 돎(DOM 문 밖)
 *   M1 가로 줄 부모(S0-5: 세로 t·m·b 산 단추 · align-self 만) 안 블럭 — 가로 l 뒤 세로 t·m·b: x ±1 그대로 · 인라인 margin-left/right 무변(C8b margin 길 = 세로엔 안 탐) · 세로 자리만 바뀜
 *      가로 줄 부모 = 옛 저장본 꼴 .row[data-layout="flex"](row-select-layer-0914 · corners-regress 픽스처와 같은 꼴) 에 블럭 둘을 바로(좁은 iconify 64 + 높은 에셋 300)
 *   M2 overlay-float 정렬 누름 지킴 — 고른 것 없을 때 [data-float-align] 누름 · 고른 채 모르는 값(data-float-align="zz") 누름 = 아무 일 0(이력 칸 0 · 예외 0 · 캔버스 바이트 무변)
 *      양성대조(pos/합치는 손 한 번): overlay-float.js 정렬 누름 위임의 지킴 줄(고름 없음·모르는 값이면 return)을 걷은 사본으로 돌리면 M2 빨강이어야 함
 * 기다림 = 값·요소 조건 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function boot(page) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  page.on('pageerror', (e) => errs.push('pageerror ' + e.message));
  await page.evaluate(async () => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); sec.id = 'c8s'; window.deselectAll(); window.selectSection(sec);
  });
  return errs;
}
const vbtn = (page, k) => page.locator(`#panel-right .prop-section[data-sec="position"] [data-float-align-row^="flow"] [data-float-align="${k}"]`).first();

test('M1 S0+C8b 가로 줄 부모 — 가로 l 뒤 세로 t·m·b = x·인라인 margin 그대로 · 세로만 · align-self 만', async ({ page }) => {
  const errs = await boot(page);
  await page.evaluate(async () => {
    const sec = document.getElementById('c8s');
    await window.addIconifyBlock('', '', 64); const icn = [...sec.querySelectorAll('.icon-block')].pop(); icn.id = 'c8b';
    sec.querySelector('.section-inner').insertAdjacentHTML('beforeend', '<div class="row" id="c8row" data-layout="flex" style="display:flex;flex-direction:row;align-items:flex-start"><div class="asset-block" id="c8tall" data-align="center" data-overlay="false" style="height:300px;width:200px"><div class="asset-overlay"></div></div></div>');
    const row = document.getElementById('c8row'); const oldRow = icn.closest('.row'); row.insertBefore(icn, row.firstChild); if (oldRow && oldRow !== row && !oldRow.children.length) oldRow.remove();
    window.rebindAll?.(); window.buildLayerPanel?.(); window.deselectAll(); window.selectBlock('c8b'); window.clearHistory?.();
  });
  await page.locator('#panel-right .prop-section[data-sec="position"]').first().waitFor({ state: 'attached' });
  const st = () => page.evaluate(() => { const b = document.getElementById('c8b'), sec = b.closest('.section-block'), z = sec.getBoundingClientRect().width / sec.offsetWidth, r = b.getBoundingClientRect(), s = sec.getBoundingClientRect();
    return { x: Math.round((r.left - s.left) / z), y: Math.round((r.top - s.top) / z), ml: b.style.marginLeft, mr: b.style.marginRight, as: b.style.alignSelf, ov: !!b.closest('[data-overlay-block="true"]') }; });
  expect(await page.evaluate(() => document.getElementById('c8b').parentElement.id), '[전제] 블럭 부모 = 가로 줄').toBe('c8row');
  for (const k of ['t', 'm', 'b']) await expect(vbtn(page, k), `[전제] 가로 줄 부모 = 세로 ${k} 산 단추(S0-5)`).toBeEnabled();
  await vbtn(page, 'l').click();
  await expect.poll(() => st().then((s) => s.ov), { message: '[전제] 흐름 그대로' }).toBe(false);
  const s0 = await st();
  const ys = [];
  for (const k of ['t', 'm', 'b']) {
    await vbtn(page, k).click();
    await expect.poll(() => st().then((s) => s.as !== ''), { message: `[전제] 세로 ${k} = align-self 씀` }).toBe(true);
    const s1 = await st();
    expect(Math.abs(s1.x - s0.x), `★세로 ${k} = x 그대로(±1 · ${s0.x} → ${s1.x})`).toBeLessThanOrEqual(1);
    expect([s1.ml, s1.mr], `★세로 ${k} = 인라인 margin-left/right 무변(C8b margin 길 안 탐 · 지디)`).toEqual([s0.ml, s0.mr]);
    expect(s1.ov, `★세로 ${k} = IAL 끔`).toBe(false);
    ys.push(s1.y);
  }
  expect(ys[0] < ys[1] && ys[1] < ys[2], `★세로 t < m < b(세로 자리만 바뀜 · ${ys.join(' · ')})`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* M2 — 지킴 확인: 이력 칸(getHistoryTip) · 캔버스 바이트(getSerializedCanvas) · 예외(pageerror) */
const snap = (page) => page.evaluate(() => ({ tip: window.getHistoryTip(), canvas: window.getSerializedCanvas() }));
const fakeBtn = (page, val) => page.evaluate((val) => {   // 패널 정렬 줄 꼴(위임이 잡는 셀렉터) 안 단추 하나를 심고 누름
  document.getElementById('c8fake')?.remove();
  const p = document.getElementById('panel-right'); const w = document.createElement('div'); w.id = 'c8fake'; w.setAttribute('data-float-align-row', 'flow');
  w.innerHTML = `<button type="button" class="prop-align-btn" data-float-align="${val}">x</button>`; p.appendChild(w);
  w.querySelector('button').dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
  return true;
}, val);
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r)))));   // _flowToFloat 다시 그림 몇 틀(값 조건 없음 = 「아무 일 0」 판정이라 틀 넘김으로)

test('M2 S0+C8b 정렬 누름 지킴 — 고름 없음 · 모르는 값 = 아무 일 0(이력 · 예외 · 캔버스)', async ({ page }) => {
  const errs = await boot(page);
  await page.evaluate(async () => { const sec = document.getElementById('c8s'); await window.addStepBlock(); const b = [...sec.querySelectorAll('.step-block')].pop(); b.id = 'c8b'; window.deselectAll(); window.clearHistory?.(); });
  /* ① 고른 것 없음 */
  expect(await page.evaluate(() => document.querySelectorAll('#canvas .selected').length), '[전제] 고른 것 없음').toBe(0);
  const a0 = await snap(page);
  await fakeBtn(page, 'r'); await settle(page);
  const a1 = await snap(page);
  expect({ dPos: a1.tip.pos - a0.tip.pos, dLen: a1.tip.len - a0.tip.len, same: a1.canvas === a0.canvas }, '★고름 없음 = 이력 0 · 캔버스 무변').toEqual({ dPos: 0, dLen: 0, same: true });
  /* ② 고른 채 모르는 값 */
  await page.evaluate(() => { window.selectBlock('c8b'); window.clearHistory?.(); });
  await page.locator('#panel-right .prop-section[data-sec="position"]').first().waitFor({ state: 'attached' });
  const b0 = await snap(page);
  await fakeBtn(page, 'zz'); await settle(page);
  const b1 = await snap(page);
  expect({ dPos: b1.tip.pos - b0.tip.pos, dLen: b1.tip.len - b0.tip.len, ov: await page.evaluate(() => !!document.getElementById('c8b').closest('[data-overlay-block="true"]')) }, '★모르는 값 = 이력 0 · IAL 안 켬').toEqual({ dPos: 0, dLen: 0, ov: false });
  expect(b1.canvas === b0.canvas, '★모르는 값 = 캔버스 무변').toBe(true);
  await page.evaluate(() => document.getElementById('c8fake')?.remove());
  expect(errs, `★예외 0 ${errs.join(' | ')}`).toEqual([]);
});
