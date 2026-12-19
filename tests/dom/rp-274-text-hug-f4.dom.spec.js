/* rp-274-text-hug-f4 — #274 T4-15623-01 «텍스트블럭 Hug(글에 꽉 쪼임)» 빨(원문 통째 = 아이맥 허브 ROW-274-261219.md 3c91ad65 · G 이전 기록 = 현빈 15623 · 탑 261219 · 바탕 train f8df51c4f · 앱 0)
 *   G: Layout 절 Dimensions 줄 끝 엔드 슬롯 #txt-ratio(지금 «Hug · 비율 사슬 막힘» aria-disabled) 누르면 블럭 아웃라인이 안의 글에 꽉 맞음(여백 0) · Figma Resizing hug · IAL(자유배치)에서도 · 전 150×33 → 후 56×15
 *   R1 [빨] 흐름 글 «안녕하세요» 고름 → #txt-ratio 진짜 누름 = 블럭 상자 너비 = 글 줄 상자(Range) ±1px · 높이 = 줄 수 × 지금 line-height ±1px(★기대 바뀜 지디 #274 (가) · 줄 간격 손 0)
 *   R2 [빨] 같은 것 IAL(OverlayFloat.enterFloat) 뒤
 *   K1 [전제·지킴 · 옛 문서 무변] 누르기 전 = 블럭 너비가 글보다 10px+ 큼(헐렁) · 누름 없으면 그대로 · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
const f2 = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function boot(page) { await page.setViewportSize({ width: 1600, height: 1100 }); const errs = await bootApp(page); await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); }); await f2(page); return errs; }
const add = (page, fn, sel) => page.evaluate(({ fn, sel }) => { const sec = document.querySelector('#canvas .section-block'); window.deselectAll(); window.selectSection(sec); const b = new Set(document.querySelectorAll(sel)); new Function(fn)(); const e = [...document.querySelectorAll(sel)].find((x) => !b.has(x)); e.id = e.id || 'mX'; return e.id; }, { fn, sel });
async function clickId(page, id) { const p = await page.evaluate((i) => { const e = document.getElementById(i); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; /* 둘째 판(탐침 m3/p1): 왼위 근처 누름 = 아이콘글 패널 안 열림 → 가운데(미카사 판 그대로) */ }, id); await f2(page); await page.mouse.click(p[0], p[1]); await f2(page); }
/* 셋째 판(m3 r2 · 39/40 아이콘글 패널 안 열림): 아이콘글 = text-block.icon-text-block · 진짜 누름은 글 편집으로 들어가 패널이 빔 → 차림 = 앱 문 selectBlock + showTextProperties(재는 손 = 그 뒤 타자·읽기만) */
async function scene(page, ial) {
  const errs = await boot(page); const id = await add(page, "window.addTextBlock('body', { content: '안녕하세요' })", '#canvas .text-block');
  if (ial) await page.evaluate((i) => { const e = document.getElementById(i); window.OverlayFloat?.enterFloat?.(e); }, id);
  await f2(page);
  await page.evaluate((i) => { const e = document.getElementById(i); window.deselectAll(); window.selectBlock?.(i); window.showTextProperties?.(e); }, id); await f2(page);
  for (const t of ['design', 'component']) { if (await page.locator('#panel-right #txt-ratio').count()) break; await rpTab(page, t); await f2(page); }
  return { errs, id };
}
const box = (page, id) => page.evaluate((i) => { const b = document.getElementById(i), ce = b.querySelector('[class^="tb-"], [class*=" tb-"]') || b;
  const r = document.createRange(); r.selectNodeContents(ce); const t = r.getBoundingClientRect(), o = b.getBoundingClientRect();
  const lhPx = parseFloat(getComputedStyle(ce).lineHeight), nLines = new Set([...r.getClientRects()].map((q) => Math.round(q.top))).size;   // ★기대 바뀜(지디 #274 (가) · 줄 간격 손 0) — 높이 자 = 줄 수 × 지금 line-height
  return { bw: Math.round(o.width), bh: Math.round(o.height), tw: Math.round(t.width), th: Math.round(t.height), lineH: Math.round(nLines * lhPx), nLines, lhPx, text: ce.textContent.trim(), float: !!window.OverlayFloat?.isFloat?.(b) }; }, id);
for (const [nm, ial] of [['R1 흐름', false], ['R2 IAL', true]]) {
  test(`${nm} [빨] #274 #txt-ratio(Hug) 누름 = 블럭 상자 = 글 상자 ±1px`, async ({ page }) => {
    const { errs, id } = await scene(page, ial);
    expect(await page.locator('#panel-right #txt-ratio').count(), '[전제] 패널에 #txt-ratio').toBe(1);
    const b0 = await box(page, id);
    expect({ text: b0.text, float: b0.float, loose: b0.bw - b0.tw >= 10 }, `[전제] 헐렁(${JSON.stringify(b0)})`).toEqual({ text: '안녕하세요', float: ial, loose: true });
    const c = await page.locator('#panel-right #txt-ratio').evaluate((e) => { e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
    await page.mouse.click(c[0], c[1]); await f2(page);   // 1판: locator.click = aria-disabled 를 «막힘»으로 읽어 30s 기다림 → 진짜 마우스 누름(사람 손 그대로)
    const b1 = await box(page, id);
    expect({ w: Math.abs(b1.bw - b1.tw) <= 1, h: Math.abs(b1.bh - b1.lineH) <= 1 }, `#274 Hug 뒤 블럭 ${b1.bw}×${b1.bh} · 글 폭 ${b1.tw} · 높이 기대 ${b1.nLines}줄×${b1.lhPx}=${b1.lineH}(전 ${b0.bw}×${b0.bh})`)   // ★기대 바뀜(지디 #274 (가)): 높이 = 줄 수 × 지금 line-height(옛 = Range 글자 상자 · line-height normal 전제) · 폭 = 글 ±1 그대로.toEqual({ w: true, h: true });
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
test('K1 [지킴 · 옛 문서 무변] 누름 없으면 블럭 상자 그대로(헐렁 유지)', async ({ page }) => {
  const { errs, id } = await scene(page, false);
  const b0 = await box(page, id); await f2(page); await f2(page); const b1 = await box(page, id);
  expect({ same: b0.bw === b1.bw && b0.bh === b1.bh, loose: b1.bw - b1.tw >= 10 }, `[지킴](${JSON.stringify([b0, b1])})`).toEqual({ same: true, loose: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});
