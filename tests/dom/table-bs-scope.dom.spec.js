/* table-bs-scope.dom.spec.js — 0.9.15 TABLE-REVIEW1-BACKSPACE-SCOPE-01(시트 0.9.15 22행 · 지디 표 리뷰 1차 낮음 ⑩ · 대성 261202)
 *   옛: 고른 띠(st.band)가 있으면 window capture keydown 의 ⌫/Delete = 그 행/열 지움 — 막는 건 글 편집·INPUT/SELECT/TEXTAREA 뿐이라
 *       ①⌘⌫ ②⌥⌫ ③BUTTON 포커스 ④모달(role=dialog · aria-modal) 안 포커스 에도 행이 지워졌고, ⑤낡은 띠(그 행이 이미 없음)면 deleteAxis 가 throw.
 *   새(js/table-handles.js 안만): 띠 지우기 = 보조키 없음 ∧ 포커스가 body 또는 #canvas 안 ∧ 모달 밖 일 때만 · 그 밖은 «지움 0» + 키를 거기서 멈춤
 *       (흘려보내면 editor.js ⌫ 가 고른 표 블럭 «통째»를 지운다) · 낡은 띠 = 띠 풀고 지움 0(throw 0).
 *   음성대조: 맨 ⌫·Delete = 그 행 지움 그대로 · Esc = 띠 풀림 그대로 · 칸 글 편집 중 ⌫ = 글자만.
 * ⛔고정 대기 0 · ⛔아이맥에서 돌리지 않음(대성 srv·인텔). 실행: npx playwright test --config=tests/dom/playwright.dom.config.js table-bs-scope --workers=1 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');

const DATA = { headers: ['항목', '내용', '비고'], rows: [['A', '1', 'x'], ['B', '2', 'y'], ['C', '3', 'z']] };
async function setup(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (o) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = [...c.querySelectorAll('.section-block')].pop(); window.selectSection(sec); window.addTableBlock(o);
    window.__id = sec.querySelector('.table-block').id;
    document.getElementById(window.__id).scrollIntoView({ block: 'center' });
    window.selectBlock(window.__id);
  }, DATA);
  await page.waitForFunction(() => document.querySelectorAll(`#ss-handles-overlay > .grd-headband[data-tbl-for="${window.__id}"]`).length > 0, null, { timeout: 5000 });
  return errs;
}
const BAND = (axis, i) => `#ss-handles-overlay > .grd-headband[data-axis="${axis}"][data-i="${i}"]`;
const rows = (page) => page.evaluate(() => { const b = document.getElementById(window.__id); return b ? [...b.querySelectorAll('tbody > tr')].map((tr) => tr.children[0].textContent) : null; });
const picked = (page, axis, i) => page.evaluate((s) => !!document.querySelector(s)?.classList.contains('is-picked'), BAND(axis, i));
async function tapBand(page, axis, i) {
  const rc = await waitStableRect(page, BAND(axis, i));
  await page.mouse.click(rc.cx, rc.cy);
  await page.waitForFunction((s) => document.querySelector(s)?.classList.contains('is-picked'), BAND(axis, i), { timeout: 3000 });
}
const ALL = ['A', 'B', 'C'];

for (const [name, key] of [['①⌘⌫', 'ControlOrMeta+Backspace'], ['②⌥⌫', 'Alt+Backspace'], ['①′⌘Delete', 'ControlOrMeta+Delete']]) {
  test(`${name} — 고른 행 띠에서 보조키 ⌫ = 행·표 지움 0`, async ({ page }) => {
    const errs = await setup(page);
    await tapBand(page, 'row', 1);
    await page.keyboard.press(key);
    expect(await rows(page), '행 그대로(표 블럭도 남음)').toEqual(ALL);
    expect(errs).toEqual([]);
  });
}

test('③ BUTTON 포커스 ⌫ = 행·표 지움 0', async ({ page }) => {
  const errs = await setup(page);
  await tapBand(page, 'row', 1);
  await page.evaluate(() => { const b = document.createElement('button'); b.id = 'bsFocusBtn'; b.textContent = 'x'; document.getElementById('panel-right').appendChild(b); b.focus(); });
  expect(await page.evaluate(() => document.activeElement?.id)).toBe('bsFocusBtn');
  await page.keyboard.press('Backspace');
  expect(await rows(page)).toEqual(ALL);
  expect(errs).toEqual([]);
});

test('④ 모달(role=dialog · aria-modal) 안 포커스 ⌫ = 행·표 지움 0', async ({ page }) => {
  const errs = await setup(page);
  await tapBand(page, 'row', 1);
  await page.evaluate(() => { const m = document.createElement('div'); m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
    m.innerHTML = '<button id="bsModalBtn">확인</button>'; document.body.appendChild(m); document.getElementById('bsModalBtn').focus(); });
  await page.keyboard.press('Backspace');
  expect(await rows(page)).toEqual(ALL);
  expect(errs).toEqual([]);
});

/* ⑤·⑤′ 낡은 띠 — 띠 ⌫ 자신은 commit()(table-handles.js:43)이 st.band=null 로 풀어 낡은 띠가 안 생긴다(대성 srv 261202: 옛 판 ⑤ = 잣대 탓).
   낡은 띠는 commit «밖» 길로만 생긴다: ＋ 로 끝에 더함 → 그 새 마지막 띠 고름 → ⌘Z(더한 것 빠짐 · 띠 i 그대로) → ⌫ = 옛 throw. */
const PLUS = (axis) => `#grd-plus-layer > .ln-add-btn[data-tbl-add="${axis}"]`;
async function clickPlus(page, axis) { const rc = await waitStableRect(page, PLUS(axis)); await page.mouse.click(rc.cx, rc.cy); }
const cols = (page) => page.evaluate(() => { const b = document.getElementById(window.__id); return b ? [...b.querySelectorAll('thead th')].map((c) => c.textContent) : null; });

test('⑤ 낡은 행 띠 — ＋행 → 새 마지막 행 띠 → ⌘Z → ⌫ = throw 0 · 행 지움 0', async ({ page }) => {
  const errs = await setup(page);
  await clickPlus(page, 'row');
  await expect.poll(async () => (await rows(page)).length).toBe(4);
  await tapBand(page, 'row', 3);
  await page.keyboard.press('ControlOrMeta+z');
  await expect.poll(() => rows(page)).toEqual(ALL);
  await page.keyboard.press('Backspace');   // 띠 i=3 = 이제 없는 행
  expect(await rows(page), '행 그대로(표도 남음)').toEqual(ALL);
  expect(errs, '낡은 행 번호로 throw').toEqual([]);
});

test('⑤′ 낡은 열 띠 — ＋열 → 새 마지막 열 띠 → ⌘Z → ⌫ = throw 0 · 열 지움 0', async ({ page }) => {
  const errs = await setup(page);
  const c0 = await cols(page);
  await clickPlus(page, 'col');
  await expect.poll(async () => (await cols(page)).length).toBe(c0.length + 1);
  await tapBand(page, 'col', c0.length);
  await page.keyboard.press('ControlOrMeta+z');
  await expect.poll(() => cols(page)).toEqual(c0);
  await page.keyboard.press('Backspace');
  expect(await cols(page), '열 그대로(표도 남음)').toEqual(c0);
  expect(await rows(page)).toEqual(ALL);
  expect(errs, 'throw 0').toEqual([]);
});

test('⑥ 띠 ⌫ 로 행 지운 뒤 = 표 고름도 풀림(고른 것 0) · 두 번째 ⌫ = 무동작(표·행 그대로) — 지디 261202 Figma 기준', async ({ page }) => {
  const errs = await setup(page);
  await tapBand(page, 'row', 1);
  await page.keyboard.press('Backspace');
  await expect.poll(() => rows(page)).toEqual(['A', 'C']);
  await expect.poll(() => page.evaluate(() => document.querySelectorAll('#canvas .selected').length), '고른 것 0').toBe(0);
  expect(await page.evaluate(() => document.getElementById(window.__id)?.classList.contains('selected')), '표 고름 풀림').toBe(false);
  await page.keyboard.press('Backspace');
  expect(await rows(page), '두 번째 ⌫ = 표·행 그대로').toEqual(['A', 'C']);
  expect(errs).toEqual([]);
});

test('[음성] 맨 ⌫ · Delete = 그 행 지움 그대로 · Esc = 띠 풀림 그대로', async ({ page }) => {
  const errs = await setup(page);
  await tapBand(page, 'row', 0);
  await page.keyboard.press('Backspace');
  await expect.poll(() => rows(page)).toEqual(['B', 'C']);
  await tapBand(page, 'row', 0);
  await page.keyboard.press('Delete');
  await expect.poll(() => rows(page)).toEqual(['C']);
  await page.keyboard.press('ControlOrMeta+z');
  await expect.poll(() => rows(page)).toEqual(['B', 'C']);
  await tapBand(page, 'row', 1);
  await page.keyboard.press('Escape');
  await expect.poll(() => picked(page, 'row', 1), 'Esc = 띠 풀림').toBe(false);
  expect(await rows(page), 'Esc 는 행을 안 지움').toEqual(['B', 'C']);
  expect(errs).toEqual([]);
});

test('[음성] 칸 글 편집 중 ⌫ = 글자만(행 그대로)', async ({ page }) => {
  const errs = await setup(page);
  await tapBand(page, 'row', 0);
  const td = await page.evaluate(() => { const c = document.querySelector(`#${window.__id} tbody tr:nth-child(2) td:nth-child(2)`); const r = c.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await page.mouse.dblclick(td.x, td.y);
  await page.waitForFunction(() => document.activeElement?.isContentEditable, null, { timeout: 3000 });
  await page.keyboard.press('End'); await page.keyboard.press('Backspace');
  expect(await rows(page)).toEqual(ALL);
  expect(await page.evaluate(() => document.querySelector(`#${window.__id} tbody tr:nth-child(2) td:nth-child(2)`).textContent)).toBe('');
  expect(errs).toEqual([]);
});
