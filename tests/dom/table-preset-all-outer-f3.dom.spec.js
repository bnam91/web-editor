/* table-preset-all-outer-f3 — TABLE-BORDER-PRESET-ALL-OUTER-MISSING-01(새 줄 · 막음 · 지디 ⓑ 넓혀서 · 탑 261217 · 빨 손 f3 · 고칠 손 pos · 앱 0 · 바탕 train 715b27a85 · 근거 미카사 실앱 #210 곁 QA-T4-210-213-216-231)
 *   원문: 표 선 프리셋 «All» 고르면 머리 위·좌우 바깥 선이 안 보임 · 뿌리 = 같은 뜻 엇갈림(키 없음 = JS 켬 · colored css = 끔) → 지디 ⓑ: 어느 프리셋이든 누르면 네 키를 다 명시로 씀
 *   P* [빨] colored 스타일 · 선 키(showOuterX/Y·showHLines·showVLines) 없는 표 × 프리셋 다(all·outer·inner·outer-y·none · 진짜 누름) = 보이는 선(위·아래·왼·오른·안가로·안세로) = 그 프리셋 뜻
 *   D* [지킴] default 스타일 표 × 같은 프리셋 = 보이는 선 = 그 프리셋 뜻(지금 초 · 무변)
 *   All = 바로 누름(원문 길 · 키 없는 표엔 JS 가 «다 켬»으로 읽어 안 씀 = 빨) · 탐 1판(None → All)은 네 키를 다 써서 초였음
 *   선 보임 = 표·줄·칸 computed 굵기 > 0 · none 아님(colored = 바깥은 table 자체 · 안가로는 tr) · 고정 대기 0(rAF)
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function scene(page, style) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (style) => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    window.addTableBlock({ headers: ['A', 'B', 'C'], rows: [['1', '2', '3'], ['4', '5', '6']] }); const t = [...c.querySelectorAll('.table-block')].pop(); t.id = 'tP';
    window.updateTableBlock(t.id, { style }); ['showOuterX', 'showOuterY', 'showHLines', 'showVLines'].forEach((k) => delete t.dataset[k]);   // 선 키 없는 표(옛 문서·새 표 꼴)
    window.deselectAll(); t.scrollIntoView({ block: 'center' }); }, style);
  await f2(page);
  const td = await page.evaluate(() => { const r = document.querySelector('#tP tbody td').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await page.mouse.click(td[0], td[1]); await f2(page);
  await rpTab(page, 'design'); await f2(page);
  return errs;
}
async function preset(page, name) {
  const b = page.locator(`#panel-right [data-edge-preset="${name}"]`).first();
  expect(await b.count(), `[전제] 프리셋 단추 ${name}`).toBeGreaterThan(0);
  const c = await b.evaluate((e) => { e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await page.mouse.click(c[0], c[1]); await f2(page);
}
const edges = (page) => page.evaluate(() => { const t = document.getElementById('tP'), T = t.querySelector('table'), on = (e, s) => { if (!e) return false; const cs = getComputedStyle(e); return parseFloat(cs['border' + s + 'Width']) > 0 && cs['border' + s + 'Style'] !== 'none'; };
  const rows = [...T.querySelectorAll('tr')], first = rows[0], last = rows[rows.length - 1];
  const top = on(T, 'Top') || [...first.children].every((c) => on(c, 'Top')), bottom = on(T, 'Bottom') || [...last.children].every((c) => on(c, 'Bottom'));
  const left = on(T, 'Left') || rows.every((r) => on(r.firstElementChild, 'Left')), right = on(T, 'Right') || rows.every((r) => on(r.lastElementChild, 'Right'));
  const innerH = rows.slice(0, -1).every((r) => on(r, 'Bottom') || [...r.children].every((c) => on(c, 'Bottom')));
  const innerV = rows.every((r) => [...r.children].slice(0, -1).every((c) => on(c, 'Right') || on(c.nextElementSibling, 'Left')));
  return { top, bottom, left, right, innerH, innerV }; });
const MEAN = { all: [1, 1, 1, 1, 1, 1], outer: [1, 1, 1, 1, 0, 0], inner: [0, 0, 0, 0, 1, 1], 'outer-y': [1, 1, 0, 0, 0, 0], none: [0, 0, 0, 0, 0, 0] };
const want = (p) => { const [top, bottom, left, right, innerH, innerV] = MEAN[p].map(Boolean); return { top, bottom, left, right, innerH, innerV }; };
for (const [style, tag] of [['colored', 'P'], ['default', 'D']]) {
  for (const p of Object.keys(MEAN)) {
    test(`${tag} ${tag === 'P' ? '[빨]' : '[지킴]'} ${style} 선 키 없는 표 · 프리셋 ${p} = 보이는 선 = 프리셋 뜻`, async ({ page }) => {
      const errs = await scene(page, style);
      await preset(page, p);
      expect(await edges(page), `${style} ${p} 보이는 선`).toEqual(want(p));
      expect(errs, errs.join(' | ')).toEqual([]);
    });
  }
}
