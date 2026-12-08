/* c8b-undo-sel-itb.dom.spec.js — C8b ⓑ ⌘Z 고름 되살림 셋(미카사 장면 · pos 5c89fa0df history.js _restoreSelection) · ⓒ itb 흐름 정렬(pos ccbc2dc05) · ⛔앱 손 0 · srv 안 돎(DOM 문 밖)
 *   S1 말풍선(11) 고름 → Position 글 정렬(flow-live r) → ⌘Z → 고름 = 그 말풍선(딴 곳 아이콘 블럭 아님)
 *   S2 그리드 고름 → 열 간격 → 50 → ⌘Z → 간격 되돌림 + 머리띠(#ss-handles-overlay .grd-headband) 수 그대로 + 고름 = 그 그리드
 *      (미카사 장면 = 133-478 옛 그리드 24→50 · 그 사본은 여기 없음 → addGridBlock 새 그리드 · 값 = 처음 값으로 견줌)
 *   S3 고름 이력: 아이콘 블럭 고른 뒤 글 블럭 고름 → 글 Position 정렬 r → ⌘Z → 고름 = 글 블럭(앞에 고른 아이콘 아님)
 *   I1 아이콘텍스트(itb · 한 칸 쌓기 줄) = Position 정렬 l·c·r 산 단추(«여러 칸 줄 안 글…» 흐림 0) · 누르면 정렬 바뀜 · IAL 끔 · ⌘Z 한 번 = 앞 꼴
 *   I2 [지킴] 진짜 여러 칸 가로 줄(flex row · 두 칸) 안 글 = 흐림 + 그 까닭 그대로
 * 기다림 = 값·요소 조건 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function boot(page) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); sec.id = 'c8s'; window.deselectAll(); window.selectSection(sec);
  });
  return errs;
}
/* 블럭 하나 넣고 id 붙임(섹션 골라 둔 채) */
const add = (page, make, cls, id) => page.evaluate(async ({ make, cls, id }) => {
  const sec = document.getElementById('c8s'); window.deselectAll(); window.selectSection(sec);
  const before = new Set(sec.querySelectorAll('.' + cls)); await (0, eval)('window.' + make);
  const b = [...sec.querySelectorAll('.' + cls)].find((x) => !before.has(x)); b.id = id; return true;
}, { make, cls, id });
const pick = (page, id) => page.evaluate((id) => { window.deselectAll(); window.selectBlock(id); }, id);
/* ★진짜 누름(pos Intel: selectBlock 길로는 S1·S2 가 바탕에서 초록 = 미카사 결함 못 재현 · 고름 이력은 사람 누름 길이 쌓음) — 블럭(또는 그 안 점) 가운데를 마우스로 */
const clickOn = async (page, sel) => { const p = await page.evaluate((sel) => { const e = document.querySelector(sel); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, sel); await page.mouse.click(p.x, p.y); };
const selIds = (page) => page.evaluate(() => [...document.querySelectorAll('#canvas .selected')].map((e) => e.id).filter(Boolean));
const cmdZ = async (page) => { await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); };
const flowBtn = (page, k) => page.locator(`#panel-right .prop-section[data-sec="position"] [data-float-align-row^="flow"] [data-float-align="${k}"]`).first();
const ov = (page, id) => page.evaluate((id) => { const b = document.getElementById(id); return !!b.closest('[data-overlay-block="true"]') || b.dataset.overlayBlock === 'true'; }, id);
/* 정렬 누름이 바꾸는 것 전부(A1 look 과 같은 자) */
const look = (page, id) => page.evaluate((id) => {
  const b = document.getElementById(id); if (!b) return '';
  const sec = b.closest('.section-block'), z = sec.getBoundingClientRect().width / sec.offsetWidth, r = b.getBoundingClientRect(), s = sec.getBoundingClientRect();
  const chain = []; for (let e = b; e && e !== sec; e = e.parentElement) { const c = getComputedStyle(e); chain.push([c.textAlign, c.alignSelf, c.justifyContent, e.style.marginLeft, e.style.marginRight, e.dataset.align ?? ''].join(',')); }
  const t = b.querySelector('[contenteditable], .tb-body, .tb-bubble, .itb-text');
  return JSON.stringify({ x: Math.round((r.left - s.left) / z), ta: t ? getComputedStyle(t).textAlign : null, chain });
}, id);

test('S1 ⓑ 말풍선(미카사 130 ⓑ) — 아이콘 누른 뒤 말풍선 누름 → Position 글 정렬 r → ⌘Z → 고름 = 말풍선(앞에 고른 icn_ 아님)', async ({ page }) => {
  const errs = await boot(page);
  await add(page, "addIconifyBlock('', '', 64)", 'icon-block', 'c8icon');   // 앞에 고를 아이콘(icn_ · 고름 이력)
  await add(page, "addSpeechBubbleBlock('left')", 'speech-bubble-block', 'c8sb');
  await page.evaluate(() => window.deselectAll());
  await clickOn(page, '#c8icon');
  await expect.poll(() => selIds(page), { message: '[전제] 아이콘 골라짐(진짜 누름)' }).toEqual(expect.arrayContaining(['c8icon']));
  await clickOn(page, '#c8sb');
  await expect.poll(() => selIds(page), { message: '[전제] 말풍선 골라짐(진짜 누름)' }).toEqual(expect.arrayContaining(['c8sb']));
  await expect(flowBtn(page, 'r'), '[전제] 말풍선 Position 정렬 r 산 단추').toBeEnabled();
  const l0 = await look(page, 'c8sb');
  await flowBtn(page, 'r').click();
  await expect.poll(() => look(page, 'c8sb'), { message: '[전제] r 누름 = 정렬 바뀜' }).not.toBe(l0);
  await cmdZ(page);
  await expect.poll(() => selIds(page), { message: '★⌘Z 뒤 고름 = 그 말풍선(미카사: icn_ 로 튐)' }).toEqual(expect.arrayContaining(['c8sb']));
  expect(await selIds(page), '★앞에 고른 아이콘 아님').not.toContain('c8icon');
  await expect.poll(() => look(page, 'c8sb'), { message: '★⌘Z 한 번 = 앞 꼴' }).toBe(l0);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* S2 미카사 133-478 «옛 그리드» — 사본이 없어 addGridBlock(두 열 이상) · 그리드 칸을 «진짜 누름»(줄 주소 = 머리띠 서는 길) → 열 간격 → 50 → ⌘Z */
test('S2 ⓑ 그리드(133-478) — 칸 누름 → 열 간격 50 → ⌘Z → 간격 되돌림 + 머리띠 수 그대로(0 아님) + 고름 = 그 그리드', async ({ page }) => {
  const errs = await boot(page);
  await add(page, 'addGridBlock()', 'grid-block', 'c8grid');
  await page.evaluate(() => window.deselectAll());
  await clickOn(page, '#c8grid');
  const bands = () => page.evaluate(() => document.querySelectorAll('#ss-handles-overlay .grd-headband').length);
  await expect.poll(bands, { message: '[전제] 그리드 누름 = 머리띠(줄바) 섬' }).toBeGreaterThan(0);
  const gap = page.locator('#grd-col-gap-number');
  await expect(gap, '[전제] 열 간격 칸(두 열 이상)').toHaveCount(1);
  const n0 = await bands(), g0 = await gap.inputValue();
  expect(g0, '[전제] 처음 간격 ≠ 50').not.toBe('50');
  await gap.fill('50'); await gap.press('Enter');
  await expect.poll(() => page.locator('#grd-col-gap-number').inputValue(), { message: '[전제] 간격 50' }).toBe('50');
  await cmdZ(page);
  await expect.poll(() => page.locator('#grd-col-gap-number').inputValue(), { message: `★⌘Z = 간격 ${g0}` }).toBe(g0);
  await expect.poll(bands, { message: `★⌘Z 뒤 머리띠(줄바) ${n0}(미카사: 0)` }).toBe(n0);
  expect(await selIds(page), '★⌘Z 뒤 고름 = 그 그리드').toEqual(expect.arrayContaining(['c8grid']));
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('S3 ⓑ 고름 이력 — 아이콘 고른 뒤 글 고름 → 글 정렬 r → ⌘Z → 고름 = 글 블럭', async ({ page }) => {
  const errs = await boot(page);
  await add(page, "addIconifyBlock('', '', 64)", 'icon-block', 'c8icon');
  await add(page, "addTextBlock('body')", 'text-block', 'c8txt');
  await pick(page, 'c8icon');
  await expect.poll(() => selIds(page)).toEqual(expect.arrayContaining(['c8icon']));
  await page.evaluate(() => window.clearHistory?.());
  await pick(page, 'c8txt');
  await expect(flowBtn(page, 'r'), '[전제] 글 Position 정렬 r 산 단추').toBeEnabled();
  const l0 = await look(page, 'c8txt');
  await flowBtn(page, 'r').click();
  await expect.poll(() => look(page, 'c8txt'), { message: '[전제] r 누름 = 정렬 바뀜' }).not.toBe(l0);
  await cmdZ(page);
  await expect.poll(() => look(page, 'c8txt'), { message: '★⌘Z 한 번 = 앞 꼴' }).toBe(l0);
  await expect.poll(() => selIds(page), { message: '★⌘Z 뒤 고름 = 글 블럭' }).toEqual(expect.arrayContaining(['c8txt']));
  expect(await selIds(page), '★앞에 고른 아이콘 아님').not.toContain('c8icon');
  expect(errs, errs.join(' | ')).toEqual([]);
});

const WHY = '여러 칸 줄 안 글';
const rowState = (page) => page.evaluate((why) => { const bs = [...document.querySelectorAll('#panel-right .prop-section[data-sec="position"] [data-float-align-row^="flow"] [data-float-align]')];
  return { n: bs.length, live: bs.filter((b) => !b.disabled && b.getAttribute('aria-disabled') !== 'true').length, why: bs.some((b) => (b.title || '').includes(why) || (b.closest('[title]')?.title || '').includes(why)) }; }, WHY);

test('I1 ⓒ 아이콘텍스트(한 칸 쌓기 줄) — Position 정렬 l·c·r 산 단추 · 누르면 바뀜 · IAL 끔 · ⌘Z 한 번', async ({ page }) => {
  const errs = await boot(page);
  await add(page, 'addIconTextBlock()', 'icon-text-block', 'c8itb');
  await pick(page, 'c8itb');
  await page.locator('#panel-right .prop-section[data-sec="position"]').first().waitFor({ state: 'attached' });
  expect(await rowState(page), `★정렬 셋 산 단추 · «${WHY}…» 흐림 0(지금 = 흐림)`).toEqual({ n: 3, live: 3, why: false });
  await page.evaluate(() => window.clearHistory?.());
  for (const k of ['r', 'c', 'l']) {
    const l0 = await look(page, 'c8itb');
    await flowBtn(page, k).click();
    await expect.poll(() => ov(page, 'c8itb'), { message: `★${k} = IAL 그대로 끔` }).toBe(false);
    const l1 = await look(page, 'c8itb');
    if (l1 === l0) continue;   // 이미 그 정렬 = 이력 없음
    await cmdZ(page);
    await expect.poll(() => look(page, 'c8itb'), { message: `★${k} ⌘Z 한 번 = 앞 꼴` }).toBe(l0);
    await flowBtn(page, k).click();   // 다음 단추 앞 꼴을 이 정렬로(바뀜 확인용)
    await expect.poll(() => look(page, 'c8itb')).toBe(l1);
  }
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('I2 ⓒ [지킴] 진짜 여러 칸 가로 줄 안 글 = 흐림 + 까닭 그대로', async ({ page }) => {
  const errs = await boot(page);
  await add(page, 'addIconTextBlock()', 'icon-text-block', 'c8itb');
  await add(page, 'addIconTextBlock()', 'icon-text-block', 'c8itb2');
  /* 두 아이콘텍스트를 한 .row 에 나란히(flex row · 두 칸) */
  const ok = await page.evaluate(() => { const a = document.getElementById('c8itb'), b = document.getElementById('c8itb2'), row = a.closest('.row'); if (!row) return false;
    const rb = b.closest('.row'); row.appendChild(b); if (rb && rb !== row && !rb.children.length) rb.remove(); row.style.display = 'flex'; row.style.flexDirection = 'row'; return row.children.length >= 2; });
  expect(ok, '[전제] 두 칸 가로 줄').toBe(true);
  await pick(page, 'c8itb');
  await page.locator('#panel-right .prop-section[data-sec="position"]').first().waitFor({ state: 'attached' });
  const r = await rowState(page);
  expect(r.live, '★여러 칸 줄 안 = 정렬 흐림').toBe(0);
  expect(r.why, `★까닭 «${WHY}…» 그대로`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
