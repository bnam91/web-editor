/* divider-pct-always.dom.spec.js — 10 DIVIDER 이어서(대성 261125 · 지디 채점 ◑): «너비 %»·«정렬» 칸을 가로 선이면 늘 보이게(hasPct 조건 걷음)
 *   키 없는 새 구분선 = 100%·가운데로 보임 · 100%·가운데면 키를 안 씀(손대지 않으면 저장 바이트·style 옛 그대로)
 *   px 너비 칸(dvd-width-row) = % 가 100 일 때만(FigCraft layout_panel.rs:218-223 — 폭 모드 Fixed/Fill 중 하나만 · % 100 = 채움 · px = 고정)
 *   P1 툴바 addDividerBlock 새 구분선 클릭 → #dvd-wpct-row·#dvd-align-group 있음 · 100 · 가운데 · px 칸 보임 · 키 0 · 블럭 바이트 무변
 *   P2 숫자 50 → dataset.lineWidthPct 50 · 선 = 줄 폭 50% · px 칸 숨음 · ⌘Z 한 칸 = 키 없음
 *   P3 50 → 100 으로 되돌리면 키 지움 · px 칸 다시 보임
 *   양성대조 = 고침 앞(3a3ff4310) → P1·P2·P3 빨강(칸 없음). */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');   // %너비 칸 = special:Line = Component 탭(f4 켬 · 78adffde0)

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1000 });
  const errs = await bootApp(page);
  const id = await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll?.(); window.selectSection?.(sec);
    window.addDividerBlock();   // 툴바 Divider 단추와 같은 입구(index.html:745)
    const b = [...document.querySelectorAll('#canvas .divider-block')].pop();
    window.deselectAll?.();
    return b.id;
  });
  const before = await page.evaluate((id) => { const b = document.getElementById(id); return { html: b.outerHTML.replace(/ ?\bselected\b/g, ''), style: b.querySelector('.dvd-line').getAttribute('style') }; }, id);
  await page.click(`#${id}`);
  await expect(page.locator('#dvd-weight-number'), '[전제] 구분선 패널').toHaveCount(1);
  return { errs, id, before };
}
const geo = (page, id) => page.evaluate((id) => {
  const b = document.getElementById(id), l = b.querySelector('.dvd-line');
  const br = b.getBoundingClientRect(), lr = l.getBoundingClientRect(), cs = getComputedStyle(b), k = br.width / b.offsetWidth;
  const full = (br.width - (parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight)) * k) / k;
  return { w: Math.round(lr.width / k), full: Math.round(full) };
}, id);
const pxShown = (page) => page.evaluate(() => getComputedStyle(document.getElementById('dvd-width-row')).display !== 'none');
const keys = (page, id) => page.evaluate((id) => { const d = document.getElementById(id).dataset; return [d.lineWidthPct ?? null, d.lineAlign ?? null]; }, id);
async function setPct(page, v) {
  await rpTab(page, 'component');
  await page.fill('#dvd-wpct-number', String(v));
  await page.dispatchEvent('#dvd-wpct-number', 'change');
}

test('P1 새 구분선 클릭 → %너비·정렬 칸 있음(100 · 가운데) · px 칸 보임 · 키 0 · 바이트 무변', async ({ page }) => {
  const { errs, id, before } = await scene(page);
  await expect(page.locator('#dvd-wpct-row')).toHaveCount(1);
  await expect(page.locator('#dvd-align-group')).toHaveCount(1);
  const o = await page.evaluate(() => ({
    v: document.getElementById('dvd-wpct-number').value,
    on: document.querySelector('#dvd-align-group .active')?.dataset.align ?? null,
  }));
  expect(o).toEqual({ v: '100', on: 'center' });
  expect(await pxShown(page), 'px 칸 = % 100 일 때 보임').toBe(true);
  expect(await keys(page, id)).toEqual([null, null]);
  const after = await page.evaluate((id) => { const b = document.getElementById(id); return { html: b.outerHTML.replace(/ ?\bselected\b/g, ''), style: b.querySelector('.dvd-line').getAttribute('style') }; }, id);
  expect(after).toEqual(before);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('P2 숫자 50 → 키 50 · 선 50% · px 칸 숨음 · ⌘Z 한 칸 = 키 없음', async ({ page }) => {
  const { errs, id } = await scene(page);
  await setPct(page, 50);
  await expect.poll(() => keys(page, id)).toEqual(['50', null]);
  const g = await geo(page, id);
  expect(Math.abs(g.w - Math.round(g.full * 0.5)) <= 1, JSON.stringify(g)).toBe(true);
  expect(await pxShown(page), '% < 100 이면 px 칸 숨음').toBe(false);
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.keyboard.press('Meta+z');
  await expect.poll(() => keys(page, id)).toEqual([null, null]);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('P3 50 → 100 되돌리면 키 지움 · px 칸 다시 보임', async ({ page }) => {
  const { errs, id } = await scene(page);
  await setPct(page, 50);
  await expect.poll(() => keys(page, id)).toEqual(['50', null]);
  await setPct(page, 100);
  await expect.poll(() => keys(page, id)).toEqual([null, null]);
  expect(await pxShown(page)).toBe(true);
  expect(errs, errs.join('\n')).toEqual([]);
});
