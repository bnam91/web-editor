/* ng-cell-gradient-opacity-checker-s0pos.dom.spec.js — 줄 (2) K(탑-b 261221 · 샤샤 OK 덧 · s0pos · 앱 0 · 바탕 ng 177199366)
 *   되던 꼴 지킴: 투명도 칸(.has-bg-opacity)은 그라데이션이 ::before 라 본체 체커가 비쳐 보인다 → 그라데이션 예외(9de4ed646)가 그 칸 체커까지 끄면 안 됨
 *   K 체커 켠 칸 B•1 + Gradient + 투명도 50 = 본체 체커 그대로(repeating-conic) · ::before 그라데이션 · 헬퍼 = ng-cell-gradient-paint-red-b 그대로 */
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

const GRAD = async (page) => { expect(await openChip(page), '[전제] Fill 칩').toBeTruthy(); await page.locator('.goya-cp-tab[data-tab="gradient"]').click(); await frames2(page); await page.keyboard.press('Escape'); await frames2(page); };
test('K ★체커 켠 칸 B•1 Gradient + 투명도 50 = 본체 체커 그대로 · ::before 그라데이션', async ({ page }) => {
  const s = await scene(page);
  expect(await page.evaluate((c) => document.getElementById(c).classList.contains('sec-bg-empty'), s.cells[1]), '[전제] B•1 체커 켬').toBe(true);
  await pickCell(page, s, 1);
  await GRAD(page);
  await typeInto(page, '#ss-bgopa-num', '50');
  await page.evaluate(() => document.activeElement?.blur?.()); await frames2(page);
  const b = await kv(page, s.cells[1]); console.log('#K', JSON.stringify(b));
  expect(b.want.grad && b.want.opa === 0.5 && b.raw.cls, `[전제] 키 그라데이션 · 투명도 0.5 · has-bg-opacity ${JSON.stringify(b.raw)}`).toBe(true);
  expect({ bodyChecker: /repeating-conic-gradient/.test(b.raw.body.i), beforeGrad: /linear-gradient/.test(b.raw.before.i), beforeOpa: b.raw.before.o },
    `★K 투명도 칸 = 본체 체커 + ::before 그라데이션 0.5 ${JSON.stringify(b)}`).toEqual({ bodyChecker: true, beforeGrad: true, beforeOpa: '0.5' });
  expect(s.errs).toEqual([]);
});
