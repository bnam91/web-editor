/* card-unify-panel.dom.spec.js — 0.9.14 카드 C2 «고른 카드 패널»(PLAN-0914-card-unify-261124 · BRIEF-K).
 * 카드를 고르면(C1) 우측 패널 = «고른 카드» — 제목/설명 범위 칩 · Typography(블럭 절 · 흐림) · Fill(글자색 = 장 키 titleColor* · descColor*) ·
 *   Stroke(borderWidth/borderColor) · Card(cellBg · 그림 넣기 · 맞춤 imgFit · 그림 빼기). 여럿 = 일괄 · 다른 값 = Mixed · ⌘Z 한 번 · 새 키 0.
 * 고른 카드가 없으면 패널 = 옛 블럭 패널(골든 무변 — card-unify-golden 이 잰다).
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js card-unify-panel --workers=1 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');

const SEC = `<div class="section-block" id="sP" data-section="1" data-name="sP"><div class="section-hitzone"></div><div class="section-inner" id="innerP">
  <div id="slotP"></div></div></div>`;
const CARDS = Array.from({ length: 4 }, (_, i) => ({ title: `제목${i + 1}`, desc: `설명${i + 1}`, imgSrc: '', cellBg: i === 3 ? '#112233' : '' }));

async function setup(page, opts = {}) {
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page);
  const id = await page.evaluate(([sec, cards, o]) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', sec);
    const made = window.makeCanvasBlock({ cardMode: 'simple', width: 240, height: 300, gridCols: 2, gridRows: 2, cards, ...o });
    made.block.id = 'cvb_kpan';
    document.getElementById('slotP').replaceWith(made.row);
    window.applyZoom?.(100);
    window.rebindAll?.(); window.deselectAll?.();
    window.renderCanvas(made.block);
    made.block.scrollIntoView({ block: 'center' });
    return made.block.id;
  }, [SEC, CARDS, opts]);
  await page.waitForFunction((x) => document.querySelectorAll(`#${x} [data-cvb-card-idx]`).length === 4, id);
  await waitStableRect(page, `#${id} [data-cvb-card-idx="0"]`);   // 79 res1 ❶ — 맞춤 뒤 ~130ms 카드 폭이 자란다(수지 D3) · 멈춘 뒤에 누름 점을 잰다
  return { id, errs };
}
/* 79 D4(수지 261202) — 안정 기다림 뒤 2×2 카드는 420×524 라 아래 줄 누름 점이 창 밑(y 1206~1412 > innerHeight 1200)으로 나가 html 에 떨어졌다.
   누름 점(카드 가운데 x · 아래 1/8 y)은 그대로 · 누르기 전 그 카드를 창 가운데로(nearest 면 아래 줄 점이 #floating-panel 띠에 걸림) · 멈춘 뒤 재고 · 그 점이 그 카드인지 단언. */
async function clickCard(page, id, i, mods = []) {
  const sel = `#${id} [data-cvb-card-idx="${i}"]`;
  await page.evaluate((s) => document.querySelector(s).scrollIntoView({ block: 'center', inline: 'nearest' }), sel);
  await waitStableRect(page, sel);
  const p = await page.evaluate(([x, k]) => { const r = document.querySelector(`#${x} [data-cvb-card-idx="${k}"]`).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.bottom - r.height / 8 }; }, [id, i]);
  const on = await page.evaluate(([s, P]) => { const e = document.elementFromPoint(P.x, P.y); return !!e && document.querySelector(s).contains(e); }, [sel, p]);
  expect(on, `누를 점 (${Math.round(p.x)},${Math.round(p.y)}) 이 카드 ${i} 위가 아니다(창 밖·가림)`).toBe(true);
  for (const m of mods) await page.keyboard.down(m);
  await page.mouse.click(p.x, p.y);
  for (const m of mods) await page.keyboard.up(m);
}
async function pickCards(page, id, idxs) {
  await clickCard(page, id, (idxs[0] + 1) % 4);   // 블럭 고르기 — 다른 카드(같은 자리 두 번 = 더블클릭 글 고침을 피함)
  await page.waitForFunction((x) => document.getElementById(x).classList.contains('selected'), id);
  await clickCard(page, id, idxs[0]);
  for (const i of idxs.slice(1)) await clickCard(page, id, i, ['Meta']);
  await page.waitForFunction(() => !!document.getElementById('cvbsel-bg-hex'), null, { timeout: 3000 });
}
const cardsOf = (page, id) => page.evaluate((x) => JSON.parse(document.getElementById(x).dataset.cards), id);
const setHex = async (page, sel, v) => { await page.fill(sel, v); await page.press(sel, 'Enter'); };

test('P1 두 장 고르고 카드 배경 바꿈 → 그 두 장만 · ⌘Z 한 번 = 둘 다 되돌림 · 표식 유지', async ({ page }) => {
  const { id, errs } = await setup(page);
  await pickCards(page, id, [0, 2]);
  expect(await page.evaluate(() => document.querySelector('#panel-right .prop-block-name')?.textContent), '머리 = 고른 카드 수').toContain('2');
  await setHex(page, '#cvbsel-bg-hex', 'FF0000');
  const c = await cardsOf(page, id);
  expect(c.map((x) => x.cellBg), '0·2 만 바뀜').toEqual(['#ff0000', '', '#ff0000', '#112233']);
  expect(await page.evaluate((x) => [...document.querySelectorAll(`#${x} .cvb-cell-selected`)].map((e) => +e.dataset.cvbCardIdx), id), '표식 유지').toEqual([0, 2]);
  await page.evaluate(() => document.activeElement?.blur());
  await page.keyboard.press('Meta+z');
  await page.waitForFunction((x) => !JSON.parse(document.getElementById(x).dataset.cards).some((k) => k.cellBg === '#ff0000'), id, { timeout: 3000 });
  expect((await cardsOf(page, id)).map((x) => x.cellBg), '⌘Z 한 번 = 둘 다').toEqual(['', '', '', '#112233']);
  expect(errs).toEqual([]);
});

test('P2 다른 값 = Mixed · 테두리 일괄 · 맞춤 일괄 · 새 장 키 0', async ({ page }) => {
  const { id, errs } = await setup(page);
  await pickCards(page, id, [2, 3]);
  expect(await page.evaluate(() => { const e = document.getElementById('cvbsel-bg-hex'); return [e.value, e.placeholder]; }), '배경 다름 = Mixed').toEqual(['', 'Mixed']);
  await page.fill('#cvbsel-border-w', '4'); await page.press('#cvbsel-border-w', 'Enter');
  await setHex(page, '#cvbsel-border-hex', '00FF00');
  await page.click('#cvbsel-fit [data-fit="contain"]');
  const c = await cardsOf(page, id);
  expect(c.map((x) => [x.borderWidth ?? 0, x.borderColor || '', x.imgFit || '']), '2·3 만').toEqual([[0, '', ''], [0, '', ''], [4, '#00ff00', 'contain'], [4, '#00ff00', 'contain']]);
  const keys = new Set(c.flatMap((x) => Object.keys(x)));
  const OLD = ['title', 'desc', 'imgSrc', 'cellBg', 'borderWidth', 'borderColor', 'imgFit', 'imgX', 'imgY', 'imgScale', 'titleColorTop', 'descColorTop', 'titleColorBottom', 'descColorBottom', 'titleTop', 'descTop', 'titleBottom', 'descBottom', 'icon', 'lines', 'adj'];
  expect([...keys].filter((k) => !OLD.includes(k)), '새 장 키 0').toEqual([]);
  expect(errs).toEqual([]);
});

test('P3 글자색 = 장 키(labelPos top → titleColorTop · 설명 칩 → descColorTop)', async ({ page }) => {
  const { id, errs } = await setup(page, { labelPos: 'top' });
  await pickCards(page, id, [1]);
  await setHex(page, '#cvbsel-text-hex', '0000FF');
  await page.click('#cvbsel-scope [data-scope="desc"]');
  await setHex(page, '#cvbsel-text-hex', '00FFFF');
  const c = await cardsOf(page, id);
  expect([c[1].titleColorTop, c[1].descColorTop], '카드 2 만').toEqual(['#0000ff', '#00ffff']);
  expect(c[0].titleColorTop, '카드 1 무변').toBeUndefined();
  const col = await page.evaluate((x) => getComputedStyle(document.querySelector(`#${x} .cvb-card-title[data-card-idx="1"]`)).color, id);
  expect(col, '그림에 먹음').toBe('rgb(0, 0, 255)');
  expect(errs).toEqual([]);
});

test('P4 [음성] 고른 카드 없으면 옛 블럭 패널', async ({ page }) => {
  const { id, errs } = await setup(page);
  await clickCard(page, id, 0);
  await page.waitForFunction((x) => document.getElementById(x).classList.contains('selected'), id);
  await page.waitForFunction(() => !!document.getElementById('cvb-grid-picker'));
  expect(await page.evaluate(() => !!document.getElementById('cvbsel-bg-hex')), '고른 카드 패널 아님').toBe(false);
  expect(errs).toEqual([]);
});
