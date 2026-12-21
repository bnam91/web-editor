/* ng-310-chain-guard-i.dom.spec.js — #310 T6-15717-07 지킴 둘(지디 판 · 탑-b 261217 · intel-탑-b-ngopen · 바탕 pos #310 32a0487ce · nm = 제 일터 복제(원본 koni-chk/node_modules) · 앱 0)
 *   새 그리드 호스트 고름 → 패널 정렬 줄 «자식» 모드 → 가로 정렬(c) 진짜 클릭 · 사슬 = #panel-right [data-align-text-chain](ALIGN_TEXT_CHAIN «글자 정렬도 같이» · 기본 켬)
 *   G1 사슬 끔(진짜 클릭 · aria-pressed false) → c = 칸 블럭 자리만 가운데(칸 alignItems center) · 칸 글 textAlign 그대로 · ⌘Z 한 번 = 옛 꼴
 *   G2 사슬 켬(기본) → c = 칸 블럭 자리 가운데 + 칸 글 textAlign center 까지 · ⌘Z 한 번 = 옛 꼴
 *   지킴 = 지금 판 초가 맞음 · 고름·누름 = 진짜 마우스 · ⌘Z = 진짜 키 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
require('./_ng-admin.js');
const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const BTN = (k) => `#panel-right [data-float-align-row="child"] [data-float-align="${k}"]`;
const CHAIN = '#panel-right [data-align-text-chain]';
async function clickSel(page, sel) {
  const p = await page.evaluate((sel) => { const e = [...document.querySelectorAll(sel)].find((x) => x.getClientRects().length); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, sel);
  expect(p, `[전제] 누를 단추 보임 ${sel}`).toBeTruthy();
  await page.mouse.click(p.x, p.y); await frames2(page);
}
async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1300 });
  const errs = await bootApp(page);
  const host = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    const id = window.addFrameGrid(); const h = document.getElementById(id);
    h.dataset.gridRows = JSON.stringify(window.readFrameGrid(h).rows.map(() => ({ s: '200px' }))); window.applyFrameGrid(h);
    window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.();
    return id;
  });
  await frames2(page);
  return { errs, host };
}
/* 칸마다: 블럭 자리(alignItems) · 칸 글 글자 정렬(보이는 글 칸 computed textAlign) */
const look = (page, host) => page.evaluate((host) => [...document.getElementById(host).children].filter((k) => window.isFrameGridCell(k)).map((k) => {
  const t = k.querySelector('.text-block'), ce = t && (t.querySelector('[contenteditable]') || t.querySelector('[class^="tb-"]'));
  return { place: getComputedStyle(k).alignItems, text: ce ? getComputedStyle(ce).textAlign : null };
}), host);
async function pickHostChild(page, host) {
  for (let n = 0; n < 3; n++) {
    if (await page.evaluate((h) => document.getElementById(h).classList.contains('selected'), host)) break;
    await page.evaluate((h) => { window.deselectAll(); window._activeFrame = null; document.getElementById(h).scrollIntoView({ block: 'center' }); }, host); await frames2(page);
    const p = await page.evaluate((h) => { const b = document.getElementById(h).getBoundingClientRect(); return { x: b.left + 3, y: b.top + 3 }; }, host);
    await page.mouse.click(p.x, p.y); await frames2(page);
  }
  expect(await page.evaluate((h) => document.getElementById(h).classList.contains('selected'), host), '[전제] 새 그리드 호스트 고름').toBe(true);
  await rpTab(page, 'design'); await frames2(page);
  if (!(await page.evaluate(() => !!document.querySelector('#panel-right [data-float-align-row="child"]')))) await clickSel(page, '#panel-right [data-align-target-v="child"]');
  expect(await page.evaluate(() => !!document.querySelector('#panel-right [data-float-align-row="child"]')), '[전제] 호스트 정렬 줄 = 자식 모드').toBe(true);
}
const chainOn = (page) => page.evaluate((sel) => ({ mem: !!window.ALIGN_TEXT_CHAIN?.on, pressed: [...document.querySelectorAll(sel)].find((x) => x.getClientRects().length)?.getAttribute('aria-pressed') ?? null }), CHAIN);

for (const [tag, on] of [['G1', false], ['G2', true]]) {
  test(`${tag} 사슬 ${on ? '켬' : '끔'} · 호스트 «자식» 가로 c = 칸 블럭 자리 가운데${on ? ' + 칸 글 textAlign center' : ' · 칸 글 textAlign 그대로'} · ⌘Z 한 번 = 옛 꼴`, async ({ page }) => {
    const s = await scene(page);
    await pickHostChild(page, s.host);
    const l0 = await look(page, s.host);
    expect(l0.length >= 2 && l0.every((c) => c.text && c.text !== 'center' && c.place !== 'center'), `[전제] 칸 글 있음 · 가운데 아님 ${JSON.stringify(l0)}`).toBe(true);
    expect(await chainOn(page), '[전제] 사슬 기본 켬').toEqual({ mem: true, pressed: 'true' });
    if (!on) { await clickSel(page, CHAIN); expect(await chainOn(page), '[전제] 사슬 끔(진짜 클릭)').toEqual({ mem: false, pressed: 'false' }); }
    await clickSel(page, BTN('c'));
    const l1 = await look(page, s.host);
    expect(l1, `${tag} c 뒤`).toEqual(l0.map((c) => ({ place: 'center', text: on ? 'center' : c.text })));
    await page.evaluate(() => document.activeElement?.blur?.());
    await page.keyboard.press('Meta+z'); await frames2(page); await frames2(page);
    expect(await look(page, s.host), `${tag} ⌘Z 한 번 = 옛 꼴`).toEqual(l0);
    expect(s.errs).toEqual([]);
  });
}
