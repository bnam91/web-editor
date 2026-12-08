/* free-frame-takeout-text-width.dom.spec.js — 0.9.14 101 FREE-FRAME-TAKEOUT-TEXT-WIDTH-STUCK-01(지디 261128 승인 · 66행 리뷰 곁 발견)
 * 흐름 글 프레임(폭 100%)을 자유 프레임에 넣으면 내용 폭 px(103)로 맞춰지고(_clampTextFrameWidth · 현빈 2026-10-11 통일 · 의도), 흐름으로 다시 빼도 그 px 그대로 → 섹션 가운데에서 −208 어긋남.
 * 고친 꼴(block-drag.js _markFlowFill · restoreFlowFillWidth): 넣을 때만 표식 data-flow-fill(원래 폭·맞춘 폭) · 흐름으로 나오는 네 길에서 폭이 맞춘 그대로면 원래 폭 · 손으로 바꿨으면 그 폭 · 표식은 늘 지움.
 * W1 [양성] 넣고(캔버스) 레이어로 빼면 100% · 가운데 · 표식 0 · W1b 캔버스로 끌어내도 같음 · W2 [음성] 넣고 폭 손으로 바꾼 뒤 빼면 그 폭(표식만 지움)
 * W3 [음성] 처음부터 고정 폭이던 글 프레임 = 넣어도 표식 0 · 빼도 그 폭 · W4 ⌘Z 한 걸음 = 폭·표식 같이 돌아옴 · W5 저장·다시 열기 뒤 빼도 100%(표식 왕복)
 * W6 [지킴] 이미 자유 프레임에 있던 글 프레임(옛 문서) = 열기만으론 표식 0 · 저장본 바이트 그대로 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');

async function setup(page) {
  await page.setViewportSize({ width: 1600, height: 1300 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', `<div class="section-block" id="sA" data-section="1"><div class="section-hitzone"></div><div class="section-inner" id="inA">
      <div class="gap-block" id="g0" data-type="gap" style="height:40px"></div>
      <div class="frame-block" id="FF" style="width:600px;min-height:60px;background:#eef"><div class="gap-block" id="K1" data-type="gap" style="height:30px"></div><div class="gap-block" id="K2" data-type="gap" style="height:30px"></div></div>
      <div class="frame-block" id="EF" style="width:600px;height:60px;background:#efe"></div>
      <div class="frame-block" id="P" data-free-layout="true" style="width:860px;height:300px;position:relative;background:#fee">
        <div class="frame-block" id="C1" data-offset-x="40" data-offset-y="20" style="position:absolute;left:40px;top:20px;width:200px;height:100px;background:#abc"></div>
      </div>
      <div class="frame-block" id="P2" style="width:600px;background:#ffe"><div class="frame-block" id="Q" style="width:400px;min-height:40px;background:#eff"><div class="gap-block" id="Q1" data-type="gap" style="height:20px"></div></div></div>
      <div class="frame-block" id="G" data-group="true" data-free-layout="true" style="width:400px;height:120px;position:relative"><div class="frame-block" id="G1" style="position:absolute;left:0;top:0;width:100px;height:50px;background:#ccc"></div></div>
      <div class="gap-block" id="gEnd" data-type="gap" style="height:40px"></div></div></div>`);
    const sec = document.getElementById('sA');
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    window.addTextBlock('body', { content: '옮길 글' });
    const tb = [...sec.querySelectorAll('.text-block')].pop(); tb.id = 'T'; tb.closest('.frame-block[data-text-frame]').id = 'TF';
    window.addTextBlock('body', { content: '다른 글' });
    const tb2 = [...sec.querySelectorAll('.text-block')].pop(); tb2.closest('.frame-block[data-text-frame]').id = 'TF2';
    window.selectSection(sec); window.addStickerBlock?.({ count: '1', x: 100, y: 100 }); const st = sec.querySelector('.sticker-block'); if (st) st.id = 'STK';
    window.applyPageSettings();   // 손으로 꽂은 섹션에 앱 꼴(페이지 padX → section-inner 여백)을 입힌다 — 없으면 ⌘Z 복원이 입히는 여백만큼 L3 바이트가 다르다(탐침)
    window.rebindAll(); window.deselectAll(); window.buildLayerPanel(); window.clearHistory?.();
    document.querySelectorAll('#layer-panel-body .collapsed').forEach((el) => el.classList.remove('collapsed'));
  });
  /* ★FLAKY-FREE-FRAME-TAKEOUT-TEXT-WIDTH-01(수지맥 c81s · 탑) — 부팅 줌 전이(0.15s)가 덜 끝난 채 첫 캔버스 끌기 점을 재면(행렬 0.405~0.410 → 0.4)
     W2·W3·W4 = 놓는 점이 P 밖(canvas-wrap)이라 안 들어감 · W1b = 틀린 배율로 P 안 엉뚱한 자리에 들어가 다음 끌기 점의 임자가 P(못 빼냄) ⇒ 배율이 멎은 뒤 시작. 한도 올림 0 · 고정 대기 0 · 단언 손 0. */
  await waitZoomSettled(page, await page.evaluate(() => window.currentZoom));
  return errs;
}
/** 레이어 줄에 표식 — 끄는 줄(블럭) = _dragTarget 이 그것인 draggable · 프레임 머리 = 그룹이면 .layer-row-header · 빈 프레임이면 .layer-item 자체 */
const mark = (page) => page.evaluate(() => {
  const all = [...document.querySelectorAll('#layer-panel-body *')];
  const rowOf = (id) => all.find((el) => el._dragTarget?.id === id && el.getAttribute('draggable') === 'true') || all.find((el) => el._dragTarget?.id === id);
  const headOf = (id) => { const g = all.find((el) => el.classList.contains('layer-row-group') && el._dragTarget?.id === id); return g ? g.querySelector(':scope > .layer-row-header') : rowOf(id); };
  const set = (el, k) => { if (el) el.setAttribute('data-lt', k); };
  for (const id of ['TF', 'TF2', 'K1', 'K2', 'C1', 'g0', 'gEnd', 'Q1', 'STK']) set(rowOf(id), 'row-' + id);
  for (const id of ['FF', 'EF', 'P', 'P2', 'Q', 'G']) set(headOf(id), 'head-' + id);
  return [...document.querySelectorAll('[data-lt]')].map((e) => e.getAttribute('data-lt')).sort();
});
const L = (k) => `#layer-panel-body [data-lt="${k}"]`;
const mid = async (page, k) => { const b = await page.locator(L(k)).boundingBox(); return { x: Math.min(40, b.width / 2), y: b.height / 2 }; };
const where = (page, id) => page.evaluate((id) => { const e = document.getElementById(id); return { parent: e.parentElement.id || e.parentElement.className, idx: [...e.parentElement.children].indexOf(e), pos: e.style.position, left: e.style.left, top: e.style.top }; }, id);
const tip = (page) => page.evaluate(() => window.getHistoryTip());



const W = (page) => page.evaluate(() => { const t = document.getElementById('TF'); const s = document.getElementById('sA'); const r = t.getBoundingClientRect(), q = document.getElementById('inA').getBoundingClientRect();
  return { parent: t.parentElement.id, styleW: t.style.width, dsW: t.dataset.width ?? null, flow: t.dataset.flowFill ?? null, offW: t.offsetWidth, innerW: document.getElementById('inA').clientWidth, centreDx: Math.round((r.left + r.width / 2) - (q.left + q.width / 2)) }; });
const ctr = (page, id) => page.evaluate((id) => { const e = document.getElementById(id); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + Math.min(60, r.width / 2), r.top + r.height / 2]; }, id);
async function canvasDrag(page, from, to) { await page.mouse.move(from[0], from[1]); await page.mouse.down(); for (let i = 1; i <= 12; i++) { await page.mouse.move(from[0] + (to[0] - from[0]) * i / 12, from[1] + (to[1] - from[1]) * i / 12); await page.evaluate(() => new Promise((r) => requestAnimationFrame(r))); } await page.mouse.up(); }
async function putIn(page) {
  const a = await ctr(page, 'TF'); await page.mouse.click(a[0], a[1]); await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const to = await page.evaluate(() => { const r = document.getElementById('P').getBoundingClientRect(); return [r.left + r.width * 0.7, r.top + r.height * 0.7]; });
  await canvasDrag(page, await ctr(page, 'TF'), to); await expect.poll(async () => (await W(page)).parent, '[전제] 자유 프레임 P 안').toBe('P');
}
async function takeOutLayer(page) {
  await page.evaluate(() => { window.buildLayerPanel(); document.querySelectorAll('#layer-panel-body .collapsed').forEach((el) => el.classList.remove('collapsed')); });
  await mark(page); await page.locator(L('row-TF')).dragTo(page.locator(L('row-gEnd')), { targetPosition: { x: 20, y: 2 } });
  await expect.poll(async () => (await W(page)).parent, '[전제] 섹션 흐름으로 나옴').toBe('inA');
}
async function takeOutCanvas(page) {
  const a = await ctr(page, 'TF'); await page.mouse.click(a[0], a[1]); await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const to = await page.evaluate(() => { const r = document.getElementById('gEnd').getBoundingClientRect(); return [r.left + r.width / 2, r.top + 4]; });
  await canvasDrag(page, await ctr(page, 'TF'), to);
  await expect.poll(async () => (await W(page)).parent, '[전제] 섹션 흐름으로 나옴').toBe('inA');
}

for (const [k, out] of [['W1', takeOutLayer], ['W1b', takeOutCanvas]]) {
  test(`${k} [양성] 넣고 빼면(${k === 'W1' ? '레이어' : '캔버스'}) 100% · 가운데 · 표식 0`, async ({ page }) => {
    const errs = await setup(page);
    const w0 = await W(page);
    await putIn(page); const w1 = await W(page);
    expect(w1.styleW, `[전제] 넣으면 내용 폭 px(${w1.styleW})`).toMatch(/^\d+px$/);
    expect(w1.flow, '[전제] 넣을 때 표식').not.toBeNull();
    await out(page); const w2 = await W(page);
    expect([w2.styleW, w2.dsW, w2.flow], `★원래 폭 · 표식 지움 (넣기 전 ${JSON.stringify(w0)})`).toEqual([w0.styleW, w0.dsW, null]);
    expect(w2.offW, '★섹션 안쪽 폭 꽉').toBe(w0.offW);
    expect(Math.abs(w2.centreDx) <= 1, `★가운데(옛 −208) ${w2.centreDx}`).toBe(true);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

test('W2 [음성] 넣고 폭을 손으로 바꾼 뒤 빼면 그 폭 · 표식만 지움', async ({ page }) => {
  const errs = await setup(page);
  await putIn(page);
  await page.evaluate(() => { const t = document.getElementById('TF'); t.style.width = '250px'; t.dataset.width = '250'; });   // 손잡이·패널 W 칸이 쓰는 꼴(style.width + dataset.width)
  await takeOutLayer(page); const w = await W(page);
  expect([w.styleW, w.dsW, w.flow], '★손으로 바꾼 폭 그대로 · 표식 0').toEqual(['250px', '250', null]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('W3 [음성] 처음부터 고정 폭 = 넣어도 표식 0 · 빼도 그 폭', async ({ page }) => {
  const errs = await setup(page);
  await page.evaluate(() => { const t = document.getElementById('TF'); t.style.width = '300px'; t.dataset.width = '300'; });
  await putIn(page); const w1 = await W(page);
  expect([w1.styleW, w1.flow], '★고정 폭은 안 맞추고 표식 0').toEqual(['300px', null]);
  await takeOutLayer(page); const w2 = await W(page);
  expect([w2.styleW, w2.dsW, w2.flow], '★그 폭 그대로').toEqual(['300px', '300', null]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('W4 ⌘Z 한 걸음 = 폭·표식 같이 돌아옴', async ({ page }) => {
  const errs = await setup(page);
  await putIn(page); const w1 = await W(page);
  await takeOutLayer(page);
  await page.evaluate(() => window.undo());
  await expect.poll(async () => (await W(page)).parent, '★⌘Z 한 번 = P 안').toBe('P');
  const w = await W(page);
  expect([w.styleW, w.flow], '★맞춘 폭 · 표식 같이').toEqual([w1.styleW, w1.flow]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('W5 저장·다시 열기 뒤 빼도 100%(표식 저장 왕복)', async ({ page }) => {
  const errs = await setup(page);
  const w0 = await W(page);
  await putIn(page);
  const snap = await page.evaluate(() => window.serializeProject());
  expect(snap, '[전제] 저장본에 표식').toContain('data-flow-fill');
  await page.evaluate((d) => window.applyProjectData(d), JSON.parse(snap));
  await page.evaluate(() => { window.rebindAll?.(); window.applyZoom?.(100); });
  await expect.poll(async () => (await W(page)).parent, '[전제] 다시 열어도 P 안').toBe('P');
  await takeOutLayer(page); const w = await W(page);
  expect([w.styleW, w.dsW, w.flow], '★다시 연 뒤에도 원래 폭').toEqual([w0.styleW, w0.dsW, null]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('W6 [지킴] 이미 자유 프레임에 있던 글 프레임(옛 문서) = 열기만으론 표식 0 · 바이트 그대로', async ({ page }) => {
  const errs = await setup(page);
  await page.evaluate(() => { const t = document.getElementById('TF'), p = document.getElementById('P'); t.style.position = 'absolute'; t.style.left = '0px'; t.style.top = '140px'; t.style.width = '103px'; t.dataset.width = '103'; p.appendChild(t); });
  const s0 = await page.evaluate(() => window.serializeProject());
  await page.evaluate((d) => window.applyProjectData(d), JSON.parse(s0));
  await page.evaluate(() => { window.rebindAll?.(); window.buildLayerPanel?.(); });
  const s1 = await page.evaluate(() => window.serializeProject());
  expect(s1.includes('data-flow-fill'), '★열기만으론 표식 0').toBe(false);
  expect((await W(page)).flow).toBeNull();
  expect(errs, errs.join(' | ')).toEqual([]);
});
