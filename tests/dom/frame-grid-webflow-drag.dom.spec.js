/* frame-grid-webflow-drag.dom.spec.js — 12248 ⓓ 끌기 표시(현빈 12248 · 지디 261203 · 대성 브리프 ~/DS-12248-261203.md)
 *   칸 안 블럭을 끌 때(실제 마우스 몸짓 · frame-grid-p15-dragend-once 와 같은 꼴)
 *   D1 들어갈 칸 위 = 이름표 «칸 r·c»(#fg-drop-label) + 그 칸 테두리(있는 표식 .ss-drag-over 점선 · editor-blocks.css:322 — 새 표식 안 만듦)
 *   D2 원래 자리 흐리게 — 끌리는 블럭 opacity < 1
 *   D3 레이어 패널 실시간 — 들어갈 칸의 레이어 줄에 표식(.fg-layer-drop) · 놓으면 걷힘
 *   D4 칸 사이 틈 위 = «놓을 수 없음» · 칸 표식 0 · 놓으면 블럭은 제 칸 그대로(가장 가까운 칸에 넣기 ⛔ 요청 밖)
 *   D5 칸에 놓은 뒤 = 이름표·표식 다 걷힘 · 블럭은 그 칸
 *   D6 [지킴] 그리드 밖(섹션 빈 자리) 위 = 이름표 없음 · 칸 표식 0(이름표는 그리드 위에서만)
 * ⛔고정 대기 0. */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); const sec = c.querySelector('.section-block'); window.selectSection(sec);
    window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 1, colGap: 40, cellPad: 20 }); const h = document.getElementById(id);
    window.deselectAll(); window._activeFrame = h.children[0]; window.addTextBlock('body', { content: '끌 글' });
    h.children[0].querySelector('.text-block').id = 'tDrag';
    h.children[1].appendChild(Object.assign(document.createElement('div'), { className: 'gap-block', style: 'height:80px' }));
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window.clearHistory?.();
    window.selectBlock('tDrag');
    return { host: id, c0: h.children[0].id, c1: h.children[1].id };
  });
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
    Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));
  return { errs, ...ids };
}
const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const mid = async (page, q) => { const r = await waitStableRect(page, q); return { x: r.cx, y: r.cy }; };
async function hold(page, from, to) {   // 누르고 끌어 to 위에 멈춤(놓지 않음)
  await page.mouse.move(from.x, from.y); await page.mouse.down(); await page.mouse.move(from.x + 10, from.y + 10, { steps: 3 });
  await page.mouse.move(to.x, to.y, { steps: 12 }); await frames2(page); await page.mouse.move(to.x + 1, to.y); await frames2(page);
  const ok = await page.evaluate(() => !!document.querySelector('.dragging'));
  if (!ok) console.log('DBG hold', JSON.stringify({ from, to, ...(await page.evaluate(({ x, y }) => { const e = document.elementFromPoint(x, y);
    return { at: e ? `${e.id || '-'}.${String(e.className).split(' ').slice(0, 3).join('.')}` : null, sel: [...document.querySelectorAll('#canvas .selected')].map((k) => k.id),
      drag: e?.closest?.('[draggable="true"]')?.id || null }; }, from)) }));
  expect(ok, '[전제] 끌기 시작').toBe(true);
}
const state = (page, s) => page.evaluate((s) => {
  const lab = document.getElementById('fg-drop-label'); const vis = !!lab && getComputedStyle(lab).display !== 'none' && lab.getBoundingClientRect().width > 0;
  return { label: vis ? lab.textContent.trim() : null, target: [...document.querySelectorAll('[data-grid-cell].ss-drag-over')].map((e) => (e.id === s.c0 ? 'c0' : e.id === s.c1 ? 'c1' : e.id)),
    layer: [...document.querySelectorAll('.fg-layer-drop')].length, layerC1: !!document.getElementById(s.c1)?._layerItem?.classList.contains('fg-layer-drop'),
    op: +getComputedStyle(document.querySelector('.dragging') || document.body).opacity };
}, s);
const gapPt = async (page, s) => { const a = await waitStableRect(page, `#${s.c0}`), b = await waitStableRect(page, `#${s.c1}`); return { x: (a.left + a.width + b.left) / 2, y: a.cy }; };

test('D1·D2·D3 칸 2 위 = 이름표 «칸 1·2» · 칸 테두리 · 원래 자리 흐림 · 레이어 칸 줄 표식', async ({ page }) => {
  const s = await scene(page);
  await hold(page, await mid(page, '#tDrag'), await mid(page, `#${s.c1}`));
  const a = await state(page, s);
  await page.mouse.up(); await page.waitForFunction(() => !document.querySelector('.dragging'));
  expect(a.label, 'D1 이름표').toBe('B•1');   // 12800 — 보이는 이름(옛 «칸 1·2» = 1행 2열)
  expect(a.target, 'D1 칸 테두리 표식').toEqual(['c1']);
  expect(a.op, 'D2 원래 자리 흐림').toBeLessThan(1);
  expect(a.layerC1, 'D3 레이어 칸 줄 표식').toBe(true);
  expect(s.errs).toEqual([]);
});

test('D4 칸 사이 틈 위 = «놓을 수 없음» · 칸 표식 0 · 놓으면 제 칸 그대로', async ({ page }) => {
  const s = await scene(page);
  await hold(page, await mid(page, '#tDrag'), await gapPt(page, s));
  const a = await state(page, s);
  await page.mouse.up(); await page.waitForFunction(() => !document.querySelector('.dragging')); await frames2(page);
  expect(a.label).toBe('놓을 수 없음');
  expect(a.target).toEqual([]);
  expect(await page.evaluate((c0) => document.getElementById('tDrag').closest('[data-grid-cell]')?.id === c0, s.c0), '제 칸 그대로').toBe(true);
  expect(s.errs).toEqual([]);
});

test('D5 칸에 놓은 뒤 = 이름표·표식 다 걷힘 · 블럭은 그 칸', async ({ page }) => {
  const s = await scene(page);
  await hold(page, await mid(page, '#tDrag'), await mid(page, `#${s.c1}`));
  await page.mouse.up(); await page.waitForFunction(() => !document.querySelector('.dragging')); await frames2(page);
  const a = await state(page, s);
  expect(await page.evaluate((c1) => document.getElementById('tDrag').closest('[data-grid-cell]')?.id === c1, s.c1), '[지킴] 블럭은 칸 2').toBe(true);
  expect([a.label, a.target, a.layer]).toEqual([null, [], 0]);
  expect(s.errs).toEqual([]);
});

test('D6 [지킴] 그리드 밖(섹션 빈 자리 · 그리드 아래 여백 줄) 위 = 이름표 없음 · 칸 표식 0', async ({ page }) => {
  const s = await scene(page);
  const out = await page.evaluate((hid) => { const h = document.getElementById(hid).getBoundingClientRect(); return { x: h.left + h.width / 2, y: h.bottom + 30 }; }, s.host);
  expect(await page.evaluate(({ x, y }) => !document.elementFromPoint(x, y)?.closest('.frame-block[data-layout="grid"]'), out), '[전제] 그리드 밖 자리').toBe(true);
  await hold(page, await mid(page, '#tDrag'), out);
  const a = await state(page, s);
  await page.mouse.up(); await page.waitForFunction(() => !document.querySelector('.dragging'));
  expect([a.label, a.target]).toEqual([null, []]);
  expect(s.errs).toEqual([]);
});
