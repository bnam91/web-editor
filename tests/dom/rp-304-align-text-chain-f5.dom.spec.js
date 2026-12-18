/* rp-304-align-text-chain-f5.dom.spec.js — #304 T6-15717-01 빨 먼저 · 시험 손 f5 · 앱 0 · train 93dd23780 위
 *   원문: tb_rdm5r_yaqkhlo — 글이 사슬(«Also align text» · 글자 정렬도 같이) 켠 채 Alignment 우측 → Text alignment 도 따라와야 · 다른 블럭도 전수
 *   짐작 = js/overlay-float.js:1325 흐름 정렬 클릭(alignSelectedToParent) · 사슬 갈래(_alignTextOf)
 *   ★글 종류 전수(body·h2·label·bullet · 흐름): 사슬 켬 + Position Alignment 오른쪽 → 글 Text alignment(computed text-align) = right
 *   둘째 판(f5): 글 프레임 폭 240px 차림(꽉 찬 폭은 정렬이 안 움직임 · 첫 판 [양성대조] 13→13 빨) · [전제] 오른쪽 틈 >40
 *   [지킴] 사슬 끔 = 자리만 · 글 정렬 그대로 · [양성대조] 정렬 단추 = 블럭 자리 오른쪽으로 감 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function addText(page, type) {
  const id = await page.evaluate((t) => { window.deselectAll(); const sec = [...document.querySelectorAll('#canvas .section-block')].pop(); window.selectSection(sec); window._activeFrame = null;
    const pre = new Set(document.querySelectorAll('#canvas .text-block')); window.addTextBlock(t); const b = [...document.querySelectorAll('#canvas .text-block')].find((e) => !pre.has(e));
    /* 둘째 판: 새 글 프레임은 섹션 폭을 꽉 채움 → 흐름 정렬이 «폭 꽉 참 = 아무것도 안 씀»(flowBoxFull)이라 [양성대조]가 못 잼 → 시험 차림만 폭 240px */
    const tf = b.closest('.frame-block[data-text-frame="true"]') || b; tf.style.width = '240px';
    window.deselectAll(); window.selectBlock?.(b.id); b.scrollIntoView({ block: 'center' }); return b.id; }, type);
  await raf(page); await rpTab(page, 'design');
  return id;
}
const state = (page, id) => page.evaluate((i) => { const b = document.getElementById(i), c = b.querySelector('[class^="tb-"]'), s = b.closest('.section-inner') || b.closest('.section-block');
  const br = b.getBoundingClientRect(), sr = s.getBoundingClientRect();
  return { ta: getComputedStyle(c).textAlign, rightGap: Math.round(sr.right - br.right), leftGap: Math.round(br.left - sr.left) }; }, id);
async function setChain(page, on) {
  const cur = await page.evaluate(() => window.ALIGN_TEXT_CHAIN?.on);
  if (cur !== on) { const b = page.locator('#panel-right [data-align-text-chain]').first(); await b.scrollIntoViewIfNeeded(); await b.click(); await raf(page); }
  return page.evaluate(() => window.ALIGN_TEXT_CHAIN?.on);
}
async function alignRight(page) {
  /* 첫 판: 글 블럭 정렬 줄이 «flow» 가 아니었음 → 사슬 끝슬롯이 붙은 그 줄(어느 data-float-align-row 든)의 오른쪽 단추 */
  const rows = await page.evaluate(() => [...document.querySelectorAll('#panel-right [data-float-align-row]')].map((r) => `${r.dataset.floatAlignRow}:${!!r.querySelector('[data-float-align="r"]')}:${!!r.closest('.prop-row,.prop-section')?.querySelector('[data-align-text-chain]')}`));
  console.log('ALIGN ROWS', JSON.stringify(rows));
  const b = page.locator('#panel-right [data-float-align-row]:has([data-float-align="r"])').filter({ has: page.locator('[data-float-align="r"]') }).locator('[data-float-align="r"]').first();
  if (!(await b.count())) return false;
  await b.scrollIntoViewIfNeeded(); await b.click(); await raf(page); return true;
}

test.beforeEach(async ({ page }) => { await page.setViewportSize({ width: 1600, height: 1100 }); });

for (const type of ['body', 'h2', 'label', 'bullet']) {
  test(`#304 ${type} 사슬 켬 + Alignment 오른쪽 = Text alignment 오른쪽 · [지킴] 사슬 끔 = 글 정렬 그대로`, async ({ page }) => {
    const errs = await bootApp(page);
    await page.evaluate(() => { window.addSection(); });
    /* [지킴] 사슬 끔 */
    const a = await addText(page, type);
    expect(await page.locator('#panel-right [data-align-text-chain]').count(), `[전제] ${type} Position 정렬 줄 끝 사슬 있음`).toBeGreaterThan(0);
    expect(await setChain(page, false), '[전제] 사슬 끔').toBe(false);
    const a0 = await state(page, a);
    expect(a0.rightGap, `[전제] ${type} 글 프레임이 섹션보다 좁음(오른쪽 틈 ${a0.rightGap})`).toBeGreaterThan(40);
    expect(await alignRight(page), `[전제] ${type} Alignment 오른쪽 단추 있음`).toBe(true);
    const a1 = await state(page, a);
    expect.soft(a1.ta, `[지킴] ${type} 사슬 끔 = 글 정렬 그대로`).toBe(a0.ta);
    /* 사슬 켬 */
    const b = await addText(page, type);
    expect(await setChain(page, true), '[전제] 사슬 켬').toBe(true);
    const b0 = await state(page, b);
    await alignRight(page);
    const b1 = await state(page, b);
    console.log('ALIGN', type, JSON.stringify({ a0, a1, b0, b1 }));
    expect(b1.rightGap < b0.rightGap || b1.rightGap <= 2, `[양성대조] ${type} Alignment 오른쪽 = 블럭 자리 오른쪽(${b0.rightGap} → ${b1.rightGap})`).toBe(true);
    expect.soft(b1.ta, `★${type} 사슬 켬 + Alignment 오른쪽 = Text alignment right(지금 ${b1.ta})`).toMatch(/^(right|end)$/);
    expect.soft(errs, errs.join(' | ')).toEqual([]);
  });
}
