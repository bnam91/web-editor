/* sec-grad-under-checker-red-b.dom.spec.js — 재현(지디 판 ④ · 0.9.15_별건 · 섹션 = 새 그리드 밖 · 줄 아직 0 · 탑-b 261221 · imac-탑-b-빨 · 앱 0 · 바탕 ng 177199366)
 *   묻는 것: 섹션 체커 규칙(css/editor-blocks.css .section-block.sec-bg-empty · background-image !important)이 섹션 배경 그라데이션을 덮나
 *   섹션 고름 = 레이어 패널 섹션 줄 진짜 클릭
 *   R1 섹션 체크 배경 켬(#sec-bg-img-empty 진짜 클릭) → 섹션 Fill 칩 → Gradient 탭 = 키 data-bg 그라데이션 ↔ 보임 computed background-image 에 그 그라데이션
 *   R2(#452 · 샤샤 고칠 것 1) 섹션 Fill 눈 끔(#sec-fill-eye · data-fill-hidden=1) + 체크 배경 켬 + Fill Gradient 탭 = 보임 체커(그라데이션 안 보임) · 키 data-bg 그라데이션 그대로
 *   K1 [대조] 체크 배경 끈 채 같은 몸짓 = 보임 그라데이션
 *   보임 잣대 = computed background-image 에 linear/radial/conic-gradient(투명 체커 repeating-conic 뺌) · 키 raw 는 로그 · 고정 대기 0 · 점 임자 [전제] */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const visAt = (page, sel) => page.evaluate((sel) => { const e = document.querySelector('#panel-right ' + sel); if (!e || !e.getClientRects().length) return null; e.scrollIntoView({ block: 'center' });
  const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, o = document.elementFromPoint(x, y); return { x, y, own: o === e || e.contains(o) }; }, sel);
async function tab(page, k) { const t = page.locator(`#panel-right .prop-panel-tabs [data-rp-tab="${k}"]`); if (await t.count() && (await t.getAttribute('aria-selected')) !== 'true') { await t.click(); await f2(page); } }
async function find(page, sel) { for (const k of ['design', 'component']) { await tab(page, k); const f = await visAt(page, sel); if (f) return f; } return null; }

async function scene(page) {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { window.applyZoom?.(100); window.deselectAll(); const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); const S = [...c.querySelectorAll('.section-block')].pop(); S.id = 'secG'; window.rebindAll?.({ preserveHistory: true }); window.deselectAll(); window.clearHistory?.(); window.pushHistory?.(); });
  await f2(page);
  /* 섹션 고름 = 레이어 패널 섹션 줄 진짜 클릭(캔버스 빈 자리 = 위·아래 틈 블럭 gb_ 과 제목 글이 다 차지 · ×1 앎) */
  const p = await page.evaluate(() => { const row = document.getElementById('secG')?._layerSectionEl?.querySelector('.layer-section-header');   // 섹션 줄 = layer-panel.js _layerSectionEl 머리 if (!row || !row.isConnected) return { own: false, at: 'no-row' };
    row.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = row.getBoundingClientRect(), x = Math.round(r.left + Math.min(60, r.width / 2)), y = Math.round(r.top + r.height / 2), e = document.elementFromPoint(x, y);
    return { x, y, own: !!e && (e === row || row.contains(e)), at: e ? String(e.id || e.className).slice(0, 40) : null }; });
  expect(p.own, `[전제] 섹션 레이어 줄 점 임자(${p.at})`).toBe(true);
  await page.mouse.click(p.x, p.y); await f2(page);
  await expect.poll(() => page.evaluate(() => !!document.querySelector('#panel-right #sec-bg-color')), { timeout: 3000, message: '[전제] 섹션 패널 열림(#sec-bg-color)' }).toBe(true);
  return errs;
}
const look = (page) => page.evaluate(() => { const s = document.getElementById('secG'), cs = getComputedStyle(s), bi = cs.backgroundImage;
  return { hidden: s.dataset.fillHidden ?? null, bg: s.dataset.bg ?? null, empty: s.dataset.bgImgEmpty ?? null, cls: s.classList.contains('sec-bg-empty'), inline: s.style.backgroundImage.slice(0, 80), bi: bi.slice(0, 160),
    keyGrad: /gradient\(/i.test(s.dataset.bg || ''), seenGrad: /(^|[^-])(linear|radial|conic)-gradient\(/i.test(bi.replace(/repeating-conic-gradient\([^)]*\)[^,]*/g, '')), checker: /repeating-conic-gradient/.test(bi) }; });
async function gradientTab(page) {
  let chip = await find(page, '#sec-bg-color');
  if (!chip) { const add = await find(page, '#sec-fill-add'); if (add && add.own) { await page.mouse.click(add.x, add.y); await f2(page); chip = await find(page, '#sec-bg-color'); } }
  expect(chip, '[전제] 섹션 Fill 칩 보임').toBeTruthy();
  const sw = page.locator('#panel-right #sec-bg-color').locator('xpath=..'); await sw.scrollIntoViewIfNeeded(); await sw.click();
  await expect(page.locator('.goya-cp-popover'), '[전제] 섹션 Fill 칩 고르개 열림').toBeVisible();
  await page.locator('.goya-cp-tab[data-tab="gradient"]').click(); await f2(page);
  await page.keyboard.press('Escape'); await f2(page);
}

test('R1 ★섹션 체크 배경 켠 채 Fill Gradient 탭 = 키 그라데이션 · 보임 그라데이션(체커가 덮지 않음)', async ({ page }) => {
  const errs = await scene(page);
  const b = await find(page, '#sec-bg-img-empty'); expect(b && b.own, '[전제] 체크 배경 단추 보임 · 점 임자').toBe(true);
  await page.mouse.click(b.x, b.y); await f2(page);
  const l0 = await look(page);
  expect({ cls: l0.cls, checker: l0.checker }, `[전제] 체크 배경 켬(클래스 · 보임 체커) ${JSON.stringify(l0)}`).toEqual({ cls: true, checker: true });
  await gradientTab(page);
  const l1 = await look(page); console.log('#secgrad R1', JSON.stringify({ l0, l1 }));
  expect(l1.keyGrad, `[전제] 키 data-bg 그라데이션 ${JSON.stringify(l1)}`).toBe(true);
  expect({ keyGrad: l1.keyGrad, seenGrad: l1.seenGrad }, `★R1 체커 켠 채 그라데이션 = 보임 ${JSON.stringify(l1)}`).toEqual({ keyGrad: true, seenGrad: true });
  expect(errs).toEqual([]);
});
test('K1 [대조] 섹션 체크 배경 끈 채 Fill Gradient 탭 = 키 그라데이션 · 보임 그라데이션', async ({ page }) => {
  const errs = await scene(page);
  const l0 = await look(page);
  expect(l0.cls, `[전제] 체크 배경 꺼짐 ${JSON.stringify(l0)}`).toBe(false);
  await gradientTab(page);
  const l1 = await look(page); console.log('#secgrad K1', JSON.stringify({ l0, l1 }));
  expect({ keyGrad: l1.keyGrad, seenGrad: l1.seenGrad }, `K1 체커 끈 채 그라데이션 = 보임 ${JSON.stringify(l1)}`).toEqual({ keyGrad: true, seenGrad: true });
  expect(errs).toEqual([]);
});
test('R2 ★#452 섹션 Fill 눈 끔 + 체크 배경 켬 + Fill Gradient 탭 = 보임 체커(그라데이션 안 보임) · 키 그라데이션 그대로', async ({ page }) => {
  const errs = await scene(page);
  const eye = await find(page, '#sec-fill-eye'); expect(eye && eye.own, '[전제] 섹션 Fill 눈 단추 보임 · 점 임자').toBe(true);
  await page.mouse.click(eye.x, eye.y); await f2(page);
  expect((await look(page)).hidden, '[전제] Fill 눈 끔(data-fill-hidden=1)').toBe('1');
  const b = await find(page, '#sec-bg-img-empty'); expect(b && b.own, '[전제] 체크 배경 단추 보임 · 점 임자').toBe(true);
  await page.mouse.click(b.x, b.y); await f2(page);
  const l0 = await look(page);
  expect({ hidden: l0.hidden, cls: l0.cls, checker: l0.checker }, `[전제] 눈 끔 · 체크 배경 켬 · 보임 체커 ${JSON.stringify(l0)}`).toEqual({ hidden: '1', cls: true, checker: true });
  await gradientTab(page);
  const l1 = await look(page); console.log('#secgrad R2', JSON.stringify({ l0, l1 }));
  expect({ hidden: l1.hidden, keyGrad: l1.keyGrad, seenGrad: l1.seenGrad, checker: l1.checker }, `★R2 눈 끔 = 그라데이션 안 보임 · 체커 보임 · 키 그대로 ${JSON.stringify(l1)}`)
    .toEqual({ hidden: '1', keyGrad: true, seenGrad: false, checker: true });
  expect(errs).toEqual([]);
});
