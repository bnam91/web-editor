/* frame-grid-p2b.dom.spec.js — P2 남은 넷 (GRID-FRAME-MODE · 지디 261124 GO)
 * B1~B3 = D3 «여러 칸 골라 일괄»: 칸 하나 고른 뒤 ⇧클릭으로 같은 그리드의 칸을 더 고르고, 칸 패널에서 바꾼 값이 고른 칸 모두에 들어간다.
 *   (옛 그리드 «모든 칸» 여백·배경·모서리 = 대조표 A 행 · 열 기본값 없이 칸마다 박는다 = D3)
 * ⛔앱 0 · 9510 무접촉(_root-harness). 고정 대기 0(dom-fixed-wait-census).
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 3, rows: 1, cellPad: 24 }); const h = document.getElementById(id);
    for (const k of h.children) { const g = document.createElement('div'); g.className = 'gap-block'; g.dataset.type = 'gap'; g.style.height = '80px'; k.appendChild(g); }
    window.rebindAll(); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; window.clearHistory?.();
    return { host: id, c0: h.children[0].id, c1: h.children[1].id, c2: h.children[2].id };
  });
  return { errs, ...ids };
}
const pickOnly = (page, id) => page.evaluate((id) => { window.deselectAll(); const k = document.getElementById(id); k.classList.add('selected'); window._activeFrame = k; window.showFrameProperties(k); }, id);
async function shiftClick(page, id) {
  const a = await waitStableRect(page, `#${id}`);
  await page.keyboard.down('Shift'); await page.mouse.click(a.left + 6, a.top + 6); await page.keyboard.up('Shift');
}
const put = (page, id, v) => page.evaluate(({ id, v }) => {
  const el = document.getElementById(id); if (!el) return false;
  el.value = String(v); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); return true;
}, { id, v });
const look = (page, ids) => page.evaluate((ids) => ids.map(id => { const cs = getComputedStyle(document.getElementById(id)); return [cs.paddingTop, cs.backgroundColor, cs.borderTopLeftRadius].join(' '); }), ids);
const picked = (page, host) => page.evaluate((host) => [...document.getElementById(host).children].filter(k => k.classList.contains('fg-cell-selected')).map(k => k.id), host);

test('B1 칸 고르고 ⇧클릭 = 칸 더 고르기 · 칸 패널 값 → 고른 칸 모두(안 고른 칸 무변)', async ({ page }) => {
  const s = await scene(page);
  await pickOnly(page, s.c0);
  await shiftClick(page, s.c2);
  expect(await picked(page, s.host), '⇧클릭한 칸이 «고른 칸»에 든다(처음 칸 포함)').toEqual([s.c0, s.c2]);
  expect(await page.evaluate((c0) => window._activeFrame?.id === c0 && !!document.getElementById('ss-pady-num'), s.c0), '패널은 처음 칸 그대로').toBe(true);
  const before1 = (await look(page, [s.c1]))[0];
  expect(await put(page, 'ss-pady-num', 30)).toBe(true);
  expect(await put(page, 'ss-bg-hex', '#ffeecc')).toBe(true);
  expect(await put(page, 'ss-radius-num', 9)).toBe(true);
  const [l0, l1, l2] = await look(page, [s.c0, s.c1, s.c2]);
  expect(l0).toBe('30px rgb(255, 238, 204) 9px');
  expect(l2, '⇧로 고른 칸에도 같은 값').toBe(l0);
  expect(l1, '안 고른 칸은 무변').toBe(before1);
  expect(s.errs).toEqual([]);
});

test('B2 일괄 바꿈 = ⌘Z 한 번에 고른 칸 모두 되돌림', async ({ page }) => {
  const s = await scene(page);
  const orig = await look(page, [s.c0, s.c2]);
  await pickOnly(page, s.c0);
  await shiftClick(page, s.c2);
  expect(await picked(page, s.host)).toEqual([s.c0, s.c2]);
  await page.evaluate(() => window.ensureHistoryCheckpoint?.('시험 기준'));
  expect(await put(page, 'ss-pady-num', 30)).toBe(true);
  const mid = await look(page, [s.c0, s.c2]);
  expect(mid[0].startsWith('30px') && mid[1].startsWith('30px'), '전제 — 둘 다 바뀌었다').toBe(true);
  await page.evaluate(() => window.undo());
  expect(await look(page, [s.c0, s.c2]), '⌘Z 한 번 = 둘 다 원래').toEqual(orig);
  expect(s.errs).toEqual([]);
});

test('B3 ⇧ 없는 클릭이면 고른 칸이 풀린다 · 저장본에 «고름» 표식 0 · 다시 ⇧클릭 = 빼기', async ({ page }) => {
  const s = await scene(page);
  await pickOnly(page, s.c0);
  await shiftClick(page, s.c1);
  await shiftClick(page, s.c2);
  expect(await picked(page, s.host)).toEqual([s.c0, s.c1, s.c2]);
  expect(await page.evaluate(() => (window.getSerializedCanvas?.() || '').includes('fg-cell-selected')), '저장본에 고름 표식이 안 샌다').toBe(false);
  await shiftClick(page, s.c1);
  expect(await picked(page, s.host), '다시 ⇧클릭 = 빼기').toEqual([s.c0, s.c2]);
  const a = await waitStableRect(page, `#${s.c1}`);
  await page.mouse.click(a.left + 6, a.top + 6);
  expect(await picked(page, s.host), '⇧ 없는 클릭 = 풀림').toEqual([]);
  expect(s.errs).toEqual([]);
});
