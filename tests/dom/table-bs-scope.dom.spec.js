/* table-bs-scope.dom.spec.js — 0.9.15 TABLE-REVIEW1-BACKSPACE-SCOPE-01(시트 0.9.15 22행 · 지디 표 리뷰 1차 낮음 ⑩ · 대성 261202)
 *   옛: 고른 띠(st.band)가 있으면 window capture keydown 의 ⌫/Delete = 그 행/열 지움 — 막는 건 글 편집·INPUT/SELECT/TEXTAREA 뿐이라
 *       ①⌘⌫ ②⌥⌫ ③BUTTON 포커스 ④모달(role=dialog · aria-modal) 안 포커스 에도 행이 지워졌고, ⑤낡은 띠(그 행이 이미 없음)면 deleteAxis 가 throw.
 *   새(js/table-handles.js 안만): 띠 지우기 = 보조키 없음 ∧ 포커스가 body 또는 #canvas 안 ∧ 모달 밖 일 때만 · 그 밖은 «지움 0» + 키를 거기서 멈춤
 *       (흘려보내면 editor.js ⌫ 가 고른 표 블럭 «통째»를 지운다) · 낡은 띠 = 띠 풀고 지움 0(throw 0).
 *   음성대조: 맨 ⌫·Delete = 그 행 지움 그대로 · Esc = 띠 풀림 그대로 · 칸 글 편집 중 ⌫ = 글자만.
 * ⛔고정 대기 0 · ⛔아이맥에서 돌리지 않음(대성 srv·인텔). 실행: npx playwright test --config=tests/dom/playwright.dom.config.js table-bs-scope --workers=1 */
const { test, expect } = require('@playwright/test');
const { rpTab } = require('./_comp-tab.js');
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
async function reselect(page) {
  await page.evaluate(() => window.selectBlock(window.__id));
  await page.waitForFunction(() => document.querySelectorAll(`#ss-handles-overlay > .grd-headband[data-tbl-for="${window.__id}"]`).length > 0, null, { timeout: 5000 });
}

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

/* ⑤·⑤′ 낡은 띠 — 재현 길(대성 srv 261202 두 번 회송 뒤):
   · 띠 ⌫ 자신은 commit()(table-handles.js:43)이 st.band=null → 낡은 띠 안 생김
   · ⌘Z 는 canvasEl.innerHTML 로 표를 «새 노드»로 갈아 끼움(history.js:418) → live 의 옛 블럭 = shown 거짓 → 띠 고리를 안 탐 → 낡은 띠 안 생김
     (⌘Z 뒤 ⌫ = editor.js 가 다시 골라진 표를 지우는 «옛 그대로» — 지디 범위 밖 · 여기서 단언 안 함)
   · ★같은 노드에서 commit 밖으로 행/열만 주는 길 = window.tblResizeTo(prop-table _tblResizeTo · MCP·자동화가 부름 · 누르기 없이 → 띠 그대로) */
const cols = (page) => page.evaluate(() => { const b = document.getElementById(window.__id); return b ? [...b.querySelectorAll('thead th')].map((c) => c.textContent) : null; });

test('⑤ 낡은 행 띠 — 마지막 행 띠 고른 채 tblResizeTo 로 행 줄임 → ⌫ = throw 0 · 지움 0', async ({ page }) => {
  const errs = await setup(page);
  await tapBand(page, 'row', 2);
  await page.evaluate(() => window.tblResizeTo(document.getElementById(window.__id), 3, 2));
  await expect.poll(() => rows(page)).toEqual(['A', 'B']);
  expect(await picked(page, 'row', 2) || await page.evaluate(() => !!window.tblPickedBand?.(document.getElementById(window.__id))), '[전제] 띠가 아직 골린 채(낡음)').toBe(true);
  await page.keyboard.press('Backspace');
  expect(await rows(page), '행 그대로(표도 남음)').toEqual(['A', 'B']);
  expect(errs, '낡은 행 번호로 throw').toEqual([]);
});

test('⑤′ 낡은 열 띠 — 마지막 열 띠 고른 채 tblResizeTo 로 열 줄임 → ⌫ = throw 0 · 지움 0', async ({ page }) => {
  const errs = await setup(page);
  await tapBand(page, 'col', 2);
  await page.evaluate(() => window.tblResizeTo(document.getElementById(window.__id), 2, 3));
  await expect.poll(async () => (await cols(page)).length).toBe(2);
  const c0 = await cols(page);
  expect(await page.evaluate(() => !!window.tblPickedBand?.(document.getElementById(window.__id))), '[전제] 띠가 아직 골린 채(낡음)').toBe(true);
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
  await reselect(page);   // ★기대 바뀜(지디 261202) — 띠 ⌫ 로 지운 뒤 표 고름이 풀림 → 다음 띠 전에 표 다시 고름(H2-4 꼴)
  await tapBand(page, 'row', 0);
  await page.keyboard.press('Delete');
  await expect.poll(() => rows(page)).toEqual(['C']);
  await page.keyboard.press('ControlOrMeta+z');
  await expect.poll(() => rows(page)).toEqual(['B', 'C']);
  await reselect(page);   // ★기대 바뀜(지디 261202) — 띠 ⌫ 로 지운 뒤 표 고름이 풀림 → 다음 띠 전에 표 다시 고름(H2-4 꼴)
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

/* C4(미카사 65판 회송 · 대성 261202 브리프 ~/JJ-BS-C4-261202.md) — 띠 고른 채 패널 단추를 «진짜» 누르면(포커스 BUTTON) ⌫ 가 표 블럭 통째를 지웠다.
   까닭(쟀다): 띠 keydown 은 window capture 로 맨 먼저 받지만, 그 전에 document mousedown capture(«띠 밖 누름 = 띠 풀림»)가 패널 누름에도 띠를 풀어
   ⌫ 때엔 띠가 없다 → 손 0 으로 흘러 editor.js ⌫(deleteSelectedFromCanvas)가 고른 표를 지운다.
   기대(지디): 띠가 골라져 있으면 어떤 포커스든 ⌫ = 표 통째 지움 0(행·열도 0 · 키 멈춤) · 띠 없이 표만 = 표 통째 지움 그대로. */
const VA_MID = '#tbl-valign-group [data-va="middle"]';   // 패널 Layout «세로 정렬 가운데» — 처음부터 눌린(active) 단추
async function clickPanelBtn(page) {
  await rpTab(page, 'component');   // ★기대 바뀜(0d3262457 f6 켬 · 13590) — 세로 정렬 = Content(Component 탭)
  await page.locator(VA_MID).scrollIntoViewIfNeeded();
  const rc = await waitStableRect(page, VA_MID);
  await page.mouse.click(rc.cx, rc.cy);
  expect(await page.evaluate((s) => document.activeElement === document.querySelector(s) && document.activeElement.tagName, VA_MID), '[전제] 포커스 = 그 BUTTON').toBe('BUTTON');
}
const alive = (page) => page.evaluate(() => !!document.getElementById(window.__id));

for (const [axis, i] of [['row', 1], ['col', 1]]) {
  test(`C4${axis === 'col' ? '′' : ''} ${axis === 'row' ? '행' : '열'} 띠 고른 채 패널 단추 진짜 누름(포커스 BUTTON) → ⌫ = 표 블럭 남음 · ${axis === 'row' ? '행' : '열'} 그대로`, async ({ page }) => {
    const errs = await setup(page);
    const colsBefore = await cols(page);
    await tapBand(page, axis, i);
    await clickPanelBtn(page);
    expect(await picked(page, axis, i), '패널 누름 뒤에도 띠 골라짐').toBe(true);
    await page.keyboard.press('Backspace');
    expect(await alive(page), '표 블럭 남음').toBe(true);
    expect(await rows(page)).toEqual(ALL);
    expect(await cols(page)).toEqual(colsBefore);
    expect(errs).toEqual([]);
  });
}

test('C4 [대조] 띠 없이 표만 고른 채 같은 손 → ⌫ = 표 통째 지움 그대로', async ({ page }) => {
  const errs = await setup(page);
  await clickPanelBtn(page);
  await page.keyboard.press('Backspace');
  await page.waitForFunction(() => !document.getElementById(window.__id), null, { timeout: 3000 });
  expect(errs).toEqual([]);
});

/* E1(대성 261202 · C4 뒤 덧 재기) — C4 고침으로 패널 누름 뒤에도 띠가 남는다 ⇒ 띠 keydown(window capture)의 Esc 가지가
   패널 팝오버의 Esc(색 고르기 = color-picker.js document capture keydown)보다 «먼저» 받아 preventDefault+stopImmediatePropagation 하면
   Esc 한 번에 띠만 풀리고 팝오버는 안 닫힌다(짐작). 단언 = 팝오버 닫힘. 대조 = 띠 없이 같은 손 → 닫힘(옛 그대로). */
/* 팝오버 둘(지디 261202 ⓑ) — 색 고르기(color-picker.js document capture Esc) · 선 ⫶(_stroke-section.js:108 document capture Esc). 둘 다 패널에서 진짜 클릭으로 연다. */
const POPS = {
  color: { open: '#panel-right .prop-color-swatch:has(#tbl-text-color)', isOpen: () => { const p = document.querySelector('.goya-cp-popover'); return !!p && !p.hidden; } },
  stroke: { open: '#tbl-stroke-more', isOpen: () => { const p = document.getElementById('tbl-stroke-pop'); return !!p && !p.hidden; } },
};
/* 속 상태 = st.band(window.tblPickedBand · 동기) · 표시 = is-picked 클래스 */
const bandOf = (page) => page.evaluate(() => window.tblPickedBand(document.getElementById(window.__id)));
const focusOf = (page) => page.evaluate(() => document.activeElement?.tagName + '#' + (document.activeElement?.id || '') + '.' + (document.activeElement?.className || ''));
async function openPop(page, kind) {
  const sel = POPS[kind].open;
  await page.locator(sel).scrollIntoViewIfNeeded();
  const rc = await waitStableRect(page, sel);
  await page.mouse.click(rc.cx, rc.cy);
  await page.waitForFunction(POPS[kind].isOpen, null, { timeout: 3000 });
}
const popOpen = (page, kind) => page.evaluate(POPS[kind].isOpen);

for (const kind of ['color', 'stroke']) {
  test(`E1① 행 띠 고른 채 패널 ${kind === 'color' ? '색 고르기' : '선 ⫶'} 팝오버 열기 → Esc = 팝오버 닫힘 · 띠 그대로 (③ 한 번 더 Esc = 기록만)`, async ({ page }) => {
    const errs = await setup(page);
    await tapBand(page, 'row', 1);
    await openPop(page, kind);
    expect(await bandOf(page), '[전제] 팝오버 연 뒤에도 띠 골라짐(C4 고침)').toEqual({ axis: 'row', i: 1 });
    const ae = await focusOf(page);
    await page.keyboard.press('Escape');
    expect(await popOpen(page, kind), `Esc 한 번에 팝오버 닫힘 (Esc 때 포커스 ${ae})`).toBe(false);
    expect(await bandOf(page), '띠 그대로 — 속(st.band)').toEqual({ axis: 'row', i: 1 });
    expect(await picked(page, 'row', 1), '띠 그대로 — 표시(is-picked)').toBe(true);
    /* ③ 기록만(판정 안 함 · 단언 0) */
    const ae2 = await focusOf(page);
    await page.keyboard.press('Escape');
    const d = `팝오버 닫은 뒤 Esc 한 번 더 → 띠 속 ${JSON.stringify(await bandOf(page))} · 표시 ${await picked(page, 'row', 1) ? '켜짐' : '꺼짐'} · 표 고름 ${await page.evaluate(() => document.getElementById(window.__id)?.classList.contains('selected'))} · 그때 포커스 ${ae2}`;
    test.info().annotations.push({ type: `E1③ ${kind}`, description: d });
    console.log(`[E1③ ${kind}]`, d);
    expect(await rows(page), '행 그대로').toEqual(ALL);
    expect(errs).toEqual([]);
  });
}

/* ② 지디 261202 — Esc 로 띠가 풀리면 속(st.band)과 표시(is-picked)가 «같이»(같은 틱에) 풀린다. 29c2f00dd 에선 표시가 다음 rAF 까지 남아 바닥 46f608b19 에서도 빨강.
   전제 = 표시 0 ∧ 다음 ⌫ 가 «그 행만» 지우지 않음. 그때 표가 아직 골라져 있으면 ⌫ = 표 통째 지움(«띠 없이 표만» 규칙) — 단언 말고 기록(E1② ⌫). */
test('E1② 캔버스 포커스(body) Esc = 띠 풀림 — 속·표시 같이 · 다음 ⌫ 는 그 행만 안 지움(꼴 기록)', async ({ page }) => {
  const errs = await setup(page);
  await tapBand(page, 'row', 1);
  await page.evaluate(() => { document.activeElement?.blur?.(); });
  expect(await page.evaluate(() => document.activeElement === document.body), '[전제] 포커스 body').toBe(true);
  await page.keyboard.press('Escape');
  const now = await page.evaluate(() => ({ band: window.tblPickedBand(document.getElementById(window.__id)),
    shown: !!document.querySelector(`#ss-handles-overlay > .grd-headband.is-picked[data-tbl-for="${window.__id}"]`) }));   // 한 evaluate = 같은 틱
  expect(now, 'Esc 직후 같은 틱: 속 null ∧ 표시 0').toEqual({ band: null, shown: false });
  await page.keyboard.press('Backspace');
  const after = await rows(page);
  expect(after, '다음 ⌫ 가 그 행(B)만 지우지 않음').not.toEqual(['A', 'C']);
  const d = `Esc 뒤 ⌫ → 표 ${after ? '남음 · 행 ' + JSON.stringify(after) : '통째 지워짐(«띠 없이 표만» 규칙)'}`;
  test.info().annotations.push({ type: 'E1② ⌫', description: d });
  console.log('[E1② ⌫]', d);
  expect(errs).toEqual([]);
});

for (const kind of ['color', 'stroke']) {
  test(`E1 [대조] 띠 없이 표만 고른 채 ${kind === 'color' ? '색 고르기' : '선 ⫶'} 팝오버 → Esc = 팝오버 닫힘(옛 그대로)`, async ({ page }) => {
    const errs = await setup(page);
    await openPop(page, kind);
    await page.keyboard.press('Escape');
    expect(await popOpen(page, kind), '팝오버 닫힘').toBe(false);
    expect(errs).toEqual([]);
  });
}

/* C8·C7·C6(미카사 66판 회송 · 대성 261202 브리프 ~/JJ-BS-C8-261202.md) — 띠 손잡이 표시(is-picked)와 그 행 칸 표시(.cell-selected)는 한 상태(st.band)를 따라 같은 틱에 같이 켜지고 꺼진다.
   쟀다(4fa0b48ca): 칸 표시를 걷는 자 = editor.js Esc(:3474 tblClearSelection) · table-handles commit(:40) 둘뿐.
     C8·C6 — 캔버스 포커스 Esc 는 띠 Esc 가 먹어(stopImmediatePropagation) editor 가 못 봄 ⇒ 띠만 풀리고 칸 표시 남음.
     C7 — ⫶ 단추 포커스 Esc 는 띠 Esc 가 흘림 ⇒ editor 가 칸 표시를 걷지만 띠는 그대로. */
const markState = (page, i) => page.evaluate((r) => {
  const b = document.getElementById(window.__id);
  return { handle: document.querySelectorAll(`#ss-handles-overlay > .grd-headband.is-picked[data-tbl-for="${window.__id}"]`).length,
    cells: b ? b.querySelectorAll('tbody > tr')[r].querySelectorAll('.cell-selected').length : -1,
    band: window.tblPickedBand(b), tableSel: !!b?.classList.contains('selected') };
}, i);

test('C8 캔버스 포커스(body) 행 띠 Esc = 같은 틱에 손잡이·칸 표시 둘 다 꺼짐 · 표 고름만 남음', async ({ page }) => {
  const errs = await setup(page);
  await tapBand(page, 'row', 2);
  const before = await markState(page, 2);
  expect([before.handle, before.cells > 0], '[전제] 손잡이·칸 표시 켜짐').toEqual([1, true]);
  await page.evaluate(() => { document.activeElement?.blur?.(); });
  await page.keyboard.press('Escape');
  const s = await markState(page, 2);   // 한 evaluate = 같은 틱
  expect(s, 'Esc 직후 같은 틱').toEqual({ handle: 0, cells: 0, band: null, tableSel: true });
  expect(errs).toEqual([]);
});

for (const kind of ['stroke', 'color']) {
  test(`${kind === 'stroke' ? 'C7 선 ⫶' : 'C6 색'} 팝오버 닫은 뒤 두 번째 Esc — 손잡이·칸 표시가 같은 쪽(둘 다 켜짐 또는 둘 다 꺼짐)`, async ({ page }) => {
    const errs = await setup(page);
    await tapBand(page, 'row', 1);
    await openPop(page, kind);
    await page.keyboard.press('Escape');
    expect(await popOpen(page, kind), '[전제] 첫 Esc = 팝오버 닫힘').toBe(false);
    const ae = await focusOf(page);
    await page.keyboard.press('Escape');
    const s = await markState(page, 1);
    console.log(`[${kind === 'stroke' ? 'C7' : 'C6'}] 두 번째 Esc 뒤`, JSON.stringify(s), '포커스', ae);
    expect(s.handle > 0, `손잡이 ${s.handle} · 칸 표시 ${s.cells} · 속 ${JSON.stringify(s.band)} (두 번째 Esc 때 포커스 ${ae})`).toBe(s.cells > 0);
    expect(s.handle > 0, '손잡이 표시 = 속 st.band').toBe(!!s.band);
    expect(errs).toEqual([]);
  });
}
