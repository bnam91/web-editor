/* layer-drop-into-frame.dom.spec.js — 66행 LAYER-PANEL-DROP-INTO-FRAME-01(지디 261125 GO)
 * 레이어 패널에서 블럭 줄을 프레임 줄 위로 끌어 «자식으로 넣기» · 밖으로 «빼기». 옛: 레이어 drop = 섹션 단위뿐(프레임 자식 칸에 놓아도 섹션으로 빠짐).
 * 규칙(지디 판단): 캔버스 끌어 넣기와 «같은 결과»(같은 받기 몸 block-drag.js _acceptDrop) — 흐름 프레임 = 놓은 순서 자리 ·
 *   자유 프레임 = 들어온 것만 기존 자식 바닥+16 · 가로 가운데 · ⌘Z 한 단계 · 프레임만(그룹 줄 = 표시선 없음) · 다중 = 거절
 * 진짜 HTML5 끌기(locator.dragTo — 선례 frame-abs-coords-layer-drop) */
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
  /* L8A-BATCH-ORDER-FLAKY-01 — 부팅 줌 맞춤은 #canvas-scaler transform 전이(.15s · editor-canvas.css:322)라 같은 worker 둘째 page 부터(빠른 부팅) 전이 도중에 좌표를 잰다
     (지혜맥 L8a 파일 통째 10/10 · 묶음 1 · L3c 1 = P 를 빗나감). 하네스 자 waitZoomSettled(배율 = 목표 · 전이 0 · 두 번 같음)로 끝을 맞춤 — 기다림 고리·고정 대기 0 · 새 자 0 */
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

test('L1 흐름 프레임 자식 칸(K2 줄 위쪽)에 글 줄 놓기 = FF 안 K2 앞', async ({ page }) => {
  const errs = await setup(page); await mark(page);
  await page.locator(L('row-TF')).dragTo(page.locator(L('row-K2')), { targetPosition: { x: 30, y: 2 } });
  await expect.poll(async () => (await where(page, 'TF')).parent, '★FF 안으로').toBe('FF');
  expect(await page.evaluate(() => [...document.getElementById('FF').children].map((e) => e.id))).toEqual(['K1', 'TF', 'K2']);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('L1h 흐름 프레임 머리 줄 가운데 = FF 맨 끝 · L1e 빈 프레임 머리 줄 가운데 = EF 안', async ({ page }) => {
  await setup(page); await mark(page);
  await page.locator(L('row-TF')).dragTo(page.locator(L('head-FF')), { targetPosition: await mid(page, 'head-FF') });
  await expect.poll(async () => (await where(page, 'TF')).parent).toBe('FF');
  expect(await page.evaluate(() => [...document.getElementById('FF').children].map((e) => e.id))).toEqual(['K1', 'K2', 'TF']);
  await mark(page);
  await page.locator(L('row-TF2')).dragTo(page.locator(L('head-EF')), { targetPosition: await mid(page, 'head-EF') });
  await expect.poll(async () => (await where(page, 'TF2')).parent, '★빈 프레임 EF 안으로').toBe('EF');
});

test('L1c 접힌 프레임 줄 머리 가운데 = 그 프레임 맨 끝', async ({ page }) => {
  await setup(page); await mark(page);
  await page.evaluate(() => { const h = document.querySelector('#layer-panel-body [data-lt="head-FF"]'); h.closest('.layer-row-group').classList.add('collapsed'); });
  await page.locator(L('row-TF')).dragTo(page.locator(L('head-FF')), { targetPosition: await mid(page, 'head-FF') });
  await expect.poll(async () => (await where(page, 'TF')).parent, '★접힌 FF 안으로').toBe('FF');
  expect(await page.evaluate(() => document.getElementById('FF').lastElementChild.id)).toBe('TF');
});

test('L2 자유 프레임 머리 가운데 = absolute · 기존 바닥(20+100)+16 · 가로 가운데(캔버스 끌어 넣기와 같은 규칙)', async ({ page }) => {
  await setup(page); await mark(page);
  await page.locator(L('row-TF')).dragTo(page.locator(L('head-P')), { targetPosition: await mid(page, 'head-P') });
  await expect.poll(async () => (await where(page, 'TF')).parent).toBe('P');
  const w = await where(page, 'TF');
  const c = await page.evaluate(() => { const p = document.getElementById('P').getBoundingClientRect(), t = document.getElementById('TF').getBoundingClientRect(); return Math.round((t.left + t.width / 2) - (p.left + p.width / 2)); });
  expect([w.pos, w.top, Math.abs(c) <= 2], `★자유 프레임 규칙(가운데 차 ${c})`).toEqual(['absolute', '136px', true]);
  expect(await where(page, 'C1'), '[지킴] 기존 자식 C1 무변').toMatchObject({ parent: 'P', left: '40px', top: '20px' });
});

test('L3 [데이터] 저장본에 새 부모 · ⌘Z 한 번 = 원래 부모·자리 · 저장본 바이트 같음', async ({ page }) => {
  await setup(page); await mark(page);
  const before = await page.evaluate(() => window.serializeProject());
  const w0 = await where(page, 'TF'); const t0 = await tip(page);
  await page.locator(L('row-TF')).dragTo(page.locator(L('head-FF')), { targetPosition: await mid(page, 'head-FF') });
  await expect.poll(async () => (await where(page, 'TF')).parent).toBe('FF');
  const saved = await page.evaluate(() => { const p = JSON.parse(window.serializeProject()); const d = new DOMParser().parseFromString(p.pages.find((x) => x.canvas.includes('id="TF"')).canvas, 'text/html'); return d.getElementById('TF')?.parentElement?.id; });
  expect(saved, '★저장본에서 TF 부모 = FF').toBe('FF');
  expect((await tip(page)).pos - t0.pos, '★기록 하나(넣은 뒤 push-after · 넣기 전은 꼭대기와 같아 게이트가 버림)').toBe(1);
  await page.evaluate(() => document.activeElement?.blur());
  await page.keyboard.press('Meta+z');
  await expect.poll(async () => (await where(page, 'TF')).parent, '★⌘Z 한 번 = 원래 부모').toBe(w0.parent);
  expect((await where(page, 'TF')).idx).toBe(w0.idx);
  expect(await page.evaluate(() => window.serializeProject()), '★저장본 바이트 = 넣기 전').toBe(before);
});

/* 실앱(efcaa3017 · 43.8.6)에서 잡음: 넣기 몸은 push-before 라 «넣은 뒤» 상태가 기록에 없다 → 다음 레이어 빼기(push-after)가 제 뒤 상태만 찍어
   ⌘Z 한 번이 넣기·빼기 둘을 한꺼번에 되돌렸다(가운데 «P 안» 단계 사라짐). */
test('L3b ⌘Z 단계 — 넣기 → 빼기 → ⌘Z = P 안 · 다시 ⌘Z = 원래 자리', async ({ page }) => {
  await setup(page); await mark(page);
  const w0 = await where(page, 'TF');
  await page.locator(L('row-TF')).dragTo(page.locator(L('head-P')), { targetPosition: await mid(page, 'head-P') });
  await expect.poll(async () => (await where(page, 'TF')).parent).toBe('P');
  await page.evaluate(() => document.querySelectorAll('#layer-panel-body .collapsed').forEach((el) => el.classList.remove('collapsed')));   // 다시 그린 패널은 접혀 있다
  await mark(page);
  await page.locator(L('row-TF')).dragTo(page.locator(L('row-gEnd')), { targetPosition: { x: 20, y: 2 } });
  await expect.poll(async () => (await where(page, 'TF')).parent, '[전제] 빼기').toBe('inA');
  await page.evaluate(() => document.activeElement?.blur());
  await page.keyboard.press('Meta+z');
  await expect.poll(async () => (await where(page, 'TF')).parent, '★⌘Z 한 번 = 빼기만 되돌림(P 안)').toBe('P');
  await page.keyboard.press('Meta+z');
  await expect.poll(async () => (await where(page, 'TF')).parent, '★⌘Z 두 번 = 넣기 전').toBe(w0.parent);
  expect((await where(page, 'TF')).idx).toBe(w0.idx);
});

/* 리뷰 ❸: 캔버스 넣기도 push-before 뿐이라 «캔버스로 넣고 → 다음 동작 → ⌘Z 한 번»이 둘을 되돌렸다(L3b 꼴이 캔버스에 남음) */
test('L3c 캔버스로 넣기 → 레이어 빼기 → ⌘Z = P 안(두 길 같은 기록)', async ({ page }) => {
  await setup(page);
  const ctr = (id) => page.evaluate((id) => { const e = document.getElementById(id); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + Math.min(60, r.width / 2), r.top + r.height / 2]; }, id);
  const a = await ctr('TF'); await page.mouse.click(a[0], a[1]); await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const from = await ctr('TF'); const to = await page.evaluate(() => { const r = document.getElementById('P').getBoundingClientRect(); return [r.left + r.width * 0.7, r.top + r.height * 0.7]; });
  await page.mouse.move(from[0], from[1]); await page.mouse.down();
  for (let i = 1; i <= 12; i++) { await page.mouse.move(from[0] + (to[0] - from[0]) * i / 12, from[1] + (to[1] - from[1]) * i / 12); await page.evaluate(() => new Promise((r) => requestAnimationFrame(r))); }
  await page.mouse.up();
  await expect.poll(async () => (await where(page, 'TF')).parent, '[전제] 캔버스로 P 안').toBe('P');
  await page.evaluate(() => { window.buildLayerPanel(); document.querySelectorAll('#layer-panel-body .collapsed').forEach((el) => el.classList.remove('collapsed')); });
  await mark(page);
  await page.locator(L('row-TF')).dragTo(page.locator(L('row-gEnd')), { targetPosition: { x: 20, y: 2 } });
  await expect.poll(async () => (await where(page, 'TF')).parent, '[전제] 빼기').toBe('inA');
  await page.evaluate(() => document.activeElement?.blur());
  await page.keyboard.press('Meta+z');
  await expect.poll(async () => (await where(page, 'TF')).parent, '★⌘Z 한 번 = 빼기만 되돌림(P 안)').toBe('P');
});

/* 리뷰 ❶: 자유 프레임 자식(absolute · left/top · data-offset)을 흐름 프레임에 넣으면 좌표가 남아 형제 위 겹침 — 캔버스 _moveFrameIntoFlow 와 같은 넷을 걷는다 */
test('L7 자유 → 흐름: C1 을 FF 머리 가운데 = 좌표 넷 걷힘 · 저장본 좌표 키 0', async ({ page }) => {
  await setup(page); await mark(page);
  await page.locator(L('row-C1')).dragTo(page.locator(L('head-FF')), { targetPosition: await mid(page, 'head-FF') });
  await expect.poll(async () => (await where(page, 'C1')).parent).toBe('FF');
  expect(await where(page, 'C1'), '★라이브 좌표 걷힘').toMatchObject({ pos: '', left: '', top: '' });
  const saved = await page.evaluate(() => { const p = JSON.parse(window.serializeProject()); const d = new DOMParser().parseFromString(p.pages[0].canvas, 'text/html'); const e = d.getElementById('C1'); return { parent: e.parentElement.id, style: e.getAttribute('style'), ox: e.dataset.offsetX ?? null, oy: e.dataset.offsetY ?? null }; });
  expect(saved.parent).toBe('FF');
  expect([/position|left:|top:/.test(saved.style || ''), saved.ox, saved.oy], '★저장본 좌표 키 0').toEqual([false, null, null]);
});

/* 리뷰 ❷: 자유 프레임 «자식 칸» 위에 놓아도 순서 자리가 아니라 «안에 넣기»(바닥+16) */
test('L2b 자유 프레임 자식 칸(C1 줄 위)에 놓기 = P 안 · 바닥+16 · ★보이는 C1 위 = DOM C1 뒤(306)', async ({ page }) => {
  await setup(page); await mark(page);
  await page.locator(L('row-TF')).dragTo(page.locator(L('row-C1')), { targetPosition: { x: 30, y: 2 } });
  await expect.poll(async () => (await where(page, 'TF')).parent).toBe('P');
  expect((await where(page, 'TF')).top).toBe('136px');
  // ★기대 바뀜(300 · 현빈 11505 Figma 레이어 꼴 · 지디 (가)): 자유 프레임 자식 칸도 줄 사이 선 = 그 자리 차례(옛 «순서 무시» = 맨 끝) · 자리 셈(바닥+16)은 66 그대로
  // ★기대 바뀜(306): 자유 층 목록 = 위 줄이 DOM 뒤 ⇒ C1 줄 위 띠 = 보이는 C1 위 = DOM C1 «뒤»
  expect(await page.evaluate(() => [...document.getElementById('P').children].map((e) => e.id).filter(Boolean))).toEqual(['C1', 'TF']);
});

/* 내보내기는 흐름 프레임을 펴고(노드 없음) 자유 프레임만 frame 노드로 낸다(export-figma-json.js _section · 실측 탐침) ⇒ 계층은 자유 프레임 P 로 잰다 */
test('L4 Figma JSON 계층 — 자유 프레임 P 노드 아래 T · 넣기 전엔 없음', async ({ page }) => {
  await setup(page); await mark(page);
  const pNode = () => page.evaluate(() => { const j = window.buildFigmaExportJSON(); let n = null; (function walk(o) { if (!o || typeof o !== 'object' || n) return; if (o.id === 'P' && o.type === 'frame') { n = o; return; } for (const v of Object.values(o)) walk(v); })(j);
    return { p: !!n, hasT: !!n && JSON.stringify(n).includes('"id":"T"') }; });
  expect(await pNode(), '[전제] 넣기 전 P 아래 T 없음').toEqual({ p: true, hasT: false });
  await page.locator(L('row-TF')).dragTo(page.locator(L('head-P')), { targetPosition: await mid(page, 'head-P') });
  await expect.poll(async () => (await where(page, 'TF')).parent).toBe('P');
  expect(await pNode(), '★Figma P 노드 아래 T').toEqual({ p: true, hasT: true });
});

/* 거절 = «그 프레임 안으로 안 들어감»(리뷰 ❷: 거절 소스는 막지 않고 옛 섹션 처리기로 내려간다 — 옛과 같은 순서 바꾸기) ⇒ 대상 프레임 속 무변 · 소스가 그 안에 없음 · «안으로» 표시 0 */
for (const [k, src, dst, tgt, srcId, why] of [
  ['L5a', 'head-FF', 'row-K1', 'FF', 'FF', '자기 자신 안으로(FF 를 FF 자식 칸 K1 줄 위에)'],
  ['L5b', 'head-P2', 'head-Q', 'Q', 'P2', '자기 자손 프레임 안으로'],
  ['L5d', 'row-STK', 'head-FF', 'FF', 'STK', '스티커(dataset.x/y 정본) — acceptIntoFrame 닿기 전 거절'],
  ['L5g', 'row-gEnd', 'head-FF', 'FF', 'gEnd', '섹션 끝 여백(마지막 gap) — 섹션 끝 자리를 잃는다'],
]) {
  test(`${k} 거절 — ${why} = 대상 프레임 무변`, async ({ page }) => {
    await setup(page); const marks = await mark(page);
    expect(marks, `[전제] ${src}·${dst} 줄이 있다`).toEqual(expect.arrayContaining([src, dst]));
    const snap = () => page.evaluate((t) => document.getElementById(t).innerHTML.replace(/ class="[^"]*"/g, ''), tgt);
    const b = await snap();
    await page.locator(L(src)).dragTo(page.locator(L(dst)), { targetPosition: await mid(page, dst) });
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    expect(await snap(), `★${k} ${tgt} 속 무변`).toBe(b);
    expect(await page.evaluate(([t, s]) => document.getElementById(t).contains(document.getElementById(s)) && t !== s, [tgt, srcId]), `★${k} 안에 없음`).toBe(false);
    expect(await page.evaluate(() => document.querySelectorAll('#layer-panel-body .layer-drop-indicator, #layer-panel-body .layer-drop-into').length), '표시 남음 0').toBe(0);
  });
}

/* 글자 프레임 줄엔 «넣기» 처리기가 없다 — 놓으면 옛 섹션 순서 바꾸기 그대로. 그래서 «안으로 안 들어감»만 본다.
   ★기대 바뀜(174행 LAYER-GROUP-ROW-DROP-NO-INTO-01 · 지디 261128): 옛 L5c «그룹 줄 = 넣기 없음»(66행 ⓑ 이번 몫 밖)은 아래 L8 로 — 그룹 머리 가운데 1/2 = 그룹 안 */
for (const [k, src, dst, inId, kids, why] of [
  ['L5e', 'row-TF2', 'row-TF', 'TF', null, '글자 프레임은 그릇 아님(TF 줄 위)'],
]) {
  test(`${k} 안 넣음 — ${why}`, async ({ page }) => {
    await setup(page); const marks = await mark(page);
    expect(marks, `[전제] ${src}·${dst} 줄이 있다`).toEqual(expect.arrayContaining([src, dst]));
    const kidsOf = () => page.evaluate((id) => [...document.getElementById(id).children].map((e) => e.id || e.className), inId);
    const k0 = await kidsOf();
    if (kids) expect(k0).toEqual(kids);
    await page.locator(L(src)).dragTo(page.locator(L(dst)), { targetPosition: await mid(page, dst) });
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    expect(await kidsOf(), `★${k} ${inId} 자식 무변`).toEqual(k0);
    expect(await page.evaluate(() => document.querySelectorAll('#layer-panel-body .layer-drop-indicator, #layer-panel-body .layer-drop-into').length), '표시 남음 0').toBe(0);
  });
}

test('L5f 다중(두 줄 active) 끌어 프레임 머리 = 거절', async ({ page }) => {
  await setup(page); await mark(page);
  const snap = () => page.evaluate(() => document.getElementById('FF').innerHTML.replace(/ class="[^"]*"/g, ''));
  await page.locator(L('row-TF')).click(); await page.locator(L('row-TF2')).click({ modifiers: ['Shift'] });
  await mark(page);
  const b = await snap();
  await page.locator(L('row-TF')).dragTo(page.locator(L('head-FF')), { targetPosition: await mid(page, 'head-FF') });
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  expect(await snap(), '★다중 넣기 거절 = FF 속 무변').toBe(b);
});

/* 리뷰 ❷: 거절 소스는 dragover/drop 을 막지 말고 옛 섹션 처리기로 — 다중을 FF 머리 가운데에 놓으면 옛 섹션 다중 옮기기(FF 앞)를 받는다 */
test('L5f2 다중 거절은 옛 섹션 다중 옮기기로 내려간다(FF 앞 · FF 속 무변)', async ({ page }) => {
  await setup(page); await mark(page);
  await page.locator(L('row-TF')).click(); await page.locator(L('row-TF2')).click({ modifiers: ['Shift'] });
  await mark(page);
  await page.locator(L('row-TF')).dragTo(page.locator(L('head-FF')), { targetPosition: await mid(page, 'head-FF') });
  await expect.poll(() => page.evaluate(() => [...document.getElementById('inA').children].map((e) => e.id).filter((id) => ['TF', 'TF2', 'FF'].includes(id))), '★섹션 다중 옮기기 = FF 앞').toEqual(['TF', 'TF2', 'FF']);
});

test('L6 [지킴] 빼기 — 자유 프레임 자식 C1 을 섹션 자리(gEnd 줄 위)로 = 섹션 흐름 · 좌표 걷힘', async ({ page }) => {
  await setup(page); await mark(page);
  await page.locator(L('row-C1')).dragTo(page.locator(L('row-gEnd')), { targetPosition: { x: 20, y: 2 } });
  await expect.poll(async () => (await where(page, 'C1')).parent).toBe('inA');
  expect(await where(page, 'C1')).toMatchObject({ pos: '', left: '', top: '' });
});

/* L8 — 174행 LAYER-GROUP-ROW-DROP-NO-INTO-01(지디 261128 · 76 ✅ 미카사 22판 곁): Group 머리 줄도 프레임 머리 줄과 같은 문턱(66행) —
 *   가운데 1/2 = 그룹 «안» 맨 끝(화면 자리 그대로 · 받기 몸 = 그룹 자식 칸과 같은 bindGroupLayerDrop) · 위 1/4 = 옛 순서 바꾸기(그룹 앞 · 그룹 속 무변) · ⌘Z 한 번
 *   옛: 그룹 머리에 받는 처리기가 없어 바깥으로 버블 — 섹션 직속 그룹이면 섹션 순서 바꾸기 · 프레임 R 안 그룹이면 R 안(탐침 88fabf442 TF<fR) */
const center = (page, id) => page.evaluate((id) => { const r = document.getElementById(id).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, id);
/* L8A-BATCH-ORDER-FLAKY-01 로그만(판정 무변) — 잰 때의 스크롤 조상 scrollTop·섹션 기준 TF 자리 · smooth 스크롤이 c0~c1 사이에 움직였나 가름 */
const scrollLog = async (page, tag) => { const line = await page.evaluate((tag) => { const tf = document.getElementById('TF'), sec = tf?.closest('.section-block'), r = tf?.getBoundingClientRect(), s = sec?.getBoundingClientRect();
  const sc = []; for (let e = tf?.parentElement; e; e = e.parentElement) if (e.scrollHeight > e.clientHeight + 1) sc.push((e.id || e.className.split(' ')[0]) + ':' + Math.round(e.scrollTop * 10) / 10);
  const inA = document.getElementById('inA'), hs = inA ? [...inA.children].map((c) => (c.id || c.className.split(' ')[0]) + '=' + c.offsetHeight).join(',') : '-';   // 로그만 3 — TF 위 무엇이 아직 움직이나
  const imgs = [...document.querySelectorAll('#canvas img')].filter((i) => !i.complete).length;
  const scl = document.getElementById('canvas-scaler'), zm = scl ? getComputedStyle(scl).transform : 'none', za = zm === 'none' ? 1 : Math.round(new DOMMatrix(zm).a * 1000) / 1000;   // 로그만 4 — 줌 전이(#canvas-scaler transition transform .15s)
  const zmv = scl ? scl.getAnimations().filter((a) => a.transitionProperty === 'transform').length : -1;
  return `[L8LOG] ${tag} t=${Math.round(performance.now())} scroll=${sc.join(',') || '-'} tfInSec=${r && s ? Math.round((r.top - s.top) * 10) / 10 : '?'} tfTop=${tf?.offsetTop} zoom=${window.currentZoom} scale=${za} zMoving=${zmv} fonts=${document.fonts.status} imgPend=${imgs} hs=${hs}`; }, tag);
  console.log(line); return line; };   // ⛔옛 77ffb3f7f = page 안 console.log 라 reporter 에 안 실림(지혜맥 [L8LOG] 0) → node 쪽에서 찍고 돌려줌
for (const inFrame of [false, true]) {
  test(`L8${inFrame ? 'c' : 'a'} 글 줄 → Group 머리 가운데 = 그룹 안 맨 끝 · 화면 자리 그대로 · ⌘Z 한 번${inFrame ? ' (그룹이 프레임 P2 안)' : ''}`, async ({ page }) => {
    const errs = await setup(page);
    if (inFrame) await page.evaluate(() => { document.getElementById('P2').appendChild(document.getElementById('G')); window.rebindAll(); window.buildLayerPanel(); window.clearHistory?.(); document.querySelectorAll('#layer-panel-body .collapsed').forEach((el) => el.classList.remove('collapsed')); });
    await mark(page);
    const lg0 = await scrollLog(page, (inFrame ? 'L8c' : 'L8a') + ' c0');
    const c0 = await center(page, 'TF'), t0 = await tip(page);
    const dst = page.locator(L('head-G')); const bb = await dst.boundingBox();
    await page.locator(L('row-TF')).hover(); await page.mouse.down();
    await dst.hover({ position: { x: Math.min(40, bb.width / 2), y: bb.height / 2 } }); await dst.hover({ position: { x: Math.min(40, bb.width / 2) + 1, y: bb.height / 2 } });
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    expect(await page.evaluate(() => document.querySelector('#layer-panel-body .layer-drop-into')?.parentElement?._dragTarget?.id ?? null), '★놓기 전 표시 = Group 머리 «안으로» 테두리').toBe('G');
    await page.mouse.up();
    await expect.poll(async () => (await where(page, 'TF')).parent, '★그룹 안으로').toBe('G');
    expect(await page.evaluate(() => [...document.getElementById('G').children].map((e) => e.id)), '★맨 끝').toEqual(['G1', 'TF']);
    const c1 = await center(page, 'TF');
    const lg1 = await scrollLog(page, (inFrame ? 'L8c' : 'L8a') + ' c1');
    expect([Math.abs(c1[0] - c0[0]) <= 2, Math.abs(c1[1] - c0[1]) <= 2], `★화면 자리 그대로 ${c0} → ${c1} · ${lg0} · ${lg1}`).toEqual([true, true]);
    expect(await page.evaluate(() => document.querySelectorAll('#layer-panel-body .layer-drop-indicator, #layer-panel-body .layer-drop-into').length), '표시 남음 0').toBe(0);
    expect((await tip(page)).pos, '기록 한 걸음').toBe(t0.pos + 1);
    await page.evaluate(() => window.undo());
    await expect.poll(async () => (await where(page, 'TF')).parent, '★⌘Z 한 번 = 그룹 밖 원래 부모').not.toBe('G');
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
test('L8b 글 줄 → Group 머리 위 1/4 = 옛 순서 바꾸기(그룹 앞) · 그룹 속 무변', async ({ page }) => {
  const errs = await setup(page); await mark(page);
  const k0 = await page.evaluate(() => [...document.getElementById('G').children].map((e) => e.id));
  await page.locator(L('row-TF')).dragTo(page.locator(L('head-G')), { targetPosition: { x: 30, y: 2 } });
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  expect(await page.evaluate(() => [...document.getElementById('G').children].map((e) => e.id)), '★그룹 속 무변').toEqual(k0);
  expect(await page.evaluate(() => document.getElementById('TF').nextElementSibling?.id), '★옛 순서 바꾸기 = G 바로 앞').toBe('G');
  expect(errs, errs.join(' | ')).toEqual([]);
});
