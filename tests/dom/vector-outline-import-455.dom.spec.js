/* vector-outline-import-455.dom.spec.js — VECTOR-OUTLINE-IMPORT-REACH-01(시트 455 · 지디 261206 벡터 외곽선 리뷰 should-fix ①)
 * 증상: 가져온 SVG(파일·끌어놓기·붙여넣기 → window.addVectorFromSvgText)가 단색 한 경로면 svgToPenData 가 펜 벡터(penStroke none)로 바꿔
 *   prop-vector outlineMode=false → Stroke 절 0 = 사람이 가장 많이 타는 길에서 외곽선을 못 넣음(433 시험은 addVectorBlock 만 탐).
 * 칸
 *   I1 ★가져온 칠만 SVG = [전제] 펜 벡터(penNodes · penStroke none) · Stroke 절 + 머리 ＋
 *   I2 ★＋ = 키 둘 · 렌더 stroke · 저장 · 다시 열기 뒤 그대로
 *   I3 [지킴] 펜으로 그린(선 있는) 벡터 = 옛 Stroke 편집(굵기 칸 vb-stroke-w-num · ＋ 없음)
 *   I4 ★가져온 칠만 펜 벡터 — 점 바꿈(updateVectorBlock penNodes · MCP 길) 뒤에도 외곽선 키 그대로(선 있는 펜만 지움)
 *   I5 ★(지디 덧 ②) 칠만 펜에 외곽선 → 진짜 «패스 편집»으로 앵커 끌어 점 고침 = 키 남음 · 렌더 stroke · 다시 열기 그대로
 * 덤(같은 리뷰)
 *   D1 ★칠 rgba(255,0,0)(알파 없는 셋 · 파랑 0 · 검정은 칠 걷기가 먼저 고쳐 써 안 걸림 c84r2) = 보이는 칠 → 외곽선 그려짐(옛 거름이 파랑 0 을 알파로 읽음)
 *   D2 ★MCP 읽기 = 그리는 것과 같은 판정 — 대상 밖(mask) 벡터에 키가 있어도 outline 없음 · 상한 넘는 키 = 그린 굵기
 *   D3 ★패널에서 상자를 키우면 외곽선 굵기 상한도 따라 큼(열 때 얼린 상한 = 낡음)
 * 길 = 진짜 클릭(벡터 고르기 · ＋) · 장면 준비만 evaluate. ⛔고정 대기 0. */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');
/* ★기대 바뀜(366 C 차례 5 · 근거 = pos f41843736 comp 절 Design 숨김 · ad894f04b kind 띠 Design 숨김 · C5 e840b7d31 합침 · 탑 차례 5 ②) — comp 칸(kind 띠·content)은 Component 탭 · 탭 줄 없는 패널엔 아무 일 0 */
const rpTabIf = async (page, k) => { const t = page.locator(`#panel-right .prop-panel-tabs [data-rp-tab="${k}"]`); if (await t.count() && !(await t.isDisabled()) && (await t.getAttribute('aria-selected')) !== 'true') { await t.click(); await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); } };

const FILL_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M2 2h20v20H2z" fill="#000000"/></svg>';   // 칠만 · 한 경로 = P5 펜 바꿈 꼴

/* ★기대 바뀜(f4 · 출발 판 1차 43f25e044 · ⓐ·V): Stroke 머리 [data-fold-for] = 예전 «＋ 외곽선 켬» → 지금 접기/펴기만(현빈 13540 ⑨ · cea896474 · e69da8188)
 *  켬 = 굵기 칸 0 → 0 보다 큼(syncStrokeFold → 숨은 #vb-stroke-on change · _stroke-section.js:184) · 머리 누름은 절을 접어 굵기 칸을 숨김(D3 «not visible») */
const strokeOn = async (page) => { const w = page.locator('#vb-stroke-width'); await expect(w, '[전제] 굵기 칸 보임(머리 접힘이면 여기서 빨)').toBeVisible(); await w.fill('2'); await w.press('Enter'); };
async function scene(page, make, arg) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(() => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); return window.addSection(); });
  await page.evaluate(make, arg);
  await waitZoomSettled(page, await page.evaluate(() => window.currentZoom));
  return errs;
}
const importFill = (svg) => { const s = document.querySelector('#canvas .section-block'); s.id = 'sV'; window.deselectAll(); window.selectSection(s);
  const b = window.addVectorFromSvgText(svg, 'SVG'); b.id = 'V'; window.deselectAll(); window.clearHistory?.(); };   // page.evaluate 는 클로저를 못 넘긴다 — svg 는 인자로
async function pick(page) {
  const r = await page.evaluate(() => { const e = document.getElementById('V'); e.scrollIntoView({ block: 'center', behavior: 'instant' }); const b = e.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; });
  await page.mouse.click(r[0], r[1]);
  await expect.poll(() => page.evaluate(() => !!document.getElementById('vb-w')), '[전제] 벡터 패널').toBe(true);
}
const vstate = (page) => page.evaluate(() => { const b = document.getElementById('V'), svg = b?.querySelector('.vb-inner svg');
  const stroked = !!svg && [...svg.querySelectorAll('path,rect,circle,ellipse,polygon,polyline,line')].some((e) => !e.closest('mask,clipPath,defs') && getComputedStyle(e).stroke !== 'none');
  return { pen: !!b?.dataset.penNodes, penStroke: b?.dataset.penStroke ?? null, key: b?.dataset.vbOutline ?? null, w: b?.dataset.vbOutlineW ?? null, stroked }; });
const savedV = (page) => page.evaluate(() => { const d = JSON.parse(window.serializeProject()), p = d.pages.find((x) => x.id === d.currentPageId) || d.pages[0];
  const t = document.createElement('template'); t.innerHTML = p.canvas; const v = t.content.getElementById('V'); return v ? v.outerHTML : null; });

test('I1 ★가져온 칠만 SVG(펜 벡터로 바뀜) — Stroke 절 + 머리 ＋', async ({ page }) => {
  const errs = await scene(page, importFill, FILL_SVG);
  expect((({ pen, penStroke }) => ({ pen, penStroke }))(await vstate(page)), '[전제] 가져오기 = 펜 벡터 · 선 없음').toEqual({ pen: true, penStroke: 'none' });
  await pick(page);
  await expect(page.locator('#panel-right .prop-section[data-sec="stroke"] #vb-stroke-on'), '★가져온 칠만 벡터에도 Stroke ＋').toHaveCount(1, { timeout: 3000 });
  expect(errs).toEqual([]);
});

test('I2 ★가져온 칠만 SVG — ＋ = 키 둘 · 렌더 stroke · 저장 · 다시 열기 그대로', async ({ page }) => {
  const errs = await scene(page, importFill, FILL_SVG);
  await pick(page);
  await expect(page.locator('#vb-stroke-on'), '★Stroke ＋ 단추 있음').toHaveCount(1, { timeout: 3000 });
  await strokeOn(page);
  const on = await vstate(page);
  expect({ key: !!on.key, w: Number(on.w) > 0, stroked: on.stroked }, '★＋ = 두 키 · 렌더 모양에 stroke').toEqual({ key: true, w: true, stroked: true });
  expect(await savedV(page), '★저장본에 두 키').toMatch(/data-vb-outline-w="[^"]+"/);
  await page.evaluate(() => { const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; window.applyProjectData(d); window.clearHistory?.(); });
  await waitZoomSettled(page, await page.evaluate(() => window.currentZoom));
  const re = await vstate(page);
  expect({ pen: re.pen, key: re.key, w: re.w, stroked: re.stroked }, '★다시 열기 = 펜 그대로 · 외곽선 그대로').toEqual({ pen: true, key: on.key, w: on.w, stroked: true });
  expect(errs).toEqual([]);
});

test('I3 [지킴] 펜으로 그린(선 있는) 벡터 = 옛 Stroke 편집(굵기 칸 · ＋ 없음)', async ({ page }) => {
  const errs = await scene(page, () => { const s = document.querySelector('#canvas .section-block'); window.deselectAll(); window.selectSection(s);
    const b = window.addVectorBlock('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"></svg>', { w: 40, h: 40 }); b.id = 'V';
    Object.assign(b.dataset, { penNodes: JSON.stringify([{ x: 4, y: 4 }, { x: 36, y: 36 }]), penClosed: '0', strokeWidth: '3' }); window.rebuildPenSvg(b); window.renderVector(b);
    window.deselectAll(); window.clearHistory?.(); });
  await pick(page);
  expect(await page.evaluate(() => ({ w: !!document.getElementById('vb-stroke-w-num'), plus: !!document.getElementById('vb-stroke-on') })), '[지킴 · 지디 덧 ①] 선 있는 펜 = 외곽선 ＋ 안 뜸 · 옛 굵기 칸').toEqual({ w: true, plus: false });
  expect(errs).toEqual([]);
});

async function sceneSvg(page, svg, w = 120, h = 120) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(() => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); return window.addSection(); });
  await page.evaluate(({ svg, w, h }) => { const s = document.querySelector('#canvas .section-block'); s.id = 'sV'; window.deselectAll(); window.selectSection(s);
    const b = window.addVectorBlock(svg, { w, h }); b.id = 'V'; window.deselectAll(); window.clearHistory?.(); }, { svg, w, h });
  await waitZoomSettled(page, await page.evaluate(() => window.currentZoom));
  return errs;
}
const mcpOutline = (page) => page.evaluate(() => { const v = document.getElementById('V'); v.id = 'vb_d2';   /* canvas-state 는 블럭 id 꼴(^[a-z][a-z0-9]{1,5}_)만 센다 · 읽는 동안만 */
  const r = window.getCanvasState('sV'); v.id = 'V'; const secs = r?.sections || [r];
  for (const s of secs) for (const b of (s?.blocks || [])) if (b.blockId === 'vb_d2') return b.summary?.outline ?? null; return '없음'; });

test('I4 ★가져온 칠만 펜 벡터 — 점 바꿈(updateVectorBlock penNodes) 뒤에도 외곽선 키 그대로', async ({ page }) => {
  const errs = await scene(page, importFill, FILL_SVG);
  await pick(page);
  await expect(page.locator('#vb-stroke-on'), '★Stroke ＋ 단추 있음').toHaveCount(1, { timeout: 3000 });
  await strokeOn(page);
  const on = await vstate(page);
  expect(!!on.key, '[전제] ＋ = 키').toBe(true);
  await page.evaluate(() => { const b = document.getElementById('V'); const n = JSON.parse(b.dataset.penNodes); n[0] = { ...n[0], x: n[0].x + 1 }; window.updateVectorBlock('V', { penNodes: JSON.stringify(n) }); });
  const af = await vstate(page);
  expect({ pen: af.pen, key: af.key, w: af.w, stroked: af.stroked }, '★점 바꿈 뒤 외곽선 그대로(선 없는 펜 = 두 겹 0)').toEqual({ pen: true, key: on.key, w: on.w, stroked: true });
  expect(errs).toEqual([]);
});

test('D1 ★칠 rgba(255,0,0)(알파 없는 셋 · 파랑 0 · 검정은 칠 걷기가 먼저 고쳐 써 안 걸림 c84r2) = 보이는 칠 → 외곽선 그려짐', async ({ page }) => {
  const errs = await sceneSvg(page, '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M2 2h20v20H2z" fill="rgba(255,0,0)"/><path d="M4 4h4v4H4z" fill="rgba(255,0,0,0)"/></svg>');
  await page.evaluate(() => { const b = document.getElementById('V'); b.dataset.vbOutline = '#ff0000'; b.dataset.vbOutlineW = '4'; window.renderVector(b); });
  const st = await page.evaluate(() => [...document.querySelectorAll('#V .vb-inner svg path')].map((e) => getComputedStyle(e).stroke !== 'none'));
  expect(st, '★알파 없는 rgba 셋 = 외곽선 · 알파 0 = 안 그림').toEqual([true, false]);
  expect(errs).toEqual([]);
});

test('D2 ★MCP 읽기 = 그리는 것과 같은 판정(대상 밖 = 없음 · 굵기 = 그린 값)', async ({ page }) => {
  const errs = await sceneSvg(page, '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><mask id="mk"><rect x="0" y="0" width="24" height="24" fill="#ffffff"/></mask><path d="M6 6h12v12H6z" fill="#000000" mask="url(#mk)"/></svg>');
  await page.evaluate(() => { const b = document.getElementById('V'); b.dataset.vbOutline = '#ff0000'; b.dataset.vbOutlineW = '4'; window.renderVector(b); });
  expect(await mcpOutline(page), '★대상 밖(mask) = 그림 0 → MCP outline 없음').toBe(null);
  await page.evaluate(() => { const b = document.getElementById('V'); b.dataset.svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M2 2h20v20H2z" fill="#000000"/></svg>'; b.dataset.w = '30'; b.dataset.h = '30'; b.dataset.vbOutlineW = '30'; window.renderVector(b); });
  expect(await mcpOutline(page), '★상한(30×30 = 15) 넘는 키 = 그린 굵기 15').toEqual({ color: '#ff0000', width: 15 });
  expect(errs).toEqual([]);
});

test('D3 ★패널에서 상자를 키우면 외곽선 굵기 상한도 따라 큼', async ({ page }) => {
  const errs = await sceneSvg(page, FILL_SVG, 20, 20);
  await pick(page);
  await expect(page.locator('#vb-stroke-on'), '★Stroke ＋ 단추 있음').toHaveCount(1, { timeout: 3000 });
  await strokeOn(page);
  for (const id of ['#vb-w', '#vb-h']) { await page.locator(id).fill('100'); await page.locator(id).press('Enter'); }
  await expect.poll(() => page.evaluate(() => [document.getElementById('V').dataset.w, document.getElementById('V').dataset.h].join('×')), '[전제] 상자 100×100').toBe('100×100');
  await page.locator('#vb-stroke-width').fill('30'); await page.locator('#vb-stroke-width').press('Enter');
  expect(await page.evaluate(() => document.getElementById('V').dataset.vbOutlineW), '★상한 = 지금 상자(100 → 40) · 30 그대로(옛 = 열 때 상한 10 으로 깎임)').toBe('30');
  expect(errs).toEqual([]);
});

test('I5 ★칠만 펜에 외곽선 → 패스 편집으로 앵커 끌기 = 키 남음 · 다시 열기 그대로', async ({ page }) => {
  const errs = await scene(page, importFill, FILL_SVG);
  await pick(page);
  await expect(page.locator('#vb-stroke-on'), '★Stroke ＋ 단추 있음').toHaveCount(1, { timeout: 3000 });
  await strokeOn(page);
  const on = await vstate(page);
  expect(!!on.key, '[전제] ＋ = 키').toBe(true);
  const n0 = await page.evaluate(() => document.getElementById('V').dataset.penNodes);
  await rpTabIf(page, 'component'); await expect(page.locator('#vb-pen-edit'), '★패스 편집 단추 = Component(content 절)에서 보임').toBeVisible(); await page.locator('#vb-pen-edit').click();   // ★기대 바뀜(366 C 차례 5 · f41843736 content 절 Design 숨김) — 기능 길 = Component 탭에서 보이고 눌림
  // 편집 겹은 rAF 마다 innerHTML 로 다시 그려짐 → 손잡이(boundingBox)는 떨어져 null(c87 12/20) · 같은 evaluate 안에서 지금 앵커 rect 를 잰다 · 핸들 원도 node-idx 를 가져 rect 로 좁힘
  await expect(page.locator('rect[data-node-idx="0"]'), '[전제] 패스 편집 앵커').toHaveCount(1, { timeout: 3000 });
  const bb = await page.evaluate(() => { const r = document.querySelector('rect[data-node-idx="0"]').getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });
  await page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await page.mouse.down();
  await page.mouse.move(bb.x + bb.width / 2 + 12, bb.y + bb.height / 2 + 8, { steps: 6 }); await page.mouse.up();
  await expect.poll(() => page.evaluate(() => document.getElementById('V').dataset.penNodes), '[전제] 점이 바뀜(_commitEdit)').not.toBe(n0);
  await page.keyboard.press('Escape');
  const af = await vstate(page);
  expect({ pen: af.pen, penStroke: af.penStroke, key: af.key, w: af.w, stroked: af.stroked }, '★점 고친 뒤 외곽선 키·그림 그대로').toEqual({ pen: true, penStroke: 'none', key: on.key, w: on.w, stroked: true });
  await page.evaluate(() => { const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; window.applyProjectData(d); window.clearHistory?.(); });
  await waitZoomSettled(page, await page.evaluate(() => window.currentZoom));
  const re = await vstate(page);
  expect({ pen: re.pen, key: re.key, w: re.w, stroked: re.stroked }, '★다시 열기 그대로').toEqual({ pen: true, key: on.key, w: on.w, stroked: true });
  expect(errs).toEqual([]);
});
