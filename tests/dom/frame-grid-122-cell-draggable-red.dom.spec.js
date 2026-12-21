/* frame-grid-122-cell-draggable-red.dom.spec.js — 시트 0.9.15 122행 NEWGRID-CELL-DRAGGABLE-LEAK-01 · 빨 먼저(intel-탑-b-ngopen · 탑-b 261216 · 앱 0)
 *   설계: 새 그리드 칸 = draggable="false"(js/block-drag.js:3141 _bindFrameOwnDrag · 칸은 자리다 P2a H1)
 *   샘: 칸 안 글을 누르면 칸(그릇 프레임) pointerdown 이 draggable 을 끄고 누름-끝에 «true» 로 되켬(js/block-drag.js:4146-4147 · 칸 갈래 0)
 *       → 칸 A draggable="true" 가 저장 직렬화(serializeProject)에 실림 · ⌘Z→⇧⌘Z 뒤엔 다시 묶여 "false" = 문서 다름(수지 판66 S1 S2 S3 S6 S10 S11)
 *       시험 쪽은 c234fd65f(newgrid-scenarios-v1-s layerCheck ③)가 draggable 을 빼고 견줘 피해 갔다 → 앱 뿌리는 그대로
 *   인텔 자물쇠 한 판 ×3(바탕 ng 25578fbfa): R2·R4 빨 3/3 · R1·R3·K1·K2 초 3/3 — 빨 글의 «쓴 자리» = block-drag.js:4147 누름-끝(_onPressEnd · :829 done) 만
 *   R1(초 · 대조) 칸 A 안 글 진짜 클릭 둘 → 칸 A draggable="true" 없음 — 누름-끝이 true 를 쓰긴 하나 뒤 고름 길이 false 로 덮음
 *   R2(빨 기대) 글 고름 → 더블클릭 편집 → 치기 → Esc = 칸 A 화면·저장본(serializeProject) draggable="true" 없음
 *   R3(초 · 대조) 글 고름 → Esc → 칸 빈 데 클릭(칸 고름) = 칸 A draggable="true" 없음
 *   R4(빨 기대) 글 고름 → 칸 안 진짜 끌기 30px = 칸 A draggable="true" 없음
 *   K1(초 · 대조) 누름 전 칸 A 저장 draggable="true" 없음(설계 false) · K2(초 · 양성 대조) 보통 프레임 안 글 누름 = 그 프레임 draggable="true"(설계)
 *   기록기(addInitScript setAttribute 감쌈) = 칸에 draggable="true" 쓴 호출 자리만 빨 글에 실음 · 앱 동작 무변
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/frame-grid-122-cell-draggable-red.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 새 그리드 만들기 = 관리자 입구(13579 ④)

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));

/* grid = true → 2×1 새 그리드 칸 A 에 글 tA · false → 보통 프레임 안 글 tA */
async function scene(page, { grid = true } = {}) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  /* 기록기: 새 그리드 칸에 draggable="true" 를 쓰는 호출 자리(스택 둘째~넷째 줄) — 빨 글에 실어 고칠 자리를 바로 보이게(앱 동작 무변) */
  await page.addInitScript(() => { const set = Element.prototype.setAttribute; window.__dragTrue = [];
    Element.prototype.setAttribute = function (n, v) { if (n === 'draggable' && String(v) === 'true' && this.dataset && this.dataset.gridCell === 'true')
      window.__dragTrue.push((new Error().stack || '').split('\n').slice(2, 5).map((l) => l.trim().replace(/^at /, '').replace(/https?:\/\/[^/]+/, '')).join(' < '));
      return set.call(this, n, v); }; });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async (grid) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = [...c.querySelectorAll('.section-block')].pop(); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    let box;
    if (grid) {
      const id = window.addFrameGrid({ cols: 2, rows: 1, colGap: 16, rowGap: 16, cellPad: 8 });
      box = [...document.getElementById(id).children].filter((k) => window.isFrameGridCell(k))[0];
    } else {
      window.addFrameBlock?.(); box = [...sec.querySelectorAll('.frame-block')].pop();
    }
    if (!box) return null;
    window.deselectAll(); window._activeFrame = box; window.addTextBlock('body', { content: '칸 안 글' }); [...box.querySelectorAll('.text-block')].pop().id = 'tA';
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null;
    window.buildLayerPanel(); window.clearHistory?.(); window.pushHistory?.();
    return { box: box.id };
  }, grid);
  await settle(page);
  return { errs, ...(ids || {}) };
}

/* 저장 직렬화 안 그 id 여는 꼬리표의 draggable 값(없으면 null) — 직렬화 꼴(객체 깊이)에 기대지 않게 문자열 전부를 훑음 */
const savedDraggable = (page, id) => page.evaluate((id) => {
  const s = JSON.stringify(window.serializeProject());
  const m = s.match(new RegExp(`<[a-z]+[^<>]*\\bid=\\\\"${id}\\\\"[^<>]*>`));
  if (!m) return 'no-tag';
  const d = m[0].match(/\bdraggable=\\"(true|false)\\"/);
  return d ? d[1] : null;
}, id);

async function pressText(page) {
  await page.evaluate(() => document.getElementById('tA').scrollIntoView({ block: 'center', behavior: 'instant' })); await settle(page);
  const r = await waitStableRect(page, '#tA');
  await page.mouse.click(r.cx, r.cy); await frames2(page);   // 9470 ① 첫 = 그리드(보통 프레임 = 프레임)
  await page.mouse.click(r.cx, r.cy); await frames2(page);
}

test('K1 [대조] 누름 전 = 새 그리드 칸 A 저장본 draggable="true" 없음(설계 false)', async ({ page }) => {
  const s = await scene(page, { grid: true });
  expect(s.box, '[전제] 새 그리드 칸 A 있음').toBeTruthy();
  expect(await savedDraggable(page, s.box), 'K1 누름 전 칸 A 저장 draggable').not.toBe('true');
  expect(s.errs).toEqual([]);
});

test('K2 [대조] 보통 프레임 안 글 진짜 클릭 = 그 프레임 draggable="true"(설계 · 누름-끝 길이 돎)', async ({ page }) => {
  const s = await scene(page, { grid: false });
  expect(s.box, '[전제] 보통 프레임 있음').toBeTruthy();
  await pressText(page);
  expect(await page.evaluate((id) => document.getElementById(id).getAttribute('draggable'), s.box), 'K2 보통 프레임 누름 뒤 draggable').toBe('true');
  expect(s.errs).toEqual([]);
});

test('R1 새 그리드 칸 A 안 글 진짜 클릭 → 저장본 칸 A draggable="true" 없음(칸은 자리 · 설계 false)', async ({ page }) => {
  const s = await scene(page, { grid: true });
  expect(s.box, '[전제] 새 그리드 칸 A 있음').toBeTruthy();
  await pressText(page);
  expect(await page.evaluate(() => document.getElementById('tA').classList.contains('selected')), '[전제] 진짜 클릭 둘째 = 글 고름').toBe(true);
  expect({ live: await page.evaluate((id) => document.getElementById(id).getAttribute('draggable'), s.box), saved: await savedDraggable(page, s.box) },
    'R1 칸 A draggable — 화면·저장본 둘 다 "true" 아님').toEqual({ live: expect.not.stringMatching(/^true$/), saved: expect.not.stringMatching(/^true$/) });
  expect(s.errs).toEqual([]);
});

/* R2~R4 — 수지 판66 시나리오가 칸에 한 손동작(편집·칸 고름·칸 안 끌기)을 하나씩 · 끝마다 R1 과 같은 단언 + 기록기 */
const cellState = async (page, id) => ({ live: await page.evaluate((id) => document.getElementById(id).getAttribute('draggable'), id), saved: await savedDraggable(page, id) });
const notTrue = { live: expect.not.stringMatching(/^true$/), saved: expect.not.stringMatching(/^true$/) };
const who = (page) => page.evaluate(() => JSON.stringify(window.__dragTrue));

test('R2 칸 A 안 글 고름 → 더블클릭 편집 → 치기 → Esc = 칸 A draggable="true" 없음', async ({ page }) => {
  const s = await scene(page, { grid: true });
  await pressText(page);
  const r = await waitStableRect(page, '#tA');
  await page.mouse.dblclick(r.cx, r.cy);
  await expect.poll(() => page.evaluate(() => document.getElementById('tA').classList.contains('editing')), { message: '[전제] 더블클릭 = 편집' }).toBe(true);
  await page.keyboard.type('가나'); await page.keyboard.press('Escape'); await frames2(page);
  expect(await cellState(page, s.box), `R2 편집 뒤 칸 A draggable · 쓴 자리 ${await who(page)}`).toEqual(notTrue);
  expect(s.errs).toEqual([]);
});

test('R3 칸 A 안 글 고름 → Esc(한 겹 위 = 칸 고름) → 칸 빈 데 진짜 클릭 = 칸 A draggable="true" 없음', async ({ page }) => {
  const s = await scene(page, { grid: true });
  await pressText(page);
  await page.keyboard.press('Escape'); await frames2(page);
  const c = await waitStableRect(page, `#${s.box}`);
  await page.mouse.click(c.cx, c.top + c.height - 4); await frames2(page);
  expect(await cellState(page, s.box), `R3 칸 고름 뒤 칸 A draggable · 쓴 자리 ${await who(page)}`).toEqual(notTrue);
  expect(s.errs).toEqual([]);
});

test('R4 칸 A 안 글 고름 → 진짜 끌기 30px 아래(칸 안) = 칸 A draggable="true" 없음', async ({ page }) => {
  const s = await scene(page, { grid: true });
  await pressText(page);
  const r = await waitStableRect(page, '#tA');
  await page.mouse.move(r.cx, r.cy); await page.mouse.down();
  for (let i = 1; i <= 6; i++) { await page.mouse.move(r.cx, r.cy + i * 5); await frames2(page); }
  await page.mouse.up(); await settle(page);
  expect(await cellState(page, s.box), `R4 끌기 뒤 칸 A draggable · 쓴 자리 ${await who(page)}`).toEqual(notTrue);
  expect(s.errs).toEqual([]);
});
