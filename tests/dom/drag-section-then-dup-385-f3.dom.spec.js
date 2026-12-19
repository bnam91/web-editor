/* drag-section-then-dup-385-f3 — #385(막음 · 탑 261219 · 빨 손 f3 · 고칠 손 typo · 앱 0 · 바탕 train c47151f74 · 근거 미카사 mikasa/QA-v301-side README · 지디 #301 곁)
 *   원문(실앱): 글 블럭 클릭 고름 → 아래 섹션으로 끌어 놓음 → 놓은 뒤 고름 = [옛 섹션, 그 블럭] → ⌘D = 복제본이 «옛 섹션»에(옛 4→6 · 새 그대로) · Delete = 옮긴 블럭만(영향 0)
 *   장면: 섹션 1 = 글 T1·T2 · 섹션 2 = 글 T3 · T1 진짜 클릭 고름 → 진짜 마우스로 섹션 2 안(T3 아래)까지 끌어 놓음 · 키 = CDP 합성(page.keyboard · 진짜 ⌘D 0)
 *   D1 [빨] 놓은 뒤 ⌘D = 새 글 블럭이 섹션 2 안 · 고름에 섹션 1 없음
 *   K1 [지킴] 놓은 뒤 Delete = T1 만 사라짐 · 섹션 1(T2) 그대로 · 섹션 수 그대로
 *   [전제] 놓은 뒤 T1 = 섹션 2 안(하네스 끌기 산 것) · 고정 대기 0(rAF)
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const s1 = await window.addSection(); const s2 = await window.addSection();
    const add = (sec, txt) => { window.deselectAll(); window._activeFrame = null; window.selectSection(sec); const before = new Set(c.querySelectorAll('.text-block')); window.addTextBlock('body'); const t = [...c.querySelectorAll('.text-block')].find((e) => !before.has(e)); (t.querySelector('[contenteditable]') || t).textContent = txt; return t.id; };
    const out = { s1: s1.id, s2: s2.id, T1: add(s1, '하나 옮길 글'), T2: add(s1, '둘 남는 글'), T3: add(s2, '셋 아래 섹션') };
    window.rebindAll?.({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window.applyZoom?.(50);
    document.getElementById(out.T1).scrollIntoView({ block: 'start' });
    return out;
  });
  await f2(page); await f2(page);
  const pt = (id) => page.evaluate((id) => { const r = document.getElementById(id).getBoundingClientRect(); return { x: r.left + Math.min(r.width / 2, 40), y: r.top + r.height / 2, b: r.bottom }; }, id);
  const a = await pt(ids.T1);
  await page.mouse.click(a.x, a.y); await f2(page);
  const t3 = await pt(ids.T3), ty = t3.b + 6;
  await page.mouse.move(a.x, a.y); await page.mouse.down();
  for (let i = 1; i <= 24; i++) await page.mouse.move(a.x, a.y + ((ty - a.y) * i) / 24);
  await page.mouse.up(); await f2(page); await f2(page);
  const moved = await page.evaluate((ids) => document.getElementById(ids.T1)?.closest('.section-block')?.id === ids.s2, ids);
  expect(moved, '[전제] 놓은 뒤 T1 = 섹션 2 안(하네스 끌기)').toBe(true);
  return { errs, ids };
}
const state = (page, ids) => page.evaluate((ids) => ({ sections: document.querySelectorAll('#canvas .section-block').length,
  s1Texts: document.getElementById(ids.s1)?.querySelectorAll('.text-block').length ?? null, s2Texts: document.getElementById(ids.s2)?.querySelectorAll('.text-block').length ?? null,
  s1Sel: !!document.getElementById(ids.s1)?.classList.contains('selected'), t1: !!document.getElementById(ids.T1) }), ids);
test('D1 [빨] #385 다른 섹션에 놓은 직후 ⌘D = 복제본 놓은 섹션에 · 고름에 옛 섹션 없음', async ({ page }) => {
  const { errs, ids } = await scene(page);
  const s0 = await state(page, ids);
  await page.keyboard.press('Meta+d'); await f2(page); await f2(page);
  const s1 = await state(page, ids);
  expect({ s2Plus: s1.s2Texts - s0.s2Texts, s1Same: s1.s1Texts === s0.s1Texts, s1Sel: s1.s1Sel }, `#385 D1 ⌘D 뒤(앞 ${JSON.stringify(s0)} → ${JSON.stringify(s1)})`).toEqual({ s2Plus: 1, s1Same: true, s1Sel: false });
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('K1 [지킴] 놓은 직후 Delete = 옮긴 블럭만', async ({ page }) => {
  const { errs, ids } = await scene(page);
  const s0 = await state(page, ids);
  await page.keyboard.press('Delete'); await f2(page); await f2(page);
  const s1 = await state(page, ids);
  expect({ t1: s1.t1, s1Same: s1.s1Texts === s0.s1Texts, sections: s1.sections === s0.sections }, `K1 Delete 뒤(${JSON.stringify(s0)} → ${JSON.stringify(s1)})`).toEqual({ t1: false, s1Same: true, sections: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});
