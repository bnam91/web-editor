/* rp-352-selection-stuck-f4 — #352 «간혹 파란 선택 영역 · 캔버스 눌러도 안 풀림»(현빈 제보 v0.9.14-dev · 지디 빨 셋 · 근거 대성 SEL352-CODE-261216.md · 앱 0 · 바탕 train b17a9e3dd · 고칠 손 s0fill)
 *   A [빨] 오른 패널 글(첫 보이는 글 · 탐침 ⑨ «Total height»)에서 진짜 끌어 캔버스 글 쪽 → 문서 글자 선택 섬 → 캔버스 빈 바닥 진짜 누름 → getSelection().isCollapsed = true(탐침 SEL352-probe-f4 ⑨ = 10자 안 접힘 · mousedown prevented canvas-wrap)
 *        (대성: 빈 바닥 mousedown 이 마퀴 시작하며 scratch-pad.js:1757 preventDefault · 앱 removeAllRanges 0)
 *   B [빨] .text-block.editing 표지만 남고 포커스 = body(편집 끝난 꼴 · 차림) → ⌘A → 문서 전체 선택 안 생김(패널까지 닿는 선택 0)
 *        (대성: editor.js:3319 «.text-block.editing 있으면 return» 이 preventDefault 앞)
 *   C [지킴 · 헤드리스 재현 0] 캔버스 빈 바닥에서 마퀴 끌다 창 밖에서 놓음 → 다음 빈 곳 누름 → 보이는 .scratch-marquee 0(탐침 ⑫⑬ 남는 상자 0)
 *        (대성: 마퀴 치움 = document mouseup 하나 :1891~1896 · 창 밖 놓기·blur 치움 0)
 *   셋 다 [전제] 로 차림이 선 것 확인 · 지금 앱 = A·B 빨(양성대조 · 지디 사본) · C 초 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const f2 = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const DRAG_STEPS = 8;
async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1000 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); sec.id = 'sS'; window.deselectAll(); window.selectSection(sec);
    const b = new Set(document.querySelectorAll('#canvas .text-block')); window.addTextBlock('h2', { content: '메인컷 상단 글자' }); [...document.querySelectorAll('#canvas .text-block')].find((e) => !b.has(e)).id = 'sT';
    window.deselectAll(); document.getElementById('sT').scrollIntoView({ block: 'center' }); });
  await f2(page); await page.mouse.move(2, 2); await f2(page);
  return errs;
}
const emptyPt = (page) => page.evaluate(() => { const s = document.getElementById('sS').getBoundingClientRect(); return [Math.max(10, s.left - 40), s.top + 60]; });
const sel = (page) => page.evaluate(() => { const s = window.getSelection(), P = document.getElementById('panel-right'); return { rc: s.rangeCount, collapsed: s.isCollapsed, len: s.toString().length, reachPanel: !!(P && s.rangeCount && s.containsNode(P, true)), reachCanvas: !!(s.rangeCount && s.containsNode(document.getElementById('sT'), true)) }; });
const marquee = (page) => page.evaluate(() => [...document.querySelectorAll('.scratch-marquee')].filter((e) => e.getClientRects().length && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden').length);

test('A [빨] #352 오른 패널 글에서 진짜 끌어 캔버스 쪽 = 문서 선택 → 캔버스 빈 바닥 누름 = 선택 접힘', async ({ page }) => {
  const errs = await scene(page);
  const p = await page.evaluate(() => { const el = [...document.querySelectorAll('#panel-right *')].find((e) => e.childNodes.length === 1 && e.firstChild.nodeType === 3 && e.textContent.trim().length > 3 && e.getClientRects().length); if (!el) return null; const r = el.getBoundingClientRect(); return [r.left + 2, r.top + r.height / 2, el.textContent.trim().slice(0, 20)]; });
  expect(p, '[전제] 오른 패널 보이는 글 있음').not.toBeNull();
  const q = await page.evaluate(() => { const r = (document.querySelector('#sT [class^="tb-"]') || document.getElementById('sT')).getBoundingClientRect(); return [r.left + Math.min(40, r.width / 3), r.top + r.height / 2]; });
  await page.mouse.move(p[0], p[1]); await page.mouse.down();
  for (let i = 1; i <= DRAG_STEPS + 2; i++) await page.mouse.move(p[0] + ((q[0] - p[0]) * i) / (DRAG_STEPS + 2), p[1] + ((q[1] - p[1]) * i) / (DRAG_STEPS + 2));
  await page.mouse.up(); await f2(page);
  const s0 = await sel(page);
  expect({ collapsed: s0.collapsed, reachPanel: s0.reachPanel }, `[전제] 패널 글(${p[2]})에서 끌기 = 문서 선택 섬(${JSON.stringify(s0)})`).toEqual({ collapsed: false, reachPanel: true });
  const e = await emptyPt(page); await page.mouse.click(e[0], e[1]); await f2(page);
  const s1 = await sel(page);
  expect(s1.collapsed || s1.rc === 0, `#352 A 빈 바닥 누른 뒤 선택 접힘(지금 ${JSON.stringify(s1)})`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('B [빨] #352 편집 표지만 남고 포커스 밖 → ⌘A = 패널까지 닿는 문서 선택 0', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => { const t = document.getElementById('sT'); t.classList.add('editing'); document.activeElement?.blur?.(); window.getSelection().removeAllRanges(); });   // 차림: 편집 끝난 꼴(표지 남음 · 포커스 body)
  const pre = await page.evaluate(() => ({ mark: document.querySelectorAll('#canvas .text-block.editing').length, active: document.activeElement === document.body }));
  expect(pre, '[전제] 편집 표지 1 · 포커스 body').toEqual({ mark: 1, active: true });
  await page.keyboard.press('Meta+a'); await f2(page);
  const s1 = await sel(page);
  expect(s1.reachPanel, `#352 B ⌘A 뒤 패널까지 닿는 문서 선택(지금 ${JSON.stringify(s1)})`).toBe(false);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('C [지킴 · 헤드리스 재현 0] #352 빈 바닥 마퀴 끌다 창 밖에서 놓음 → 다음 빈 곳 누름 = 마퀴 상자 0', async ({ page }) => {
  const errs = await scene(page);
  const e = await emptyPt(page); const vw = page.viewportSize().width;
  await page.mouse.move(e[0], e[1]); await page.mouse.down();
  for (let i = 1; i <= DRAG_STEPS / 2; i++) await page.mouse.move(e[0] + (60 * i) / (DRAG_STEPS / 2), e[1] + (60 * i) / (DRAG_STEPS / 2));
  await f2(page); const during = await marquee(page);
  expect(during >= 1, `[전제] 빈 바닥 끌기 = 마퀴 상자 섬(${during})`).toBe(true);
  for (let i = 1; i <= DRAG_STEPS; i++) await page.mouse.move(e[0] + 60 + ((vw + 80 - e[0] - 60) * i) / DRAG_STEPS, e[1] + 60);
  await page.mouse.up(); await f2(page);   /* 창 밖 놓기 = 문서 mouseup 안 옴 꼴 */
  await page.mouse.click(e[0], e[1] + 120); await f2(page);
  expect(await marquee(page), '#352 C 창 밖 놓기 뒤 다음 누름 = 보이는 .scratch-marquee 0').toBe(0);
  expect(errs, errs.join(' | ')).toEqual([]);
});
