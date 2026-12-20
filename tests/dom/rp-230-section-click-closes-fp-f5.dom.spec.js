/* rp-230-section-click-closes-fp-f5.dom.spec.js — 우측패널 RP-TOP15 #230(T2-15510-02) 빨 먼저 · 시험 손 f5 ≠ 고칠 손 f3 · 앱 0 · ng df1ab98df 위
 *   하단 플로팅 드롭다운(.fp-dropdown.open)이 열린 채 섹션 빈 자리를 누르면 → 닫힘(바깥 클릭과 같게)
 *   짐작 뿌리 = 섹션 click 이 stopPropagation(block-factory.js:1620 · editor.js:2154·5175) → document click 의 closeFpMenus(editor.js:5573) 못 받음
 *   [지킴] 그 클릭으로 섹션은 그대로 골라짐(.section-block.selected) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const DD = '#fp-text-dropdown';
const openDD = async (page) => {
  await page.locator(`${DD} .fp-dropdown-trigger`).click();
  await expect(page.locator(`${DD}.open`), '[전제] 하단 플로팅 텍스트 드롭다운 열림').toHaveCount(1);
};

test('#230 섹션 빈 자리 클릭 = 하단 플로팅 드롭다운 닫힘 · 섹션 골라짐', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  const sid = await page.evaluate(() => { window.deselectAll(); window.addSection(); const s = [...document.querySelectorAll('#canvas .section-block')].pop(); s.scrollIntoView({ block: 'center' }); window.deselectAll(); return s.id; });
  expect(sid, '[전제] 섹션 생김').toBeTruthy();
  /* 대조(양성): 바깥(문서) 클릭이면 닫힘 = 닫기 길 살아 있음 */
  await openDD(page);
  await page.evaluate(() => document.body.click());
  await expect(page.locator('.fp-dropdown.open'), '[전제] 문서 클릭이면 닫힘(닫기 길 살아 있음)').toHaveCount(0);
  /* 섹션 몸통 빈 점 = elementFromPoint 가 그 섹션 자신 또는 그 .section-inner 자신(좌우 패딩 띠 · 블럭·gap 위 아님) — 새 섹션 안은 gap·글 블럭으로 참 */
  const pt = await page.evaluate((id) => {
    const s = document.getElementById(id), r = s.getBoundingClientRect(), seen = {};
    for (let fy = 0.3; fy < 0.95; fy += 0.05) for (let fx = 0.005; fx < 0.995; fx += 0.005) {
      const x = r.left + r.width * fx, y = r.top + r.height * fy, e = document.elementFromPoint(x, y);
      const k = e ? `${e.tagName}.${[...e.classList].join('.')}` : 'null'; seen[k] = (seen[k] || 0) + 1;
      if (e && (e === s || (e.classList.contains('section-inner') && e.parentElement === s))) return { x, y, hit: k };
    }
    return { miss: seen, rect: [r.left, r.top, r.width, r.height].map(Math.round) };
  }, sid);
  console.log('SEC-PT', JSON.stringify(pt));
  expect(pt.hit, '[전제] 섹션 몸통 빈 점 있음').toBeTruthy();
  await openDD(page);
  await page.mouse.click(pt.x, pt.y);
  await expect.soft(page.locator('.fp-dropdown.open'), '★섹션 클릭 = 하단 플로팅 드롭다운 닫힘(#230)').toHaveCount(0);
  await expect.soft(page.locator(`#${sid}.selected`), '[지킴] 그 섹션 골라짐').toHaveCount(1);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});
