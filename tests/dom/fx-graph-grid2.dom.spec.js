/* fx-graph-grid2 — 224 ◑(미카사 18판 A · 탑 261127): 그래프·그리드 패널에 Effects 절이 안 뜸
 *   까닭 = 붙일 효과가 없을 때 sec('effects', '') (몸·머리 둘 다 빔) → 틀(_panel-frame buildPanelHTML)이 빈 절을 버림
 *     그래프 = 원(pie) 말고는 몸 '' · 그리드 = 블럭 배경 끔 + 원 그림 줄 아님이면 _fx null → sec('effects', '')
 *   기대 = 두 패널 늘 Effects 절이 보이고, 붙일 효과가 없으면 머리 «효과 추가…» 가 비활성(disabled · 까닭 title)
 * 양성대조: prop-graph.js·prop-grid.js 의 빈 Effects 절을 옛 sec('effects', '') 로 되돌리면 E1·E2 빨강. */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function scene(page, add) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (add) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll?.(); window.selectSection?.(sec);
    await (0, eval)(add);
  }, add);
  return errs;
}
const fxSec = (page) => page.evaluate(() => {
  const s = document.querySelector('#panel-right .prop-section[data-sec="effects"]');
  const add = s?.querySelector('button[id$="-fx-add-btn"]');   // ★기대 바뀜(332 · 탑 261201): 비활성 «효과 추가…» select → 막힌 ＋ 단추(같은 뜻 · 까닭 title)
  return s && { add: !!add, disabled: !!add?.disabled, why: !!add?.title };
});

test('E1 그래프(막대) 패널 — Effects 절 보임 · 붙일 효과 없음 = «효과 추가…» 비활성', async ({ page }) => {
  const errs = await scene(page, "window.addGraphBlock(); window.showGraphProperties([...document.querySelectorAll('#canvas .graph-block')].pop())");
  await expect(page.locator('#panel-right .prop-section[data-sec="effects"]'), '★Effects 절 보임').toBeVisible();
  expect(await fxSec(page)).toEqual({ add: true, disabled: true, why: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('E2 그리드 패널(블럭 배경 끔) — Effects 절 보임 · 붙일 효과 없음 = «효과 추가…» 비활성', async ({ page }) => {
  const errs = await scene(page, "window.addGridBlock(); window.showGridProperties([...document.querySelectorAll('#canvas .grid-block')].pop())");
  await expect(page.locator('#panel-right .prop-section[data-sec="effects"]'), '★Effects 절 보임').toBeVisible();
  expect(await fxSec(page)).toEqual({ add: true, disabled: true, why: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});
