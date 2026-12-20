/* ng-panel-bulk-redraw-red-b.dom.spec.js — 줄 (1) 범위 패널 일괄 다시 그림 빨(지디 판 · 탑-b 261221 · imac-탑-b-빨 · 앱 0 · 바탕 ng 177199366(#449 듦))
 *   묻는 것: 칸 A•1 + ⇧B•1 범위 · B 에 먼저 꾸밈 하나 따로 둠(① 투명도 50 ② 그라데이션 ③ 그림) → 범위 고른 채 «패널» 입력으로 일괄(hex FFCC00 Enter / 투명도 30)
 *     → B 보임 = B 키 인가(키: data-bg · data-bg-opacity · data-bg-img ↔ 보임: 본체·::before 의 computed 색·그라데이션·url·투명도)
 *   판 둘(① 투명도 50 · ③ 그림) × 입력 둘 = 넷 · [전제] B 꾸밈 들어감·보임 = 키 · 범위 둘 · 입력이 A 에 듦
 *   ② 그라데이션 = 줄 (2)(s0pos) · 칸 그라데이션 자체가 안 보임 → ng-cell-gradient-paint-red-b.dom.spec.js R0 · ② × 입력 = (2) 고친 뒤
 *   고르기 = 그리드 → 칸 빈 자리 진짜 클릭 · ⇧진짜 클릭 · 패널 입력 = 진짜 타자 · 그라데이션 = Fill 칩 → Gradient 탭(누르면 바로 듦) · 고정 대기 0 · 점 임자 [전제] */
const { test, expect } = require('@playwright/test');
require('./_ng-admin.js');
const { frames2, scene, pickHost } = require('./_ng-clip-scene.js');

const PNG8 = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAEklEQVR4nGP4z8CAFWEXHbQSACj/P8Fu7N9hAAAAAElFTkSuQmCC', 'base64');
const visAt = (page, sel) => page.evaluate((sel) => { const e = document.querySelector('#panel-right ' + sel); if (!e || !e.getClientRects().length) return null; e.scrollIntoView({ block: 'center' });
  const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, o = document.elementFromPoint(x, y); return { x, y, own: o === e || e.contains(o) }; }, sel);
async function tab(page, k) { const t = page.locator(`#panel-right .prop-panel-tabs [data-rp-tab="${k}"]`); if (await t.count() && (await t.getAttribute('aria-selected')) !== 'true') { await t.click(); await frames2(page); } }
async function openChip(page) {   // Fill 칩 고르개 열기 — 투명 칸 = ＋ 먼저
  for (const k of ['design', 'component']) { await tab(page, k);
    let chip = await visAt(page, '#ss-bg-color');
    if (!chip) { const add = await visAt(page, '#ss-fill-add'); if (add && add.own) { await page.mouse.click(add.x, add.y); await frames2(page); chip = await visAt(page, '#ss-bg-color'); } }
    if (chip) { const sw = page.locator('#panel-right #ss-bg-color').locator('xpath=..'); await sw.scrollIntoViewIfNeeded(); await sw.click();
      await expect(page.locator('.goya-cp-popover'), '[전제] Fill 칩 고르개 열림').toBeVisible(); return k; } }
  return null;
}
async function pickImage(page) {
  for (const k of ['design', 'component']) { await tab(page, k);
    const btn = await visAt(page, '#ss-bg-img-btn');
    if (btn && btn.own) { const [ch] = await Promise.all([page.waitForEvent('filechooser'), page.mouse.click(btn.x, btn.y)]); await ch.setFiles({ name: 'bulk.png', mimeType: 'image/png', buffer: PNG8 }); return true; } }
  if (!(await openChip(page))) return false;
  await page.locator('.goya-cp-tab[data-tab="image"]').click();
  const [ch] = await Promise.all([page.waitForEvent('filechooser'), page.click('[data-el="imgZone"]')]); await ch.setFiles({ name: 'bulk.png', mimeType: 'image/png', buffer: PNG8 });
  return true;
}
async function field(page, sel) {   // 패널 칸 진짜 타자 자리 — 투명 칸이면 같은 탭에서 ＋ 먼저
  for (const k of ['design', 'component']) { await tab(page, k); let f = await visAt(page, sel);
    if (!f && sel === '#ss-bg-hex') { const add = await visAt(page, '#ss-fill-add'); if (add && add.own) { await page.mouse.click(add.x, add.y); await frames2(page); f = await visAt(page, sel); } }
    if (f) return f; }
  return null;
}
async function typeInto(page, sel, v) {
  const f = await field(page, sel); expect(f && f.own, `[전제] 패널 ${sel} 보임 · 점 임자`).toBe(true);
  await page.mouse.click(f.x, f.y); await page.keyboard.press('Meta+a'); await page.keyboard.type(v); await page.keyboard.press('Enter'); await frames2(page);
}
const ptCellEmpty = (page, id) => page.evaluate((id) => { const R = document.getElementById(id).getBoundingClientRect(); return { x: Math.round(R.left + R.width * 0.85), y: Math.round(R.top + R.height * 0.8) }; }, id);
const owner = (page, p, ids) => page.evaluate(({ p, ids }) => { const e = document.elementFromPoint(p.x, p.y); return { ok: !!e && ids.some((i) => { const t = document.getElementById(i); return t && (t === e || t.contains(e)); }), at: e ? (e.id || String(e.className).slice(0, 40)) : null }; }, { p, ids });
async function pickCell(page, s, k) {
  await pickHost(page, s, k);
  const p = await ptCellEmpty(page, s.cells[k]); const o = await owner(page, p, [s.cells[k], s.host]); expect(o.ok, `[전제] 칸 빈 자리 점 임자(${o.at})`).toBe(true);
  await page.mouse.click(p.x, p.y); await frames2(page);
  expect(await page.evaluate((c) => window._activeFrame?.id === c, s.cells[k]), '[전제] 칸 고름').toBe(true);
}
async function rangeA1B1(page, s) {
  await pickCell(page, s, 0);
  const b = await ptCellEmpty(page, s.cells[1]); const ob = await owner(page, b, [s.cells[1], s.host]); expect(ob.ok, `[전제] 칸 B•1 ⇧클릭 점 임자(${ob.at})`).toBe(true);
  await page.keyboard.down('Shift'); await page.mouse.click(b.x, b.y); await page.keyboard.up('Shift'); await frames2(page);
  const picked = await page.evaluate((h) => [...document.getElementById(h).children].filter((k) => k.classList.contains('fg-cell-selected')).map((k) => `${k.dataset.gr}${k.dataset.gc}`).sort(), s.host);
  expect(picked, '[전제] 범위 둘(A•1·B•1)').toEqual(['00', '01']);
}
/* 키 ↔ 보임 — 키에서 «보여야 할 것»을 뽑고 computed(본체 · ::before)에서 «보이는 것»을 뽑는다 */
const kv = (page, id) => page.evaluate((id) => { const e = document.getElementById(id), cs = getComputedStyle(e), bf = getComputedStyle(e, '::before');
  const imgs = `${cs.backgroundImage} ${bf.backgroundImage}`, bg = e.dataset.bg || '', grad = /gradient\(/i.test(bg);
  const rgb = (c) => { const d = document.createElement('i'); d.style.color = c; document.body.appendChild(d); const v = getComputedStyle(d).color; d.remove(); return v; };
  const color = !grad && bg && bg !== 'transparent' ? rgb(bg) : null, r2 = (n) => Math.round(n * 100) / 100;
  const opaKey = e.dataset.bgOpacity != null && e.dataset.bgOpacity !== '' ? +e.dataset.bgOpacity : 1;
  return { raw: { bg, opa: e.dataset.bgOpacity ?? null, img: (e.dataset.bgImg || '').slice(0, 30), body: { c: cs.backgroundColor, i: cs.backgroundImage.slice(0, 400) }, before: { c: bf.backgroundColor, i: bf.backgroundImage.slice(0, 50), o: bf.opacity }, cls: e.classList.contains('has-bg-opacity') },
    want: { grad, color: color ? true : null, img: !!e.dataset.bgImg, opa: r2(opaKey > 1 ? opaKey / 100 : opaKey) },
    look: { grad: /(^|[^-])(linear|radial|conic)-gradient\(/i.test(imgs.replace(/repeating-conic-gradient\([^)]*\)[^,]*/g, '')),   /* 투명 표시 체커(repeating-conic) = 꾸밈 아님 */ color: color ? [cs.backgroundColor, bf.backgroundColor].includes(color) : null, img: /url\(/.test(imgs), opa: r2(e.classList.contains('has-bg-opacity') ? +bf.opacity : 1) } }; }, id);

const PREP = {
  '① 투명도 50': { run: (page) => typeInto(page, '#ss-bgopa-num', '50'), ok: (k) => k.want.opa === 0.5 },
  '③ 그림': { run: async (page, s) => { expect(await pickImage(page), '[전제] 그림 고르기 길').toBe(true);
    await expect.poll(() => page.evaluate((c) => !!document.getElementById(c).dataset.bgImg, s.cells[1]), { timeout: 5000 }).toBe(true); await page.keyboard.press('Escape'); await frames2(page); }, ok: (k) => k.want.img },
};
const INPUT = {
  'hex FFCC00': { run: (page) => typeInto(page, '#ss-bg-hex', 'FFCC00'), onA: (k) => k.raw.bg.toLowerCase() === '#ffcc00' },
  '투명도 30': { run: (page) => typeInto(page, '#ss-bgopa-num', '30'), onA: (k) => k.want.opa === 0.3 },
};
for (const [pn, prep] of Object.entries(PREP)) for (const [inn, input] of Object.entries(INPUT)) {
  test(`B•1 ${pn} 둔 뒤 A•1+⇧B•1 범위 패널 ${inn} = B 보임 = B 키`, async ({ page }) => {
    const s = await scene(page);
    await pickCell(page, s, 1);
    await prep.run(page, s);
    const b0 = await kv(page, s.cells[1]);
    expect(prep.ok(b0), `[전제] B•1 ${pn} 들어감 ${JSON.stringify(b0)}`).toBe(true);
    expect(b0.look, `[전제] B•1 ${pn} 뒤 보임 = 키 ${JSON.stringify(b0)}`).toEqual(b0.want);
    await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await frames2(page);
    await rangeA1B1(page, s);
    await input.run(page);
    await page.evaluate(() => document.activeElement?.blur?.()); await frames2(page);
    const a1 = await kv(page, s.cells[0]), b1 = await kv(page, s.cells[1]);
    console.log(`#bulk ${pn} × ${inn}`, JSON.stringify({ b0: b0.raw, a1: a1.raw, b1 }));
    expect(input.onA(a1), `[전제] 입력이 A•1 에 듦 ${JSON.stringify(a1.raw)}`).toBe(true);
    expect(b1.look, `★B•1 보임 = B 키 (${pn} × ${inn}) ${JSON.stringify(b1)}`).toEqual(b1.want);
    expect(s.errs).toEqual([]);
  });
}
