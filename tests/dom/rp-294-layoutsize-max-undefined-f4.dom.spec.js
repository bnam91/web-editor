/* rp-294-layoutsize-max-undefined-f4 — #294 CATQA-LAYOUTSIZE-MAX-UNDEFINED-01 빨(원문 통째 = 아이맥 허브 ROW-293-294-261219.md 77fd309a · 탑 261219 · 바탕 train 0e791298c · 앱 0 · 고칠 손 s0pos)
 *   원문 C: layoutSizeRowHTML 에 h max 를 안 주면 txt-height-number 에 max="undefined" 속성이 글자로 찍힘 · 앱 함수 탓인지 카탈로그 명세 탓인지 s0pos 가 가름(G 맨 위 = 0.9.16 후보 표지뿐 · 가름 글 0)
 *   잰 것: 앱 길 그대로 찍힘 — prop-text-template.js:194 h: { id: 'txt-height-number', auto: true }(max 안 줌) → _layout-section.js:51 _layCell 이 max="${c.max}" 를 늘 씀 → 카탈로그 아닌 앱 패널에서 남
 *   R1 [빨] 04 글(body) 고름 → 패널 #txt-height-number = max 속성이 «undefined» 글자 아님(없거나 숫자)
 *   K1 [대조] 같은 줄 W 칸(txt-width-number 또는 Dimensions 첫 칸) = max 숫자 · 장면 = rp-235 차림(앱 문 selectBlock + showTextProperties) · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
const f2 = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function boot(page) { await page.setViewportSize({ width: 1600, height: 1100 }); const errs = await bootApp(page); await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); }); await f2(page); return errs; }
const add = (page, fn, sel) => page.evaluate(({ fn, sel }) => { const sec = document.querySelector('#canvas .section-block'); window.deselectAll(); window.selectSection(sec); const b = new Set(document.querySelectorAll(sel)); new Function(fn)(); const e = [...document.querySelectorAll(sel)].find((x) => !b.has(x)); e.id = e.id || 'mX'; return e.id; }, { fn, sel });
async function clickId(page, id) { const p = await page.evaluate((i) => { const e = document.getElementById(i); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; /* 둘째 판(탐침 m3/p1): 왼위 근처 누름 = 아이콘글 패널 안 열림 → 가운데(미카사 판 그대로) */ }, id); await f2(page); await page.mouse.click(p[0], p[1]); await f2(page); }
/* 셋째 판(m3 r2 · 39/40 아이콘글 패널 안 열림): 아이콘글 = text-block.icon-text-block · 진짜 누름은 글 편집으로 들어가 패널이 빔 → 차림 = 앱 문 selectBlock + showTextProperties(재는 손 = 그 뒤 타자·읽기만) */
const openItb = (page, id) => page.evaluate((i) => { const e = document.getElementById(i); window.deselectAll(); window.selectBlock?.(i); window.showTextProperties?.(e); }, id);

async function panel(page) {
  const errs = await boot(page); const id = await add(page, "window.addTextBlock('body')", '#canvas .text-block');
  await page.evaluate((i) => { const e = document.getElementById(i); window.deselectAll(); window.selectBlock?.(i); window.showTextProperties?.(e); }, id); await f2(page);
  for (const t of ['design', 'component']) { if (await page.locator('#panel-right #txt-height-number').count()) break; await rpTab(page, t); await f2(page); }
  return { errs, r: await page.evaluate(() => { const h = document.querySelector('#panel-right #txt-height-number'); const row = h?.closest('.ui-s2-main, .prop-row');
    const w = row ? [...row.querySelectorAll('input[type="number"]')].find((x) => x !== h) : null;
    return { has: !!h, hMax: h ? h.getAttribute('max') : null, wId: w?.id ?? null, wMax: w ? w.getAttribute('max') : null }; }) };
}
const numOrNone = (v) => v === null || (v.trim() !== '' && Number.isFinite(Number(v)));
test('R1 [빨] #294 04 글 Height 칸 = max 속성 «undefined» 글자 아님', async ({ page }) => {
  const { errs, r } = await panel(page);
  expect(r.has, '[전제] 패널에 #txt-height-number').toBe(true);
  expect(numOrNone(r.hMax), `#294 Height 칸 max 속성 = 없음 또는 숫자 기대(지금 ${JSON.stringify(r.hMax)})`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('K1 [대조] 같은 줄 W 칸 = max 숫자', async ({ page }) => {
  const { errs, r } = await panel(page);
  expect({ wFound: !!r.wId, ok: r.wMax !== null && numOrNone(r.wMax) }, `[대조] W 칸(${JSON.stringify(r)})`).toEqual({ wFound: true, ok: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});
