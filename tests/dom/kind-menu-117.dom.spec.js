/* kind-menu-117.dom.spec.js — 117 RP-KIND-CONVERT-MENU-01(시안 22 · FigCraft right.rs:426-434 kind_items menu_check · :556 «쓸 수 없는 것은 빼라»)
 *   종류 바꾸기 단추(텍스트 «Quote» · 인용 «Text» · 슬라이드 «프레임으로 바꾸기» · 모달 형태 드롭다운 «프레임화 하기») → 머리 이름 메뉴의 종류 체크 항목
 *   머리 이름(.prop-block-name) = 메뉴 단추(이름 글은 그대로 · ⌄) · 메뉴 = role=menu · 항목 = menuitemcheckbox(지금 것 aria-checked=true) · 다른 것 고르면 옛 단추와 같은 바꾸기
 *   텍스트 띠: 바꿀 수 없는 disabled 넷(Tags·Icon·Bubble·Liner)과 Quote 단추 걷음 · 글 타입(H1…Label) 단추는 그대로
 *   K1 텍스트 메뉴 꼴 · K2 텍스트 → Quote 바꾸기 · ⌘Z 한 걸음 · K3 인용 → Text · K4 슬라이드 → 프레임 · K5 모달 → 프레임화(되면) / 안 되면 항목 없음 · K6 바꿀 것 없는 블럭 = 메뉴 단추 없음
 * 빨강 기대: 바닥 = 머리 메뉴 없음(K1~K5 빨강) · K6 초록(지킴). */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function scene(page, make, cls) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ make, cls }) => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    await (0, eval)('window.' + make);
    const b = [...sec.querySelectorAll('.' + cls)].pop(); b.id = 'km';
    window.deselectAll(); window.selectBlock(b.id);
  }, { make, cls });
  await page.waitForSelector('#panel-right .prop-block-label');
  return errs;
}
const TRIG = '#panel-right .prop-block-label .prop-kind-trigger';
/** 머리 이름을 눌러 메뉴를 열고 항목을 읽는다 */
async function menu(page) {
  if (await page.locator(TRIG).count() !== 1) return null;
  await page.locator(TRIG).click();
  await expect(page.locator('#panel-right [role="menu"].prop-kind-menu'), '메뉴 열림').toBeVisible();
  return page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-kind-menu [role="menuitemcheckbox"]')]
    .map((b) => ({ k: b.dataset.kind, label: b.textContent.trim().replace(/^✓\s*/, ''), on: b.getAttribute('aria-checked') === 'true' })));
}
const pick = (page, k) => page.locator(`#panel-right .prop-kind-menu [role="menuitemcheckbox"][data-kind="${k}"]`).click();
const undo = async (page) => { await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); };

test('117 K1 텍스트 — 머리 이름 메뉴 = Text ✓ · Quote · 띠의 Quote·disabled 넷 걷음 · 글 타입 단추 그대로', async ({ page }) => {
  const errs = await scene(page, "addTextBlock('body')", 'text-block');
  const name0 = await page.evaluate(() => document.querySelector('#panel-right .prop-block-name')?.textContent.trim());
  const items = await menu(page);
  expect(items, '★머리 메뉴 항목').toEqual([{ k: 'text', label: 'Text', on: true }, { k: 'quote', label: 'Quote', on: false }]);
  const band = await page.evaluate(() => { const s = document.getElementById('type-section');
    return { quoteBtn: !!document.getElementById('txt-to-quote'), disabled: s ? s.querySelectorAll('button.prop-type-btn[disabled]').length : -1,
      types: s ? [...s.querySelectorAll('select#txt-kind option')].map((o) => o.textContent.trim()) : [], name: document.querySelector('#panel-right .prop-block-name')?.textContent.trim() }; });
  expect(band, '★띠 = 글 꼴 «Text style» 고르개 option 7(Quote·disabled 0 · #364 칩 → select · 헬퍼 안 씀) · 머리 이름 글 그대로').toEqual({ quoteBtn: false, disabled: 0, types: ['H1', 'H2', 'H3', 'Body', 'Cap', 'Bullet', 'Label'], name: name0 });
  await page.keyboard.press('Escape');
  await expect(page.locator('#panel-right .prop-kind-menu'), 'Esc = 메뉴 닫힘').toBeHidden();
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('117 K2 텍스트 → 메뉴 «Quote» = 인용 블럭 · ⌘Z 한 걸음 = 텍스트', async ({ page }) => {
  const errs = await scene(page, "addTextBlock('body')", 'text-block');
  expect(await menu(page), '[전제] 메뉴').not.toBeNull();
  await pick(page, 'quote');
  await expect.poll(() => page.evaluate(() => !!document.querySelector('#canvas .quote-block') && !document.getElementById('km')), { message: '★인용 블럭으로' }).toBe(true);
  expect(await menu(page), '★바뀐 뒤 메뉴 = Text · Quote ✓').toEqual([{ k: 'text', label: 'Text', on: false }, { k: 'quote', label: 'Quote', on: true }]);
  await page.keyboard.press('Escape');
  await undo(page);
  await expect.poll(() => page.evaluate(() => !!document.getElementById('km') && !document.querySelector('#canvas .quote-block')), { message: '★⌘Z 한 번 = 텍스트' }).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('117 K3 인용 → 메뉴 «Text» = 텍스트 블럭 · #qt-to-text 단추 걷음', async ({ page }) => {
  const errs = await scene(page, 'addQuoteBlock()', 'quote-block');
  expect(await page.locator('#qt-to-text').count(), '★옛 단추 없음').toBe(0);
  expect(await menu(page), '★메뉴').toEqual([{ k: 'text', label: 'Text', on: false }, { k: 'quote', label: 'Quote', on: true }]);
  await pick(page, 'text');
  await expect.poll(() => page.evaluate(() => !document.querySelector('#canvas .quote-block') && !!document.querySelector('#canvas .text-block')), { message: '★텍스트로' }).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ★전제 고침(인텔 고침 판 261202): 새 슬라이드 기본 = 프레임 칸 모드(cellMode frame) — 옛 «프레임으로 바꾸기»도 사진 모드에서만 있었다 → 바꾸기는 사진 모드에서 잼 · 프레임 모드 = 메뉴 없음(옛 단추 없음과 같음) */
test('117 K4 슬라이드(사진 모드) → 메뉴 «Frame» = 프레임 · #sld-to-frame 단추 걷음 · 프레임 칸 모드 = 메뉴 없음', async ({ page }) => {
  const errs0 = await scene(page, 'addSlideBlock()', 'slide-block');
  expect(await page.evaluate(() => document.getElementById('km').dataset.cellMode), '[전제] 기본 = 프레임 칸 모드').toBe('frame');
  expect(await page.locator(TRIG).count(), '★프레임 칸 모드 = 바꿀 것 없음 · 메뉴 없음').toBe(0);
  const errs = errs0.concat(await scene(page, "addSlideBlock({ cellMode: 'photo' })", 'slide-block'));
  expect(await page.locator('#sld-to-frame').count(), '★옛 단추 없음').toBe(0);
  expect(await menu(page), '★메뉴').toEqual([{ k: 'slide', label: 'Slide', on: true }, { k: 'frame', label: 'Frame', on: false }]);
  const n0 = await page.evaluate(() => document.querySelectorAll('#canvas .frame-block').length);
  await pick(page, 'frame');
  /* ★전제 고침 2(인텔 k117b 고침 판 261203 · K4 만 빨강 «슬라이드가 프레임으로»): «Frame» = convertSlideToFrames(js/blocks/slide-block.js) = 사진 모드 → 프레임 «칸» 모드 — 블럭은 슬라이드 그대로(옛 «프레임으로 바꾸기» 단추도 같은 함수) · 칸 = frame-block(makeSlideCell) ⇒ 잴 것 = 칸 모드 · 사진 카드 0 · 프레임 늘어남 · 메뉴 사라짐(칸 모드 = 바꿀 것 없음) */
  await expect.poll(() => page.evaluate(() => document.getElementById('km')?.dataset.cellMode), { message: '★슬라이드가 프레임 칸 모드로' }).toBe('frame');
  expect(await page.evaluate(() => document.getElementById('km').querySelectorAll('.sld-card').length), '★사진 카드 0').toBe(0);
  expect(await page.evaluate(() => document.querySelectorAll('#canvas .frame-block').length), '★프레임(칸) 늘어남').toBeGreaterThan(n0);
  await expect.poll(() => page.locator(TRIG).count(), { message: '★칸 모드 = 메뉴 없음' }).toBe(0);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('117 K5 모달 → 메뉴 «Frame» = 프레임화 · 형태 드롭다운에 «프레임화» 없음 · 못 하는 형태면 항목 없음', async ({ page }) => {
  const errs = await scene(page, 'addModalBlock()', 'modal-block');
  expect(await page.locator('#mdl-variant option[value="__frameify"]').count(), '★형태 드롭다운에 프레임화 없음').toBe(0);
  expect(await page.evaluate(() => window.canFrameifyModal(document.getElementById('km')).ok), '[전제] 기본 형태 = 프레임화 됨').toBe(true);
  expect(await menu(page), '★메뉴').toEqual([{ k: 'modal', label: 'Modal', on: true }, { k: 'frame', label: 'Frame', on: false }]);
  await pick(page, 'frame');
  await expect.poll(() => page.evaluate(() => !document.querySelector('#canvas .modal-block')), { message: '★프레임화' }).toBe(true);
  /* 못 하는 형태(가로 icon) = 항목 빠짐(FigCraft :556) */
  const errs2 = await scene(page, 'addModalBlock()', 'modal-block');
  await page.evaluate(() => { const b = document.getElementById('km'); window.applyModalVariant ? window.applyModalVariant(b, 'icon') : (b.dataset.variant = 'icon'); window.deselectAll(); window.selectBlock('km'); });
  const why = await page.evaluate(() => window.canFrameifyModal(document.getElementById('km')));
  expect(why.ok, '[전제] icon(가로) 형태 = 프레임화 못 함(FRAMEIFY_VARIANTS 밖)').toBe(false);
  const items = await menu(page);
  expect(items === null ? [] : items.map((i) => i.k), `★못 하는 형태(${why.reason}) = Frame 항목 없음`).not.toContain('frame');
  expect(errs.concat(errs2), errs.concat(errs2).join(' | ')).toEqual([]);
});

test('117 K6 바꿀 것 없는 블럭(사각형) = 머리 메뉴 단추 없음 · 이름 그대로', async ({ page }) => {
  const errs = await scene(page, "addShapeBlock('rectangle')", 'shape-block');
  expect(await page.locator(TRIG).count(), '메뉴 단추 없음').toBe(0);
  expect(await page.locator('#panel-right .prop-block-name').count(), '이름 그대로').toBe(1);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ★미카사 69판 C [곁] 🟥(지디 261203 회송): 메뉴 열린 채 Esc(진짜 키) 한 번 = 메뉴 닫힘 + 블럭 고름까지 풀림(패널 Page) — wireKindMenu 의 Esc(document capture)가 전파를 안 막아 에디터 Esc(document bubble · editor.js T-102 «메뉴가 열려 있으면 메뉴만»)도 돎 → 그때 메뉴는 이미 닫혀 고름을 풂
 *   K7 = 메뉴 열고 Esc → 메뉴 닫힘 · 고름 그대로 · 머리 메뉴 단추 그대로 / K8 양성대조 = 메뉴 닫힌 채 Esc → 고름 풀림(«고름 그대로» 단언이 실제로 빨강이 될 수 있음) */
const selectedKm = (page) => page.evaluate(() => !!document.getElementById('km')?.classList.contains('selected'));
test('117 K7 메뉴 열린 채 Esc = 메뉴만 닫힘 · 블럭 고름 그대로(미카사 69판 회송)', async ({ page }) => {
  const errs = await scene(page, "addTextBlock('body')", 'text-block');
  expect(await selectedKm(page), '[전제] 고름').toBe(true);
  expect(await menu(page), '[전제] 메뉴').not.toBeNull();
  await page.keyboard.press('Escape');
  await expect(page.locator('#panel-right .prop-kind-menu'), '★메뉴 닫힘').toBeHidden();
  expect(await selectedKm(page), '★Esc 한 번 = 메뉴만 · 고름 그대로').toBe(true);
  expect(await page.locator(TRIG).count(), '★패널 = 그 블럭(머리 메뉴 단추 그대로)').toBe(1);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('117 K8 양성대조 — 메뉴 닫힌 채 Esc = 블럭 고름 풀림(에디터 Esc 그대로)', async ({ page }) => {
  const errs = await scene(page, "addTextBlock('body')", 'text-block');
  expect(await selectedKm(page), '[전제] 고름').toBe(true);
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.keyboard.press('Escape');
  await expect.poll(() => selectedKm(page), { message: '★메뉴 없으면 Esc = 고름 풀림' }).toBe(false);
  expect(errs, errs.join(' | ')).toEqual([]);
});
