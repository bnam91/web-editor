/* ng-104-range-bg-image-all-cells-red-b.dom.spec.js — #104 빨(지디 채점 ◑ · 탑-b 261220 · imac-탑-b-빨 · 앱 0 · 바탕 ng eff1226bd · 고칠 손 245)
 *   원문(채점): 여러 칸 고른 채 배경 그림 일괄 넣기 = 첫 칸만 그림 · 근거 미카사2 실앱(허브 mikasa2/Q5011 · r104b/c.py)
 *   범위 차림 = _ng-clip-scene 2×2 · 칸 A•1 진짜 클릭 고름(그리드 → 칸 빈 자리) → B•1 ⇧진짜 클릭 = 범위 둘 · 패널 = 칸 A•1
 *   R1 같은 범위로 Fill 고르개 Image 탭 그림 올림(Fill ＋ → 칩 → Image 탭 → 파일 고르기 진짜 · 시험 그림 8×8) = 두 칸 다 그림(키 + 화면) · 다른 칸·호스트 0 · ⌘Z 한 번 = 둘 다 처음
 *   K1 [지킴] 같은 범위 Fill 배경색 일괄(#DDDDDD) = 두 칸 다(이미 됨)
 *   (끌어 고른 범위 = 패널 «Grid» → 그림 = 그리드 호스트 · 실앱 «첫 칸만» 꼴 아님 = 이 빨 밖)
 *   고정 대기 0 · 점 임자 [전제] */
const { test, expect } = require('@playwright/test');
require('./_ng-admin.js');
const { frames2, scene, pickHost } = require('./_ng-clip-scene.js');

const owner = (page, p, ids) => page.evaluate(({ p, ids }) => { const e = document.elementFromPoint(p.x, p.y); return { ok: !!e && ids.some((i) => { const t = document.getElementById(i); return t && (t === e || t.contains(e)); }), at: e ? (e.id || String(e.className).slice(0, 40)) : null }; }, { p, ids });
const PNG8 = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAEklEQVR4nGP4z8CAFWEXHbQSACj/P8Fu7N9hAAAAAElFTkSuQmCC', 'base64');
const visAt = (page, sel) => page.evaluate((sel) => { const e = document.querySelector('#panel-right ' + sel); if (!e || !e.getClientRects().length) return null; e.scrollIntoView({ block: 'center' });
  const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, o = document.elementFromPoint(x, y); return { x, y, own: o === e || e.contains(o) }; }, sel);
async function tab(page, k) { const t = page.locator(`#panel-right .prop-panel-tabs [data-rp-tab="${k}"]`); if (await t.count() && (await t.getAttribute('aria-selected')) !== 'true') { await t.click(); await frames2(page); } }
async function pickImage(page) {   // 오른 패널 Fill 그림 진짜 고르기 — 이미지 단추 길 먼저 · 없으면 Fill 칩 고르개 Image 탭
  const seen = [];
  for (const k of ['design', 'component']) { await tab(page, k);
    const btn = await visAt(page, '#ss-bg-img-btn');
    if (btn && btn.own) { seen.push(k + ':img-btn'); const [ch] = await Promise.all([page.waitForEvent('filechooser'), page.mouse.click(btn.x, btn.y)]); await ch.setFiles({ name: 'r104.png', mimeType: 'image/png', buffer: PNG8 }); return seen; }
    let chip = await visAt(page, '#ss-bg-color');
    if (!chip) { const add = await visAt(page, '#ss-fill-add'); if (add && add.own) { seen.push(k + ':fill-add'); await page.mouse.click(add.x, add.y); await frames2(page); chip = await visAt(page, '#ss-bg-color'); } }
    if (chip) { seen.push(k + ':chip');
      const sw = page.locator('#panel-right #ss-bg-color').locator('xpath=..'); await sw.scrollIntoViewIfNeeded(); await sw.click();
      await expect(page.locator('.goya-cp-popover'), '[전제] Fill 칩 고르개 열림').toBeVisible();
      await page.locator('.goya-cp-tab[data-tab="image"]').click();
      const [ch] = await Promise.all([page.waitForEvent('filechooser'), page.click('[data-el="imgZone"]')]); await ch.setFiles({ name: 'r104.png', mimeType: 'image/png', buffer: PNG8 });
      return seen; }
  }
  return seen;
}
const imgs = (page, host) => page.evaluate((h) => window.readFrameGrid(document.getElementById(h)).cells.sort((a, b) => (a.r - b.r) || (a.c - b.c)).map((k) => ({ rc: `${k.r}${k.c}`, key: !!k.el.dataset.bgImg, css: /url\(/.test(getComputedStyle(k.el).backgroundImage) })), host);

const ptCellEmpty = (page, id) => page.evaluate((id) => { const c = document.getElementById(id); const R = c.getBoundingClientRect(); return { x: Math.round(R.left + R.width * 0.85), y: Math.round(R.top + R.height * 0.8) }; }, id);
/* 범위 차림(미카사2 실앱 길 · 탑-b 261220 바로잡음) = 칸 A•1 고른 채 ⇧클릭 B•1 → 범위 둘(00·01) · 패널 = 칸 A•1 */
async function rangeA1B1(page, s) {
  await pickHost(page, s, 0);
  const a = await ptCellEmpty(page, s.cells[0]); const oa = await owner(page, a, [s.cells[0], s.host]); expect(oa.ok, `[전제] 칸 A•1 빈 자리 점 임자(${oa.at})`).toBe(true);
  await page.mouse.click(a.x, a.y); await frames2(page);
  expect(await page.evaluate((c) => window._activeFrame?.id === c, s.cells[0]), '[전제] 칸 A•1 고름(둘째 진짜 클릭)').toBe(true);
  const b = await ptCellEmpty(page, s.cells[1]); const ob = await owner(page, b, [s.cells[1], s.host]); expect(ob.ok, `[전제] 칸 B•1 ⇧클릭 점 임자(${ob.at})`).toBe(true);
  await page.keyboard.down('Shift'); await page.mouse.click(b.x, b.y); await page.keyboard.up('Shift'); await frames2(page);
  const sel = await page.evaluate((h) => ({ picked: [...document.getElementById(h).children].filter((k) => k.classList.contains('fg-cell-selected')).map((k) => `${k.dataset.gr}${k.dataset.gc}`).sort(),
    head: document.getElementById('ss-gcell-at')?.textContent.trim() || null }), s.host);
  console.log('#104 range', JSON.stringify(sel));
  expect({ picked: sel.picked, headA1: /A•1/.test(sel.head || '') }, `[전제] 범위 둘(A•1·B•1) · 패널 = 칸 A•1 ${JSON.stringify(sel)}`).toEqual({ picked: ['00', '01'], headA1: true });
}
const inR = (k) => ['00', '01'].includes(k.rc);
test('R1 ★칸 A•1 + ⇧B•1 범위 → Fill 고르개 Image 탭 그림 올림 = 두 칸 다 그림 · ⌘Z 한 번 = 둘 다 처음', async ({ page }) => {
  const s = await scene(page);
  await rangeA1B1(page, s);
  const how = await pickImage(page);
  expect(how.length > 0, `[전제] 오른 패널 그림 고르기 길 있음 ${JSON.stringify(how)}`).toBe(true);
  await expect.poll(() => page.evaluate(() => [...document.querySelectorAll('#canvas .frame-block')].some((e) => !!e.dataset.bgImg)), { timeout: 5000 }).toBe(true);
  await page.keyboard.press('Escape'); await frames2(page); await frames2(page);
  const i1 = await imgs(page, s.host); const hostImg = await page.evaluate((h) => !!document.getElementById(h).dataset.bgImg, s.host); console.log('#104 R1', JSON.stringify({ how, i1, hostImg }));
  expect({ picked: i1.filter(inR).map((k) => k.key && k.css), others: i1.filter((k) => !inR(k)).map((k) => k.key || k.css), hostImg }, `★R1 두 칸 다 그림 · 다른 칸·호스트 0 ${JSON.stringify(i1)}`)
    .toEqual({ picked: [true, true], others: [false, false], hostImg: false });
  await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); await frames2(page);
  const i2 = await imgs(page, s.host); console.log('#104 R1 undo', JSON.stringify(i2));
  expect(i2.map((k) => k.key || k.css), '★R1 ⌘Z 한 번 = 둘 다 처음').toEqual(i2.map(() => false));
  expect(s.errs).toEqual([]);
});
test('K1 [지킴] 같은 범위 → Fill 배경색 일괄(#DDDDDD) = 두 칸 다 · 다른 칸 0', async ({ page }) => {
  const s = await scene(page);
  await rangeA1B1(page, s);
  await tab(page, 'design');
  let hex = await visAt(page, '#ss-bg-hex');
  if (!hex) { const add = await visAt(page, '#ss-fill-add'); expect(add && add.own, '[전제] Fill ＋ 보임 · 점 임자').toBe(true); await page.mouse.click(add.x, add.y); await frames2(page); hex = await visAt(page, '#ss-bg-hex'); }
  expect(hex && hex.own, '[전제] Fill 색 칸 보임 · 점 임자').toBe(true);
  await page.mouse.click(hex.x, hex.y); await page.keyboard.press('Meta+a'); await page.keyboard.type('DDDDDD'); await page.keyboard.press('Enter'); await frames2(page);
  const c = await page.evaluate((h) => window.readFrameGrid(document.getElementById(h)).cells.sort((a, b) => (a.r - b.r) || (a.c - b.c)).map((k) => ({ rc: `${k.r}${k.c}`, bg: (k.el.dataset.bg || '').toLowerCase() })), s.host);
  console.log('#104 K1', JSON.stringify(c));
  expect({ picked: c.filter(inR).map((k) => k.bg), others: c.filter((k) => !inR(k)).map((k) => k.bg === '#dddddd') }, `K1 두 칸 다 #dddddd · 다른 칸 0 ${JSON.stringify(c)}`)
    .toEqual({ picked: ['#dddddd', '#dddddd'], others: [false, false] });
  expect(s.errs).toEqual([]);
});
