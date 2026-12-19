/* ng-bbg-out-after-gap-red-b.dom.spec.js — 갈래 B 새 줄 ⓑ 빨 먼저 · imac-탑-b-빨 · 앱 0 · 바탕 ng de1b66df8 · 근거 미카사3 QA 116 b0 · «눈에 띈 것»
 *   ★#363 = 지킴(ⓐ · 이미 됨 · 탑-b 261219): 옛 R1 빨 = 장면이 맨 .text-block 만 틀에 넣어 글자 프레임 껍데기가 섹션에 남은 헛빨 → 단위째 넣으니 바탕 de1b66df8 ×1 R1·K1 초
 *   원문: 블럭 배경 틀(새 그리드 바깥 틀) 안 글을 캔버스로 틀 밖 섹션 아래로 끌어 빼면 섹션 맨 끝 = 아래 Gap 띠 뒤로 감
 *   장면: 섹션 · 새 그리드 2×2 · 블럭 배경 켬(#ss-grid-bbg-toggle 진짜 클릭) · 아래 글을 틀 안 그리드 뒤에 둠(차림) · 바깥 틀 뒤 형제 = 아래 Gap 띠
 *   R1 아래 글 진짜 클릭 고름 → 틀 아래 끝 바로 밑(Gap 띠 위 끝 쪽)으로 캔버스 진짜 끌기 = 틀 밖 · 섹션 자식 차례 [틀, 글, Gap] (글이 Gap 앞) — 빨 = [틀, Gap, 글]
 *   K1 [대조] 틀 밖 섹션 글(위 글)을 같은 점으로 끌기 = 같은 차례 [틀, 글, Gap]
 *   ×1(runi22) R1 헛빨([전제] 끌기 안 빠짐 · 차례 무변) → 장면 고침: 누르는 점 임자 전제 · 틀 아래 +40(틀 밖) 지나 놓는 점으로 · 끄는 중 상태 적음 · 뜻 무변
 *   ★탑-b 판(261219): 고른 뒤에도 .dragging 0 = 그 자체가 버그(틀 안 글 못 뺌) → R1 = #363 몸통 빨(끌기 시작·빠짐 단언 · 전엔 [전제]) · 누르기 직전 .selected [전제]
 *   고정 대기 0 · 진짜 클릭·끌기 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');
const { showComp, rpTab } = require('./_comp-tab.js');

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));
const TOGGLE = '#ss-grid-bbg-toggle';

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    const put = (fn, id) => { window.deselectAll(); window.selectSection(sec); window._activeFrame = null; const b = new Set(sec.querySelectorAll('.text-block')); fn(); [...sec.querySelectorAll('.text-block')].find((e) => !b.has(e)).id = id; };
    put(() => window.addTextBlock('body', { content: '위 글' }), 'tTop');
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null; const id = window.addFrameGrid({ cols: 2, rows: 2, colGap: 16, rowGap: 16, cellPad: 8 });
    put(() => window.addTextBlock('body', { content: '아래 글' }), 'tBot');
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window.buildLayerPanel(); window.clearHistory?.(); window.pushHistory?.();
    document.getElementById(id).scrollIntoView({ block: 'center', behavior: 'instant' });
    return { host: id, sec: sec.id };
  });
  await settle(page);
  // 블럭 배경 켬 — 그리드 칸 진짜 클릭 고름 → Component 탭 켬 단추 진짜 클릭
  const k = await page.evaluate((host) => { const c = [...document.getElementById(host).children].find((x) => window.isFrameGridCell(x) && x.dataset.gr === '0' && x.dataset.gc === '1'); const b = c.getBoundingClientRect(); return { cx: b.left + b.width / 2, cy: b.top + b.height / 2 }; }, ids.host);
  await page.mouse.click(k.cx, k.cy); await frames2(page);
  expect(await page.evaluate((h) => document.getElementById(h).classList.contains('selected'), ids.host), '[전제] 진짜 클릭 = 그리드 고름').toBe(true);
  await rpTab(page, 'design'); const loc = await showComp(page, TOGGLE, { what: '블럭 배경 켬' });
  const b = await loc.boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await frames2(page); await rpTab(page, 'design');
  const wid = await page.evaluate((host) => { const w = document.getElementById(host).parentElement; return w.classList.contains('frame-block') && !w.dataset.gridCell ? w.id : null; }, ids.host);
  expect(wid, '[전제] 블럭 배경 켬 = 바깥 틀').toBeTruthy();
  // 차림: 아래 글 = 틀 안 그리드 뒤(116 a·b 결과와 같은 자리)
  /* 글을 «단위째»(글자 프레임 껍데기 포함 · 섹션 직속 조상) 틀에 넣음 — 맨 .text-block 만 넣으면 껍데기가 섹션에 남아 끌 근원 0(헛빨 · typo 탐침 t363-probe1/2 · 레이어 116 길도 단위째 · 탑-b 261219) */
  await page.evaluate(({ wid }) => { const w = document.getElementById(wid), P = w.parentElement, t = document.getElementById('tBot'); let u = t; while (u.parentElement && u.parentElement !== P) u = u.parentElement;
    w.appendChild(u); window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window.buildLayerPanel(); window.clearHistory?.(); window.pushHistory?.(); }, { wid });
  await settle(page);
  const shell = await page.evaluate(({ wid }) => { const w = document.getElementById(wid), P = w.parentElement, t = document.getElementById('tBot');
    return { left: [...P.children].filter((k) => k.matches('.frame-block[data-text-frame="true"]') && !k.querySelector('.text-block')).length, unitInFrame: [...w.children].some((k) => k.contains(t)) }; }, { wid });
  expect(shell, '[전제] 글 단위째 틀 안 · 섹션에 남은 글자 프레임 껍데기 0').toEqual({ left: 0, unitInFrame: true });
  return { errs, ...ids, wid };
}
/* 섹션 안쪽(바깥 틀 부모) 자식 차례 — 틀 · 글 · 끝 Gap 만 */
const order = (page, wid, tid) => page.evaluate(({ wid, tid }) => { const w = document.getElementById(wid), P = w.parentElement, t = document.getElementById(tid);
  const kids = [...P.children]; const unit = kids.find((k) => k.contains(t)); const gap = kids.slice(kids.indexOf(w) + 1).find((k) => k.classList.contains('gap-block'));
  const tag = (k) => (k === w ? 'frame' : k === unit ? 'text' : k === gap ? 'gap' : null);
  return { seq: kids.map(tag).filter(Boolean).join('>'), inFrame: w.contains(t), gap: !!gap }; }, { wid, tid });
const dragMid = {};
async function dragTo(page, s, tid) {
  await page.evaluate((tid) => { window.deselectAll(); window._activeFrame = null; document.getElementById(tid).scrollIntoView({ block: 'center', behavior: 'instant' }); }, tid); await settle(page);
  const r = await waitStableRect(page, `#${tid}`);
  for (let i = 0; i < 3 && !(await page.evaluate((t) => document.getElementById(t).classList.contains('selected'), tid)); i++) { await page.mouse.click(r.cx, r.cy); await frames2(page); }   // 1번째 = 바깥 틀 · 2번째 = 글(116 b0)
  expect(await page.evaluate((t) => document.getElementById(t).classList.contains('selected'), tid), `[전제] ${tid} 고름`).toBe(true);
  const to = await page.evaluate((wid) => { const w = document.getElementById(wid).getBoundingClientRect(); return { x: w.left + 80, y: w.bottom + 6 }; }, s.wid);
  const at = await page.evaluate(({ x, y, wid }) => { const e = document.elementFromPoint(x, y); return { inFrame: !!e?.closest(`#${wid}`), sec: !!e?.closest('.section-block') }; }, { ...to, wid: s.wid });
  expect(at, '[전제] 놓는 점 = 틀 밖 · 섹션 안(틀 아래 끝 +6)').toEqual({ inFrame: false, sec: true });
  const own = await page.evaluate(({ x, y, tid }) => !!document.elementFromPoint(x, y)?.closest(`#${tid}`), { x: r.cx, y: r.cy, tid });
  expect(own, `[전제] 누르는 점 임자 = ${tid}(안)`).toBe(true);
  /* 틀 밖까지 진짜 끌기: 틀 아래 끝 +40(틀 밖 확실) 지나 → 놓는 점(아래 끝 +6) 으로 돌아옴 · 끄는 동안 상태 적음 */
  const far = await page.evaluate((wid) => { const w = document.getElementById(wid).getBoundingClientRect(); return { x: w.left + 80, y: w.bottom + 40 }; }, s.wid);
  expect(await page.evaluate((t) => document.getElementById(t).classList.contains('selected'), tid), `[전제] 누르기 직전 ${tid} .selected(사람 길 = 고른 뒤 같은 점 누름)`).toBe(true);
  await page.mouse.move(r.cx, r.cy); await page.mouse.down(); await page.mouse.move(r.cx + 10, r.cy + 10, { steps: 3 });
  await page.mouse.move(far.x, far.y, { steps: 14 }); await frames2(page);
  const mid = await page.evaluate(({ tid, wid, x, y }) => { const e = document.elementFromPoint(x, y); return { dragging: !!document.querySelector('.dragging'), dragId: document.querySelector('.dragging')?.id || null, overFrame: !!e?.closest(`#${wid}`), over: e ? String(e.id || e.className).slice(0, 40) : null }; }, { tid, wid: s.wid, ...far });
  console.log('#B-bbg-gap 끄는 중', tid, JSON.stringify(mid));
  expect(mid.overFrame, '[전제] 끄는 점 = 틀 밖').toBe(false);
  dragMid[tid] = mid;
  await page.mouse.move(to.x, to.y, { steps: 8 }); await frames2(page); await page.mouse.move(to.x + 1, to.y); await frames2(page);
  await page.mouse.up(); await page.waitForFunction(() => !document.querySelector('.dragging')); await frames2(page);
}

test('R1 #363 ★블럭 배경 틀 안 글 진짜 클릭 고른 뒤 같은 점 눌러 끌기 = 끌기 시작(.dragging) · 틀 밖 · 아래 Gap 띠 앞(틀 > 글 > Gap)', async ({ page }) => {
  const s = await scene(page);
  const o0 = await order(page, s.wid, 'tBot');
  expect({ inFrame: o0.inFrame, gap: o0.gap, seq: o0.seq }, '[전제] 글 = 틀 안 · 틀 뒤 Gap 띠 있음').toEqual({ inFrame: true, gap: true, seq: 'frame>gap' });
  await dragTo(page, s, 'tBot');
  const o1 = await order(page, s.wid, 'tBot');
  console.log('#B-bbg-gap R1', JSON.stringify({ o0, o1 }));
  expect({ dragging: dragMid.tBot?.dragging, out: !o1.inFrame }, '★R1 #363 몸통 — 고른 틀 안 글 끌기 시작 · 틀에서 빠짐(runi23 = .dragging 0 · 차례 무변)').toEqual({ dragging: true, out: true });
  expect(o1.seq, `★R1 뺀 글 = Gap 띠 앞(${o1.seq})`).toBe('frame>text>gap');
  expect(s.errs).toEqual([]);
});
test('K1 [대조] 틀 밖 섹션 글(위 글) → 같은 점으로 끌기 = 틀 > 글 > Gap', async ({ page }) => {
  const s = await scene(page);
  await dragTo(page, s, 'tTop');
  const o1 = await order(page, s.wid, 'tTop');
  console.log('#B-bbg-gap K1', JSON.stringify(o1));
  expect(o1.seq, `K1 (${o1.seq})`).toBe('frame>text>gap');
  expect(s.errs).toEqual([]);
});
