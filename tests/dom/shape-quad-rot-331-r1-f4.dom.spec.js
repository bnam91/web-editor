/* shape-quad-rot-331-r1-f4 — 331 R1(샤샤 REVIEW-e47c9e9d6 #10 · 지디 판 · 탑 261216 · 앱 0 · 바탕 f3 e47c9e9d6)
 *   R1 [빨 · ★기대 바뀜 #340 현빈 261219 = «흐림 → 들어감»] 회전 30° 에셋·도형 우클릭 = «모양 바꾸기(꼭짓점 편집)» 줄 산(흐림·까닭 0) · 누르면 편집 들어감(꼭짓점 넷) — 옛 = 흐림 + 까닭 «돌린 블럭은 아직 모양을 못 바꿔요» · 눌러도 일 0
 *   RC [대조] 회전 0 = 줄 산(흐림 아님) · 누르면 편집 들어감(꼭짓점 넷) — 지금 초
 *   회전 = 패널 각도 칸 진짜 입력(에셋 #asset-rot-number · 도형 #shape-rot-num) · 회전 셈 고치기 = 별건(손 0) */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const ITEM = '모양 바꾸기(꼭짓점 편집)';
async function scene(page, kind) {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errs = await bootApp(page);
  await page.evaluate(async (kind) => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    const b0 = new Set(c.querySelectorAll('.asset-block, .frame-block'));
    if (kind === 'asset') window.addAssetBlock(); else window.addShapeBlock('rectangle');
    const b = [...c.querySelectorAll(kind === 'asset' ? '.asset-block' : '.frame-block')].find((e) => !b0.has(e) && (kind === 'asset' || e.querySelector('.shape-block')));
    b.id = 'qB'; window.deselectAll(); }, kind);
  if (kind === 'shape') { await page.evaluate(() => window.applyZoom?.(100)); await waitZoomSettled(page, 100); await page.evaluate(() => document.getElementById('qB').scrollIntoView({ block: 'center' })); }   // 둘째 판(탑 261216 · f3 1판): 줌 40% 에선 도형 화면 40px 라 -60 끌기가 상자 밖 → 100% 로 키움(끌기·기대 그대로)
  await f2(page);
  return errs;
}
const rect = (page) => page.evaluate(() => { const b = document.getElementById('qB'), t = b.querySelector('.shape-block') || b, r = t.getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width, h: r.height }; });
const quad = (page) => page.evaluate(() => { const b = document.getElementById('qB'); for (const e of [b, ...b.querySelectorAll('*')]) { const cp = getComputedStyle(e).clipPath; if (/^polygon/.test(cp)) return [...cp.matchAll(/(-?[\d.]+)%\s+(-?[\d.]+)%/g)].map((m) => [Math.round(+m[1]), Math.round(+m[2])]); } return null; });
const menuItems = (page) => page.evaluate(() => { const m = document.getElementById('block-context-menu'); return m && m.getClientRects().length ? [...m.children].filter((e) => e.getClientRects().length).map((e) => e.textContent.replace(/\s+/g, ' ').trim()) : null; });
const panelText = (page) => page.evaluate(() => document.getElementById('panel-right')?.innerText.replace(/\s+/g, ' ') || '');
async function openMenu(page) { const r = await rect(page); await page.mouse.click(r.l + r.w / 2, r.t + r.h / 2); await f2(page); await page.mouse.click(r.l + r.w / 2, r.t + r.h / 2, { button: 'right' }); await f2(page); }
async function enterEdit(page) {
  await openMenu(page);
  const items = await menuItems(page);
  expect(items, '[전제] 우클릭 = 블럭 메뉴 열림').not.toBeNull();
  expect(items.some((t) => t.startsWith(ITEM)), `우클릭 메뉴에 «${ITEM}» 없음(보이는 줄 ${JSON.stringify(items)})`).toBe(true);
  await page.locator('#block-context-menu > *', { hasText: ITEM }).first().click(); await f2(page);
}
async function dragPt(page, fx, fy, dx, dy, shift = false) {
  const r = await rect(page), x = r.l + fx * r.w, y = r.t + fy * r.h;
  if (shift) await page.keyboard.down('Shift');
  await page.mouse.move(x, y); await page.mouse.down();
  for (let i = 1; i <= 6; i++) await page.mouse.move(x + (dx * i) / 6, y + (dy * i) / 6);
  await page.mouse.up(); if (shift) await page.keyboard.up('Shift'); await f2(page);
  return r;
}
const { rpTab } = require('./_comp-tab.js');
const WHY = '돌린 블럭은 아직 모양을 못 바꿔요';
async function rotate(page, kind, deg) {
  const r = await rect(page); await page.mouse.click(r.l + r.w / 2, r.t + r.h / 2); await f2(page);
  const id = kind === 'asset' ? '#asset-rot-number' : '#shape-rot-num';
  const vis = () => page.evaluate((s) => !!document.querySelector('#panel-right ' + s)?.getClientRects().length, id);
  for (const k of ['design', 'component']) { if (await vis()) break; await rpTab(page, k); await f2(page); }
  const f = page.locator('#panel-right ' + id); await f.fill(String(deg)); await f.press('Tab'); await f2(page);
  expect(await page.evaluate((k) => { const b = document.getElementById('qB'), t = k === 'asset' ? b : b.querySelector('.shape-block'); return t.dataset[k === 'asset' ? 'rotation' : 'shapeRotation'] ?? '0'; }, kind), `[전제] ${kind} 회전 ${deg}`).toBe(String(deg));
  await page.evaluate(() => window.deselectAll()); await f2(page);
}
const itemState = (page) => page.evaluate(() => { const e = document.getElementById('bcm-shape-edit'); return e && e.getClientRects().length ? { dis: e.getAttribute('aria-disabled'), title: e.getAttribute('title') } : null; });
const editing = (page) => page.evaluate(() => ({ on: document.body.classList.contains('shape-quad-on'), v: document.querySelectorAll('.shape-quad-vertex').length, panel: (document.getElementById('panel-right')?.innerText || '').includes('모양 편집 중') }));
async function clickItem(page) { const b = await page.evaluate(() => { const r = document.getElementById('bcm-shape-edit').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); await page.mouse.click(b[0], b[1]); await f2(page); }
for (const kind of ['asset', 'shape']) {
  test(`R1 [빨] ${kind} 회전 30° = «${ITEM}» 산 · 누르면 편집 들어감(#340 현빈 261219)`, async ({ page }) => {
    const errs = await scene(page, kind); await rotate(page, kind, 30); await openMenu(page);
    const it = await itemState(page);
    expect(it, '[전제] 메뉴에 그 줄 보임(f3 고침)').not.toBeNull();
    expect(it && it.dis !== 'true' && it.title !== WHY, `R1 ${kind} 회전 30° 줄 = 산(흐림·까닭 0)(${JSON.stringify(it)})`).toBe(true);   // ★기대 바뀜(#340 현빈 261219 «돌린 것도 모양 바꾸기» · 옛 = { dis: 'true', title: WHY })
    await clickItem(page);
    expect(await editing(page), `R1 ${kind} 회전 30° 누르면 편집`).toEqual({ on: true, v: 4, panel: true });   // ★기대 바뀜(#340 · 옛 = { on: false, v: 0, panel: false })
    expect(errs, errs.join(' | ')).toEqual([]);
  });
  test(`RC [대조] ${kind} 회전 0 = 줄 산 · 누르면 편집`, async ({ page }) => {
    const errs = await scene(page, kind); await openMenu(page);
    const it = await itemState(page);
    expect(it && it.dis !== 'true', `[대조] ${kind} 회전 0 줄 산(${JSON.stringify(it)})`).toBe(true);
    await clickItem(page);
    expect(await editing(page), `[대조] ${kind} 회전 0 누르면 편집`).toEqual({ on: true, v: 4, panel: true });
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
