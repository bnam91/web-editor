/* r18-w2-fill.dom.spec.js — 미카사 18판 220 · 채팅·그래프 Fill 절 = 표준 칠 줄(눈·−) (탑 워커 typo 261127)
 *   몸 색 칸(옛 id)이 .ui-fill[data-part=fill] › .ui-fill-layer 안 · 눈·− 단추가 보인다.
 *   눈 = 막힘(두 렌더러가 fillHidden 키를 안 읽는다 → 새 키 0 · 저장 무변) · − = 막힘 + 까닭 title(지울 뜻의 키 없음).
 *   나머지 부위 색 줄(옛 id)은 같은 Fill 절 안 그대로 · 색 쓰기 = 옛 키 그대로(왕복).
 * ★빨강 기대(바탕 refs/tp-srv/std128-h e72248414): F1 · F2 (손짠 줄 = 표준 부품 0). F3 = 지킴(바탕도 초록).
 * 지혜맥 DOM 0 — 쓰기만(탑이 srv 헤드리스) · 고정 대기 0. */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function boot(page, add, cls) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ add, cls }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.selectSection(sec);
    await window[add]();
    const b = sec.querySelector('.' + cls); b.id = 'rB'; window.selectBlock(b.id); document.activeElement?.blur?.();
  }, { add, cls });
  await page.waitForSelector('#panel-right .prop-section[data-sec="fill"]', { state: 'attached' });
  return errs;
}
const fillUi = (page, colorId, prefix, parts) => page.evaluate(([colorId, prefix, parts]) => {
  const f = document.querySelector('#panel-right .prop-section[data-sec="fill"]');
  const hex = document.getElementById(`${colorId}-hex`), eye = document.getElementById(`${prefix}-eye`), rm = document.getElementById(`${prefix}-remove`);
  return {
    std: f.querySelectorAll('.ui-fill[data-part="fill"]').length,
    inLayer: !!hex?.closest('.ui-fill[data-part="fill"] > .ui-fill-layer[data-fill-index="0"]') && f.contains(hex),
    eye: eye ? eye.getAttribute('aria-disabled') : 'none', rm: rm ? rm.getAttribute('aria-disabled') : 'none', rmWhy: !!rm?.title,
    parts: parts.every((p) => f.contains(document.getElementById(`${p}-hex`))),
  };
}, [colorId, prefix, parts]);

test('F1 채팅 Fill — 좌측 배경 = 표준 칠 줄 · 눈 막힘 · − 막힘+까닭 · 우측 배경 그대로 Fill 안', async ({ page }) => {
  const errs = await boot(page, 'addChatBlock', 'chat-block');
  expect(await fillUi(page, 'chb-bg-left', 'chb-fill', ['chb-bg-right']))   // ★기대 바뀜(S14 RPQA-G1-BUBBLE-01 · 탑 판정 — 좌측/우측 글자 = Fill 밖 Selection Colors 절 · rpqa-shared2-s14 가 잼)
    .toEqual({ std: 1, inLayer: true, eye: null, rm: null, rmWhy: true, parts: true });   // ★기대 바뀜(미카사 19판 C 220 · − = 칠 지우기 산다 · 탑 워커 261127) · ★기대 바뀜(157 FILL-EYE-HIDDEN-KEY-4BLOCKS — 눈 산다 = 막힘 속성 0 · rpqa-q157-fill-eye 가 잼)
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('F2 그래프 Fill — 라벨 색상 = 표준 칠 줄 · 눈 막힘 · − 막힘+까닭 · 바 색 그대로 Fill 안', async ({ page }) => {
  const errs = await boot(page, 'addGraphBlock', 'graph-block');
  expect(await fillUi(page, 'grb-label', 'grb-fillsec', ['grb-bar']))   // ★기대 바뀜(rpqa g4 #9 — 카테고리·값 색 = 글 부위 색 → Fill 밖 Selection Colors · rpqa-g4-graph #9 가 잼 · 글 아닌 바 색은 Fill 그대로)
    .toEqual({ std: 1, inLayer: true, eye: null, rm: 'true', rmWhy: true, parts: true });   // ★기대 바뀜(a6732f4c3 GRAPH-LABEL-COLOR-REMOVE-NOOP-01 · 그래프 라벨 기본 색 = − 흐림 + 까닭 = 일부러) · ★옛 기대 바뀜(미카사 19판 C 220 · − = 칠 지우기 산다 · 탑 워커 261127) · ★기대 바뀜(157 FILL-EYE-HIDDEN-KEY-4BLOCKS — 눈 산다 = 막힘 속성 0 · rpqa-q157-fill-eye 가 잼)
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('F3 왕복 — 채팅 좌측 배경 hex 입력 = dataset.bgLeft(옛 키) · 눈 = 숨김 키만(색 키 그대로)', async ({ page }) => {
  const errs = await boot(page, 'addChatBlock', 'chat-block');
  await page.fill('#chb-bg-left-hex', '#ff0000'); await page.press('#chb-bg-left-hex', 'Enter');
  await expect.poll(() => page.evaluate(() => document.getElementById('rB').dataset.bgLeft)).toBe('#ff0000');
  await page.evaluate(() => document.getElementById('chb-fill-eye')?.click());   // ★기대 바뀜(미카사 19판 C 220 · − 는 이제 칠 지우기 = r19-minus M · 탑 워커 261127) — 눈만 누름
  expect(await page.evaluate(() => { const d = document.getElementById('rB').dataset; return [d.bgLeft, d.fillHidden ?? null]; })).toEqual(['#ff0000', '1']);   // ★기대 바뀜(157 — 눈이 산다: 숨김 키 '1' · 색 키 그대로)
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ★기대 바뀜(157 FILL-EYE-HIDDEN-KEY-4BLOCKS · 탑 queue13) — 옛 F4 = «보류 표식»(aria-disabled · «칠 숨김은 다음 판») 은 그 줄이 진짜 눈을 단 뒤 낡음.
 *   지금 F4 = 눈 산다(막힘 속성·보류 툴팁 0 · 누르면 aria-pressed true). 숨김 키·칠·왕복·옛 바이트는 rpqa-q157-fill-eye Q1 이 잰다. */
for (const [name, add, cls, prefix] of [['채팅', 'addChatBlock', 'chat-block', 'chb-fill'], ['그래프', 'addGraphBlock', 'graph-block', 'grb-fillsec']]) {
  test(`F4 ${name} 눈 산다(보류 표식 0) · 누르면 눌림`, async ({ page }) => {
    const errs = await boot(page, add, cls);
    const eye = page.locator(`#${prefix}-eye`);
    await expect(eye).not.toHaveAttribute('aria-disabled', 'true');
    await expect(eye).not.toHaveAttribute('title', '칠 숨김은 다음 판');
    await eye.click();
    await expect(eye).toHaveAttribute('aria-pressed', 'true');
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
