/* frame-grid-webflow-select.dom.spec.js — 12248 ⓐ 고르기 순서(현빈 12248 · 지디 판정 261203 · 대성 브리프 ~/DS-12248-261203.md)
 *   새 순서(Webflow Quick Stack 꼴 · 프레임 그리드 호스트만 · 다른 프레임 손 0):
 *   W1 칸 안 블럭 한 번 클릭 = 그 블럭(#1)        W2 칸 빈 곳 한 번 클릭 = 그 칸(#2)       W3 칸 사이 틈 한 번 클릭 = 그리드(#3 · 지킴)
 *   W4 칸 안 글 더블클릭 = 바로 편집(#4)          W5 칸 빈 곳 더블클릭 = 칸 그대로(#5)      W6 틈 더블클릭 = 지금 그대로(#6 · 지킴 · 실측 = 그리드 고름·진입 0)
 *   W7 칸 속 중첩 프레임 한 번 클릭 = 그 프레임(#7) W8 블럭 고른 뒤 ⇧+다른 칸 블럭 = 블럭 다중(#10)
 *   W9 칸 고른 뒤 ⇧+다른 칸 블럭 = 블럭 더함 · 칸 ⇧(fg-cell-selected) 안 탐(#9)
 *   W10 그리드 고른 채 칸 안 블럭을 잡아 끌면 = 그리드째 끌림 · 블럭은 제 칸 그대로(#12)
 *   (#8 ⇧ 칸 빈 곳 = frame-grid-p2b B1 · #11 그리드 고른 뒤 ⇧ = 지금 그대로 · #13 틈0 그리드 = ⓑ 경로·레이어 · #15 Esc 손 0)
 * 누르는 점은 «누르기 직전» 멈춘 사각형으로 다시 잰다(frame-grid-p1 G8 규율) · [전제] 그 점이 대상 위다.
 * ⛔고정 대기 0(waitForFunction · 두 프레임). 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/frame-grid-webflow-select.dom.spec.js --workers=1 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => {
    window.applyZoom?.(100);   // 줌 고정 — 맞춤 줌(≈0.4)이면 틈 16px·글 23px 로 누를 자리가 작고 줌이 늦게 서 자리가 옮겨짐(탐침 실측)
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block'));
    window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 1, colGap: 40, cellPad: 24 }); const h = document.getElementById(id);
    const put = (k, txt, tid) => { window.deselectAll(); window._activeFrame = h.children[k]; window.addTextBlock('body', { content: txt });
      const tb = [...h.children[k].querySelectorAll('.text-block')].pop(); tb.id = tid; return tb; };
    put(0, '왼 칸 글', 'tA'); put(1, '오른 칸 글', 'tB');
    const nf = window.makeFrameBlock({ bg: '#dddddd' });   // 칸 속 중첩 프레임(#7) — 만들기 함수로 짓고 칸에 바로 붙임(넣기 길의 자리 해석과 무관)
    if (nf) { nf.id = 'nF'; nf.style.height = '80px'; nf.style.minHeight = '80px'; h.children[1].appendChild(nf); }
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; window.clearHistory?.();
    return { host: id, c0: h.children[0].id, c1: h.children[1].id, nf: !!nf && h.children[1].contains(document.getElementById('nF')) };
  });
  /* 줌 넘김이 끝날 때까지(지디 판정 261204 W5 뿌리 · 실측 ×20 중 1: 잰 때 칸 74px → 누른 때 185px = 40%→100%)
     #canvas-scaler 는 transition: transform .15s(editor-canvas.css:325) · applyZoom(100) 은 그것을 안 끈다(editor.js:296 은 keepViewportCenter 때만)
     ⇒ 넘김이 늦게 시작하면 waitStableRect 가 40% 자리에서 «멈췄다»고 보고 누름이 기본 제목(addSection 의 .tb-h2)에 맞는다. 고정 대기 0 — 넘김의 finished 를 기다린다 */
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
    Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));
  return { errs, ...ids };
}
const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
/* 고른 것 — 섹션 표식은 «고른 블럭»이 아니다(p1 G8 과 같은 자) */
const picked = (page, s) => page.evaluate((s) => [...document.querySelectorAll('#canvas .selected')].filter((e) => !e.classList.contains('section-block'))
  .map((e) => (e.id === s.host ? 'host' : e.dataset.gridCell === 'true' ? `cell:${e.id === s.c0 ? 0 : 1}` : e.id === 'nF' ? 'nF' : e.classList.contains('text-block') ? e.id : (e.className || '').split(' ')[0])), s);
const editing = (page) => page.evaluate(() => !!document.querySelector('#canvas .editing') || !!document.activeElement?.isContentEditable);
const pt = {
  text: async (page, id) => { const r = await waitStableRect(page, `#${id}`); return { x: r.left + 8, y: r.cy }; },
  cellCorner: async (page, id) => { const r = await waitStableRect(page, `#${id}`); return { x: r.left + 6, y: r.top + 6 }; },   // 칸 안쪽 여백(cellPad 24) = 칸 빈 곳
  gap: async (page, s) => { const a = await waitStableRect(page, `#${s.c0}`), b = await waitStableRect(page, `#${s.c1}`); return { x: (a.left + a.width + b.left) / 2, y: a.cy }; },
  nf: async (page) => { const r = await waitStableRect(page, '#nF'); return { x: r.cx, y: r.cy }; },
};
const hitOwn = (page, p, s) => page.evaluate(({ x, y, s }) => document.elementFromPoint(x, y) === document.getElementById(s.host), { ...p, s });   // 틈 = 칸 밖 · 호스트 제 자리
const pickOnly = (page, id) => page.evaluate((id) => { window.deselectAll(); const k = document.getElementById(id); k.classList.add('selected'); window._activeFrame = k; window.showFrameProperties(k); }, id);

test('W1 #1 칸 안 블럭 한 번 클릭 = 그리드 전체(9470 ①(현빈 12784 · 지디 261207 · 12248 ⓐ 뒤집음))', async ({ page }) => {
  const s = await scene(page); const p = await pt.text(page, 'tA');
  await page.mouse.click(p.x, p.y); await frames2(page);
  expect(await picked(page, s), '첫 클릭 = 호스트(옛 12248 ⓐ 기대 = 그 블럭)').toEqual(['host']);
  expect(s.errs).toEqual([]);
});

test('W2 #2 칸 빈 곳 한 번 클릭 = 그리드 전체(9470 ①(현빈 12784 · 지디 261207 · 12248 ⓐ 뒤집음))', async ({ page }) => {
  const s = await scene(page); const p = await pt.cellCorner(page, s.c0);
  await page.mouse.click(p.x, p.y); await frames2(page);
  expect(await picked(page, s), '첫 클릭 = 호스트(옛 12248 ⓐ 기대 = 그 칸)').toEqual(['host']);
  expect(s.errs).toEqual([]);
});

test('W3 #3 [지킴] 칸 사이 틈 한 번 클릭 = 그리드', async ({ page }) => {
  const s = await scene(page); const p = await pt.gap(page, s);
  expect(await hitOwn(page, p, s), '[전제] 틈 = 칸 밖 호스트 자리').toBe(true);
  await page.mouse.click(p.x, p.y); await frames2(page);
  expect(await picked(page, s)).toEqual(['host']);
  expect(s.errs).toEqual([]);
});

test('W4 #4 칸 안 글 더블클릭(아무것도 안 고른 채) = 그 글 고름 · 편집 아님(9470 ⓑ (가) · 지디 261207 · 12248 ⓐ 뒤집음)', async ({ page }) => {
  const s = await scene(page); const p = await pt.text(page, 'tA');
  await page.mouse.dblclick(p.x, p.y); await frames2(page);
  expect(await picked(page, s)).toContain('tA');
  expect(await editing(page), '편집 아님(옛 12248 ⓐ 기대 = 바로 편집 · 편집은 그다음 더블클릭·Enter)').toBe(false);
  expect(s.errs).toEqual([]);
});

test('W5 #5 칸 빈 곳 더블클릭 = 칸 그대로 · 편집 아님', async ({ page }) => {
  const s = await scene(page); const p = await pt.cellCorner(page, s.c0);
  // 지디 판정 261204 — 흔들림 뿌리 찾기: 누르기 직전 그 점의 elementFromPoint · 이벤트마다 e.target · 끝난 뒤 고른 것 · 글 블럭 목록(실패 때만 DBG 한 줄)
  const pre = await page.evaluate(({ x, y }) => { const d = (e) => (e ? `${e.id || '-'}.${(e.className || '').toString().split(' ').slice(0, 2).join('.')}` : 'null');
    window.__w5 = []; for (const t of ['pointerdown', 'mousedown', 'click', 'dblclick']) window.addEventListener(t, (e) => window.__w5.push(`${t}:${d(e.target)}`), true);
    window.__w5d = d; window.__w5r = () => { const r = (q) => { const b = document.querySelector(q)?.getBoundingClientRect(); return b ? [Math.round(b.top), Math.round(b.bottom)] : null; };
      return { fonts: document.fonts.status, c0: r(`#${window.__c0}`), h2: r('#canvas .tb-h2'), scroll: document.getElementById('canvas-area')?.scrollTop }; };
    return d(document.elementFromPoint(x, y)); }, p);
  const preR = await page.evaluate((c0) => { window.__c0 = c0; return window.__w5r(); }, s.c0);
  await page.mouse.dblclick(p.x, p.y); await frames2(page);
  const got = await picked(page, s);
  if (JSON.stringify(got) !== JSON.stringify(['cell:0'])) console.log('DBG W5', JSON.stringify({ p, pre, preR, postR: await page.evaluate(() => window.__w5r()), got, ev: await page.evaluate(() => window.__w5),
    after: await page.evaluate(({ x, y }) => window.__w5d(document.elementFromPoint(x, y)), p),
    texts: await page.evaluate(() => [...document.querySelectorAll('#canvas .text-block')].map((t) => `${t.id}@${t.parentElement?.id}:${t.textContent.slice(0, 12)}`)) }));
  expect(got).toEqual(['cell:0']);
  expect(await editing(page)).toBe(false);
  expect(s.errs).toEqual([]);
});

test('W6 #6 [지킴] 틈 더블클릭 = 지금 그대로(실측 953e1b1b2: 그리드 고름 · 진입 표식 0 · 편집 아님)', async ({ page }) => {
  const s = await scene(page); const p = await pt.gap(page, s);
  await page.mouse.dblclick(p.x, p.y); await frames2(page);
  // ⓐ 표 #6 은 코드 읽음으로 «진입»이라 적었으나 실측은 «그리드 고름 · 진입 0» — 판정 «지금 그대로» = 이 실측을 지킴
  expect(await picked(page, s)).toEqual(['host']);
  expect(await page.evaluate((id) => window._enteredFrame?.id === id, s.host), '진입 표식').toBe(false);
  expect(await editing(page)).toBe(false);
  expect(s.errs).toEqual([]);
});

test('W7 #7 칸 속 중첩 프레임 한 번 클릭 = 그리드 전체(9470 ①(현빈 12784 · 지디 261207 · 12248 ⓐ 뒤집음))', async ({ page }) => {
  const s = await scene(page);
  expect(s.nf, '[전제] 칸 2 안 중첩 프레임').toBe(true);
  const p = await pt.nf(page);
  await page.mouse.click(p.x, p.y); await frames2(page);
  expect(await picked(page, s), '첫 클릭 = 호스트(옛 12248 ⓐ 기대 = 그 프레임)').toEqual(['host']);
  expect(s.errs).toEqual([]);
});

test('W8 #10 블럭 고른 뒤 ⇧+다른 칸 블럭 = 블럭 둘 · 칸 ⇧ 표식 0', async ({ page }) => {
  const s = await scene(page);
  await page.evaluate(() => window.selectBlock('tA')); await frames2(page);
  const p = await pt.text(page, 'tB');
  await page.keyboard.down('Shift'); await page.mouse.click(p.x, p.y); await page.keyboard.up('Shift'); await frames2(page);
  expect((await picked(page, s)).sort()).toEqual(['tA', 'tB']);
  expect(await page.evaluate(() => document.querySelectorAll('.fg-cell-selected').length)).toBe(0);
  expect(s.errs).toEqual([]);
});

/* ★기대 바뀜(지디 261209 판정 (가) 칸 범위 · 대성): 12248 #9 = 물을 것으로 남음 · 판정 = «고른 단위가 다음 ⇧ 의 단위»(칸 고름 → 칸 범위 · 블럭 고름 → 블럭 다중 = shift-range-22 S6)
   · 칸 범위 = ⌘M(13617 엑셀 꼴) 입구 · 누른 점 임자 칸 = frame-grid.js:674 _cellOf · 옛 «블럭 더함 · 칸 ⇧ 안 탐» 뒤집힘 */
test('W9 #9 칸 고른 뒤 ⇧+다른 칸 «블럭 위» = 칸 범위(fg-cell-selected · 그 두 칸) · 블럭 더함 0', async ({ page }) => {
  const s = await scene(page);
  await pickOnly(page, s.c0); await frames2(page);
  const p = await pt.text(page, 'tB');
  await page.keyboard.down('Shift'); await page.mouse.click(p.x, p.y); await page.keyboard.up('Shift'); await frames2(page);
  const r = await page.evaluate((c0) => { const kB = document.getElementById('tB').closest('[data-grid-cell]'); const ps = [...document.querySelectorAll('.fg-cell-selected')];
    return { c0: ps.some((k) => k.id === c0), cB: !!kB && ps.includes(kB), tB: document.getElementById('tB').classList.contains('selected') }; }, s.c0);
  expect(r, 'W9 칸 고름 뒤 ⇧ = 칸 범위(처음 칸·누른 칸 둘 다) · 블럭 더함 0').toEqual({ c0: true, cB: true, tB: false });
  expect(s.errs).toEqual([]);
});

/* ★기대 바뀜(빚 · 네갭 가름 · 현빈 13125·13131 94 «칸 안 블럭 끌기 = 그 블럭» · block-drag.js:663): 고른 그리드에서도 칸 안 블럭을 잡아 끌면 = 그 블럭 · 옛 #12(그리드째) → 94 로 뒤집힘 · 둘째 짝 = «호스트 제자리(부모·차례 같음)» · 놓은 칸 기록만(대성 확인) */
test('W10 #12 그리드 고른 채 칸 안 블럭을 잡아 끌면 = 그 블럭 끌림 · 그리드(호스트)는 제자리', async ({ page }) => {
  const s = await scene(page);
  await pickOnly(page, s.host); await frames2(page);
  const p = await pt.text(page, 'tA'), to = await pt.cellCorner(page, s.c1);
  await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.mouse.move(p.x + 10, p.y + 10, { steps: 3 });
  await page.mouse.move(to.x + 30, to.y + 30, { steps: 12 }); await frames2(page);
  const hostAt0 = await page.evaluate((id) => { const h = document.getElementById(id); return [h.parentElement?.id || h.parentElement?.className, [...h.parentElement.children].indexOf(h)]; }, s.host);
  const drag = await page.evaluate((id) => { const ds = [...document.querySelectorAll('.dragging')], t = document.getElementById('tA'); return { n: ds.length, host: ds.some((e) => e.id === id), block: ds.length === 1 && (ds[0] === t || ds[0].contains(t)) }; }, s.host);
  await page.mouse.up(); await frames2(page);
  expect(drag, '끌리는 것 = 그 블럭(호스트 아님)').toEqual({ n: 1, host: false, block: true });
  const after = await page.evaluate((id) => { const h = document.getElementById(id); return { at: [h.parentElement?.id || h.parentElement?.className, [...h.parentElement.children].indexOf(h)], cell: document.getElementById('tA').closest('[data-grid-cell]')?.id || null }; }, s.host);
  test.info().annotations.push({ type: 'W10 놓은 뒤 블럭 칸', description: String(after.cell) });
  expect(after.at, '그리드(호스트)는 제자리(옛 «블럭은 제 칸» 의 짝 = 끌린 쪽이 아닌 것은 그대로)').toEqual(hostAt0);
  expect(s.errs).toEqual([]);
});
