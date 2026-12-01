/* r19-minus.dom.spec.js — 미카사 19판 C 220 ◑ 작은 고침(탑 워커 typo 261127)
 *   채팅·그래프·주석 Fill 칠 줄의 − = 표준 «칠 지우기»(눈은 보류 그대로 · hiddenWhy 는 눈만 막는다)
 *   − 누름 = 그 칠 키를 지움(옛 키 그대로 · 새 키 0) · ⌘Z 한 걸음 = 돌아옴
 *     채팅 = dataset.bgLeft 지움(키 없음 = 렌더러 기본 색) · 그래프 = dataset.labelColor 지움(키 없음 = 렌더러 기본)
 *     주석 = labelBg 'transparent'(닫힌 명부 ANNOT_DATA_KEYS · 키 순서 지킴 = 지우지 않고 옛 «투명도 0» 값)
 * ★빨강 기대(바탕 refs/tp-srv/train-k13 64a6c5271): M 셋(− = aria-disabled · 누름 무변).
 * 지혜맥 DOM 0 — 쓰기만(탑이 아이맥 헤드리스) · 고정 대기 0. */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const CASES = [
  { name: '채팅', add: 'window.addChatBlock()', cls: 'chat-block', colorId: 'chb-bg-left', prefix: 'chb-fill', key: 'bgLeft', gone: null },
  { name: '그래프', add: 'window.addGraphBlock()', cls: 'graph-block', colorId: 'grb-label', prefix: 'grb-fillsec', key: 'labelColor', gone: null },
  { name: '주석', add: "(() => { const s = document.querySelector('#canvas .section-block'); s.appendChild(window.makeAnnotationBlock({ points: [[20, 20], [160, 90]], text: 'M' })); })()", cls: 'annotation-block', colorId: 'annot-label-bg', prefix: 'annot-fill', key: 'labelBg', gone: 'transparent' },
];

for (const C of CASES) {
  test(`M ${C.name} − = 칠 지우기(${C.key}) · ⌘Z 한 걸음 · 눈은 보류 그대로`, async ({ page }) => {
    await page.setViewportSize({ width: 1500, height: 1100 });
    const errs = await bootApp(page);
    await page.evaluate(async ({ add, cls }) => {
      const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
      await window.addSection(); const sec = c.querySelector('.section-block'); window.selectSection(sec);
      await (0, eval)(add);
      const b = sec.querySelector('.' + cls); b.id = 'rM'; window.selectBlock(b.id); document.activeElement?.blur?.();
    }, { add: C.add, cls: C.cls });
    await page.waitForSelector(`#${C.prefix}-remove`, { state: 'attached' });
    const key = () => page.evaluate((k) => document.getElementById('rM')?.dataset[k] ?? null, C.key);

    await page.fill(`#${C.colorId}-hex`, '#ff0000'); await page.press(`#${C.colorId}-hex`, 'Enter');
    await expect.poll(key, '[전제] 색 칠함 = 옛 키').toMatch(/^#ff0000/i);
    const painted = await key();

    const rm = page.locator(`#${C.prefix}-remove`);
    await expect(rm, '− 산다(막힘 속성 0)').not.toHaveAttribute('aria-disabled', 'true');
    await expect(page.locator(`#${C.prefix}-eye`), '눈 산다').not.toHaveAttribute('aria-disabled', 'true');   // ★기대 바뀜(157 FILL-EYE-HIDDEN-KEY-4BLOCKS — 셋 다 진짜 눈 · rpqa-q157-fill-eye)
    await rm.click();
    await expect.poll(key, '− 누름 = 칠 키 지움').toBe(C.gone);
    expect(await page.evaluate(() => document.getElementById('rM').getAttribute('data-fill-hidden')), '새 키 0').toBe(null);

    await page.evaluate(() => document.activeElement?.blur?.());
    await page.keyboard.press('Meta+z');
    await expect.poll(key, '⌘Z 한 걸음 = 칠 돌아옴').toBe(painted);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
