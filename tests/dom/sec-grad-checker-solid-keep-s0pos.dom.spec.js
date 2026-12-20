/* sec-grad-checker-solid-keep-s0pos.dom.spec.js — 섹션 그라데이션 체커(0.9.15_별건 · 지디 판 · 탑 261221 · s0pos · 앱 0 · 바탕 train 6b5b2c39f) 지킴
 *   고침 = .section-block.sec-bg-empty 에 :not([data-bg*="gradient(" i]) — 그라데이션 섹션만 체커 물러남
 *   K2 [지킴] 섹션 체크 배경 켠 채 Fill 단색(hex FFCC00 진짜 타자) = 키 #ffcc00 · 보임 체커 그대로(옛 꼴 · 단색은 체커 아래) · 헬퍼 = sec-grad-under-checker-red-b 그대로 */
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
  const p = await page.evaluate(() => { const row = document.getElementById('secG')?._layerSectionEl?.querySelector('.layer-section-header');   /* 섹션 줄 = layer-panel.js _layerSectionEl 머리 */ if (!row || !row.isConnected) return { own: false, at: 'no-row' };
    row.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = row.getBoundingClientRect(), x = Math.round(r.left + Math.min(60, r.width / 2)), y = Math.round(r.top + r.height / 2), e = document.elementFromPoint(x, y);
    return { x, y, own: !!e && (e === row || row.contains(e)), at: e ? String(e.id || e.className).slice(0, 40) : null }; });
  expect(p.own, `[전제] 섹션 레이어 줄 점 임자(${p.at})`).toBe(true);
  await page.mouse.click(p.x, p.y); await f2(page);
  await expect.poll(() => page.evaluate(() => !!document.querySelector('#panel-right #sec-bg-color')), { timeout: 3000, message: '[전제] 섹션 패널 열림(#sec-bg-color)' }).toBe(true);
  return errs;
}
const look = (page) => page.evaluate(() => { const s = document.getElementById('secG'), cs = getComputedStyle(s), bi = cs.backgroundImage;
  return { bg: s.dataset.bg ?? null, empty: s.dataset.bgImgEmpty ?? null, cls: s.classList.contains('sec-bg-empty'), inline: s.style.backgroundImage.slice(0, 80), bi: bi.slice(0, 160),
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

test('K2 [지킴] 섹션 체크 배경 켠 채 Fill 단색 hex FFCC00 = 키 #ffcc00 · 보임 체커 그대로', async ({ page }) => {
  const errs = await scene(page);
  const b = await find(page, '#sec-bg-img-empty'); expect(b && b.own, '[전제] 체크 배경 단추 보임 · 점 임자').toBe(true);
  await page.mouse.click(b.x, b.y); await f2(page);
  const l0 = await look(page);
  expect({ cls: l0.cls, checker: l0.checker }, `[전제] 체크 배경 켬 ${JSON.stringify(l0)}`).toEqual({ cls: true, checker: true });
  let hx = await find(page, '#sec-bg-hex');
  if (!hx) { const add = await find(page, '#sec-fill-add'); if (add && add.own) { await page.mouse.click(add.x, add.y); await f2(page); hx = await find(page, '#sec-bg-hex'); } }
  expect(hx && hx.own, '[전제] 섹션 hex 칸 보임 · 점 임자').toBe(true);
  await page.mouse.click(hx.x, hx.y); await page.keyboard.press('Meta+a'); await page.keyboard.type('FFCC00'); await page.keyboard.press('Enter'); await f2(page);
  await page.evaluate(() => document.activeElement?.blur?.()); await f2(page);
  const l1 = await look(page); console.log('#secgrad K2', JSON.stringify({ l0, l1 }));
  expect((l1.bg || '').toLowerCase(), `[전제] 키 data-bg 단색 #ffcc00 ${JSON.stringify(l1)}`).toBe('#ffcc00');
  expect({ cls: l1.cls, checker: l1.checker }, `★K2 단색은 체커 그대로 ${JSON.stringify(l1)}`).toEqual({ cls: true, checker: true });
  expect(errs).toEqual([]);
});
