/* frame-grid-9470-audit.dom.spec.js — 대성 75행 대조표(/tmp/newgrid-audit-261207.md) 에서 지디가 고른 넷 · 9470 판 · 261207
 *   A1 ⑸(#47) 머리띠 고른 채 ⌘X = 그리드 통째 잘림(데이터 잃음) → 옛처럼 막고 토스트(prop-grid.js:700 «칸 범위 지우기·잘라내기는 아직 안 돼요»)
 *   A2 ⑸(#48) 머리띠 고른 채 ⌘C = 그리드 통째 복사 → 막고 토스트 · ⌘V 해도 그리드 안 늘어남
 *   A3 ⑶(#9) Esc 한 겹씩 = 블럭 → 칸 → 그리드 → 풂(옛 editor.js:3487-3501 한 단계씩)
 *   A4 ⑴(#62·#66) 단추로 넣은 뒤 = 그 그리드 고름 · 칸마다 본문 «내용을 입력하세요.»(옛 grid-block.js:53 GRID_CELL_DEFAULT_TEXT · 옛 두 칸 꼴)
 *   A5 ⑺(#8) 안 고른 그리드 칸 위 지나감 = 그리드 통째(호스트 :hover · 칸 :hover 0) — 첫 클릭 = 블럭과 같은 결
 *      (⑺ 은 9470 ① 덮개 되살림 139efb202 로 같이 섬 — 빨강 대조 = b2025280c 의 css/editor-blocks.css·js/drag-utils.js)
 *   손 0: [+] 크기 · [+] 앞 줄 베끼기 · 우측 패널 · 우클릭 · 끌어 범위 · ⌘M · D · 빈 칸 안내
 * ⛔고정 대기 0. 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/frame-grid-9470-audit.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)
const { clickAt } = require('./_click-at.js');
/* ★찾개 바뀜(C7c 합친 머리 · 네갭 ⑷ 읽기 · 대성): C7c 235 _paintShortcutTips(js/settings/settings-store.js:209)가 새 섹션 단추 title 을 «새 섹션 추가  단축키» 로 고침(index.html:644 data-sc="addSection") → [title="새 섹션 추가"] 못 찾음
   → 같은 단추를 onclick 으로(C7c 툴바 시험 꼴 corrupt-open.dom.spec.js:8 · data-tip 은 settings:ready 뒤에야 생겨 onclick 이 늘 서 있음) · 누름 점(단추 가운데)·단언 그대로 */
const ADD_SEC = '.fp-btn.primary[onclick="addSection()"]';

const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));
const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 1, colGap: 40, cellPad: 24 }); const h = document.getElementById(id);
    window.deselectAll(); window._activeFrame = h.children[0]; window.addTextBlock('body', { content: '왼 칸 글' });
    [...h.children[0].querySelectorAll('.text-block')].pop().id = 'tA';
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; window.clearHistory?.();
    return { host: id, c0: h.children[0].id };
  });
  await page.evaluate((id) => document.getElementById(id).scrollIntoView({ block: 'center', behavior: 'instant' }), ids.host);
  await settle(page);
  return { errs, ...ids };
}
const picked = (page, s) => page.evaluate((s) => [...document.querySelectorAll('#canvas .selected')].filter((e) => !e.classList.contains('section-block'))
  .map((e) => (e.id === s.host ? 'host' : e.dataset.gridCell === 'true' ? 'cell' : e.id || (e.className || '').split(' ')[0])), s);
const grids = (page) => page.evaluate(() => document.querySelectorAll('#canvas [data-layout="grid"]').length);
async function hostThenBand(page, s) {
  await page.evaluate((host) => { const h = document.getElementById(host); window.deselectAll(); h.classList.add('selected'); window._activeFrame = h; window.showFrameProperties(h); window.showFrameHandles(h); }, s.host);
  await page.waitForFunction(() => !!document.querySelector('#ss-handles-overlay .fg-band[data-axis="col"][data-i="0"]'));
  const r = await waitStableRect(page, '#ss-handles-overlay .fg-band[data-axis="col"][data-i="0"]');
  await page.mouse.click(r.cx, r.cy); await frames2(page);
  await page.evaluate(() => { const t = document.getElementById('editor-toast'); if (t) { t.textContent = ''; t.classList.remove('show'); } });
}
const toast = (page) => page.evaluate(() => document.getElementById('editor-toast')?.textContent || '');

test('A1 ⑸ 머리띠 고른 채 ⌘X = 그리드 안 잘림 · 옛 토스트', async ({ page }) => {
  const s = await scene(page);
  await hostThenBand(page, s);
  await page.keyboard.press('Meta+x'); await frames2(page);
  expect(await grids(page), '★그리드 통째 잘림 0').toBe(1);
  expect(await page.evaluate((h) => document.getElementById(h)?.isConnected, s.host), '그 그리드 그대로').toBe(true);
  await expect.poll(() => toast(page), '옛 토스트').toContain("Cutting a cell range isn't supported yet");
  expect(s.errs).toEqual([]);
});

test('A2 ⑸ 머리띠 고른 채 ⌘C = 그리드 통째 복사 0(⌘V 해도 그리드 1) · 토스트', async ({ page }) => {
  const s = await scene(page);
  await hostThenBand(page, s);
  await page.keyboard.press('Meta+c'); await frames2(page);
  await expect.poll(() => toast(page), '막았다는 토스트').not.toBe('');
  await page.evaluate(() => { window.deselectAll(); window.selectSection(document.querySelector('#canvas .section-block')); });
  await page.keyboard.press('Meta+v'); await frames2(page);
  expect(await grids(page), '★⌘C 가 그리드 통째를 담지 않았다').toBe(1);
  expect(s.errs).toEqual([]);
});

test('A3 ⑶ Esc 한 겹씩 = 블럭 → 칸 → 그리드 → 풂', async ({ page }) => {
  const s = await scene(page);
  const at = async () => { const r = await waitStableRect(page, '#tA'); return { x: r.left + 8, y: r.cy }; };
  let p = await at(); await page.mouse.click(p.x, p.y); await frames2(page);
  p = await at(); await page.mouse.click(p.x, p.y); await frames2(page);
  expect(await picked(page, s), '[전제] 두 번째 클릭 = 글').toContain('tA');
  await page.keyboard.press('Escape'); await frames2(page);
  expect(await picked(page, s), '★Esc 1 = 칸').toEqual(['cell']);
  await page.keyboard.press('Escape'); await frames2(page);
  expect(await picked(page, s), '★Esc 2 = 그리드').toEqual(['host']);
  await page.keyboard.press('Escape'); await frames2(page);
  expect(await picked(page, s), 'Esc 3 = 풂').toEqual([]);
  expect(s.errs).toEqual([]);
});

test('A4 ⑴ 단추로 넣은 뒤 = 그 그리드 고름 · 칸마다 «내용을 입력하세요.»', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1000 });
  const errs = await bootApp(page);
  const add = await waitStableRect(page, ADD_SEC);
  await clickAt(page, add.cx, add.cy, { sel: `${ADD_SEC}, ${ADD_SEC} *` }, { label: 'add-section' });
  await expect.poll(() => page.evaluate(() => !!window.getSelectedSection?.())).toBe(true);
  const b = await waitStableRect(page, '#fp-newgrid-btn');
  await clickAt(page, b.cx, b.cy, { sel: '#fp-newgrid-btn, #fp-newgrid-btn *' }, { label: 'newgrid' });
  await expect.poll(() => grids(page)).toBe(1);
  const r = await page.evaluate(() => { const h = document.querySelector('#canvas [data-layout="grid"]');
    return { sel: h.classList.contains('selected'), others: [...document.querySelectorAll('#canvas .selected')].filter((e) => e !== h && !e.classList.contains('section-block')).length,
      cells: [...h.children].filter((k) => k.dataset.gridCell === 'true').map((k) => [...k.querySelectorAll('.text-block')].map((t) => t.textContent.trim())) }; });
  expect(r.sel, '★넣은 뒤 그 그리드 고름').toBe(true);
  expect(r.others, '다른 것 고름 0').toBe(0);
  expect(r.cells, '★옛 두 칸 꼴 = 칸마다 본문 하나').toEqual([['내용을 입력하세요.'], ['내용을 입력하세요.']]);
  expect(errs).toEqual([]);
});

test('A5 ⑺ 안 고른 그리드 칸 위 지나감 = 그리드 통째(호스트 :hover · 칸 :hover 0)', async ({ page }) => {
  const s = await scene(page);
  const r = await waitStableRect(page, `#${s.c0}`);
  await page.mouse.move(r.left + 6, r.top + 6); await frames2(page);
  const h = await page.evaluate(({ host, c0 }) => ({ host: document.getElementById(host).matches(':hover'), cell: document.getElementById(c0).matches(':hover'),
    fill: getComputedStyle(document.getElementById(host), '::after').content !== 'none' }), s);
  expect(h.host, '호스트 지나감').toBe(true);
  expect(h.cell, '★칸 단위 반짝임 0').toBe(false);
  expect(h.fill, '★호스트 통째 칠(::after)').toBe(true);
  expect(s.errs).toEqual([]);
});

/* A6·A6b(대성 261210 · 미카사 줄 5·6a «실클릭 ⌘C/V/X 금지 규칙» 을 갈음하는 헤드리스 근거 · 시험 = 샤샤):
   머리띠 고른 채 ⌘C·⌘X = 시스템 클립보드 무변 — OS 쓰기 문(electronAPI.clipboardWriteText · editor.js _writeInternalClipboardToOS) · navigator.clipboard.write(Text) 부름 0
   + 앱 안 클립 상태(window._internalClipboardTime · _internalClipboardText) 누르기 전과 같음 · 양성대조 A6b = 칸 범위(⇧) 고른 채 ⌘C = OS 쓰기 1(p2b R5 꼴 · 엿봄이 산 것) */
const clipSpy = (page) => page.evaluate(() => {
  window.__osw = [];
  const ea = window.electronAPI || {};
  window.electronAPI = new Proxy(ea, { get: (t, k) => (k === 'clipboardWriteText' ? (x) => { window.__osw.push(['electronAPI', String(x).length]); return Promise.resolve({ ok: true }); } : t[k]) });
  if (navigator.clipboard) for (const k of ['writeText', 'write']) { const o = navigator.clipboard[k]?.bind(navigator.clipboard); try { Object.defineProperty(navigator.clipboard, k, { configurable: true, value: (...a) => { window.__osw.push(['navigator.' + k, 1]); return o ? o(...a).catch(() => null) : Promise.resolve(); } }); } catch (_) { /* 못 덮으면 electronAPI 만 */ } }
});
const clipState = (page) => page.evaluate(() => ({ t: window._internalClipboardTime ?? null, text: window._internalClipboardText ?? null }));
test('A6 머리띠 고른 채 ⌘C·⌘X = 시스템 클립보드 무변(OS 쓰기 0) · 앱 안 클립 상태 무변', async ({ page }) => {
  const s = await scene(page);
  await hostThenBand(page, s);
  await clipSpy(page);
  const st0 = await clipState(page);
  await page.keyboard.press('Meta+c'); await frames2(page);
  await page.keyboard.press('Meta+x'); await frames2(page);
  expect({ os: await page.evaluate(() => window.__osw), st: await clipState(page), grids: await grids(page) }, 'A6 머리띠 ⌘C·⌘X = OS 쓰기 0 · 앱 안 클립 그대로 · 그리드 그대로').toEqual({ os: [], st: st0, grids: 1 });
  expect(s.errs).toEqual([]);
});
test('A6b [양성대조] 칸 범위(⇧) 고른 채 ⌘C = OS 쓰기 1(엿봄 산 것)', async ({ page }) => {
  const s = await scene(page);
  const ctr = (id) => page.evaluate((id) => { const b = document.getElementById(id).getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height - 8 }; }, id);
  const cells = await page.evaluate((h) => [...document.getElementById(h).children].filter((k) => window.isFrameGridCell(k)).map((k) => k.id), s.host);
  const p0 = await ctr(cells[0]); await page.mouse.click(p0.x, p0.y); await frames2(page);   // 첫 클릭 = 호스트
  await page.mouse.click(p0.x, p0.y); await frames2(page);                                   // 둘째 = 칸
  const p1 = await ctr(cells[1]); await page.keyboard.down('Shift'); await page.mouse.click(p1.x, p1.y); await page.keyboard.up('Shift'); await frames2(page);
  expect(await page.evaluate((h) => document.getElementById(h).querySelectorAll(':scope > .fg-cell-selected').length, s.host), '[전제] 칸 범위 둘').toBe(2);
  await clipSpy(page);
  await page.keyboard.press('Meta+c'); await frames2(page);
  await expect.poll(() => page.evaluate(() => window.__osw.length), { message: 'A6b 칸 범위 ⌘C = OS 쓰기 1', timeout: 3000 }).toBe(1);
  expect(s.errs).toEqual([]);
});
