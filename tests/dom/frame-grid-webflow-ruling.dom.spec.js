/* frame-grid-webflow-ruling.dom.spec.js — 12248 ⓐ 사용 길 빈틈 둘(지디 판정 261204 · 대성 전달 · 근거 Figma)
 *   ① 투명 — 칸 «직속» 이미지·아이콘(text-frame 없는 블럭)도 한 번 클릭 = 그 블럭(칸이 안 먹음 · 글의 text-frame 예외와 같은 꼴)
 *      R1 이미지 · R2 아이콘                                    (뿌리 js/block-drag.js:89 _isInsideUnselectedFrame)
 *   ② A — 그리드(호스트)를 고른 «뒤» 한 번 클릭: 칸 빈 곳 = 그 칸 · 칸 안 블럭 = 그 블럭(옛: 호스트 그대로)
 *      R3 칸 빈 곳 · R4 칸 안 글 · R5 칸 안 이미지
 *   R6 [지킴] 그리드 통째 끌기는 남는다 — 그리드 고른 채 테두리(호스트 가장자리)에서 끌면 호스트가 끌림 · 틈은 고르면 열 너비 손잡이(frame-grid.js:526) · 레이어 호스트 줄은 끌 수 있다
 *      (칸 안 블럭을 잡아 끌면 그리드째 = frame-grid-webflow-select W10 그대로) · 셀 합치기 손 0
 * 누르는 점은 «누르기 직전» 멈춘 사각형으로 다시 잰다 · [전제] 그 점이 대상 위다 · ⛔고정 대기 0. */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); sec.querySelectorAll('[data-text-frame]').forEach((t) => t.remove());
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 1, colGap: 40, cellPad: 24 }); const h = document.getElementById(id);
    const KIND = '.text-block, .asset-block, .icon-circle-block';
    const put = (k, fn, nid) => { window.deselectAll(); window.selectSection(sec); window._activeFrame = h.children[k];
      const before = new Set(c.querySelectorAll(KIND)); fn(); const n = [...c.querySelectorAll(KIND)].find((e) => !before.has(e)); if (n) n.id = nid; return n; };
    put(0, () => window.addTextBlock('body', { content: '왼 칸 글' }), 'tA');
    put(0, () => { const cv = document.createElement('canvas'); cv.width = 120; cv.height = 80; const g = cv.getContext('2d'); g.fillStyle = '#58a'; g.fillRect(0, 0, 120, 80);
      window.addAssetBlock(null, { imgSrc: cv.toDataURL('image/png') }); }, 'iA');
    put(1, () => window.addIconCircleBlock(), 'kB');
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; window.clearHistory?.();
    const at = (x) => document.getElementById(x)?.closest('[data-grid-cell]')?.id || null;
    return { host: id, c0: h.children[0].id, c1: h.children[1].id, where: { tA: at('tA'), iA: at('iA'), kB: at('kB') } };
  });
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
    Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));
  // 장면 꾸밈 부드러운 스크롤 끊기(44cd9c191 G8 뿌리)
  await page.evaluate((hid) => document.getElementById(hid).scrollIntoView({ block: 'center', behavior: 'instant' }), ids.host);
  expect(ids.where, '[전제] 글·이미지 = 칸 1 · 아이콘 = 칸 2').toEqual({ tA: ids.c0, iA: ids.c0, kB: ids.c1 });
  return { errs, ...ids };
}
const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const picked = (page, s) => page.evaluate((s) => [...document.querySelectorAll('#canvas .selected')].filter((e) => !e.classList.contains('section-block'))
  .map((e) => (e.id === s.host ? 'host' : e.dataset.gridCell === 'true' ? `cell:${e.id === s.c0 ? 0 : 1}` : e.id || (e.className || '').split(' ')[0])), s);
const mid = async (page, id) => { const r = await waitStableRect(page, `#${id}`); return { x: r.cx, y: r.cy }; };
const corner = async (page, id) => { const r = await waitStableRect(page, `#${id}`); return { x: r.left + 6, y: r.top + 6 }; };
const gap = async (page, s) => { const a = await waitStableRect(page, `#${s.c0}`), b = await waitStableRect(page, `#${s.c1}`); return { x: (a.left + a.width + b.left) / 2, y: a.top + 12 }; };
/* 누르기 — [전제] 그 점이 대상 사각형 안(골라진 그리드는 덮개라 맨 위 요소 = 호스트 · 그래서 «자리»로 잰다) · 실패 때만 DBG(×20 규칙) */
async function press(page, p, id) {
  const pre = await page.evaluate(({ x, y, id }) => { const b = document.getElementById(id).getBoundingClientRect(); const e = document.elementFromPoint(x, y);
    return { ok: x > b.left && x < b.right && y > b.top && y < b.bottom, at: e ? `${e.id || '-'}.${String(e.className).split(' ')[0]}` : null }; }, { ...p, id });
  expect(pre.ok, `[전제] 누를 점이 ${id} 안 (맨 위 ${pre.at})`).toBe(true);
  await page.mouse.click(p.x, p.y); await frames2(page);
}
async function hostPicked(page, s) {   // 그리드 고르기 = ⓐ 길(틈 한 번 클릭)
  await press(page, await gap(page, s), s.host);
  expect(await picked(page, s), '[전제] 그리드 고름').toEqual(['host']);
}

test('R1 ① 칸 직속 이미지 첫 클릭 = 그리드 전체(9470 ①(현빈 12784 · 지디 261207 · 12248 ⓐ 뒤집음) · 칸 직속 투명은 R5 두 번째 클릭이 지킴)', async ({ page }) => {
  const s = await scene(page);
  await press(page, await mid(page, 'iA'), 'iA');
  expect(await picked(page, s), '첫 클릭 = 호스트(옛 12248 ⓐ 기대 = 그 이미지)').toEqual(['host']);
  expect(s.errs).toEqual([]);
});

test('R2 ① 칸 직속 아이콘 첫 클릭 = 그리드 전체 · 두 번째 클릭 = 그 아이콘(9470 ①(현빈 12784 · 지디 261207 · 12248 ⓐ 뒤집음))', async ({ page }) => {
  const s = await scene(page);
  await press(page, await mid(page, 'kB'), 'kB');
  expect(await picked(page, s), '첫 클릭 = 호스트(옛 12248 ⓐ 기대 = 그 아이콘)').toEqual(['host']);
  await press(page, await mid(page, 'kB'), 'kB');
  expect(await picked(page, s), '두 번째 클릭 = 그 아이콘(칸 아님)').toContain('kB');
  expect(s.errs).toEqual([]);
});

test('R3 ② 그리드 고른 뒤 칸 빈 곳 클릭 = 그 칸', async ({ page }) => {
  const s = await scene(page); await hostPicked(page, s);
  await press(page, await corner(page, s.c1), s.c1);
  expect(await picked(page, s)).toEqual(['cell:1']);
  expect(s.errs).toEqual([]);
});

test('R4 ② 그리드 고른 뒤 칸 안 글 클릭 = 그 글', async ({ page }) => {
  const s = await scene(page); await hostPicked(page, s);
  const r = await waitStableRect(page, '#tA');
  await press(page, { x: r.left + 8, y: r.cy }, 'tA');
  const got = await picked(page, s);
  expect(got, '글 고름').toContain('tA');
  expect(got, '호스트 아님').not.toContain('host');
  expect(s.errs).toEqual([]);
});

test('R5 ② 그리드 고른 뒤 칸 안 이미지 클릭 = 그 이미지', async ({ page }) => {
  const s = await scene(page); await hostPicked(page, s);
  await press(page, await mid(page, 'iA'), 'iA');
  const got = await picked(page, s);
  expect(got).toContain('iA');
  expect(got).not.toContain('host');
  expect(s.errs).toEqual([]);
});

/* ★기대 뒤집음(대성 판정 · 네갭 읽기 · 앱 결함 아님): 고른 그리드 «칸 자리» 누름 끌기 = 칸 범위(106 ① 지디 (ㄱ) «고른 그리드 안 칸 자리에서 시작한 끌기 = 칸 범위 · 그리드째 옮김 아님» · frame-grid.js _onRangePress 창 capture)
   · 9470 새 그리드 = 칸이 호스트를 꽉 채움(패딩 0) → «칸 밖 테두리 점» 없음(왼 안 3px = 칸 c0 자리 · 지혜맥 cf5bc6d61 DBG) ⇒ 앞부분 = «범위 · 그리드째 0» · 그리드째 끌기 = 레이어 호스트 줄(뒷부분 그대로) */
test('R6 [지킴] 고른 그리드 테두리(= 칸 자리) 끌기 = 칸 범위 · 그리드째 0 · 그리드째 끌기 = 레이어 호스트 줄', async ({ page }) => {
  const s = await scene(page);
  // 그리드 고르기 = 레이어 호스트 줄(틈 클릭으로 고르면 바로 이은 같은 자리 누름이 더블클릭 몸짓으로 읽힌다)
  await page.evaluate((id) => document.getElementById(id)._layerItem.click(), s.host); await frames2(page);
  expect(await picked(page, s), '[전제] 그리드 고름').toEqual(['host']);
  // 고른 그리드의 틈 = 열 너비 손잡이 .fg-gutter(js/frame-grid.js:526 · DBG R6 실측) → 통째 끌기는 «테두리»(호스트 왼 가장자리 안 3px)에서
  const hr = await waitStableRect(page, `#${s.host}`), cr = await waitStableRect(page, `#${s.c0}`);
  /* ★누름 점 고침(빚 · 네갭 가름 · UI 판정 근거 있음): 왼 테두리 «가운데»는 9470 새 그리드 «변 손잡이»(overlay-handles.js:309 _grdHandlePoint — 변 = 두 모서리 가운데 · 설계된 UI)가 덮음
     → 같은 왼 테두리 안 3px · 세로 = 호스트 위끝에서 1/4(모서리 손잡이·변 손잡이 둘 다 피함) · 단언(그리드째 끌림·레이어 호스트 줄 끌기) 그대로 */
  const p = { x: hr.left + 3, y: hr.top + hr.height / 4 }, to = { x: p.x, y: p.y + 160 };   // waitStableRect = { left, top, width, height, cx, cy }(bottom 없음 · 634cab27f 의 NaN 고침)
  expect(await page.evaluate(({ x, y, id }) => { const e = document.elementFromPoint(x, y); return !!e && document.getElementById(id).contains(e) && !e.closest('.fg-gutter'); }, { ...p, id: s.host }), '[전제] 테두리 점(= 칸 c0 자리) = 호스트 안 · 손잡이 아님').toBe(true);
  await page.evaluate(({ x, y }) => { const e = document.elementFromPoint(x, y); window.__dbg = { at: e ? `${e.id || '-'}.${String(e.className).split(' ')[0]}` : null, drg: e?.closest('[draggable="true"]')?.id || null,
    af: window._activeFrame?.id || null, ae: document.activeElement?.id || document.activeElement?.tagName, ev: [] };
    ['pointerdown', 'mousedown', 'dragstart'].forEach((t) => document.addEventListener(t, (ev) => window.__dbg.ev.push(`${t}:${ev.target.id || ev.target.className}:${ev.defaultPrevented}`), { capture: true, once: true })); }, p);
  await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.mouse.move(p.x + 10, p.y + 10, { steps: 3 });
  await page.mouse.move(to.x, to.y, { steps: 12 }); await frames2(page);
  const drag = await page.evaluate((id) => [...document.querySelectorAll('.dragging')].map((e) => (e.id === id ? 'host' : e.id || e.className)), s.host);
  const rangeDuring = await page.evaluate((id) => document.getElementById(id).querySelectorAll(':scope > .fg-cell-selected').length, s.host);   // 끄는 동안 칸 범위 표식(106 X1b 꼴)
  await page.mouse.up(); await page.waitForFunction(() => !document.querySelector('.dragging')); await frames2(page);
  if (drag.length !== 0 || rangeDuring < 1) console.log('DBG R6', JSON.stringify({ drag, rangeDuring, ...(await page.evaluate(() => window.__dbg)) }));
  expect({ drag, range: rangeDuring >= 1 }, '고른 그리드 테두리(칸 자리) 끌기 = 칸 범위 · 그리드째 0(106 ① (ㄱ))').toEqual({ drag: [], range: true });
  expect(await page.evaluate((id) => { const it = document.getElementById(id)._layerItem; const h = it?.matches('[draggable="true"]') ? it : it?.querySelector('[draggable="true"]'); return !!h; }, s.host), '레이어 호스트 줄 끌기').toBe(true);
  expect(s.errs).toEqual([]);
});
