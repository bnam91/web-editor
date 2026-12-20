/* rpqa-373-picker-onpage.dom.spec.js — 373 FILL-RECENT-COLORS-IN-PICKER-01 (현빈 12173④ · 12175 · 0.9.14_t10)
 *   «fill 절에 최근 사용색은 최대 6개까지만 · 최근 사용색은 컬러칩 패널 안으로» + «피그마 하단 On this page 넣고 최근 사용색도 볼 수 있게»
 *   → 색 고르개 맨 아래 [On this page ▾] + 견본 한 줄(지금 페이지에 쓰인 색) · ▾ 에 «최근 사용색»(최대 6) · Fill 절 본체 «최근» 줄 걷음
 * 앱 통째(bootApp) · 색 팝업은 진짜 마우스(스와치 mousedown) · ▾ 는 selectOption(네이티브 고르개).
 * ★전제 단언 먼저(패널 폭 240 · 칩 상자 · 최근 8개 쌓임) — 그 조건이 «정말» 섰는지부터. */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');

const HIST = ['#a10001', '#a20002', '#a30003', '#a40004', '#a50005', '#a60006', '#a70007'];   // 7 = COLOR_HISTORY_MAX(저장) — 보이는 건 6
async function setup(page) {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await bootApp(page);
  await page.evaluate((hist) => {
    localStorage.removeItem('we_color_history_v1');
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    c.insertAdjacentHTML('beforeend', `<div class="section-block" id="sA" data-section="1" style="background-color:#123456"><div class="section-inner"><div class="gap-block" data-type="gap" style="height:60px"></div><div class="row" id="rT"><div class="text-block" data-type="body" id="tT"><div class="tb-body" style="color:#2e8b57">글자</div></div></div><div class="gap-block" data-type="gap" style="height:200px"></div></div></div>`);
    window.rebindAll?.();
    [...hist].reverse().forEach(h => window.DesignSystem.pushColorHistory(h));   // 맨 앞 = hist[0]
  }, HIST);
  const st = await waitStableRect(page, '#tT');
  await page.mouse.click(st.left + 10, st.cy);
  await page.waitForSelector('#txt-color', { state: 'attached', timeout: 10000 });
}
const pre = (page) => page.evaluate(() => ({ panelW: Math.round(document.getElementById('panel-right').getBoundingClientRect().width), color: !!document.getElementById('txt-color'), hist: window.DesignSystem.getColorHistory().length }));
async function openPopup(page) {
  const sw = await page.evaluate(() => { const el = document.getElementById('txt-color').closest('.prop-color-swatch'); el.scrollIntoView({ block: 'center' }); const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await page.mouse.move(sw[0], sw[1]); await page.mouse.down(); await page.mouse.up();
  await page.waitForSelector('.goya-cp-popover:not([hidden])', { timeout: 5000 });
}
const swatches = (page) => page.evaluate(() => { const row = document.querySelector('.goya-cp-popover [data-el="swRow"]'); if (!row) return null;
  return [...row.querySelectorAll('.goya-cp-swatch')].map(b => ({ hex: b.dataset.hex, top: Math.round(b.getBoundingClientRect().top), w: Math.round(b.getBoundingClientRect().width) })); });
const blockColor = (page) => page.evaluate(() => { const e = [...document.querySelectorAll('#tT, #tT *')].find(x => x.style && x.style.color); return e ? e.style.color : null; });

test('P1 ★Fill 절 본체에 «최근» 줄 없음 — 최근 색이 쌓여 있어도(줄 걷음 · 고르개 안으로)', async ({ page }) => {
  await setup(page);
  expect(await pre(page), '전제 — 패널 폭 240 · 색 칸 · 최근 7 쌓임').toEqual({ panelW: 240, color: true, hist: 7 });
  const rows = await page.evaluate(() => [...document.querySelectorAll('#panel-right .cv-recent-row')].filter(r => !r.hidden && r.offsetParent).length);
  expect(rows, '보이는 .cv-recent-row').toBe(0);
});

test('P2 ★색 고르개 맨 아래 [On this page ▾] + 견본 한 줄 = 지금 페이지에 쓰인 색(섹션 배경 #123456 · 글 #2e8b57)', async ({ page }) => {
  await setup(page);
  expect(await pre(page), '전제').toEqual({ panelW: 240, color: true, hist: 7 });
  await openPopup(page);
  const src = await page.evaluate(() => { const s = document.querySelector('.goya-cp-popover [data-el="swSrc"]'); if (!s) return null;
    const pop = document.querySelector('.goya-cp-popover').getBoundingClientRect(), r = s.getBoundingClientRect();
    return { label: s.options[s.selectedIndex].textContent.trim(), opts: [...s.options].map(o => o.textContent.trim()), belowHex: r.top > document.querySelector('.goya-cp-popover [data-el="hex"]').getBoundingClientRect().bottom, inPop: r.bottom <= pop.bottom }; });
  expect(src, '고르개 [On this page ▾]').toEqual({ label: 'On this page', opts: ['On this page', 'Recent colors'], belowHex: true, inPop: true });
  const sw = await swatches(page);
  const hexes = sw.map(x => x.hex);
  expect(hexes).toEqual(expect.arrayContaining(['#123456', '#2e8b57']));
  expect(new Set(sw.map(x => x.top)).size, '한 줄(top 같음)').toBe(1);
});

test('P3 ★▾ «최근 사용색» = 최근 색 맨 앞부터 최대 6(저장은 7이어도)', async ({ page }) => {
  await setup(page);
  expect(await pre(page), '전제').toEqual({ panelW: 240, color: true, hist: 7 });
  await openPopup(page);
  await page.selectOption('.goya-cp-popover [data-el="swSrc"]', { label: 'Recent colors' });
  const sw = await swatches(page);
  expect(sw && sw.map(x => x.hex)).toEqual(HIST.slice(0, 6));
  expect(new Set(sw.map(x => x.top)).size, '한 줄').toBe(1);
});

test('P4 ★견본 누르면 그 색이 «고정 hex»로 들고 고르개 hex 칸도 그 색 · 닫으면 최근 맨 앞', async ({ page }) => {
  await setup(page);
  expect(await pre(page), '전제').toEqual({ panelW: 240, color: true, hist: 7 });
  await openPopup(page);
  await page.selectOption('.goya-cp-popover [data-el="swSrc"]', { label: 'Recent colors' });
  const b = await page.evaluate(() => { const e = document.querySelector('.goya-cp-popover .goya-cp-swatch[data-hex="#a30003"]'); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  expect(b, '#a30003 견본').not.toBeNull();
  await page.mouse.click(b[0], b[1]);
  await expect.poll(() => page.evaluate(() => document.querySelector('.goya-cp-popover [data-el="hex"]').value.toUpperCase())).toBe('A30003');
  const c = await blockColor(page);
  expect(c, '고정 hex(var 아님)').not.toMatch(/var\(/);
  expect(String(c).toLowerCase()).toMatch(/#a30003|rgb\(163,\s*0,\s*3\)/);
  expect(await page.evaluate(() => document.querySelector('.goya-cp-popover [data-el="hex"]').value.toUpperCase())).toBe('A30003');
  await page.keyboard.press('Escape');
  await expect.poll(() => page.evaluate(() => window.DesignSystem.getColorHistory()[0])).toBe('#a30003');
});
