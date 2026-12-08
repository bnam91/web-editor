/* c7b-ial-undo.dom.spec.js — C7b 짝 빨강(미카사 125 ⓐ · 지디 판정 묶음 · 고칠 손 = pos · 짠 손 = grad · 현빈 13086 짝 바꿈)
 *   흐름 블럭에서 Position 칸을 만져 «떠 있음(IAL 켬)»이 된 한 동작 = ⌘Z «한 번»에 IAL 꺼짐 + 자리/값 복귀 · ⌘⇧Z «한 번»에 둘 다 다시
 *   U1 스텝 — Position 흐름 정렬 오른쪽 누름 → 떠 있음 → ⌘Z 1 = 흐름 + 자리 복귀 → ⌘⇧Z 1 = 떠 있음 + 오른쪽 자리
 *   U2 글 — Position X 값 넣음 → 떠 있음 · offsetX → ⌘Z 1 = 흐름 + 값 복귀(지금 = 3 번) → ⌘⇧Z 1 = 떠 있음 + 값
 *   U3 스텝 — Position X 값 넣음 → 같은 꼴
 * 빨강 증명 바탕 = C7 6e546c66f. ⛔앱 손 0.
 * ★기대 바뀜(c8b · 현빈 13547 «Position 정렬은 자리만 · IAL 절대 안 바꿈» · 13550 «흐름 X/Y = 흐름 그대로 그만큼 밀기 · 0.9.11 꼴») — C7 ③ 뒤집음:
 *   U1 정렬 오른쪽 = 흐름 그대로(IAL 끔) + 오른쪽 자리 · ⌘Z 1 = 자리 복귀 · ⌘⇧Z 1 = 오른쪽 다시(여전히 흐름)
 *   U2 X 40 = 흐름 그대로(IAL 끔) + offsetX 40 · ⌘Z 1 = 값·자리 복귀 · ⌘⇧Z 1 = 다시 40(여전히 흐름) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function scene(page, make, cls) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ make, cls }) => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    await (0, eval)('window.' + make);
    const b = [...sec.querySelectorAll('.' + cls)].pop(); b.id = 'u7b';
    window.deselectAll(); window.selectBlock('u7b'); window.clearHistory?.();
  }, { make, cls });
  await page.locator('#panel-right .prop-section[data-sec="position"]').first().waitFor({ state: 'attached' });
  return errs;
}
/* 떠 있음 여부 + 자리(섹션 기준 블럭 왼쪽 · 화면 px) + offsetX 키 */
const state = (page) => page.evaluate(() => {
  const b = document.getElementById('u7b'); const p = b.closest('[data-overlay-block="true"]') || b;
  const s = b.closest('.section-block').getBoundingClientRect(), r = b.getBoundingClientRect();
  const car = [b, b.closest('.frame-block[data-text-frame="true"]'), b.closest('.row')].find((e) => e?.dataset.offsetX !== undefined);   // 13550 — 흐름 밀림 offsetX 도 읽음(옛: 떠 있을 때만)
  return { on: p.dataset.overlayBlock === 'true', x: p.dataset.overlayBlock === 'true' ? String(parseInt(p.dataset.offsetX) || 0) : car ? String(parseInt(car.dataset.offsetX) || 0) : null, left: Math.round(r.left - s.left) };
});
/* 자리 안착 기다림(pos 가름 · 탑): 새 스텝 left = 처음 14 → ~500ms 뒤 13 안착 — s0 를 안착 «뒤»에 읽는다(같은 값 두 번 연속 = 안착) */
const settled = async (page) => { let prev = null; await expect.poll(async () => { const s = await state(page); const same = prev && s.left === prev.left && s.on === prev.on; prev = s; return !!same; }, { intervals: [120, 120, 250, 250, 500] }).toBe(true); return prev; };
const undo = (page) => page.evaluate(() => { document.activeElement?.blur?.(); window.undo(); });
const redo = (page) => page.evaluate(() => { document.activeElement?.blur?.(); window.redo(); });
const posBtn = (page, k) => page.locator(`#panel-right .prop-section[data-sec="position"] [data-float-align-row^="flow"] [data-float-align="${k}"]`).first();

test('U1 아이콘(iconify 64) 흐름 — 정렬 오른쪽 → 흐름 그대로(IAL 끔 · 13547) · ⌘Z 1 = 자리 복귀 · ⌘⇧Z 1 = 오른쪽 다시', async ({ page }) => {
  /* ★블럭 바꿈(pos Intel 실측 · 탑): 스텝 = 꽉 폭(안 내용만 margin auto) → 정렬로 블럭 자리가 못 움직여 «자리 바뀜» 기다림이 헛빨강 · 좁은 흐름 블럭(iconify 64)으로 */
  const errs = await scene(page, "addIconifyBlock('', '', 64)", 'icon-block');
  const s0 = await settled(page);   // ★시험 경합 고침(pos 가름): 안착 전 left 를 읽던 것
  expect(s0.on, '[전제] 흐름 안').toBe(false);
  await expect(posBtn(page, 'r'), '[전제] 흐름 정렬 오른쪽 씀').toBeEnabled();
  await posBtn(page, 'r').click();
  await expect.poll(() => state(page).then((s) => s.left !== s0.left), { message: '★정렬 누름 = 자리 옮김(오른쪽)' }).toBe(true);   // 13547 — 옛 «떠 있음» 대신 «자리 바뀜»을 기다림
  const s1 = await state(page);
  expect(s1.on, '★정렬 누름 = IAL 그대로 끔(13547 · 옛 기대 = 떠 있음)').toBe(false);
  await undo(page);
  await expect.poll(() => state(page).then((s) => [s.on, s.left]), { message: '★⌘Z 한 번 = 흐름 그대로 + 자리 복귀' }).toEqual([false, s0.left]);
  await redo(page);
  await expect.poll(() => state(page).then((s) => [s.on, s.left]), { message: '★⌘⇧Z 한 번 = 흐름 그대로 + 오른쪽 자리(13547 · 옛 = 떠 있음)' }).toEqual([false, s1.left]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

for (const [name, make, cls, p] of [['글 body', "addTextBlock('body')", 'text-block', 'txt'], ['스텝', 'addStepBlock()', 'step-block', 'stb']]) {
  test(`U2 ${name} 흐름 — X 값 넣음 → 흐름 그대로 밀림(IAL 끔 · 13550) · ⌘Z 1 = 값·자리 복귀 · ⌘⇧Z 1 = 다시`, async ({ page }) => {
    const errs = await scene(page, make, cls);
    const s0 = await settled(page);   // ★시험 경합 고침(pos 가름 · 탑): 새 스텝 left 14 → 13 안착 뒤에 읽는다
    expect(s0.on, '[전제] 흐름 안').toBe(false);
    const x = page.locator(`#${p}-x-number`);
    await expect(x, '[전제] X 칸 씀').toBeEnabled();
    const x0 = await x.inputValue();
    await x.fill('40'); await x.press('Enter');
    await expect.poll(() => state(page), { message: '★X 확정 = 흐름 그대로(IAL 끔) · offsetX 40(13550 · 옛 = 떠 있음)' }).toEqual(expect.objectContaining({ on: false, x: '40' }));
    const s1 = await state(page);
    await undo(page);
    await expect.poll(() => state(page).then((s) => [s.on, s.left]), { message: '★⌘Z 한 번 = 흐름 + 자리 복귀' }).toEqual([false, s0.left]);
    await expect.poll(() => page.locator(`#${p}-x-number`).inputValue(), { message: '★⌘Z 한 번 = X 칸 값 복귀' }).toBe(x0);
    await redo(page);
    await expect.poll(() => state(page).then((s) => [s.on, s.x, s.left]), { message: '★⌘⇧Z 한 번 = 흐름 그대로 + X 40 + 그 자리(13550 · 옛 = 떠 있음)' }).toEqual([false, '40', s1.left]);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
