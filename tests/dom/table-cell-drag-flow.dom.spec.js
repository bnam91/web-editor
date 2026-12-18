/* table-cell-drag-flow.dom.spec.js — 310 ◑ 회송(미카사 45판 A2 · 지디): «흐름» 표 본문 칸(TD)에서 끌어 표 밖에서 놓으면 범위가 시작 칸 하나로 돌아감(4/4) · 끄는 동안도 안 늘어남.
 *   0689f815c 의 table-cell-drag 흐름 TD-b·c 는 초록이었다 — 이 spec 은 미카사 장면 그대로: 줌 40 · 섹션 › 흐름 T1(머리 X Y Z · 본문 x1~z2) + 자유 P2 › T2 ·
 *   흐름 표 고르기 = 칸 홑클릭(selectBlock 아님) · A1(안에서 x1→y2) 먼저 · 끄는 길 = 잘게 여러 걸음 · 끄는 동안 범위 표본.
 *   F1 x1 → 표 밖 오른쪽 아래(r+140 · b+110) = 3×2 전부 · F2 y2 → 밖 왼쪽 위(l−120 · t−90) = x1~y2 · F3 x1 → 표 오른쪽 바로 옆(r+40) = x1~z1
 *   ★헤드리스 합성 마우스는 범위가 맞게 늘어 초록이었다(0689f815c 흐름 TD-b·c 도) — 실앱과 다른 점 = 미카사 A2c 스샷: 끄는 동안 칸 글이 «브라우저 글 고름»으로 파랗게
 *     (TD mousedown 이 preventDefault 안 함 · TH 는 함 → TH 는 실앱 ✅). 진짜 마우스는 그 글 고름 끌기가 mousemove 를 가져가 범위가 시작 칸에 멈춘다.
 *     ⇒ 실앱 꼴에 맞춘 자 = «끄는 동안 브라우저 글 고름 = 빈 글»(헤드리스에서도 생기는 그 상태를 잰다) + 범위.
 * ⛔고정 대기 0. */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled, waitStableRect } = require('./_root-harness.js');

const FR = '.frame-block:not([data-text-frame])';
async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1000 });
  const errs = await bootApp(page);
  await page.evaluate(async (FR) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    window.addTableBlock({ headers: ['X', 'Y', 'Z'], rows: [['x1', 'y1', 'z1'], ['x2', 'y2', 'z2']] });
    window.__id = sec.querySelector('.table-block').id;
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const b4 = new Set(sec.querySelectorAll(FR)); window.addFrameBlock(); const P2 = [...sec.querySelectorAll(FR)].find((x) => !b4.has(x));
    window.updateFrameBlock(P2.id, { width: 716, height: 600 });
    window.deselectAll(); window.selectSection(sec); window._activeFrame = P2;
    window.addTableBlock({ headers: ['A', 'B', 'C'], rows: [['a1', 'b1', 'c1'], ['a2', 'b2', 'c2'], ['a3', 'b3', 'c3']] });
    window.deselectAll(); window._activeFrame = null;
    window.applyZoom(40);
  }, FR);
  await waitZoomSettled(page, 40);
  await page.evaluate(() => document.getElementById(window.__id).scrollIntoView({ block: 'center' }));
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const p = await cellPt(page, 'x1');
  await page.mouse.click(p[0], p[1]);   // 흐름 표 고르기 = 칸 홑클릭(미카사 장면)
  await expect.poll(() => page.evaluate(() => document.getElementById(window.__id).classList.contains('selected'))).toBe(true);
  return errs;
}
/* #39 누름 자리 = waitStableRect(center) — 끌기 끝점(둘째 잼)은 center false(앞서 잰 시작점이 스크롤로 낡지 않게) */
const cellPt = async (page, txt, center = true) => { const [sel, index] = await page.evaluate((txt) => { const s = `#${window.__id} td, #${window.__id} th`; return [s, [...document.querySelectorAll(s)].findIndex((x) => x.textContent.trim() === txt)]; }, txt);
  const r = await waitStableRect(page, sel, { center, index }); return [r.cx, r.cy]; };
const tblBox = (page) => page.evaluate(() => { const r = document.getElementById(window.__id).querySelector('.tb-table').getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; });
const body = (page) => page.evaluate(() => [...document.getElementById(window.__id).querySelectorAll('tbody td.cell-selected')].map((c) => c.textContent.trim()));
/** 잘게 끌기(HID 같은 걸음) — 놓기 직전 범위 표본 */
async function drag(page, from, to, steps = 30) {
  await page.mouse.move(from[0], from[1]); await page.mouse.down();
  for (let i = 1; i <= steps; i++) await page.mouse.move(from[0] + (to[0] - from[0]) * i / steps, from[1] + (to[1] - from[1]) * i / steps);
  const during = await body(page);
  const native = await page.evaluate(() => String(window.getSelection()));   // 끄는 동안 브라우저 글 고름(미카사 A2c 스샷: 칸 글이 파랗게 = 이것이 진짜 마우스 끌기를 가져감)
  await page.mouse.up();
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  return { during, native, after: await body(page), sel: await page.evaluate(() => document.getElementById(window.__id).classList.contains('selected')) };
}

for (const [name, fromTxt, toFn, want] of [
  ['F1 x1 → 표 밖 오른쪽 아래(r+140·b+110) = 전부', 'x1', (t) => [t.r + 140, t.b + 110], ['x1', 'y1', 'z1', 'x2', 'y2', 'z2']],
  ['F2 y2 → 표 밖 왼쪽 위(l−120·t−90) = x1~y2', 'y2', (t) => [t.l - 120, t.t - 90], ['x1', 'y1', 'x2', 'y2']],
  ['F3 x1 → 표 오른쪽 바로 옆(r+40) = x1~z1', 'x1', (t) => [t.r + 40, null], ['x1', 'y1', 'z1']],
]) {
  test(`흐름 TD 밖 놓기 · ${name} · 끄는 동안도 · 표 고름 남음`, async ({ page }) => {
    const errs = await scene(page);
    const a1 = await drag(page, await cellPt(page, 'x1'), await cellPt(page, 'y2', false));   // A1 먼저(미카사 차례)
    expect([a1.after, a1.native], '안에서 끌기 = 2×2 · 브라우저 글 고름 0').toEqual([['x1', 'y1', 'x2', 'y2'], '']);
    const from = await cellPt(page, fromTxt), t = await tblBox(page), to = toFn(t);
    const r = await drag(page, from, [to[0], to[1] ?? from[1]]);
    console.log(`[${name}] ${JSON.stringify(r)}`);
    expect(r, '끄는 동안 · 놓은 뒤 범위(가장자리까지) · 브라우저 글 고름 0 · 표 고름').toEqual({ during: want, native: '', after: want, sel: true });
    expect(errs).toEqual([]);
  });
}

