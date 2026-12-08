/* frame-grid-webflow-path.dom.spec.js — 12248 ⓑ 부모로(현빈 12248 · 지디 261203 · 대성 브리프 ~/DS-12248-261203.md)
 *   경로 표시 «섹션 › 그리드 › 칸 r·c › 블럭» — 오른쪽 패널 맨 위 한 줄(#panel-right .gf-path) · 마디를 누르면 그 단계를 고른다(한 단계씩 올라감)
 *   P1 칸 안 블럭 고름 → 마디 넷 · 칸 마디 글 = «A•1»(12800 · 옛 «칸 1·1»)
 *   P2 «칸» 마디 누름 → 그 칸 고름 · 마디 셋(마지막 = 칸)
 *   P3 «그리드» 마디 누름 → 그리드(호스트) 고름 · 마디 둘
 *   P4 «섹션» 마디 누름 → 섹션 고름 · 경로 없음(섹션 패널)
 *   P5 틈 0 · 패딩 0 그리드(#13) — 블럭 고른 뒤 «그리드» 마디 = 그리드 고름(클릭으로 고를 자리가 없는 그리드의 길)
 *   P6 Esc = 한 겹 올라감(대조표 ⑶ · 지디 261207 · 옛 «Esc = 아무것도 안 고름» 뒤집음) — 블럭 → 칸
 *   P7 [지킴] 범위 = 프레임 그리드만 — 그리드 밖 블럭 고름엔 경로 없음
 * ⛔고정 대기 0. 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/frame-grid-webflow-path.dom.spec.js --workers=1 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

async function scene(page, { colGap = 40, cellPad = 24 } = {}) {
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async ({ colGap, cellPad }) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); const sec = c.querySelector('.section-block'); window.selectSection(sec);
    window._activeFrame = null;
    window.addTextBlock('body', { content: '그리드 밖 글' }); const out = [...sec.querySelectorAll('.text-block')].pop(); out.id = 'tOut';
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 1, colGap, cellPad }); const h = document.getElementById(id);
    window.deselectAll(); window._activeFrame = h.children[0]; window.addTextBlock('body', { content: '왼 칸 글' });
    const tb = [...h.children[0].querySelectorAll('.text-block')].pop(); tb.id = 'tA';
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; window.clearHistory?.();
    return { sec: sec.id, host: id, c0: h.children[0].id };
  }, { colGap, cellPad });
  /* 줌 넘김이 끝날 때까지(지디 판정 261204 W5 뿌리 · 실측 ×20 중 1: 잰 때 칸 74px → 누른 때 185px = 40%→100%)
     #canvas-scaler 는 transition: transform .15s(editor-canvas.css:325) · applyZoom(100) 은 그것을 안 끈다(editor.js:296 은 keepViewportCenter 때만)
     ⇒ 넘김이 늦게 시작하면 waitStableRect 가 40% 자리에서 «멈췄다»고 보고 누름이 기본 제목(addSection 의 .tb-h2)에 맞는다. 고정 대기 0 — 넘김의 finished 를 기다린다 */
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
    Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));
  return { errs, ...ids };
}
const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const picked = (page, s) => page.evaluate((s) => [...document.querySelectorAll('#canvas .selected')]
  .map((e) => (e.id === s.sec ? 'sec' : e.id === s.host ? 'host' : e.id === s.c0 ? 'cell:0' : e.id)), s);
const path = (page) => page.evaluate(() => [...document.querySelectorAll('#panel-right .gf-path [data-gf-path]')].map((e) => ({ lv: e.dataset.gfPath, t: e.textContent.trim() })));
const crumb = (page, lv) => page.locator(`#panel-right .gf-path [data-gf-path="${lv}"]`).click();
/* 9470 ①(현빈 12784 · 12248 ⓐ 뒤집음) — 첫 클릭 = 그리드 · 두 번째 클릭 = 칸 안 글 ⇒ 칸 안 블럭 고르기 = 두 번(자리는 누르기마다 다시 잼) */
async function clickText(page) { for (let i = 0; i < 2; i++) { const r = await waitStableRect(page, '#tA'); await page.mouse.click(r.left + 8, r.cy); await frames2(page); } }

test('P1 칸 안 블럭 고름 → 경로 마디 넷(섹션 › 그리드 › 칸 1·1 › 블럭)', async ({ page }) => {
  const s = await scene(page); await clickText(page);
  expect(await picked(page, s), '[전제] 블럭 고름(두 번째 클릭)').toContain('tA');
  const p = await path(page);
  expect(p.map((x) => x.lv)).toEqual(['section', 'grid', 'cell', 'block']);
  expect(p[2].t).toBe('A•1');   // 12800 — 보이는 이름 A•1(옛 «칸 1·1»)
  expect(s.errs).toEqual([]);
});

test('P2 «칸» 마디 누름 → 그 칸 고름 · 마디 셋', async ({ page }) => {
  const s = await scene(page); await clickText(page);
  await crumb(page, 'cell'); await frames2(page);
  expect((await picked(page, s)).filter((x) => x !== 'sec')).toEqual(['cell:0']);
  expect((await path(page)).map((x) => x.lv)).toEqual(['section', 'grid', 'cell']);
  expect(s.errs).toEqual([]);
});

test('P3 «그리드» 마디 누름 → 그리드 고름 · 마디 둘', async ({ page }) => {
  const s = await scene(page); await clickText(page);
  await crumb(page, 'grid'); await frames2(page);
  expect((await picked(page, s)).filter((x) => x !== 'sec')).toEqual(['host']);
  expect(await page.evaluate((id) => window._activeFrame?.id === id, s.host), '_activeFrame = 호스트').toBe(true);
  expect((await path(page)).map((x) => x.lv)).toEqual(['section', 'grid']);
  expect(s.errs).toEqual([]);
});

test('P4 «섹션» 마디 누름 → 섹션 고름 · 경로 없음', async ({ page }) => {
  const s = await scene(page); await clickText(page);
  await crumb(page, 'section'); await frames2(page);
  expect(await picked(page, s)).toEqual(['sec']);
  expect(await path(page)).toEqual([]);
  expect(s.errs).toEqual([]);
});

test('P5 #13 틈 0 · 패딩 0 그리드 — 블럭 고른 뒤 «그리드» 마디 = 그리드 고름', async ({ page }) => {
  const s = await scene(page, { colGap: 0, cellPad: 0 }); await clickText(page);
  await crumb(page, 'grid'); await frames2(page);
  expect((await picked(page, s)).filter((x) => x !== 'sec')).toEqual(['host']);
  expect(s.errs).toEqual([]);
});

test('P6 Esc = 한 겹 올라감 — 칸 안 블럭 → 그 칸(대조표 ⑶ · 옛 기대 = 아무것도 안 고름)', async ({ page }) => {
  const s = await scene(page); await clickText(page);
  await page.keyboard.press('Escape'); await frames2(page);
  expect((await picked(page, s)).filter((x) => x !== 'sec')).toEqual(['cell:0']);
  expect(s.errs).toEqual([]);
});

test('P7 [지킴] 그리드 밖 블럭 고름 = 경로 없음', async ({ page }) => {
  const s = await scene(page);
  const r = await waitStableRect(page, '#tOut'); await page.mouse.click(r.left + 8, r.cy); await frames2(page);
  expect(await picked(page, s), '[전제] 그리드 밖 글 고름').toContain('tOut');
  expect(await path(page)).toEqual([]);
  expect(s.errs).toEqual([]);
});
