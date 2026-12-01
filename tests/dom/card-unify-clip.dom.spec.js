/* card-unify-clip.dom.spec.js — 0.9.14 카드 C3 «카드 복붙»(PLAN-0914-card-unify-261124 · BRIEF-K).
 * ⌘C(고른 카드 범위) = OS 글자 TSV(카드 = 칸 · 제목+설명 공백 · 격자 모양 · 모두 비면 «고디터 카드 w×h») + 안 클립(장 깊은 사본).
 * ⌘V = 고른 카드 왼위부터 안 클립 장을 덮어씀(격자 밖 잘림 + 알림 · 격자 안 키움 · ⌘Z 한 번) · OS TSV = 칸 글 → 카드 제목(설명 손 0).
 * 고른 카드 없으면 블럭 복붙 옛 그대로. 헤드리스는 OS 클립보드를 못 쓴다 → OS 글자 = window._internalClipboardText ·
 *   붙여넣기 = 앱이 받는 그 사건(ClipboardEvent paste + DataTransfer)을 document 에 쏜다(표 S3 시험과 같은 꼴).
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js card-unify-clip --workers=1 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');

const SEC = `<div class="section-block" id="sC" data-section="1" data-name="sC"><div class="section-hitzone"></div><div class="section-inner" id="innerC">
  <div id="slotC"></div></div></div>`;
const CARDS = Array.from({ length: 6 }, (_, i) => ({ title: `제목${i + 1}`, desc: i === 1 ? '' : `설명${i + 1}`, imgSrc: '', cellBg: i === 0 ? '#ff0000' : '' }));

async function setup(page) {
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page);
  const id = await page.evaluate(([sec, cards]) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', sec);
    const made = window.makeCanvasBlock({ cardMode: 'simple', width: 240, height: 300, gridCols: 3, gridRows: 2, cards });
    made.block.id = 'cvb_kclip';
    document.getElementById('slotC').replaceWith(made.row);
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
async function clickCard(page, id, i, mods = []) {
  const p = await page.evaluate(([x, k]) => { const r = document.querySelector(`#${x} [data-cvb-card-idx="${k}"]`).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.bottom - r.height / 8 }; }, [id, i]);
  for (const m of mods) await page.keyboard.down(m);
  await page.mouse.click(p.x, p.y);
  for (const m of mods) await page.keyboard.up(m);
}
async function pickRange(page, id, a, b) {
  await clickCard(page, id, (a + 1) % 6);   // 블럭 고르기 — 다른 카드(같은 자리 두 번 = 더블클릭 글 고침을 피함)
  await page.waitForFunction((x) => document.getElementById(x).classList.contains('selected'), id);
  await clickCard(page, id, a);
  if (b !== undefined) await clickCard(page, id, b, ['Shift']);
}
const copy = async (page) => { await page.evaluate(() => { window._internalClipboardText = null; }); await page.keyboard.press('ControlOrMeta+c'); return page.evaluate(() => window._internalClipboardText); };
const paste = (page, t) => page.evaluate((txt) => {
  const dt = new DataTransfer(); dt.setData('text/plain', txt);
  document.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
}, t);
const cardsOf = (page, id) => page.evaluate((x) => JSON.parse(document.getElementById(x).dataset.cards), id);
const blockCount = (page) => page.evaluate(() => document.querySelectorAll('#canvas .canvas-block').length);

test('C1 범위 ⌘C → OS TSV(제목+설명 · 격자 모양) · 블럭 통째 글 아님', async ({ page }) => {
  const { id, errs } = await setup(page);
  await pickRange(page, id, 0, 4);
  expect(await copy(page)).toBe('제목1 설명1\t제목2\n제목4 설명4\t제목5 설명5');
  expect(errs).toEqual([]);
});

test('C2 ⌘C → 다른 카드 고르고 ⌘V = 장 깊은 사본 덮어씀(배경 포함) · 격자 밖 잘림 · 블럭 수 무변 · ⌘Z 한 번', async ({ page }) => {
  const { id, errs } = await setup(page);
  await pickRange(page, id, 0, 1);
  const t = await copy(page);
  await clickCard(page, id, 5);   // 오른쪽 아래 — 2장 중 1장만 들어감
  const n0 = await blockCount(page);
  await paste(page, t);
  await page.waitForFunction((x) => JSON.parse(document.getElementById(x).dataset.cards)[5].title === '제목1', id, { timeout: 3000 });
  const c = await cardsOf(page, id);
  expect([c[5].title, c[5].desc, c[5].cellBg], '카드 6 = 카드 1 사본').toEqual(['제목1', '설명1', '#ff0000']);
  expect(c.length, '격자 안 키움').toBe(6);
  expect(await blockCount(page), '블럭 붙여넣기로 새지 않음').toBe(n0);
  await page.keyboard.press('ControlOrMeta+z');
  await page.waitForFunction((x) => JSON.parse(document.getElementById(x).dataset.cards)[5].title === '제목6', id, { timeout: 3000 });
  expect(errs).toEqual([]);
});

test('C3 OS TSV ⌘V → 카드 제목만(설명 손 0) · 밖은 잘림', async ({ page }) => {
  const { id, errs } = await setup(page);
  await pickRange(page, id, 1);
  await paste(page, '가\t나\t다\n라\t마\t바');
  await page.waitForFunction((x) => JSON.parse(document.getElementById(x).dataset.cards)[1].title === '가', id, { timeout: 3000 });
  const c = await cardsOf(page, id);
  expect(c.map((x) => x.title), '1·2·4·5 = 가나라마 · 다/바 잘림').toEqual(['제목1', '가', '나', '제목4', '라', '마']);
  expect(c.map((x) => x.desc), '설명 무변').toEqual(CARDS.map((x) => x.desc));
  expect(errs).toEqual([]);
});

test('C4 [음성] 고른 카드 없으면 ⌘C = 옛 블럭 복사(카드 TSV 아님)', async ({ page }) => {
  const { id, errs } = await setup(page);
  await clickCard(page, id, 0);
  await page.waitForFunction((x) => document.getElementById(x).classList.contains('selected'), id);
  const t = await copy(page);
  expect(t, '블럭 복사 글').not.toContain('\t');
  expect(errs).toEqual([]);
});
