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

/* ⑷ 칸 배경 이미지 «실제로 넣기» — 대조표 C 의 «배경 이미지 단추»는 있음만 쟀다(parity). 진짜 파일 입력(setInputFiles)으로 넣는다. */
const PNG_1PX = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
test('B4 칸 배경 이미지 — 파일 넣기 = 그 칸에만 그림 · 칸 자리·크기 무변 · 저장본에 실림 · ⌘Z 로 걷힘', async ({ page }) => {
  const s = await scene(page);
  await pickOnly(page, s.c1);
  const geo = () => page.evaluate((ids) => ids.map(id => { const k = document.getElementById(id); return [k.parentElement?.dataset.layout, k.style.gridColumn, k.offsetWidth, k.offsetHeight].join('|'); }), [s.c0, s.c1, s.c2]);
  const g0 = await geo();
  await page.evaluate(() => window.ensureHistoryCheckpoint?.('시험 기준'));
  await page.setInputFiles('#ss-bg-img-input', { name: 'p.png', mimeType: 'image/png', buffer: PNG_1PX });
  await page.waitForFunction((c1) => !!document.getElementById(c1).dataset.bgImg, s.c1);
  const r = await page.evaluate(({ c0, c1, c2 }) => ({
    img: getComputedStyle(document.getElementById(c1)).backgroundImage.startsWith('url('),
    others: [c0, c2].map(id => getComputedStyle(document.getElementById(id)).backgroundImage),
    saved: (window.getSerializedCanvas?.() || '').includes('data-bg-img'),
  }), s);
  expect(r).toEqual({ img: true, others: ['none', 'none'], saved: true });
  expect(await geo(), '칸 자리·크기 무변(그리드 그대로)').toEqual(g0);
  await page.evaluate(() => window.undo());
  expect(await page.evaluate((c1) => { const k = document.getElementById(c1); return [!!k?.dataset.bgImg, k && getComputedStyle(k).backgroundImage]; }, s.c1), '⌘Z = 그림 걷힘').toEqual([false, 'none']);
  expect(s.errs).toEqual([]);
});

/* ⑶ OS 클립보드 TSV — 옛 그리드 grdCopyRange 는 claimInternalClipboard(TSV) 로 OS 에도 올렸다(엑셀·시트에 붙으면 표).
   새 그리드 칸 범위 복사(frameGridCopyCells)도 같은 자로 올린다. ⇧클릭으로 고른 칸(D3)이 곧 «칸 범위»다. */
async function textScene(page) {
  const s = await scene(page);
  await page.evaluate(({ host }) => {
    const h = document.getElementById(host); window.frameGridResize(h, 3, 2);
    const sec = document.querySelector('.section-block');
    const put = (k, t) => { window.deselectAll(); window.selectSection(sec); window._activeFrame = k; window.addTextBlock('body', { content: t }); window._activeFrame = null; };
    const ks = [...h.children]; put(ks[0], '가'); put(ks[1], '나\t탭'); put(ks[3], '라');
    window.deselectAll(); window.__os = []; window._writeSpy = window.claimInternalClipboard;
    window.claimInternalClipboard = (t) => { window.__os.push(t); return window._writeSpy(t); };
  }, s);
  const ids = await page.evaluate(({ host }) => [...document.getElementById(host).children].map(k => k.id), s);
  return { ...s, ks: ids };
}
test('R5 ⇧로 고른 칸 범위 ⌘C → OS 에 TSV(행 = 줄바꿈 · 칸 = 탭 · 칸 안 탭/줄바꿈은 빈칸)', async ({ page }) => {
  const s = await textScene(page);
  await pickOnly(page, s.ks[0]);
  await shiftClick(page, s.ks[4]);
  expect(await page.evaluate(() => window.frameGridCopyCells()), '⇧로 고른 칸이 칸 범위 복사에 닿는다').toBe(true);
  expect(await page.evaluate(() => window.__os)).toEqual(['가\t나 탭\n라\t']);
  expect(s.errs).toEqual([]);
});
test('R6 글이 없는 칸 범위면 OS 에 «고디터 그리드 칸 w×h»(옛 그리드와 같은 말)', async ({ page }) => {
  const s = await textScene(page);
  await pickOnly(page, s.ks[2]);
  await shiftClick(page, s.ks[5]);
  expect(await page.evaluate(() => window.frameGridCopyCells())).toBe(true);
  expect(await page.evaluate(() => window.__os)).toEqual(['고디터 그리드 칸 1×2']);
  expect(s.errs).toEqual([]);
});
