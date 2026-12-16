/* rp-265-copy-text-color-f5.dom.spec.js — #265 T3-15590-02 재현 → 빨(f5 시험 손 · train a51ef67ad 위 · 앱 0 · 탑 261216)
 *   원문(WAIT-T): 「우측패널에서 글 색 안 바뀜(tb_44q60_6r2pp4d)」 · 탑: 원문 블럭 = 사본의 사본
 *   ★글 블럭 ⌘D → 그 사본 ⌘D(사본의 사본) → 그 블럭만 고르고 우측 글 색 hex = 글 색이 바뀜 · 원본·첫 사본은 그대로
 *   [대조] 원본 블럭에 같은 손 = 바뀜(색 길이 산다) · 진짜 마우스·키(⌘D · hex 칸 타이핑)
 *   글 종류 = body·h2·label */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const SEC = '<div class="section-block" id="sA" data-section="1" data-name="sA"><div class="section-hitzone"></div><div class="section-inner" id="inA"></div></div>';

async function setup(page, type) {
  await page.setViewportSize({ width: 1600, height: 1000 });
  const errs = await bootApp(page);
  const id = await page.evaluate(([html, type]) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    c.insertAdjacentHTML('beforeend', html); window.rebindAll?.(); window.deselectAll?.(); window.applyZoom?.(100);
    document.getElementById('sA').classList.add('selected');
    const before = new Set([...document.querySelectorAll('#canvas .text-block')]);
    window.addTextBlock(type, { content: 'AAA BBB CCC' });
    return [...document.querySelectorAll('#canvas .text-block')].find((e) => !before.has(e))?.id || null;
  }, [SEC, type]);
  await page.waitForTimeout(250);
  return { errs, id };
}
const ids = (page) => page.evaluate(() => [...document.querySelectorAll('#canvas .text-block')].map((e) => e.id));
async function clickBlock(page, id) {
  await page.locator('#' + id).scrollIntoViewIfNeeded();
  const b = await page.locator('#' + id).boundingBox();
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(250);
  expect(await page.evaluate((i) => document.getElementById(i).classList.contains('selected'), id), `[전제] ${id} 골라짐`).toBe(true);
}
async function dup(page, id) {
  await clickBlock(page, id);
  const pre = await ids(page);
  await page.keyboard.press('Meta+d'); await page.waitForTimeout(300);
  const nu = (await ids(page)).filter((x) => !pre.includes(x));
  expect(nu.length, `[전제] ⌘D 가 ${id} 사본 하나`).toBe(1);
  return nu[0];
}
const colorOf = (page, id) => page.evaluate((i) => getComputedStyle(document.getElementById(i).querySelector('[class^="tb-"]')).color, id);
async function hex(page, v) {
  const f = page.locator('#panel-right #txt-color-hex'); await f.scrollIntoViewIfNeeded();
  const b = await f.boundingBox(); await page.mouse.click(b.x + Math.min(12, b.width / 3), b.y + b.height / 2); await page.waitForTimeout(120);
  await page.keyboard.press('ControlOrMeta+a'); await page.keyboard.type(v); await page.keyboard.press('Enter'); await page.waitForTimeout(250);
}

for (const type of ['body', 'h2', 'label']) {
  test(`#265 ${type} 사본의 사본 = 우측 글 색 바뀜 · [대조] 원본도 바뀜`, async ({ page }) => {
    const { errs, id } = await setup(page, type);
    expect(id, '[전제] 글 블럭 생김').not.toBeNull();
    const c1 = await dup(page, id);
    const c2 = await dup(page, c1);
    const before = { o: await colorOf(page, id), c1: await colorOf(page, c1), c2: await colorOf(page, c2) };
    await clickBlock(page, c2);
    await hex(page, 'CC2929');
    const after = { o: await colorOf(page, id), c1: await colorOf(page, c1), c2: await colorOf(page, c2) };
    expect.soft(after.c2, `★${type} 사본의 사본 글 색 = rgb(204, 41, 41) ${JSON.stringify({ before, after })}`).toBe('rgb(204, 41, 41)');
    expect.soft([after.o, after.c1], `[지킴] 원본·첫 사본 그대로`).toEqual([before.o, before.c1]);
    /* [대조] 원본에 같은 손 */
    await clickBlock(page, id);
    await hex(page, '2929CC');
    expect(await colorOf(page, id), `[대조] ${type} 원본 글 색 바뀜(색 길 산다)`).toBe('rgb(41, 41, 204)');
    expect.soft(errs, errs.join(' | ')).toEqual([]);
  });
}
