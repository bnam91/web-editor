/* group-179-panel-header-red — 시트 0.9.15 179 GROUP-PANEL-HEADER-SAYS-FRAME-01 빨 먼저(갈래 F 빌림 · intel-탑-b-ngopen · 탑-b 261217 · 바탕 train ab71ba258 · 앱 0)
 *   원문: 그룹을 고르면 오른 패널 머리 글이 «Frame ss_…»(Group 아님) · Figma = «Group» · 옛것(dev e204b5592 도 Frame)
 *   장면 = _group-figma-scene(자유 R › 그룹 G[data-group] · 저장→다시 열기 뒤) · 진짜 클릭 · 고정 대기 0
 *   R1 그룹 G 만 고름(진짜 클릭 · 진입 아님) = 패널 머리 이름 «Group»(Frame 아님)
 *   K1 [대조] 같은 꼴 일반 프레임(group:false) 고름 = 머리 «Frame» 그대로 */
const { test, expect } = require('@playwright/test');
const { scene, st, hitIn, enterR, raf } = require('./_group-figma-scene.js');
async function selectGroupOnly(page, s) {
  await enterR(page, s);
  const g = await st(page, s.G);
  const x = g.x + (g.r - g.x) * 0.06, y = g.y + (g.b - g.y) * 0.92;   // 자식이 없는 여백(장면 머리말)
  expect(await hitIn(page, x, y, s.G), '[전제] 여백 점이 G 소속').toBe(true);
  await page.mouse.click(x, y); await raf(page);
  await expect.poll(() => page.evaluate((id) => { const e = document.getElementById(id); return e.classList.contains('selected') && !e.querySelector('.selected') && !e.classList.contains('frame-entered'); }, s.G), '[전제] G 만 골라짐 · 진입 아님').toBe(true);
}
const head = (page) => page.evaluate(() => (document.querySelector('#panel-right .prop-block-label .prop-block-name')?.textContent || '').trim());

for (const [id, group, want, note] of [['R1', true, 'Group', '빨 기대'], ['K1', false, 'Frame', '대조']]) {
  test(`${id} ${group ? '그룹' : '일반 프레임'} G 고름 = 패널 머리 «${want}» (${note})`, async ({ page }) => {
    const s = await scene(page, { group });
    await selectGroupOnly(page, s);
    await expect.poll(() => head(page), '[전제] 패널 머리 그려짐').not.toBe('');
    const h = await head(page);
    expect(h, `${id} 패널 머리 = «${h}»`).toBe(want);
    expect(s.errs, s.errs.join(' | ')).toEqual([]);
  });
}
