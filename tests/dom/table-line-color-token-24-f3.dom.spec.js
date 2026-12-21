/* table-line-color-token-24-f3 — 갈래 F #24 TABLE-BORDER-LINE-COLOR-TOKEN-01(탑 261217 · 지디 ⓑ · 빨 손 f3 · 고칠 손 pos · 앱 0 · 바탕 train aece5f46a)
 *   «css/editor-blocks.css 표 테두리 var(--tbl-line-color, #ccc/#ddd/#eee…)» — 표 선 색 기본값이 토큰 없이 박혀 있음
 *   T1 [빨] 실린 스타일시트의 .table-block 규칙에 var(--tbl-line-color, #…) 박힌 색 폴백 0
 *   TG [지킴] lineColor 없는 표(옛 문서 꼴 · --tbl-line-color·data-line-color 없음) = 스타일마다 지금 선 색 그대로: 기본 #ccc · stripe #ddd · borderless #eee
 *   TG 덧(261220 · f8 탐침 꼴): 같은 옛 표 고른 패널 #tbl-line-hex = 캔버스 선 색(CCCCCC/DDDDDD/EEEEEE)
 *   TC [대조] 사용자 lineColor(#ff0000) 넣으면 보이는 선 다 그 색 — 지금 초
 *   고정 대기 0(rAF)
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function boot(page) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); window.__t24sec = await window.addSection(); });
  return errs;
}
/* 표 하나 만들기(스타일) → 보이는 선 색 모음 { 'rgb(..)': 변 수 } */
const make = (page, style, opts) => page.evaluate(({ style, opts }) => {
  const c = document.getElementById('canvas'); window.deselectAll(); window.selectSection(window.__t24sec);
  window.addTableBlock({ headers: ['A', 'B', 'C'], rows: [['1', '2', '3'], ['4', '5', '6']] }); const t = [...c.querySelectorAll('.table-block')].pop();
  window.updateTableBlock(t.id, { style });
  if (opts.legacy) { t.style.removeProperty('--tbl-line-color'); delete t.dataset.lineColor; }
  if (opts.lineColor) window.updateTableBlock(t.id, { lineColor: opts.lineColor });
  return t.id;
}, { style, opts });
const colors = (page, id) => page.evaluate((id) => { const t = document.getElementById(id), s = {};
  for (const e of t.querySelectorAll('th,td')) { const cs = getComputedStyle(e); for (const d of ['Top', 'Right', 'Bottom', 'Left']) if (parseFloat(cs['border' + d + 'Width']) > 0 && cs['border' + d + 'Style'] !== 'none') s[cs['border' + d + 'Color']] = (s[cs['border' + d + 'Color']] || 0) + 1; }
  return s; }, id);
test('T1 [빨] #24 .table-block 규칙 var(--tbl-line-color, #…) 박힌 색 폴백 0', async ({ page }) => {
  const errs = await boot(page);
  const hits = await page.evaluate(() => { const out = [];
    const walk = (rules, href) => { for (const r of rules) { if (r.cssRules) walk(r.cssRules, href); if (r.selectorText && /\.table-block/.test(r.selectorText) && /var\(\s*--tbl-line-color\s*,\s*#[0-9a-f]{3,8}\s*\)/i.test(r.cssText)) out.push(`${(href || '').split('/').pop()} ${r.selectorText.slice(0, 60)} :: ${(r.cssText.match(/var\(\s*--tbl-line-color\s*,\s*#[0-9a-f]{3,8}\s*\)/i) || [''])[0]}`); } };
    for (const sh of document.styleSheets) { let rs; try { rs = sh.cssRules; } catch (_) { continue; } walk(rs, sh.href); }
    return out; });
  expect(hits.length, `[전제] 시트 읽힘(규칙 셈) · #24 T1 박힌 폴백 ${hits.length}곳:\n${hits.join('\n')}`).toBe(0);
  expect(errs, errs.join(' | ')).toEqual([]);
});
for (const [style, rgb] of [['default', 'rgb(204, 204, 204)'], ['stripe', 'rgb(221, 221, 221)'], ['borderless', 'rgb(238, 238, 238)']]) {
  test(`TG [지킴] lineColor 없는 ${style} 표 = 선 색 ${rgb} 그대로`, async ({ page }) => {
    const errs = await boot(page);
    const id = await make(page, style, { legacy: true }); await f2(page);
    const s = await colors(page, id);
    expect(Object.keys(s).length > 0, `[전제] ${style} 보이는 선 있음`).toBe(true);
    expect(Object.keys(s), `${style} 옛 문서 꼴 선 색(${JSON.stringify(s)})`).toEqual([rgb]);
    /* #24 패널 반(f8 탐침 PROBE-24-panel-line-f8-261220 꼴 · 탑 261220) — 같은 옛 표 고름 → 패널 선 색 칸 #tbl-line-hex = 캔버스 선 색 */
    const hex = rgb.match(/\d+/g).map((x) => (+x).toString(16).padStart(2, '0')).join('').toUpperCase();
    const panel = await page.evaluate(async (id) => { window.deselectAll(); window.selectBlock(id); window.showTableProperties?.(document.getElementById(id));
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); const e = document.getElementById('tbl-line-hex'); return e ? e.value : null; }, id);
    expect(panel, `[전제] ${style} 패널 #tbl-line-hex 있음`).not.toBeNull();
    expect(String(panel).replace('#', '').toUpperCase().slice(0, 6), `#24 ${style} 옛 표 패널 선 색 칸 = 캔버스 ${hex}`).toBe(hex);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
test('TC [대조] lineColor #ff0000 = 보이는 선 다 그 색(기본·stripe·borderless)', async ({ page }) => {
  const errs = await boot(page);
  for (const style of ['default', 'stripe', 'borderless']) {
    const id = await make(page, style, { lineColor: '#ff0000' }); await f2(page);
    expect(Object.keys(await colors(page, id)), `[대조] ${style} lineColor`).toEqual(['rgb(255, 0, 0)']);
  }
  expect(errs, errs.join(' | ')).toEqual([]);
});
