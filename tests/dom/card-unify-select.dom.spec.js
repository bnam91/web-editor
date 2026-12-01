/* card-unify-select.dom.spec.js — 0.9.14 카드 C1 «카드 고르기»(PLAN-0914-card-unify-261124 · BRIEF-K).
 * 규약(표 칸 · 원형 조각과 같은 «두 번째 클릭»): 블럭이 이미 «이것 하나»로 골라진 뒤 카드를 누르면 그 카드.
 *   ⇧ = 기준 카드부터 사각 범위 · ⌘ = 한 장 더하기/빼기 · 표식 = 카드 요소([data-cvb-card-idx]) 클래스 cvb-cell-selected(런타임 ·
 *   section-serialize RUNTIME_MARKER_RE 가 벗김) · 풀기 = 첫 Esc(블럭은 남음) · 바깥 클릭 · 블럭 해제(clearSelectionMarks).
 * .cvb-inner 가 pointer-events:none 이라 «누른 자리 → 카드»로 판정한다 — 그래서 시험도 좌표로 누른다.
 * ⛔waitForTimeout 없음 — waitForFunction 로만 기다린다.
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js card-unify-select --workers=1 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');

const SEC = `<div class="section-block" id="sK" data-section="1" data-name="sK"><div class="section-hitzone"></div><div class="section-inner" id="innerK">
  <div id="slotK"></div></div></div>`;
const CARDS = Array.from({ length: 6 }, (_, i) => ({ title: `제목${i + 1}`, desc: `설명${i + 1}`, imgSrc: '', cellBg: '' }));

async function setup(page) {
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page);
  const id = await page.evaluate(([sec, cards]) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', sec);
    const made = window.makeCanvasBlock({ cardMode: 'simple', width: 240, height: 300, gridCols: 3, gridRows: 2, cards });
    made.block.id = 'cvb_ksel';
    document.getElementById('slotK').replaceWith(made.row);
    window.applyZoom?.(100);
    window.rebindAll?.(); window.deselectAll?.();
    window.renderCanvas(made.block);
    made.block.scrollIntoView({ block: 'center' });
    return made.block.id;
  }, [SEC, CARDS]);
  await page.waitForFunction((x) => document.querySelectorAll(`#${x} [data-cvb-card-idx]`).length === 6, id);
  await waitStableRect(page, `#${id} [data-cvb-card-idx="0"]`);   // 79 res1 ❶ — 맞춤 뒤 ~130ms 카드 폭이 자란다(수지 D3) · 멈춘 뒤에 누름 점을 잰다
  return { id, errs };
}
/* 카드 i 의 글자 띠 쪽(아래 1/8) — 그림 칸(채운 그림이면 그림 편집 모드 입구)을 피한다 */
const cardPt = (page, id, i) => page.evaluate(([x, k]) => {
  const r = document.querySelector(`#${x} [data-cvb-card-idx="${k}"]`).getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.bottom - r.height / 8 };
}, [id, i]);
const marks = (page, id) => page.evaluate((x) => [...document.querySelectorAll(`#${x} .cvb-cell-selected`)].map((e) => +e.dataset.cvbCardIdx).sort((a, b) => a - b), id);
async function clickCard(page, id, i, modifiers) {
  const p = await cardPt(page, id, i);
  if (modifiers) { for (const m of modifiers) await page.keyboard.down(m); }
  await page.mouse.click(p.x, p.y);
  if (modifiers) { for (const m of modifiers) await page.keyboard.up(m); }
}
/* 블럭 고르기 = 마지막 카드(5)를 누른다 — 다음 카드 클릭과 «같은 자리 두 번»(= 더블클릭 → 글 고침)이 안 되게 */
async function selectBlock(page, id) {
  await clickCard(page, id, 5);
  await page.waitForFunction((x) => document.getElementById(x).classList.contains('selected'), id);
}

test('K1 블럭 고른 뒤 카드 한 번 = 그 카드 하나(블럭은 골라진 채)', async ({ page }) => {
  const { id, errs } = await setup(page);
  await selectBlock(page, id);
  expect(await marks(page, id), '첫 클릭 = 블럭만(카드 표식 0)').toEqual([]);
  await clickCard(page, id, 1);
  await page.waitForFunction((x) => document.querySelectorAll(`#${x} .cvb-cell-selected`).length > 0, id, { timeout: 3000 }).catch(() => {});
  expect(await marks(page, id), '두 번째 클릭 = 카드 2(색인 1)').toEqual([1]);
  expect(await page.evaluate((x) => document.getElementById(x).classList.contains('selected'), id), '블럭 선택 유지').toBe(true);
  await clickCard(page, id, 4);
  expect(await marks(page, id), '다른 카드 클릭 = 그 카드로 바뀜').toEqual([4]);
  expect(errs).toEqual([]);
});

test('K2 ⇧ = 기준 카드부터 사각 범위 · ⌘ = 한 장 더하기/빼기', async ({ page }) => {
  const { id, errs } = await setup(page);
  await selectBlock(page, id);
  await clickCard(page, id, 0);
  await clickCard(page, id, 4, ['Shift']);
  expect(await marks(page, id), '⇧ 0→4 = 0·1·3·4 사각').toEqual([0, 1, 3, 4]);
  await clickCard(page, id, 2, ['Meta']);
  expect(await marks(page, id), '⌘ 2 = 더함').toEqual([0, 1, 2, 3, 4]);
  await clickCard(page, id, 1, ['Meta']);
  expect(await marks(page, id), '⌘ 1 = 뺌').toEqual([0, 2, 3, 4]);
  expect(await page.evaluate(() => document.querySelectorAll('#canvas .canvas-block.selected, #canvas .multi-selected').length), '블럭 다중선택으로 새지 않음').toBe(1);
  expect(errs).toEqual([]);
});

test('K3 Esc 첫 번째 = 카드만 풀림(블럭 남음) · 두 번째 = 블럭 풀림', async ({ page }) => {
  const { id, errs } = await setup(page);
  await selectBlock(page, id);
  await clickCard(page, id, 2);
  expect(await marks(page, id)).toEqual([2]);
  await page.keyboard.press('Escape');
  expect(await marks(page, id), 'Esc 1 = 카드 풀림').toEqual([]);
  expect(await page.evaluate((x) => document.getElementById(x).classList.contains('selected'), id), 'Esc 1 = 블럭은 남음').toBe(true);
  await page.keyboard.press('Escape');
  expect(await page.evaluate((x) => document.getElementById(x).classList.contains('selected'), id), 'Esc 2 = 블럭 풀림').toBe(false);
  expect(errs).toEqual([]);
});

test('K4 표식은 런타임 — 저장 HTML 에 0 · cards 무변 · 다시 그려도 표식 유지', async ({ page }) => {
  const { id, errs } = await setup(page);
  const cards0 = await page.evaluate((x) => document.getElementById(x).dataset.cards, id);
  await selectBlock(page, id);
  await clickCard(page, id, 0);
  await clickCard(page, id, 5, ['Shift']);
  expect(await marks(page, id), '⇧ 0→5 = 전부').toEqual([0, 1, 2, 3, 4, 5]);
  const r = await page.evaluate((x) => {
    const b = document.getElementById(x);
    const html = window.serializeSectionClone(b.closest('.section-block'));
    window.renderCanvas(b);
    return { leak: html.includes('cvb-cell-selected'), cards: b.dataset.cards, after: b.querySelectorAll('.cvb-cell-selected').length };
  }, id);
  expect(r.leak, '저장 HTML 에 표식 0').toBe(false);
  expect(r.cards, 'cards 무변(새 키 0)').toBe(cards0);
  expect(r.after, '다시 그려도 표식 유지').toBe(6);
  expect(errs).toEqual([]);
});

test('K5 [음성] 블럭이 안 골라졌을 때 ⇧클릭 = 옛 블럭 다중선택 · 카드 표식 0', async ({ page }) => {
  const { id, errs } = await setup(page);
  await clickCard(page, id, 3, ['Shift']);
  expect(await marks(page, id), '카드 표식 0').toEqual([]);
  expect(errs).toEqual([]);
});
