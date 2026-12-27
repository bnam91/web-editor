/* tab-move-reds.dom.spec.js — 탭 이사 빨 시험 둘(f4 · 지디 갈림 판정 · 대성·네갭 · 꼴 손 0 · 자리만 · 누락 0 문 · 앱 0 · 바탕 train 63e0cfe4c)
 *   ① 09 label-group #lg-all-height-number  Component → Design(표준 절 Size · prop-label-group.js:137)
 *   (② 31 #cvb-text-bg-pick = 지디 정정 «Component 그대로 · C7 13320 Label 절» → 뺌 · 앱 이사 0)
 *   ③ 47 banner02 #bn2-swap                  Design(layout) → Component(special:Banner · prop-banner02.js:251)
 *   단언 = 그 id 의 .closest('.prop-section[data-sec]') 절 키 + 그 탭에서 절 보임 · 칸 값·배선 그대로(바꿔 1회 → 블럭 바뀜)
 *   ★지금 앱 = 절·탭 단언 빨이 맞음 · 배선 단언 = 지금도 초(지킴) · 고침 = 네갭 */
const { test, expect } = require('@playwright/test');
const { openBlock } = require('./_golden0915.js');
const { rpTab } = require('./_comp-tab.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const where = (page, id) => page.evaluate((id) => { const e = document.querySelector('#panel-right #' + id); if (!e) return null;
  const s = e.closest('.prop-section[data-sec]'); return { sec: s?.dataset.sec ?? null, state: s?.dataset.secState ?? null, vis: !!s?.getClientRects().length }; }, id);

for (const [name, add, cls, id, sec, tab] of [
  ['① 09 label-group 전체 높이', 'addLabelGroupBlock()', 'label-group-block', 'lg-all-height-number', 'layout', 'design'],   /* ★기대 바뀜(dstd 켬 · size 절 = Layout 한 절로 합침) */
 
  ['③ 47 banner02 좌우 바꾸기', 'addBanner02Block()', 'banner02-block', 'bn2-swap', 'special', 'component'],
]) {
  test(`T ${name} — #${id} = ${tab === 'design' ? 'Design' : 'Component'} ${sec} 절`, async ({ page }) => {
    await openBlock(page, add, cls);
    await rpTab(page, tab); await raf(page);
    const w = await where(page, id);
    expect(w, `[전제] #${id} 있음`).not.toBeNull();
    expect.soft(w.sec, `★#${id} 절 = ${sec}`).toBe(sec);
    expect.soft(w.vis, `★${tab} 탭에서 그 절 보임`).toBe(true);
  });
}

test('W ① 09 전체 높이 칸 배선 그대로 — 바꾸면 블럭 바뀜', async ({ page }) => {
  await openBlock(page, 'addLabelGroupBlock()', 'label-group-block');
  const r = await page.evaluate(() => { const b = window.__gT, i = document.querySelector('#panel-right #lg-all-height-number'); if (!i) return null;
    const before = b.outerHTML; i.value = String((parseInt(i.value) || 30) + 7); i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true }));
    return { changed: b.outerHTML !== before }; });
  expect(r, '[전제] #lg-all-height-number 있음').not.toBeNull();
  expect(r.changed, '★값 바꿈 → 블럭 바뀜').toBe(true);
});

test('W ③ 47 좌우 바꾸기 배선 그대로 — 누르면 글·그림 자리 바뀜', async ({ page }) => {
  await openBlock(page, 'addBanner02Block()', 'banner02-block');
  const r = await page.evaluate(() => { const b = window.__gT, e = document.querySelector('#panel-right #bn2-swap'); if (!e) return null;
    const before = [b.dataset.textX, b.dataset.imgX].join(); e.click(); return { changed: [b.dataset.textX, b.dataset.imgX].join() !== before }; });
  expect(r, '[전제] #bn2-swap 있음').not.toBeNull();
  expect(r.changed, '★누름 → 글·그림 X 바뀜').toBe(true);
});
