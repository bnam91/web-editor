/* rp-301-drag-no-text-select-f5.dom.spec.js — #301 T5-15628-15 빨(범위 막음 · f3 파킹 → f5 · train babf8fe2c 위 · 앱 0 · 고칠 손 typo)
 *   원문: tb_… 직접 드래그해 아래 섹션으로 가져가면 지나간 자리 블럭들이 선택됨(의도치 않은 선택 · 해제도 잘 안 됨)
 *   실앱 재현 2/2(미카사 CDP · babf8fe2c · tb_44q60_yluckxd → sec_44q60_9v9yoy6): 블럭 .selected 는 0 · ★브라우저 글 선택(getSelection)이 끄는 중 8→18→6→39자로 자라 글 블럭 넷 걸침 · 놓은 뒤도 남음(파란 칠)
 *   몸짓 = 줌 100 · dpr 2 · 1440×900 · 누름 → 4px → 4 토막 × 6 이벤트(토막 사이 쉼 = rAF 8 번 ≈ 120ms · 고정 대기 0) → 놓기
 *   장면 = f3 탐 spec(tp-f3b drag-cross-section-no-pass-select-301-f3 · 미커밋) 꼴: 섹션 1 글 T1·T2·T3 · 섹션 2 글 T4 · 고르지 않은 T1 을 끌어 T2·T3 지나 섹션 2 로
 *   ★끄는 중 토막마다 · 놓은 뒤 window.getSelection().toString() = '' · [지킴] 글 편집 안(더블클릭) 드래그 = 글 선택 생김(그대로) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
test.use({ deviceScaleFactor: 2, viewport: { width: 1440, height: 900 } });
const raf = (p, n = 2) => p.evaluate((n) => new Promise((r) => { let k = 0; const t = () => (++k >= n ? r() : requestAnimationFrame(t)); requestAnimationFrame(t); }), n);
async function scene(page) {
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const s1 = await window.addSection(); const s2 = await window.addSection();
    const add = (sec, txt) => { window.deselectAll(); window._activeFrame = null; window.selectSection(sec); const before = new Set(c.querySelectorAll('.text-block')); window.addTextBlock('body', { content: txt }); const t = [...c.querySelectorAll('.text-block')].find((e) => !before.has(e)); return t.id; };
    const out = { T1: add(s1, '하나 끌 글 하나 끌 글'), T2: add(s1, '둘 지나감 둘 지나감'), T3: add(s1, '셋 지나감 셋 지나감'), T4: add(s2, '넷 아래 섹션 넷') };
    window.deselectAll(); window._activeFrame = null; window.applyZoom?.(100); getSelection().removeAllRanges();
    document.getElementById(out.T1).scrollIntoView({ block: 'start' });
    return out;
  });
  await raf(page);
  return { errs, ids };
}
const box = (page, id) => page.evaluate((id) => { const r = document.getElementById(id).getBoundingClientRect(); return { x: r.left + Math.min(r.width / 2, 40), y: r.top + r.height / 2, b: r.bottom }; }, id);
const selText = (page) => page.evaluate(() => (window.getSelection()?.toString() || '').length);

test('#301 ★고르지 않은 글 끌어 아래 섹션 = 끄는 중·놓은 뒤 브라우저 글 선택 0자', async ({ page }) => {
  const { errs, ids } = await scene(page);
  expect(await selText(page), '[전제] 끌기 전 글 선택 0').toBe(0);
  const a = await box(page, ids.T1), t4 = await box(page, ids.T4);
  const ty = Math.min(t4.b + 6, 880), grow = [];
  await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move(a.x, a.y + 4);
  for (let seg = 1; seg <= 4; seg++) {
    for (let k = 1; k <= 6; k++) { const f = ((seg - 1) * 6 + k) / 24; await page.mouse.move(a.x, a.y + 4 + (ty - a.y - 4) * f); }
    await raf(page, 8); grow.push(await selText(page));
  }
  await page.mouse.up(); await raf(page);
  const after = await selText(page);
  expect.soft(grow, `★끄는 중 토막마다 글 선택 0자(실앱 8→18→6→39) ${JSON.stringify(grow)}`).toEqual([0, 0, 0, 0]);
  expect.soft(after, '★놓은 뒤 글 선택 0자').toBe(0);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});
test('#301 [지킴] 글 편집 안(더블클릭) 드래그 = 글 선택 생김(그대로)', async ({ page }) => {
  const { errs, ids } = await scene(page);
  const c = page.locator(`#${ids.T1} [class^="tb-"]`); const b = await c.boundingBox();
  await page.mouse.dblclick(b.x + b.width / 2, b.y + b.height / 2);
  await expect.poll(() => page.evaluate((i) => { const e = document.activeElement; return !!e && e.isContentEditable && !!e.closest('#' + i); }, ids.T1), { message: '[전제] 글 편집 들어감' }).toBe(true);
  await page.mouse.move(b.x + 4, b.y + b.height / 2); await page.mouse.down(); await page.mouse.move(b.x + b.width - 4, b.y + b.height / 2, { steps: 8 }); await page.mouse.up(); await raf(page);
  expect(await selText(page), '[지킴] 편집 안 드래그 = 글 선택 > 0').toBeGreaterThan(0);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});
