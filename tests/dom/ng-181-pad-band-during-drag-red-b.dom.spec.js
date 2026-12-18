/* ng-181-pad-band-during-drag-red-b.dom.spec.js — #181 NEWGRID-PAD-BAND-ON-RELEASE-01 · 192 앞 새 그리드 · imac-탑-b-빨 · 앱 0 · 바탕 ng e80467f8d
 *   원문: 칸 패딩 끌 때 패딩 띠가 끄는 «도중» 아니라 놓을 때 1초만(↔ 좌우 · ↕ 상하)
 *   잼: 패딩 띠 켬 = body.gdt-pad-on + 칸(또는 그 안)에 --gdt-pad-* 변수(prop-section.js _showPadXHint/_showPadTHint)
 *   R1 칸 고름(pickCell) → Design 탭 좌우 패딩 끌개(#ss-padx-num-scrub) 진짜 누름 → 끄는 도중(놓기 전) = 띠 켜짐 · 값 바뀜
 *   R2 같은 꼴 상하(#ss-pady-num-scrub)
 *   K1 [대조] 섹션 좌우 패딩 끌개(섹션 패널) 끄는 도중 = 띠 켜짐(옛 꼴 · 같은 잼 맞음)
 *   ×1 아이맥(e80467f8d) = R1·R2 초 → 이미 고쳐짐 = 지킴(ⓐ) · K1 끌개 id = sec-padx-number(-scrub)(prop-section.js:875) 로 고침
 *   «이미 고쳐짐?» = 바탕 ×1 초면 지킴(ⓐ) · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
require('./_ng-admin.js');
const { rpTab } = require('./_comp-tab.js');
const { scene, pickCell, frames2, settle } = require('./_ng-clip-scene.js');

const bandOn = (page, id) => page.evaluate((id) => { const k = id && document.getElementById(id);
  const vars = k ? [k, ...k.querySelectorAll('*')].some((e) => /--gdt-pad-/.test(e.getAttribute('style') || '')) : null;
  return { on: document.body.classList.contains('gdt-pad-on'), vars }; }, id);
async function dragScrub(page, sel) {
  const loc = page.locator(`#panel-right ${sel}`);
  expect(await loc.count(), `[전제] 패딩 끌개 ${sel}`).toBe(1);
  await loc.scrollIntoViewIfNeeded(); const b = await loc.boundingBox();
  const x = b.x + b.width / 2, y = b.y + b.height / 2;
  const own = await page.evaluate(({ x, y, sel }) => { const t = document.querySelector(`#panel-right ${sel}`), e = document.elementFromPoint(x, y); return !!e && (e === t || t.contains(e)); }, { x, y, sel });
  expect(own, `[전제] 누를 점 임자 = ${sel}`).toBe(true);
  await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + 6, y - 6, { steps: 3 }); await page.mouse.move(x + 30, y - 30, { steps: 8 }); await frames2(page);
}
for (const [n, sel, ax] of [['R1', '#ss-padx-num-scrub', '↔'], ['R2', '#ss-pady-num-scrub', '↕']]) {
  test(`${n} ★칸 패딩 ${ax} 끄는 도중(놓기 전) = 패딩 띠 켜짐`, async ({ page }) => {
    const s = await scene(page); await pickCell(page, s, 2); await rpTab(page, 'design'); await frames2(page);
    const cell = s.cells[2];
    const v0 = await page.evaluate(({ id, sel }) => ({ pad: [document.getElementById(id).style.paddingLeft, document.getElementById(id).style.paddingTop].join('/'), num: document.querySelector(`#panel-right ${sel.replace('-scrub', '')}`)?.value }), { id: cell, sel });
    await dragScrub(page, sel);
    const mid = await bandOn(page, cell);
    const v1 = await page.evaluate(({ id, sel }) => ({ pad: [document.getElementById(id).style.paddingLeft, document.getElementById(id).style.paddingTop].join('/'), num: document.querySelector(`#panel-right ${sel.replace('-scrub', '')}`)?.value }), { id: cell, sel });
    await page.mouse.up(); await frames2(page);
    const after = await bandOn(page, cell);
    console.log('#181', n, JSON.stringify({ v0, v1, mid, after }));
    expect(v1.num !== v0.num || v1.pad !== v0.pad, `[전제] 끄는 도중 값 바뀜(${JSON.stringify({ v0, v1 })})`).toBe(true);
    expect(mid, `★${n} 끄는 도중 띠 켜짐`).toEqual({ on: true, vars: true });
    expect(s.errs).toEqual([]);
  });
}
test('K1 [대조] 섹션 좌우 패딩 끄는 도중 = 띠 켜짐', async ({ page }) => {
  const s = await scene(page);
  await page.evaluate((sec) => { window.deselectAll(); window.selectSection(document.getElementById(sec)); }, s.sec); await rpTab(page, 'design'); await frames2(page);
  const sel = await page.evaluate(() => (document.querySelector('#panel-right #sec-padx-number-scrub, #panel-right [id$="padx-number-scrub"], #panel-right [id$="padx-num-scrub"]')?.id || null));
  expect(sel, '[전제] 섹션 좌우 패딩 끌개').toBeTruthy();
  await dragScrub(page, `#${sel}`);
  const mid = await bandOn(page, null); await page.mouse.up(); await frames2(page);
  console.log('#181 K1', sel, JSON.stringify(mid));
  expect(mid.on, 'K1').toBe(true);
  expect(s.errs).toEqual([]);
});
