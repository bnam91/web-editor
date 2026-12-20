/* ng-449-cell-fill-color-keeps-image-red-b.dom.spec.js — #449 NEWGRID-CELL-FILL-COLOR-KEEPS-IMAGE-01 빨(지디 판 (가) · 곁 #104 · 0.9.15 새 그리드 작은 결함 · 탑-b 261221 · imac-탑-b-빨 · 앱 0 · 바탕 ng eff1226bd · 고칠 손 245)
 *   원문: 칸 A•1 에 그림(Fill Image) 든 채 같은 칸 Fill 색 hex FFCC00 Enter = 그림 사라짐(보임) · 뿌리 짐작 prop-frame applyBgSolid 첫 줄 backgroundImage=''
 *   판 (가) = 그림 위 · 색 아래 겹 — 그림 키·보임 그대로 + 색 FFCC00 아래 깔림
 *   R1 그림 든 칸 A•1 → hex FFCC00 Enter = 키 data-bg-img 남음 · 보임 url(본체 또는 ::before) · 색 FFCC00 깔림
 *   R2 ⌘Z 한 번 = 색 앞 · 그림 그대로(키 · 보임)
 *   R3 저장 → 다시 열기(getSerializedCanvas → restoreSnapshot) = R1 과 같음
 *   K1 [지킴] 그림 없는 칸 색 = 색만(그림 0)
 *   고르기 = 그리드 → 칸 빈 자리 진짜 클릭 · 그림 = Fill ＋ → 칩 → Image 탭 → 파일 고르기 진짜 · hex = 진짜 타자 · 고정 대기 0 · 점 임자 [전제] */
const { test, expect } = require('@playwright/test');
require('./_ng-admin.js');
const { frames2, settle, scene, pickHost } = require('./_ng-clip-scene.js');

const PNG8 = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAEklEQVR4nGP4z8CAFWEXHbQSACj/P8Fu7N9hAAAAAElFTkSuQmCC', 'base64');
const visAt = (page, sel) => page.evaluate((sel) => { const e = document.querySelector('#panel-right ' + sel); if (!e || !e.getClientRects().length) return null; e.scrollIntoView({ block: 'center' });
  const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, o = document.elementFromPoint(x, y); return { x, y, own: o === e || e.contains(o) }; }, sel);
async function tab(page, k) { const t = page.locator(`#panel-right .prop-panel-tabs [data-rp-tab="${k}"]`); if (await t.count() && (await t.getAttribute('aria-selected')) !== 'true') { await t.click(); await frames2(page); } }
async function pickImage(page) {   // #104 spec 과 같은 길 — 이미지 단추 먼저 · 없으면 Fill 칩 고르개 Image 탭
  const seen = [];
  for (const k of ['design', 'component']) { await tab(page, k);
    const btn = await visAt(page, '#ss-bg-img-btn');
    if (btn && btn.own) { seen.push(k + ':img-btn'); const [ch] = await Promise.all([page.waitForEvent('filechooser'), page.mouse.click(btn.x, btn.y)]); await ch.setFiles({ name: 'r449.png', mimeType: 'image/png', buffer: PNG8 }); return seen; }
    let chip = await visAt(page, '#ss-bg-color');
    if (!chip) { const add = await visAt(page, '#ss-fill-add'); if (add && add.own) { seen.push(k + ':fill-add'); await page.mouse.click(add.x, add.y); await frames2(page); chip = await visAt(page, '#ss-bg-color'); } }
    if (chip) { seen.push(k + ':chip');
      const sw = page.locator('#panel-right #ss-bg-color').locator('xpath=..'); await sw.scrollIntoViewIfNeeded(); await sw.click();
      await expect(page.locator('.goya-cp-popover'), '[전제] Fill 칩 고르개 열림').toBeVisible();
      await page.locator('.goya-cp-tab[data-tab="image"]').click();
      const [ch] = await Promise.all([page.waitForEvent('filechooser'), page.click('[data-el="imgZone"]')]); await ch.setFiles({ name: 'r449.png', mimeType: 'image/png', buffer: PNG8 });
      return seen; }
  }
  return seen;
}
const ptCellEmpty = (page, id) => page.evaluate((id) => { const R = document.getElementById(id).getBoundingClientRect(); return { x: Math.round(R.left + R.width * 0.85), y: Math.round(R.top + R.height * 0.8) }; }, id);
async function pickCell(page, s, k) {   // 그리드 → 칸 빈 자리 둘째 진짜 클릭
  await pickHost(page, s, k);
  const p = await ptCellEmpty(page, s.cells[k]);
  const o = await page.evaluate(({ p, ids }) => { const e = document.elementFromPoint(p.x, p.y); return { ok: !!e && ids.some((i) => { const t = document.getElementById(i); return t && (t === e || t.contains(e)); }), at: e ? (e.id || String(e.className).slice(0, 40)) : null }; }, { p, ids: [s.cells[k], s.host] });
  expect(o.ok, `[전제] 칸 빈 자리 점 임자(${o.at})`).toBe(true);
  await page.mouse.click(p.x, p.y); await frames2(page);
  expect(await page.evaluate((c) => window._activeFrame?.id === c, s.cells[k]), '[전제] 칸 고름(둘째 진짜 클릭)').toBe(true);
}
async function typeHex(page, hex) {
  let f = null; for (const k of ['design', 'component']) { await tab(page, k); f = await visAt(page, '#ss-bg-hex');   // 투명 칸 = Fill ＋ 꼴 → 같은 탭에서 ＋ 먼저
    if (!f) { const add = await visAt(page, '#ss-fill-add'); if (add && add.own) { await page.mouse.click(add.x, add.y); await frames2(page); f = await visAt(page, '#ss-bg-hex'); } }
    if (f) break; }
  expect(f && f.own, '[전제] Fill hex 칸 보임 · 점 임자').toBe(true);
  await page.mouse.click(f.x, f.y); await page.keyboard.press('Meta+a'); await page.keyboard.type(hex); await page.keyboard.press('Enter'); await frames2(page);
}
const Y = 'rgb(255, 204, 0)';
const look = (page, id) => page.evaluate(({ id, Y }) => { const e = document.getElementById(id), cs = getComputedStyle(e), bf = getComputedStyle(e, '::before');
  return { img: !!e.dataset.bgImg, bg: e.dataset.bg ?? null, url: /url\(/.test(cs.backgroundImage) || /url\(/.test(bf.backgroundImage), yellow: cs.backgroundColor === Y || bf.backgroundColor === Y }; }, { id, Y });
async function imageThenYellow(page, s) {
  await pickCell(page, s, 0);
  const how = await pickImage(page);
  expect(how.length > 0, `[전제] 그림 고르기 길 ${JSON.stringify(how)}`).toBe(true);
  await expect.poll(() => page.evaluate((c) => !!document.getElementById(c).dataset.bgImg, s.cells[0]), { timeout: 5000, message: '[전제] 칸 A•1 그림 키' }).toBe(true);
  await page.keyboard.press('Escape'); await frames2(page);
  const l0 = await look(page, s.cells[0]);
  expect({ img: l0.img, url: l0.url, yellow: l0.yellow }, `[전제] 칸 A•1 그림 보임 · 노랑 아님 ${JSON.stringify(l0)}`).toEqual({ img: true, url: true, yellow: false });
  if (await page.evaluate((c) => window._activeFrame?.id !== c, s.cells[0])) await pickCell(page, s, 0);
  await typeHex(page, 'FFCC00');
  const l1 = await look(page, s.cells[0]); console.log('#449', JSON.stringify({ how, l0, l1 }));
  return { l0, l1 };
}

test('R1 ★그림 든 칸 A•1 → Fill hex FFCC00 Enter = 그림 키·보임 남음 · 색 FFCC00 아래 깔림', async ({ page }) => {
  const s = await scene(page);
  const { l1 } = await imageThenYellow(page, s);
  expect({ img: l1.img, url: l1.url, yellow: l1.yellow }, `★R1 그림 위 · 색 아래 ${JSON.stringify(l1)}`).toEqual({ img: true, url: true, yellow: true });
  expect(s.errs).toEqual([]);
});
test('R2 ★그림 든 칸 색 넣은 뒤 ⌘Z 한 번 = 색 앞 · 그림 그대로', async ({ page }) => {
  const s = await scene(page);
  const { l0, l1 } = await imageThenYellow(page, s);
  expect(l1.yellow, `[전제] 색 FFCC00 들어감 ${JSON.stringify(l1)}`).toBe(true);
  await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); await frames2(page);
  const l2 = await look(page, s.cells[0]); console.log('#449 R2', JSON.stringify({ l0, l2 }));
  expect({ img: l2.img, url: l2.url, yellow: l2.yellow, bg: l2.bg }, `★R2 ⌘Z 한 번 = 색 앞 · 그림 그대로 ${JSON.stringify({ l0, l2 })}`).toEqual({ img: true, url: true, yellow: false, bg: l0.bg });
  expect(s.errs).toEqual([]);
});
test('R3 ★그림 든 칸 색 넣은 뒤 저장 → 다시 열기 = 그림 키·보임 · 색 FFCC00 그대로', async ({ page }) => {
  const s = await scene(page);
  await imageThenYellow(page, s);
  await page.evaluate(() => { const ser = window.getSerializedCanvas(); window.deselectAll(); window.restoreSnapshot({ canvas: ser, settings: {}, selection: null }); });
  await settle(page);
  const l3 = await look(page, s.cells[0]); console.log('#449 R3', JSON.stringify(l3));
  expect({ img: l3.img, url: l3.url, yellow: l3.yellow }, `★R3 다시 열기 = 그림 위 · 색 아래 ${JSON.stringify(l3)}`).toEqual({ img: true, url: true, yellow: true });
  expect(s.errs).toEqual([]);
});
test('K1 [지킴] 그림 없는 칸 A•1 → Fill hex FFCC00 Enter = 색만', async ({ page }) => {
  const s = await scene(page);
  await pickCell(page, s, 0);
  await typeHex(page, 'FFCC00');
  const l = await look(page, s.cells[0]); console.log('#449 K1', JSON.stringify(l));
  expect({ img: l.img, url: l.url, yellow: l.yellow }, `K1 색만 ${JSON.stringify(l)}`).toEqual({ img: false, url: false, yellow: true });
  expect(s.errs).toEqual([]);
});
