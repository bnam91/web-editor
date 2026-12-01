/* free-frame-ordered-drop.dom.spec.js — 0.9.14 300 LAYER-FREE-FRAME-ORDERED-DROP-01(173 곁 · 현빈 11505 Figma 레이어 꼴 · 지디 (가) 261130)
 * ★기대 바뀜(306 · 현빈 11505 · 지디 261201): 자유 층 목록 = 위 줄이 DOM 뒤(위에 그려짐) ⇒ 놓기 = 선 바로 아래 줄의 «뒤» · O1~O4 다시 셈.
 * 레이어 패널 «자유» 프레임 자식 줄 사이에 놓기 = 사이 표시선 + 그 줄 자리대로 DOM 차례(= 그리는 차례) + 좌표 무변. 목록 = (300 당시) DOM 차례 · 306 부터 뒤집힘.
 * 옛(66): 자유 프레임 자식 칸 = «안으로 · 순서 무시» — 표시선 없이 머리 테두리 · 자기 자식은 받지 않아 바깥(섹션) 처리기로 빠졌다.
 * 장면: 섹션 › 자유 프레임 P(자식 A·B·C 겹침 · 색 다름) · 섹션 흐름 글 TF
 * O1 [양성] C 줄 → B 줄 위 띠 = 놓기 전 사이 선(P 머리 테두리 아님) · P 자식 [A,C,B] · 좌표 셋 무변 · 레이어 줄 차례 = DOM · 겹친 칸 실측 = 뒤 DOM(B)이 위
 * O2 ⌘Z 한 칸 = [A,B,C] · O3 저장·다시 열기 = [A,C,B]·좌표 그대로 · O4 [양성] 밖 글 TF → B 줄 위 띠 = 선 · P 안 B 앞(자리 셈 = 66 바닥+16)
 * O5 [지킴] 66 — TF → P 머리 가운데 = P 맨 끝(«안으로» 테두리 표시는 layer-drop-into-frame L8 이 잰다)
 * 손 두 갈래: 놓은 «결과»는 locator.dragTo(66 spec 과 같은 손) · 놓기 «전 표시»는 잡고 끄는 손(O1L·O4L)으로 따로 — 플레이라이트 끌기 흉내는 줄 사이 선이 선 뒤 잡고 놓으면
   drop 사건을 안 쏜다(실측: dragover 마지막 = 받음 · drop 0 · dragTo 는 drop 옴) ⇒ 표시 칸은 결과를 안 재고, 결과 칸은 dragTo 로 잰다 */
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
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    window.addTextBlock('body', { content: '옮길 글' });
    const tb = [...sec.querySelectorAll('.text-block')].pop(); tb.closest('.frame-block[data-text-frame]').id = 'TF';
    window.applyPageSettings(); window.rebindAll(); window.deselectAll(); window.buildLayerPanel(); window.clearHistory?.();
    document.querySelectorAll('#layer-panel-body .collapsed').forEach((el) => el.classList.remove('collapsed'));
  });
  await mark(page);
  return errs;
}
const mark = (page) => page.evaluate(() => {
  const all = [...document.querySelectorAll('#layer-panel-body *')];
  const rowOf = (id) => all.find((el) => el._dragTarget?.id === id && el.getAttribute('draggable') === 'true') || all.find((el) => el._dragTarget?.id === id);
  const headOf = (id) => { const g = all.find((el) => el.classList.contains('layer-row-group') && el._dragTarget?.id === id); return g ? g.querySelector(':scope > .layer-row-header') : rowOf(id); };
  document.querySelectorAll('[data-lt]').forEach((e) => e.removeAttribute('data-lt'));
  for (const id of ['A', 'B', 'C', 'TF']) rowOf(id)?.setAttribute('data-lt', 'row-' + id);
  headOf('P')?.setAttribute('data-lt', 'head-P');
});
const L = (k) => `#layer-panel-body [data-lt="${k}"]`;
const kids = (page) => page.evaluate(() => [...document.getElementById('P').children].map((e) => e.id).filter(Boolean));
const coords = (page) => page.evaluate(() => ['A', 'B', 'C'].map((i) => { const e = document.getElementById(i); return `${i}:${e.style.left},${e.style.top}`; }));
const rowsOrder = (page) => page.evaluate(() => [...document.querySelectorAll('#layer-panel-body *')].filter((r) => ['A', 'B', 'C', 'TF'].includes(r._dragTarget?.id) && r.getAttribute('draggable') === 'true' && r._dragTarget.parentElement?.id === 'P').map((r) => r._dragTarget.id));
const marks = (page) => page.evaluate(() => ({
  line: [...document.querySelectorAll('#layer-panel-body .layer-drop-indicator')].map((i) => ({ box: i.parentElement?.previousElementSibling?.querySelector?.('[data-lt]')?.getAttribute('data-lt') || i.parentElement?.className, next: i.nextElementSibling?._dragTarget?.id || null })),
  into: [...document.querySelectorAll('#layer-panel-body .layer-drop-into')].map((e) => e.getAttribute('data-lt') || e._dragTarget?.id || e.className),
}));
/* 그리는 차례 실측 — 안 고른 프레임 자식은 pointer-events:none 이라 잴 때만 auto(겹친 위치 지정 형제는 그리는 차례 = 맞추는 차례) */
const topAt = (page, a, b) => page.evaluate(([a, b]) => {
  const st = document.createElement('style'); st.textContent = '#P > * { pointer-events: auto !important; }'; document.head.appendChild(st);
  const ra = document.getElementById(a).getBoundingClientRect(), rb = document.getElementById(b).getBoundingClientRect();
  const x = (Math.max(ra.left, rb.left) + Math.min(ra.right, rb.right)) / 2, y = (Math.max(ra.top, rb.top) + Math.min(ra.bottom, rb.bottom)) / 2;
  const hit = document.elementsFromPoint(x, y).find((e) => e.id === a || e.id === b)?.id || null;
  st.remove(); return hit;
}, [a, b]);
const drop = async (page, src, dst, y = 2) => { await page.locator(L(src)).dragTo(page.locator(L(dst)), { targetPosition: { x: 30, y } }); await raf(page); };
async function holdMarks(page, src, dst, y = 2) {
  const d = page.locator(L(dst)); const bb = await d.boundingBox();
  await page.locator(L(src)).hover(); await page.mouse.down();
  const yy = typeof y === 'number' ? y : bb.height / 2;
  await d.hover({ position: { x: 30, y: yy } }); await d.hover({ position: { x: 31, y: yy } });
  await raf(page);
  const m = await marks(page);
  await page.mouse.up(); await raf(page);
  return m;
}

test('O1 [양성] A 줄 → B 줄 위 띠 = 보이는 [C,A,B] · DOM [B,A,C] · 좌표 무변 · 겹친 칸 A 가 B 위', async ({ page }) => {
  const errs = await setup(page);
  expect(await rowsOrder(page), '[전제] 306 — 목록 = 위 줄이 DOM 뒤').toEqual(['C', 'B', 'A']);
  expect(await topAt(page, 'A', 'B'), '[전제] 처음 = 뒤 DOM B 가 A 위').toBe('B');
  const c0 = await coords(page);
  await drop(page, 'row-A', 'row-B');
  await expect.poll(() => kids(page), '★DOM 차례 = 놓은 자리(B 줄 «뒤»)').toEqual(['B', 'A', 'C']);
  expect(await coords(page), '★좌표 무변').toEqual(c0);
  expect(await rowsOrder(page), '★레이어 줄 = 놓은 자리').toEqual(['C', 'A', 'B']);
  expect(await topAt(page, 'A', 'B'), '★실측: 이제 A 가 B 위(위 줄이 위에 그려짐)').toBe('A');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('O1L [양성] 놓기 전 표시 — C 줄을 B 줄 위 띠로 끄는 동안 = 사이 선(B 앞) · P 머리 «안으로» 테두리 아님', async ({ page }) => {
  const errs = await setup(page);
  const m = await holdMarks(page, 'row-C', 'row-B');
  expect(m.into, '★P 머리 «안으로» 테두리 아님').toEqual([]);
  expect(m.line.map((l) => l.next), '★놓기 전 사이 선 = B 줄 앞').toEqual(['B']);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('O2 ⌘Z 한 칸 = [A,B,C]', async ({ page }) => {
  await setup(page);
  const t0 = await page.evaluate(() => window.getHistoryTip());
  await drop(page, 'row-A', 'row-B');
  await expect.poll(() => kids(page)).toEqual(['B', 'A', 'C']);
  expect((await page.evaluate(() => window.getHistoryTip())).pos, '기록 한 걸음').toBe(t0.pos + 1);
  await page.evaluate(() => window.undo());
  await expect.poll(() => kids(page), '★⌘Z 한 번 = 옛 차례').toEqual(['A', 'B', 'C']);
});

test('O3 저장·다시 열기 = [B,A,C] · 좌표 그대로', async ({ page }) => {
  await setup(page);
  const c0 = await coords(page);
  await drop(page, 'row-A', 'row-B');
  await expect.poll(() => kids(page)).toEqual(['B', 'A', 'C']);
  await page.evaluate(() => { const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; window.applyProjectData(d); });
  await raf(page);
  expect(await kids(page), '★다시 연 차례').toEqual(['B', 'A', 'C']);
  expect(await coords(page), '★다시 연 좌표').toEqual(c0);
});

test('O4 [양성] 밖 글 TF → B 줄 위 띠 = 보이는 B 위 · DOM B 뒤(자리 셈 66)', async ({ page }) => {
  const errs = await setup(page);
  const c0 = await coords(page);
  await drop(page, 'row-TF', 'row-B');
  await expect.poll(() => kids(page), '★P 안 B 줄 «뒤»(306)').toEqual(['A', 'B', 'TF', 'C']);
  expect(await rowsOrder(page), '★레이어 줄도 놓은 자리(미카사 35판 F4)').toEqual(['C', 'TF', 'B', 'A']);
  expect(await page.evaluate(() => document.getElementById('TF').style.position), '자유 프레임 자식 = absolute').toBe('absolute');
  expect(await coords(page), '[지킴] 기존 자식 좌표 무변').toEqual(c0);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('O4L [양성] 놓기 전 표시 — 밖 글 TF 를 B 줄 위 띠로 끄는 동안 = 사이 선(B 앞) · 머리 테두리 아님', async ({ page }) => {
  const errs = await setup(page);
  const m = await holdMarks(page, 'row-TF', 'row-B');
  expect(m.into, '★머리 테두리 아님').toEqual([]);
  expect(m.line.map((l) => l.next), '★사이 선 = B 줄 앞').toEqual(['B']);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('O5 [지킴] 66 — TF → P 머리 가운데 = P 맨 끝', async ({ page }) => {
  const errs = await setup(page);
  const hb = await page.locator(L('head-P')).boundingBox();
  await drop(page, 'row-TF', 'head-P', hb.height / 2);
  await expect.poll(() => kids(page), '★맨 끝').toEqual(['A', 'B', 'C', 'TF']);
  expect(errs, errs.join(' | ')).toEqual([]);
});
