/* qa1642-254.dom.spec.js — 0.9.13 254(⑭ 섹션 배경 피커 «이미지» 탭 · 미카사 15판 되돌림)
 * 증상: 탭은 열리는데 그 탭의 업로드 칸에 파일을 골라도/끌어놔도 그림이 안 들어간다(빈 칠·체커만). 패널 «이미지 선택» 단추는 된다.
 * 뿌리(코드 읽기): 탭만 누름 = 체커 자리표시 → 패널을 다시 그린다(showSectionProperties) → 피커가 잡은 대상 칸 #sec-bg-color 가 떨어진다
 *   → 업로드 때 grdAssetSrcFor(떨어진 칸) = null(«화면이 바뀌어…» 토스트) → 그림 0. (qa1642-w2 Q15 는 사이에 섹션을 다시 골라 이 길을 비켜 갔다)
 * ★빨강 기대(바탕 refs/tp-srv/train-k2 c726fbd7a): P1 · P2 · D1. P0 = 음성대조(«이미지 선택» 단추 길 · 초록) · P3 = 지킴(바탕도 초록 · 고친 뒤 다시 안 그려도 단추 켜짐).
 * D1(끌어놓기)은 공용 피커(color-picker.js) 업로드 칸에 drop 배선이 없었다 → 탑 판정으로 이미지 탭 안만 배선(고름과 같은 길 · ⌘Z 한 걸음).
 * 진짜 마우스(page.click) · 고정 대기 0 · 지혜맥 DOM 0 — 쓰기만(탑이 srv 헤드리스). */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

/* 1×1 빨강 PNG */
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==', 'base64');

async function sectionPanel(page) {
  await page.setViewportSize({ width: 1600, height: 1200 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); sec.id = 'qS';
    window.deselectAll?.(); await window.selectSection(sec);
  });
  await page.waitForSelector('#sec-bg-color', { state: 'attached' });
  return errs;
}
const ds = (page) => page.evaluate(() => ({ ...document.getElementById('qS').dataset }));
async function openImageTab(page) {
  await page.locator('#sec-bg-color').locator('xpath=ancestor::*[contains(@class,"prop-color-swatch")][1]').click();
  await page.waitForSelector('.goya-cp-tab[data-tab="image"]', { state: 'visible' });
  await page.click('.goya-cp-tab[data-tab="image"]');
  await expect.poll(() => page.evaluate(() => document.getElementById('qS').dataset.bgImgEmpty ?? null), '[전제] 탭만 누름 = 체커 자리표시').toBe('1');
}

test('P0 음성대조 — 패널 «이미지 선택» 단추 = bgImg · bgSize cover · bgImgEmpty 없음', async ({ page }) => {
  const errs = await sectionPanel(page);
  await page.setInputFiles('#sec-bg-img-input', { name: 'p.png', mimeType: 'image/png', buffer: PNG });
  await expect.poll(async () => !!(await ds(page)).bgImg, { timeout: 5000 }).toBe(true);
  const d = await ds(page);
  expect({ size: d.bgSize, empty: d.bgImgEmpty ?? null }).toEqual({ size: 'cover', empty: null });
  expect(errs).toEqual([]);
});

test('P1 ★피커 이미지 탭 → 같은 피커에서 바로 파일 고름 = 그림 들어감(«이미지 선택»과 같은 키) · 대상 칸이 안 떨어짐', async ({ page }) => {
  const errs = await sectionPanel(page);
  await openImageTab(page);
  const [fc] = await Promise.all([page.waitForEvent('filechooser'), page.click('[data-el="imgZone"]')]);
  await fc.setFiles({ name: 'q.png', mimeType: 'image/png', buffer: PNG });
  await expect.poll(async () => !!(await ds(page)).bgImg, { timeout: 5000 }).toBe(true);
  const d = await ds(page);
  expect({ size: d.bgSize, empty: d.bgImgEmpty ?? null }).toEqual({ size: 'cover', empty: null });
  expect(await page.evaluate(() => getComputedStyle(document.getElementById('qS')).backgroundImage), '섹션에 그림이 그려짐').toContain('url(');
  expect(errs).toEqual([]);
});

test('P2 ★⌘Z 한 걸음 = 올림만 되돌림(체커 자리표시는 남음) · 한 번 더 = 자리표시도 걷힘', async ({ page }) => {
  const errs = await sectionPanel(page);
  await openImageTab(page);
  const [fc] = await Promise.all([page.waitForEvent('filechooser'), page.click('[data-el="imgZone"]')]);
  await fc.setFiles({ name: 'q.png', mimeType: 'image/png', buffer: PNG });
  await expect.poll(async () => !!(await ds(page)).bgImg, { timeout: 5000 }).toBe(true);
  await page.keyboard.press('Escape');
  await page.mouse.click(5, 600);   // 패널·피커 밖 — 포커스를 글칸에서 뺀다
  await page.keyboard.press('Meta+z');
  await expect.poll(async () => !!(await ds(page)).bgImg).toBe(false);
  expect((await ds(page)).bgImgEmpty, '앞 걸음 = 자리표시').toBe('1');
  await page.keyboard.press('Meta+z');
  await expect.poll(async () => (await ds(page)).bgImgEmpty ?? null).toBeNull();
  expect(errs).toEqual([]);
});

test('P3 탭만 누름 = 체커 라이트 단추가 켜짐(패널을 다시 안 그려도) · 섹션 패널 그대로', async ({ page }) => {
  const errs = await sectionPanel(page);
  await openImageTab(page);
  await expect(page.locator('#sec-bg-chk-light')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#sec-bg-chk-dark')).toHaveAttribute('aria-pressed', 'false');
  expect(errs).toEqual([]);
});

test('D1 ★피커 이미지 탭 업로드 칸에 파일 끌어놓기(drop 합성) = 그림 들어감 · ⚠️공용 물음(color-picker drop 배선)', async ({ page }) => {
  const errs = await sectionPanel(page);
  await openImageTab(page);
  await page.evaluate((b64) => {
    const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    const dt = new DataTransfer(); dt.items.add(new File([u], 'd.png', { type: 'image/png' }));
    const z = document.querySelector('[data-el="imgZone"]');
    for (const t of ['dragenter', 'dragover', 'drop']) z.dispatchEvent(new DragEvent(t, { bubbles: true, cancelable: true, dataTransfer: dt }));
  }, PNG.toString('base64'));
  await expect.poll(async () => !!(await ds(page)).bgImg, { timeout: 5000 }).toBe(true);
  expect((await ds(page)).bgSize).toBe('cover');
  /* ⌘Z 한 걸음 = 끌어놓은 그림만 걷힘(앞 걸음 = 자리표시) — P2 와 같은 길 */
  await page.keyboard.press('Escape');
  await page.mouse.click(5, 600);
  await page.keyboard.press('Meta+z');
  await expect.poll(async () => !!(await ds(page)).bgImg).toBe(false);
  expect((await ds(page)).bgImgEmpty, '앞 걸음 = 자리표시').toBe('1');
  expect(errs).toEqual([]);
});
