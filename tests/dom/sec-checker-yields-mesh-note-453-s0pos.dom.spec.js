/* sec-checker-yields-mesh-note-453-s0pos.dom.spec.js — #453 SECTION-CHECKER-YIELDS-TO-MESH-NOTE-PRESET-01 빨(0.9.15_별건 · 지디 판 · 탑 261221 · s0pos · 앱 0 · 바탕 train ccd15fd73)
 *   잣대 «칠한 것 있으면 체커 물러남» — 섹션 체크 배경 켠 채 Effects 메시·노트 켬 = data-bg 가 단색이든 없든 그라데이션이든 체커 물러남(지금: 단색·없음 = 체커가 메시·노트 덮음)
 *   R3 체커 + 단색 FFCC00 + 메시 · R4 체커 + 단색 + 노트 · R5 체커(색 없음) + 메시 · K3 [지킴] 체커 + 그라데이션 + 노트(이미 물러남)
 *   켜기 = 패널 진짜 길(#sec-bg-img-empty 클릭 · #sec-bg-hex 타자 · Fill 칩 Gradient 탭 · Effects 드롭다운 secFx) · 헬퍼 = sec-grad-checker-solid-keep-s0pos 그대로 · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { secFx } = require('./_sec-std-paths.js');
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

async function checkerOn(page) {
  const b = await find(page, '#sec-bg-img-empty'); expect(b && b.own, '[전제] 체크 배경 단추 보임 · 점 임자').toBe(true);
  await page.mouse.click(b.x, b.y); await f2(page);
  const l = await look(page); expect({ cls: l.cls, checker: l.checker }, `[전제] 체크 배경 켬 ${JSON.stringify(l)}`).toEqual({ cls: true, checker: true });
}
async function solid(page) {
  let hx = await find(page, '#sec-bg-hex');
  if (!hx) { const add = await find(page, '#sec-fill-add'); if (add && add.own) { await page.mouse.click(add.x, add.y); await f2(page); hx = await find(page, '#sec-bg-hex'); } }
  expect(hx && hx.own, '[전제] 섹션 hex 칸 보임 · 점 임자').toBe(true);
  await page.mouse.click(hx.x, hx.y); await page.keyboard.press('Meta+a'); await page.keyboard.type('FFCC00'); await page.keyboard.press('Enter'); await f2(page);
  await page.evaluate(() => document.activeElement?.blur?.()); await f2(page);
  expect(await page.evaluate(() => (document.getElementById('secG').dataset.bg || '').toLowerCase()), '[전제] 키 단색 #ffcc00').toBe('#ffcc00');
}
async function preset(page, id, key) {   // Effects 드롭다운(#sec-fx-select · 409 ④ · 단추는 숨김) = 공용 secFx 길
  await expect(page.locator('#panel-right #sec-fx-select'), '[전제] Effects 드롭다운 보임').toBeVisible();
  await secFx(page, id); await f2(page);
  expect(await page.evaluate((k) => !!document.getElementById('secG').dataset[k], key), `[전제] 키 ${key} 켬`).toBe(true);
}
const lookP = (page) => page.evaluate(() => { const s = document.getElementById('secG'), bi = getComputedStyle(s).backgroundImage;
  return { bg: s.dataset.bg ?? null, mesh: !!s.dataset.bgMesh, note: !!s.dataset.bgNote, cls: s.classList.contains('sec-bg-empty'), inline: s.style.backgroundImage.slice(0, 80), bi: bi.slice(0, 160), checker: /repeating-conic-gradient/.test(bi), painted: bi !== 'none' && !/^repeating-conic-gradient/.test(bi) && (() => { const iv = s.style.backgroundImage, head = iv.slice(0, iv.indexOf(')') + 1); return !!head && bi.startsWith(head); })() }; });   // painted = 보임 첫 겹이 인라인 메시·노트 첫 겹과 같은 머리(b-빨 가벼움 · 체커 아닌 아무 그림 ≠ 초)
const CASES = [
  ['R3 ★체커 + 단색 FFCC00 + 메시 켬 = 체커 물러남 · 메시 보임', solid, 'sec-bg-mesh', 'bgMesh'],
  ['R4 ★체커 + 단색 FFCC00 + 노트 켬 = 체커 물러남 · 노트 보임', solid, 'sec-bg-note', 'bgNote'],
  ['R5 ★체커(색 없음) + 메시 켬 = 체커 물러남 · 메시 보임', null, 'sec-bg-mesh', 'bgMesh'],
  ['K3 [지킴] 체커 + 그라데이션 + 노트 켬 = 체커 물러남 · 노트 보임', gradientTab, 'sec-bg-note', 'bgNote'],
];
for (const [name, fill, id, key] of CASES) {
  test(name, async ({ page }) => {
    const errs = await scene(page);
    await checkerOn(page);
    if (fill) await fill(page);
    await preset(page, id, key);
    const l = await lookP(page); console.log('#453 ' + name.slice(0, 2), JSON.stringify(l));
    expect({ cls: l.cls, checker: l.checker, painted: l.painted }, `★${name.slice(0, 2)} 칠한 것 있으면 체커 물러남 ${JSON.stringify(l)}`).toEqual({ cls: true, checker: false, painted: true });
    expect(errs).toEqual([]);
  });
}
