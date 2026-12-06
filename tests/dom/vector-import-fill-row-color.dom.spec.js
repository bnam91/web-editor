/* vector-import-fill-row-color — VECTOR-IMPORT-FILL-ROW-SHOWS-BLACK-01 (미카사 112 · 열차 9c17a2c68 실앱)
 *   증상: 한 색(검정 아님) 가져온 SVG 의 Fill 줄(#vb-hex)이 000000 — 그림은 빨강. 단색 줄 값이 data-color(없으면 #000000)라 SVG 칠을 못 읽었다.
 *   (그 줄로 색 바꾸기는 됐다 — setVectorColor 가 한 색을 검정으로 굽고 data-color 를 쓴다 · vector-mono-color-walk M2)
 * 칸
 *   F1 빨강 단색 아이콘(fill·stroke · 대소문자 섞음) → Fill 줄 = FF0000
 *   F2 [그대로] 검정 SVG → Fill 줄 = 000000
 *   F3 빨강 → 파랑 고른 뒤 다시 고르기 → Fill 줄 = 0000FF(굽은 뒤 = data-color 길과 같은 값)
 * ⛔고정 대기 0. */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');

const NS = 'xmlns="http://www.w3.org/2000/svg"';
const RED = `<svg ${NS} viewBox="0 0 20 10" width="80" height="40"><path d="M0 0h10v10H0z" fill="#ff0000"/><rect x="10" width="10" height="10" fill="none" stroke="#FF0000" stroke-width="2"/></svg>`;
const BLACK = `<svg ${NS} viewBox="0 0 20 10" width="80" height="40"><path d="M0 0h10v10H0z"/><rect x="10" width="10" height="10" fill="#000"/></svg>`;

async function scene(page, svg) {
  await page.setViewportSize({ width: 1600, height: 1000 });
  const errs = await bootApp(page);
  await page.evaluate(async (svg) => {
    document.querySelectorAll('#canvas .section-block').forEach((s) => s.remove());
    await window.addSection();
    const b = window.addVectorFromSvgText(svg, 'T');
    b.id = 'vbT';
    window.deselectAll?.();
    b.scrollIntoView({ block: 'center', inline: 'center' });
  }, svg);
  await select(page);
  return errs;
}
async function select(page) {
  const r = await waitStableRect(page, '#vbT');
  await page.mouse.click(r.cx, r.cy);
  await page.waitForSelector('#vb-hex', { timeout: 5000 });   // [전제] 한 색 = 단색 Fill 줄
}
const shown = (page) => page.locator('#vb-hex').inputValue().then((v) => v.replace('#', '').toUpperCase());

test('F1 빨강 단색 가져온 SVG → Fill 줄 = FF0000', async ({ page }) => {
  const errs = await scene(page, RED);
  expect(await page.evaluate(() => !document.getElementById('vbT').dataset.penNodes), '[전제] 펜 아님(가져온 SVG 그대로)').toBe(true);
  expect(await shown(page), '★Fill 줄 = 그림 색').toBe('FF0000');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('F2 [그대로] 검정 SVG → Fill 줄 = 000000', async ({ page }) => {
  const errs = await scene(page, BLACK);
  expect(await shown(page)).toBe('000000');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('F3 빨강 → 파랑 고른 뒤 다시 고르기 → Fill 줄 = 0000FF', async ({ page }) => {
  const errs = await scene(page, RED);
  await page.locator('#vb-hex').fill('0000FF');
  await page.locator('#vb-hex').press('Tab');
  await expect.poll(() => page.evaluate(() => document.getElementById('vbT').dataset.color.toLowerCase()), '[전제] 파랑 들어감').toBe('#0000ff');
  await page.evaluate(() => { document.activeElement?.blur?.(); window.deselectAll(); });
  await select(page);
  await expect.poll(() => shown(page), '★다시 연 Fill 줄 = 파랑').toBe('0000FF');
  expect(errs, errs.join(' | ')).toEqual([]);
});
