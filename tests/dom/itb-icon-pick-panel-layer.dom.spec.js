/* itb-icon-pick-panel-layer.dom.spec.js — 282 미카사 98판 ◑ 회송(GRADE-0914a-98.md I1 · 지디 261206 · 쟝)
 *   결함: 패널 «아이콘 바꾸기»(#itb-icon-pick-btn)로 연 고르개(#grd-ifg-iconpop · position fixed · z 9998)가 오른쪽 패널(z 9999) 밑에 깔림 — 왼쪽 한 줄만 보임 · 누르면 패널이 눌림.
 *   L1 패널 단추로 열기 → 고르개 가운데 · 첫 아이콘 · 검색칸의 elementFromPoint = 고르개 · 고르개가 #panel-right 와 안 겹침
 *   L2 캔버스 .itb-icon 더블클릭 길 회귀 0 — 고르개 자리 = 옛 규칙(앵커 아래 · 화면 넘으면 안으로) · 가운데 임자 = 고르개
 *   L3 인포그래픽(그리드 IFG) 아이콘 더블클릭 길 회귀 0 — 같은 옛 규칙 · 가운데 임자 = 고르개
 * ⛔고정 대기 0 · 누름 점 = 단추·아이콘 자신
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled, waitStableRect } = require('./_root-harness.js');
/* ★기대 바뀜(366 C 차례 5 · Component 몸 ③~⑥ · 현빈 13086 짝 빨강 · 근거 _panel-frame.js:150 · 지디 12455 · 현빈 12829) — comp 절(content·kind·special) 칸은 Component 탭에서만 보임 ⇒ 누르기 전 탭을 연다 */
const compTab = async (page) => { await page.locator('#panel-right .prop-panel-tabs [data-rp-tab="component"]').click(); await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); };

const POP = '#grd-ifg-iconpop';
const own = (page) => page.evaluate((POP) => { const p = document.querySelector(POP); if (!p) return null; const at = (x, y) => { const e = document.elementFromPoint(x, y); return !!(e && e.closest(POP)); };
  const r = p.getBoundingClientRect(), g = p.querySelector('.grd-ifg-iconpop-grid button')?.getBoundingClientRect(), s = p.querySelector('.grd-ifg-iconpop-search')?.getBoundingClientRect(), pr = document.getElementById('panel-right').getBoundingClientRect();
  return { center: at(r.left + r.width / 2, r.top + r.height / 2), first: g ? at(g.left + g.width / 2, g.top + g.height / 2) : null, search: s ? at(s.left + s.width / 2, s.top + s.height / 2) : null,
    overlapPanel: r.right > pr.left && r.left < pr.right && r.bottom > pr.top && r.top < pr.bottom, rect: { l: Math.round(r.left), t: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) } }; }, POP);
/** 옛 규칙(grid-ifg-icon-pick.js openIfgIconPopover) — 앵커 아래 8 · 오른쪽 넘으면 vw-W-8 · 아래 넘으면 앵커 위 */
const oldRule = (page, sel) => page.evaluate(([sel, POP]) => { const a = document.querySelector(sel).getBoundingClientRect(), p = document.querySelector(POP), W = p.offsetWidth, h = p.offsetHeight, vw = innerWidth, vh = innerHeight;
  let left = a.left, top = a.bottom + 8; if (left + W > vw - 8) left = Math.max(8, vw - W - 8); if (top + h > vh - 8) top = Math.max(8, a.top - 8 - h); return { l: Math.round(left), t: Math.round(top) }; }, [sel, POP]);

async function itbScene(page) {
  await page.setViewportSize({ width: 1700, height: 1200 });
  const errs = await bootApp(page);
  await page.evaluate(() => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    window.addSection(); const sec = c.querySelector('.section-block'); window.selectSection(sec); window.addIconTextBlock(); window.deselectAll?.();
    window.__itbId = sec.querySelector('.icon-text-block').id; document.getElementById(window.__itbId).scrollIntoView({ block: 'center' });
  });
  await waitZoomSettled(page, await page.evaluate(() => window.currentZoom));
  return errs;
}

test('L1 패널 «아이콘 바꾸기» → 고르개가 패널 위(보이고 눌림) · 패널과 안 겹침', async ({ page }) => {
  const errs = await itbScene(page);
  const p = await page.evaluate(() => { const r = document.getElementById(window.__itbId).querySelector('.itb-text').getBoundingClientRect(); return [r.left + 6, r.top + r.height / 2]; });
  await page.mouse.click(p[0], p[1]);
  await page.waitForFunction(() => !!document.getElementById('itb-icon-pick-btn'));
  await compTab(page);   // ★기대 바뀜(366 C 차례 5) — comp 칸은 Component 탭
  await page.click('#itb-icon-pick-btn');
  await page.waitForFunction((POP) => !!document.querySelector(POP + ' .grd-ifg-iconpop-grid button'), POP);
  const o = await own(page);
  expect({ center: o.center, first: o.first, search: o.search, overlapPanel: o.overlapPanel }, JSON.stringify(o.rect)).toEqual({ center: true, first: true, search: true, overlapPanel: false });
  expect(errs).toEqual([]);
});

test('L2 캔버스 아이콘 더블클릭 길 — 자리 옛 규칙 그대로 · 가운데 임자 = 고르개', async ({ page }) => {
  const errs = await itbScene(page);
  const c = await page.evaluate(() => { const r = document.getElementById(window.__itbId).querySelector('.itb-icon').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await page.mouse.dblclick(c[0], c[1]);
  await page.waitForFunction((POP) => !!document.querySelector(POP + ' .grd-ifg-iconpop-grid button'), POP);
  const o = await own(page), want = await oldRule(page, `[id="${await page.evaluate(() => window.__itbId)}"] .itb-icon`);
  expect({ l: o.rect.l, t: o.rect.t, center: o.center }).toEqual({ ...want, center: true });
  expect(errs).toEqual([]);
});

test('L3 인포그래픽 아이콘 더블클릭 길 — 자리 옛 규칙 그대로 · 가운데 임자 = 고르개', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1400 });
  const errs = await bootApp(page);
  await page.waitForFunction(() => typeof window.openIfgIconPopover === 'function' && typeof window.enterIfgEditMode === 'function');
  await page.click('.fp-btn.primary[title^="새 섹션 추가"]');
  await expect.poll(() => page.evaluate(() => !!window.getSelectedSection?.())).toBe(true);
  const id = await page.evaluate(() => window.addInfographicBlock()?.id);
  await page.evaluate(async (id) => { await (window.whenGridRatiosSettled?.() ?? Promise.resolve()); document.getElementById(id).scrollIntoView({ block: 'center' }); }, id);
  await waitStableRect(page, `[id="${id}"]`);
  const pt = (sel) => page.evaluate(([id, sel]) => { const r = document.getElementById(id).querySelector(sel).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, [id, sel]);
  const TITLE = '.grd-cell[data-r="0"][data-c="0"] .grd-line', ICON = '.grd-cell[data-r="0"][data-c="0"] .grd-img-frame[data-line]';
  const t = await pt(TITLE); await page.mouse.click(t[0], t[1]); await page.mouse.dblclick(t[0], t[1]);
  await expect.poll(() => page.evaluate((id) => !!window.isIfgEditing?.(document.getElementById(id)), id)).toBe(true);
  const i = await pt(ICON); await page.mouse.dblclick(i[0], i[1]);
  await page.waitForFunction((POP) => !!document.querySelector(POP + ' .grd-ifg-iconpop-grid button'), POP);
  const o = await own(page), want = await oldRule(page, `[id="${id}"] ${ICON}`);
  expect({ l: o.rect.l, t: o.rect.t, center: o.center }).toEqual({ ...want, center: true });
  expect(errs).toEqual([]);
});
