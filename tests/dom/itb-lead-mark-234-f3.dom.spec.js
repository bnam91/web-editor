/* itb-lead-mark-234-f3 — #234 T2-15510-06 lead-mark(범위 T · f4 줄 넘겨받음 · 탑 261219 · 빨 손 f3 · 고칠 손 f7 · 앱 0 · 바탕 train 16b96fc66)
 *   원문(시트 G): «앞에 아이콘뿐 아니라 ★기본 도형도. 우측패널에서 아이콘 선택이면 지금처럼, 기본도형 선택이면 정원·정사각형·별(쉐이프블럭) 추가. 도형 크기·색상, 별이면 쉐이프 컴포넌트탭 옵션»
 *   짜기 꼴(f7 · 탑): 아이콘 텍스트 블럭 머리표 칩 «Icon | Shape» · 도형 = Square·Circle·Triangle·Star · 색 · 별 꼭짓점·안쪽 · 새 키 data-lead-kind/shape/color/star-n/star-inner · 키 없음 = 옛 바이트 · Icon 으로 돌리면 옛 아이콘 그대로
 *   L1 [빨] 패널 «Shape» 진짜 누름 = data-lead-kind=shape · data-lead-shape ∈ 넷 · 머리표 자리(.itb-icon) 그림 바뀜 · «Star» 누름 = data-lead-shape=star · 별 칸 둘(id 에 star)
 *   L2 [빨] 그 뒤 «Icon» 누름 = 머리표 자리 = 처음 아이콘 바이트 그대로 · data-lead-* 키 0
 *   LC [지킴] 키 없는 블럭 = 고르고 패널 열기만 = 블럭 바이트 무변(옛 바이트) — 지금 초
 *   고정 대기 0(rAF)
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const bytes = (page) => page.evaluate(() => document.getElementById('iL').outerHTML.replace(/\sclass="[^"]*"/g, ''));
async function scene(page) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  const icon0 = await page.evaluate(async () => { window.applyZoom?.(100); const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    window.addIconTextBlock(); const b = [...c.querySelectorAll('.icon-text-block')].pop(); b.id = 'iL'; window.deselectAll(); b.scrollIntoView({ block: 'center' }); return b.querySelector('.itb-icon').innerHTML; });
  await f2(page);
  const b0 = await bytes(page);
  const p = await page.evaluate(() => { const r = document.getElementById('iL').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await page.mouse.click(p[0], p[1]); await f2(page);
  /* ★장면 고침(지디 261227 16 갈래 시험 장면): 고른 뒤 패널(Component 탭 Content · data-rid itb-lead-icon)이 다 그려질 때까지 — 안 기다리면 첫 press('Shape') 가 패널 그리기보다 앞섬(blk60 L2·Q3 · 같은 판 Q1·Q2 초) · 조건 기다림(고정 대기 0) */
  await page.locator('#itb-lead-shape-btn').waitFor({ state: 'attached' });
  return { errs, icon0, b0 };
}
const btn = (page, name) => page.evaluate((name) => { const b = [...document.querySelectorAll('#panel-right button, #panel-right [role="radio"]')].find((e) => e.getClientRects().length && e.textContent.trim().toLowerCase() === name.toLowerCase()); if (!b) return null; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, name);
async function press(page, name) {
  let at = await btn(page, name);
  for (const k of ['component', 'design']) { if (at) break; await rpTab(page, k); await f2(page); at = await btn(page, name); }
  if (!at) return false;
  await page.mouse.click(at[0], at[1]); await f2(page); return true;
}
const ds = (page) => page.evaluate(() => { const d = document.getElementById('iL').dataset; return { kind: d.leadKind ?? null, shape: d.leadShape ?? null, keys: Object.keys(d).filter((k) => k.startsWith('lead')), icon: document.querySelector('#iL .itb-icon')?.innerHTML ?? null }; });
test('L1 [빨] #234 머리표 Shape → 도형 · Star → 별 칸', async ({ page }) => {
  const { errs, icon0 } = await scene(page);
  const okS = await press(page, 'Shape');
  const s1 = await ds(page);
  expect({ chip: okS, kind: s1.kind, shapeOk: ['square', 'circle', 'triangle', 'star'].includes(s1.shape), drawn: s1.icon !== icon0 }, `#234 L1 «Shape»(${JSON.stringify({ ...s1, icon: undefined })})`).toEqual({ chip: true, kind: 'shape', shapeOk: true, drawn: true });
  const okStar = await press(page, 'Star');
  const s2 = await ds(page), starFields = await page.evaluate(() => [...document.querySelectorAll('#panel-right input')].filter((e) => e.getClientRects().length && /star/i.test(e.id)).length);
  expect({ chip: okStar, shape: s2.shape, starFields: starFields >= 2 }, `#234 L1 «Star»(${JSON.stringify({ ...s2, icon: undefined, starFields })})`).toEqual({ chip: true, shape: 'star', starFields: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('L2 [빨] #234 Shape 뒤 Icon = 처음 아이콘 그대로 · lead 키 0', async ({ page }) => {
  const { errs, icon0 } = await scene(page);
  const okS = await press(page, 'Shape'); const okI = await press(page, 'Icon');
  const s = await ds(page);
  expect({ chips: okS && okI, icon: s.icon === icon0, keys: s.keys }, `#234 L2(${JSON.stringify({ ...s, icon: undefined })})`).toEqual({ chips: true, icon: true, keys: [] });
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('LC [지킴] 키 없는 블럭 = 고르고 패널 열기만 = 바이트 무변', async ({ page }) => {
  const { errs, b0 } = await scene(page);
  for (const k of ['component', 'design']) { await rpTab(page, k); await f2(page); }
  expect(await bytes(page) === b0, 'LC 옛 바이트').toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
