/* picker-image-tone-modal.dom.spec.js — 409 ① 앱 고르개(STD-SECTION-SHARED-PARTS-01 ① · 현빈 12417 «8910기준으로 표준절 기능하게해» · 지디 12455)
 *
 * 표준 Fill 로 바뀌면 섹션 Fill 의 [Background Image | 라이트 · 다크] 줄이 빠진다 → 그 일을 «고르개 이미지 탭» 이 받아야 한다(실앱 길).
 *   P1 섹션(70) — 고르개 이미지 탭에 [라이트 | 다크] 두 칩이 선다(기준판 꼴 = 섹션 Fill 의 .prop-type-group · .prop-type-btn 그대로)
 *   P2 섹션 — 고르개 «다크» 누름 ⇒ 저장 키 그대로(dataset.bgImgEmpty = 1 · checkerTone = dark · 새 키 0) · 패널 체커 단추도 같이 · 고르개 칩 켜짐
 *       · 다시 «다크» ⇒ 끔(패널 [라이트 | 다크] 단추와 같은 규약 PRS-04) · «라이트» ⇒ checkerTone 지움
 *   P3 섹션 — 고르개가 잡은 칸(#sec-bg-color)이 누른 뒤에도 문서에 붙어 있다(254 — 패널 다시 그리기 0) · 이어 올림이 그대로 먹는다
 *   P4 38 모달 — 배경 색 칸(#mdl-bg-color) 고르개에 이미지 탭이 켜져 있다(cpModes image)
 *   P5 모달 — 이미지 탭에서 올림 ⇒ «이미지 선택» 단추와 같은 저장 길(dataset.bgImg) · 새 키 0
 *   P6 [음성] 이미지 받는 다른 칸(도형) 고르개엔 라이트/다크 칩이 없다(섹션만)
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/picker-image-tone-modal.dom.spec.js
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const PNG = { name: 'p.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M/wHwAEBgIApD5fRAAAAABJRU5ErkJggg==', 'base64') };   // color-picker-tab-apply 와 같은 1px

async function setup(page) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(() => {
    const c = document.getElementById('canvas');
    c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend',
      '<div class="section-block" data-section="1" id="pkS1" style="background-color:#ffffff"><div class="section-hitzone"></div>'
      + '<div class="section-inner" id="pkI1"><div style="height:120px"></div></div></div>');
    window.rebindAll?.();
    window.grdAssetSrcFor = async (_t, d) => d;   // 저장소 없이 data URL 그대로(받는 길만 잰다)
  });
  return errs;
}
const openSwatch = async (page, inputId) => {
  await page.locator(`#${inputId}`).locator('xpath=..').click();
  await expect(page.locator('.goya-cp-popover')).toBeVisible();
};
const imgPanel = (page) => page.locator('.goya-cp-popover .goya-cp-panel[data-panel="image"]');
const toneBtn = (page, t) => imgPanel(page).locator(`.prop-type-btn[data-cp-tone="${t}"]`);
const secState = (page) => page.evaluate(() => { const s = document.getElementById('pkS1'); return {
  empty: s.dataset.bgImgEmpty ?? null, tone: s.dataset.checkerTone ?? null,
  light: document.getElementById('sec-bg-chk-light')?.getAttribute('aria-pressed') ?? null,
  dark: document.getElementById('sec-bg-chk-dark')?.getAttribute('aria-pressed') ?? null }; });
const openSec = async (page) => {
  await page.evaluate(() => window.showSectionProperties(document.getElementById('pkS1')));
  await page.waitForSelector('#sec-bg-color', { state: 'attached' });
};

test('P1 섹션 고르개 이미지 탭 = [라이트 | 다크] 두 칩(기준판 꼴)', async ({ page }) => {
  const errs = await setup(page); await openSec(page);
  await openSwatch(page, 'sec-bg-color');
  await page.locator('.goya-cp-tab[data-tab="image"]').click();
  const g = await imgPanel(page).evaluate((p) => { const grp = p.querySelector('.prop-type-group'); return grp ? { btns: [...grp.querySelectorAll('.prop-type-btn')].map((b) => [b.textContent.trim(), b.dataset.cpTone]), vis: !!grp.getClientRects().length } : null; });
  expect(g, '★섹션 고르개 이미지 쪽에 라이트/다크 칩 줄이 없다').toEqual({ btns: [['라이트', 'light'], ['다크', 'dark']], vis: true });
  expect(errs).toEqual([]);
});

test('P2 섹션 — 고르개 다크/라이트 = 저장 키 그대로 · 패널 단추와 같은 규약', async ({ page }) => {
  const errs = await setup(page); await openSec(page);
  await openSwatch(page, 'sec-bg-color');
  await page.locator('.goya-cp-tab[data-tab="image"]').click();   // 탭 누름 = 라이트 체커 자리표시(옛 길)
  expect(await secState(page), '전제: 이미지 탭만 누름 = 라이트 체커').toEqual({ empty: '1', tone: null, light: 'true', dark: 'false' });
  await toneBtn(page, 'dark').click();
  expect(await secState(page), '★다크').toEqual({ empty: '1', tone: 'dark', light: 'false', dark: 'true' });
  await expect(toneBtn(page, 'dark')).toHaveAttribute('aria-pressed', 'true');
  await expect(toneBtn(page, 'light')).toHaveAttribute('aria-pressed', 'false');
  await toneBtn(page, 'light').click();
  expect(await secState(page), '★라이트').toEqual({ empty: '1', tone: null, light: 'true', dark: 'false' });
  await toneBtn(page, 'light').click();
  expect((await secState(page)).empty, '★켜진 쪽 다시 = 끔(PRS-04)').toBe(null);
  const keys = await page.evaluate(() => Object.keys(document.getElementById('pkS1').dataset).sort());
  expect(keys.filter((k) => !['section', 'bgImgEmpty', 'checkerTone', 'name'].includes(k)), '★새 키 0').toEqual([]);
  expect(errs).toEqual([]);
});

test('P3 섹션 — 칩 누른 뒤에도 고르개 칸이 붙어 있고 이어 올림이 먹는다(254)', async ({ page }) => {
  const errs = await setup(page); await openSec(page);
  await openSwatch(page, 'sec-bg-color');
  await page.locator('.goya-cp-tab[data-tab="image"]').click();
  await toneBtn(page, 'dark').click();
  expect(await page.evaluate(() => document.getElementById('sec-bg-color')?.isConnected), '★패널이 다시 그려져 고르개 칸이 떨어졌다').toBe(true);
  const [fc] = await Promise.all([page.waitForEvent('filechooser'), imgPanel(page).locator('[data-el="imgZone"]').click()]);
  await fc.setFiles(PNG);
  await page.waitForFunction(() => !!document.getElementById('pkS1').dataset.bgImg);
  expect(await page.evaluate(() => document.getElementById('pkS1').dataset.bgImgEmpty ?? null), '올림 = 체커 자리표시 걷음(옛 길)').toBe(null);
  expect(errs).toEqual([]);
});

const makeModal = (page) => page.evaluate(() => {
  document.getElementById('pkS1').classList.add('selected');
  const made = window.addModalBlock?.({}); const mb = (made && made.block) || document.querySelector('#pkI1 .modal-block');
  window.__mb = mb; window.showModalProperties?.(mb); return !!mb;
});

test('P4 38 모달 — 배경 색 칸 고르개에 이미지 탭이 켜져 있다', async ({ page }) => {
  const errs = await setup(page);
  expect(await makeModal(page), '전제: 모달').toBe(true);
  await page.waitForSelector('#mdl-bg-color', { state: 'attached' });
  await openSwatch(page, 'mdl-bg-color');
  const t = page.locator('.goya-cp-tab[data-tab="image"]');
  expect(await t.isDisabled(), '★모달 고르개 이미지 탭이 막혀 있다').toBe(false);
  expect(errs).toEqual([]);
});

test('P5 모달 — 고르개 이미지 올림 = «이미지 선택»과 같은 저장 길(dataset.bgImg)', async ({ page }) => {
  const errs = await setup(page);
  expect(await makeModal(page), '전제: 모달').toBe(true);
  await page.waitForSelector('#mdl-bg-color', { state: 'attached' });
  const ds0 = await page.evaluate(() => Object.keys(window.__mb.dataset).sort());
  await openSwatch(page, 'mdl-bg-color');
  await page.locator('.goya-cp-tab[data-tab="image"]').click();
  const [fc] = await Promise.all([page.waitForEvent('filechooser'), imgPanel(page).locator('[data-el="imgZone"]').click()]);
  await fc.setFiles(PNG);
  await page.waitForFunction(() => !!window.__mb.dataset.bgImg, null, { timeout: 5000 });
  const ds1 = await page.evaluate(() => Object.keys(window.__mb.dataset).sort());
  expect(ds1.filter((k) => !ds0.includes(k)), '★새 키 = bgImg 만(«이미지 선택» 단추와 같은 키)').toEqual(['bgImg']);
  expect(await page.evaluate(() => window.__mb.dataset.bgImg.startsWith('data:image/')), '그림 값').toBe(true);
  expect(errs).toEqual([]);
});

test('P6 [음성] 도형 고르개 이미지 탭엔 라이트/다크 칩 없음', async ({ page }) => {
  const errs = await setup(page);
  const ok = await page.evaluate(() => { document.getElementById('pkS1').classList.add('selected'); window.addShapeBlock?.('rectangle'); const sb = document.querySelector('#pkI1 .shape-block'); if (sb) window.showShapeProperties?.(sb); return !!sb; });
  test.skip(!ok, '도형 만들기 길 없음');
  await page.waitForSelector('#shape-color-color', { state: 'attached' });
  await openSwatch(page, 'shape-color-color');
  await page.locator('.goya-cp-tab[data-tab="image"]').click();
  const g = await imgPanel(page).evaluate((p) => { const grp = p.querySelector('.prop-type-group'); return !!(grp && grp.getClientRects().length); });
  expect(g, '★도형에도 라이트/다크 칩이 섰다(섹션만이어야)').toBe(false);
  expect(errs).toEqual([]);
});
