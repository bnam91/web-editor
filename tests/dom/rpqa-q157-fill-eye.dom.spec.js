/* rpqa-q157-fill-eye.dom.spec.js — 0.9.14 157 FILL-EYE-HIDDEN-KEY-4BLOCKS (탑 queue13 · srv-탑-fill)
 *   채팅·그래프·주석 Fill 머리 줄 눈 = 진짜 숨김(래디얼은 F6-2 로 이미 산다 — 여기선 지킴 한 줄).
 *   키 = 블럭 data-fill-hidden="1" «숨길 때만»(setFillHiddenKey 한 곳) · 색 키는 그대로 · 칠만 안 보임.
 *   왕복 = 캔버스 HTML 다시 넣고 rebindAll(리로드·⌘Z 복원 길) → 키·숨김 그대로 · 다시 누르면 키 0 = 옛 바이트.
 *   ★빨강 기대(바탕 463b8b3f2): Q1 셋(눈 = 보류 표식 aria-disabled). Q2(래디얼) = 지킴(바탕도 초록). */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const CASES = [
  { name: '채팅', add: 'window.addChatBlock()', cls: 'chat-block', prefix: 'chb-fill', key: 'bgLeft',
    paint: "getComputedStyle(b.querySelector('.chb-left .chb-bubble')).backgroundColor" },
  { name: '그래프', add: 'window.addGraphBlock()', cls: 'graph-block', prefix: 'grb-fillsec', key: 'labelColor',
    paint: "getComputedStyle(b.querySelector('.grb-bar-label')).color" },
  { name: '주석', add: "(() => { const s = document.querySelector('#canvas .section-block'); s.appendChild(window.makeAnnotationBlock({ points: [[20, 20], [160, 90]], text: 'M' })); })()", cls: 'annotation-block', prefix: 'annot-fill', key: 'labelBg',
    paint: "getComputedStyle(b.querySelector('.annot-label')).backgroundColor" },
];
const CLEAR = 'rgba(0, 0, 0, 0)';

async function boot(page, add, cls) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ add, cls }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.selectSection(sec);
    await (0, eval)(add);
    const b = sec.querySelector('.' + cls); b.id = 'rQ'; window.selectBlock(b.id); document.activeElement?.blur?.();
  }, { add, cls });
  return errs;
}
const reselect = (page) => page.evaluate(() => { window.deselectAll?.(); window.selectBlock('rQ'); document.activeElement?.blur?.(); });

for (const C of CASES) {
  test(`Q1 ${C.name} Fill 눈 = 숨김 키 + 칠 안 보임 · 색 키 그대로 · 왕복 · 다시 누르면 옛 바이트`, async ({ page }) => {
    const errs = await boot(page, C.add, C.cls);
    const eye = page.locator(`#${C.prefix}-eye`);
    await page.waitForSelector(`#${C.prefix}-eye`, { state: 'attached' });
    const st = () => page.evaluate(({ key, paint }) => {
      const b = document.getElementById('rQ');
      return { hid: b.getAttribute('data-fill-hidden'), color: b.dataset[key] ?? null, paint: eval(paint) };   // 직접 eval = 위 b 를 본다
    }, C);
    const attrs = () => page.evaluate(() => { const b = document.getElementById('rQ'); return [...b.attributes].filter((a) => a.name !== 'class').map((a) => `${a.name}=${a.value}`).sort(); });
    const before = await attrs();
    const s0 = await st();
    expect(s0.hid, '[전제] 새 블럭 = 키 없음(옛 바이트)').toBe(null);
    expect(s0.paint, '[전제] 칠 보임').not.toBe(CLEAR);

    await expect(eye, '눈 산다(막힘 0)').not.toHaveAttribute('aria-disabled', 'true');
    await eye.click();
    await expect(eye).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(st, '숨김 = 키 1 · 색 키 그대로 · 칠 투명').toEqual({ hid: '1', color: s0.color, paint: CLEAR });

    await page.evaluate(() => { const c = document.getElementById('canvas'); c.innerHTML = c.innerHTML; window.rebindAll(); });   // 리로드·⌘Z 복원 길
    await expect.poll(st, '왕복 뒤 = 키·숨김 그대로').toEqual({ hid: '1', color: s0.color, paint: CLEAR });
    await reselect(page);
    await expect(page.locator(`#${C.prefix}-eye`), '다시 연 패널 = 눈 눌림').toHaveAttribute('aria-pressed', 'true');

    await page.locator(`#${C.prefix}-eye`).click();
    await expect.poll(st, '보이기 = 키 0 · 칠 돌아옴').toEqual({ hid: null, color: s0.color, paint: s0.paint });
    expect(await attrs(), '블럭 속성 = 처음과 같음(옛 바이트)').toEqual(before);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

test('Q2 [지킴] 래디얼 Fill 눈 = 이미 산다(F6-2) · ＋ 뒤 눈 · 키 1 · 배경 투명', async ({ page }) => {
  const errs = await boot(page, 'window.addRadialBlock()', 'radial-block');
  await page.locator('#rdl-fill-add').click();   // 새 래디얼 = 칠 없음(bg '') → 머리 ＋ 로 칠 더함(눈은 칠 줄에만)
  const eye = page.locator('#rdl-fill-eye');
  await page.waitForSelector('#rdl-fill-eye', { state: 'attached' });
  await expect(eye).not.toHaveAttribute('aria-disabled', 'true');
  await eye.click();
  await expect.poll(() => page.evaluate(() => { const b = document.getElementById('rQ'); return [b.getAttribute('data-fill-hidden'), b.style.background]; })).toEqual(['1', '']);
  expect(errs, errs.join(' | ')).toEqual([]);
});
