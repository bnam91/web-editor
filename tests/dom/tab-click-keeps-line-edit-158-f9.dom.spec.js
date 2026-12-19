/* tab-click-keeps-line-edit-158-f9 — #158 TAB-CLICK-CLOSES-LINE-EDIT(범위 0.9.15_우측패널 · 현빈 261219 넣음 · 빨 손 f9 · 고칠 손 f6 · 바탕 train 282b1a50f · 원문 대성 ORIG-0915-20-158-206.md 4b1300f7)
 *   원문(탑 261210 pos DOM ⑥ 6차): 월계관 줄 편집 중 Component 탭을 누르면 줄 편집 커서가 닫힘(ed true→false) → 저장 선택이 <br> 꼴 · 탭 바꿈이 글 편집을 안 닫게
 *   장면: 월계관 넣음 → Design 탭인 채 첫 줄 더블클릭 = 줄 편집 · 끝 2글자(기본 «1위») 고름 → 패널 탭 «진짜» 마우스 클릭(page.mouse = CDP 진짜 입력)
 *   T1 [빨] Design → Component 탭 클릭 뒤 = 줄 편집 그대로(블럭 .editing · 줄 contenteditable true · 고른 글자 그대로)
 *   T2 [빨] 되돌아 Component → Design 탭 클릭 뒤도 그대로
 *   TC [지킴] 캔버스 빈 곳 클릭 = 줄 편집 닫힘(탭 밖 누름은 지금처럼 닫음)
 *   고정 대기 0(rAF) · 앱 손 0 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
const raf2 = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const SEC = '<div class="section-block" data-section="1" id="sR"><div class="section-hitzone"></div><div class="section-inner"><div class="gap-block" data-type="gap" style="height:40px"></div></div></div>';
const tabSel = (k) => `#panel-right .prop-panel-tabs [data-rp-tab="${k}"]`;
async function clickTab(page, k) {
  const t = page.locator(tabSel(k));
  await expect(t, `[전제] ${k} 탭 있음·살아 있음`).toBeEnabled();
  const b = await t.boundingBox();
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
  await raf2(page);
  await expect(t, `[전제] ${k} 탭 눌림`).toHaveAttribute('aria-selected', 'true');
}
async function scene(page) {
  await page.setViewportSize({ width: 1700, height: 1200 });
  const errs = await bootApp(page);
  const id = await page.evaluate((sec) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', sec); window.rebindAll?.(); window.applyZoom?.(100);
    const s = document.getElementById('sR'); window.deselectAll?.(); window.selectSection(s);
    window.addLaurelBlock({});
    const b = [...s.querySelectorAll('.laurel-block')].pop(); b.scrollIntoView({ block: 'center' }); return b.id;
  }, SEC);
  expect(id, '[전제] 월계관 들어감').toBeTruthy();
  const sel = `#${id} .ln-row[data-ln-m="0"][data-ln="0"] > .grd-line`;
  const r = await waitStableRect(page, sel);
  await page.mouse.click(r.cx, r.cy); await raf2(page);              // 고름(패널 뜸)
  if ((await page.locator(tabSel('design')).getAttribute('aria-selected')) !== 'true') await clickTab(page, 'design');
  const r2 = await waitStableRect(page, sel);
  await page.mouse.dblclick(r2.cx, r2.cy);
  await page.waitForFunction((s) => document.querySelector(s)?.getAttribute('contenteditable') === 'true', sel);
  await page.keyboard.press('End'); for (let i = 0; i < 2; i++) await page.keyboard.press('Shift+ArrowLeft');   // 기본 줄 «1위» = 두 글자
  const picked = await page.evaluate(() => getSelection().toString());
  expect(picked.length, `[전제] 끝 2글자 고름(${picked})`).toBe(2);
  return { errs, id, sel, picked };
}
const st = (page, id, sel) => page.evaluate(([i, s]) => ({ editing: document.getElementById(i).classList.contains('editing'), ce: document.querySelector(s)?.getAttribute('contenteditable') === 'true',
  saved: (window.__textSelection?.getSavedTextSelection?.()?.range?.toString() ?? getSelection().toString()).replace(/\n/g, '') }), [id, sel]);

test('T1·T2 [빨] #158 줄 편집 중 패널 탭 클릭(Design→Component→Design) = 줄 편집 안 닫힘 · 고른 글자 그대로', async ({ page }) => {
  const { errs, id, sel, picked } = await scene(page);
  await clickTab(page, 'component');
  expect(await st(page, id, sel), '#158 T1 Component 탭 클릭 뒤').toEqual({ editing: true, ce: true, saved: picked });
  await clickTab(page, 'design');
  expect(await st(page, id, sel), '#158 T2 Design 탭 클릭 뒤').toEqual({ editing: true, ce: true, saved: picked });
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('TC [지킴] 줄 편집 중 캔버스 빈 곳 클릭 = 편집 닫힘', async ({ page }) => {
  const { errs, id, sel } = await scene(page);
  const p = await page.evaluate(() => { const r = document.getElementById('canvas-wrap').getBoundingClientRect(); return { x: r.left + 20, y: r.bottom - 20 }; });
  await page.mouse.click(p.x, p.y); await raf2(page);
  expect((await st(page, id, sel)).editing, 'TC 빈 곳 클릭 = 닫힘').toBe(false);
  expect(errs, errs.join(' | ')).toEqual([]);
});
