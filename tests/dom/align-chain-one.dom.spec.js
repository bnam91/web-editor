/* align-chain-one.dom.spec.js — 13121 P2 «사슬은 하나» (7b68f115f) · Position 절 [data-align-text-chain] 보이는 수
 *   담는 블럭(프레임 안 블럭 있음 · 그리드) = 흐름이든 떠 있든 1 · 그 하나는 «안의 블럭»(inner) 줄 안 · 글 블럭 흐름 = 1(안 바뀜)
 *   떠 있게 = Position 머리 Ignore Auto Layout 단추(.prop-chain-btn--overlay) 진짜 클릭 · ⛔고정 대기 0 · 판 = 다른 손(srv 브라우저 0) */
const { test, expect } = require('@playwright/test');
const { bootApp, openPos } = require('./_root-harness.js');
const { toChild, childAlign, childLit } = require('./_align-child.js');   // 0.9.14.1 길만 갈음(현빈 15545 · 지디 판 · 탑) — 옛 숨은 정렬 단추 대신 줄 끝 토글 «안의 블럭 정렬» → [data-float-align-row="child"] 진짜 누름(_align-child.js) · 재는 것 무변

async function scene(page, make, cls) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ make, cls }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    await (0, eval)('window.' + make);
    const b = [...sec.querySelectorAll('.' + cls)].pop(); b.id = 'acone';
    if (cls === 'frame-block') { window.deselectAll(); window.selectSection(sec); window._activeFrame = b; await window.addTextBlock('body'); window._activeFrame = null; }
    window.deselectAll(); window.selectBlock('acone'); if (cls === 'frame-block') window.showFrameProperties?.(b); window.clearHistory?.();
  }, { make, cls });
  await page.locator('#panel-right .prop-section[data-sec="position"]').first().waitFor({ state: 'attached' });
  await openPos(page);
  return errs;
}
const sec = (page) => page.locator('#panel-right .prop-section[data-sec="position"]');
const chains = (page) => sec(page).locator('[data-align-text-chain]:visible');
const ialBtn = (page) => sec(page).locator('.prop-chain-btn--overlay').first();
/* ★기대 바뀜(f40a35f6b P2 막힌 사슬 숨김 · G1 grade-in/g1-ux14-tb.md:7 «줄 끝 자리 폭은 그대로 · 이웃 단추 안 밀림» · 끝 칸 꼴 editor-props.css:1602 · 지디 AC ⓐ 261229 · 탑-b · imac-탑-b-빨):
 *   막힌 사슬(흐름 프레임·그리드 · 떠 있는 그리드) = «보이는 1» → «사슬 1개 있음(안 보임) + aria-disabled=true + 끝 칸 폭 = 숨김 전 꼴(시험 안에서 사슬을 잠깐 보이게 해 잰 폭)»
 *   음성 짝 = 같은 장면 Children 모드 = 사슬 보임 + aria-disabled≠true(AC_NEG=1 이면 Children 모드에 막힘 단언을 걸어 빨 = 단언이 가름) */
const blocked = async (page, what) => {
  const r = await page.evaluate(() => { const S = document.querySelector('#panel-right .prop-section[data-sec="position"]'); const all = S ? [...S.querySelectorAll('[data-align-text-chain]')] : [];
    if (all.length !== 1) return { n: all.length };
    const c = all[0], slot = c.parentElement, vis = c.getClientRects().length > 0 && getComputedStyle(c).visibility !== 'hidden', w0 = Math.round(slot.getBoundingClientRect().width);
    const keep = { hidden: c.hidden, style: c.getAttribute('style') };
    c.hidden = false; c.style.setProperty('display', 'inline-flex', 'important'); c.style.setProperty('visibility', 'visible', 'important');
    const w1 = Math.round(slot.getBoundingClientRect().width);
    c.hidden = keep.hidden; if (keep.style === null) c.removeAttribute('style'); else c.setAttribute('style', keep.style);
    return { n: 1, vis, dis: c.getAttribute('aria-disabled'), title: c.getAttribute('title'), w0, w1 }; });
  console.log(`[AC 막힘 ${what}] ${JSON.stringify(r)}`);
  expect(r.n, `★${what} 사슬 1개 있음`).toBe(1);
  expect(r.vis, `★${what} 막힌 사슬 안 보임(P2 숨김)`).toBe(false);
  expect(r.dis, `★${what} 사슬 aria-disabled=true`).toBe('true');
  expect(r.w0, `★${what} 끝 칸 폭 = 숨김 전 꼴(${r.w1})`).toBe(r.w1);
};
const liveChild = async (page, what) => {
  if (process.env.AC_NEG === '1') return blocked(page, `${what} [음성 짝 AC_NEG] Children`);
  const c = sec(page).locator('[data-float-align-row="child"] [data-align-text-chain]:visible');
  await expect(c, `${what} Children 모드 사슬 보임 1`).toHaveCount(1);
  expect(await c.getAttribute('aria-disabled'), `${what} Children 모드 사슬 aria-disabled≠true`).not.toBe('true');
};

for (const [name, make, cls] of [['프레임(안에 글)', 'addFrameBlock()', 'frame-block'], ['그리드', 'addGridBlock()', 'grid-block']]) {
  test(`AC1 ${name} 흐름 = 사슬 1 · inner 줄 안`, async ({ page }) => {
    const errs = await scene(page, make, cls);
    await expect(ialBtn(page), '[전제] IAL 꺼짐 = 흐름').toHaveAttribute('aria-pressed', 'false');
    await blocked(page, `AC1 ${name} 흐름`);   // ★기대 바뀜(위 blocked 주석) — 옛: [data-align-text-chain]:visible = 1
    await toChild(page);   // 0.9.14.1 길만 갈음(현빈 15545 · 지디 판 · 탑) — 옛 숨은 정렬 단추 대신 줄 끝 토글 «안의 블럭 정렬» → [data-float-align-row="child"] 진짜 누름(_align-child.js) · 재는 것 무변
    await liveChild(page, `AC1 ${name}`);   // 음성 짝 = Children 모드 사슬 보임 + aria-disabled≠true(옛 보임 1 단언 그대로 + 흐림 아님)
    expect(errs, errs.join(' | ')).toEqual([]);
  });
  test(`AC2 ${name} 떠 있게(IAL 진짜 클릭) = 사슬 1`, async ({ page }) => {
    const errs = await scene(page, make, cls);
    await ialBtn(page).click();
    await expect(ialBtn(page), '[전제] IAL 켜짐 = 떠 있음').toHaveAttribute('aria-pressed', 'true');
    if (cls === 'grid-block') await blocked(page, `AC2 ${name} 떠 있게`);   // ★기대 바뀜(위 blocked 주석) — 그리드 떠 있게 = 막힌 사슬 · 옛: :visible = 1
    else await expect(chains(page)).toHaveCount(1);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
test('AC3 글 블럭 흐름 = 사슬 1(안 바뀜)', async ({ page }) => {
  const errs = await scene(page, "addTextBlock('body')", 'text-block');
  await expect(chains(page)).toHaveCount(1);
  expect(errs, errs.join(' | ')).toEqual([]);
});
