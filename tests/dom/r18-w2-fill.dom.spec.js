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
    .toEqual({ std: 1, inLayer: true, eye: 'true', rm: null, rmWhy: true, parts: true });   // ★기대 바뀜(미카사 19판 C 220 · − = 칠 지우기 산다 · 탑 워커 261127)
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('F2 그래프 Fill — 라벨 색상 = 표준 칠 줄 · 눈 막힘 · − 막힘+까닭 · 카테고리 색 그대로 Fill 안', async ({ page }) => {
  const errs = await boot(page, 'addGraphBlock', 'graph-block');
  expect(await fillUi(page, 'grb-label', 'grb-fillsec', ['grb-xlabel']))
    .toEqual({ std: 1, inLayer: true, eye: 'true', rm: null, rmWhy: true, parts: true });   // ★기대 바뀜(미카사 19판 C 220 · − = 칠 지우기 산다 · 탑 워커 261127)
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('F3 왕복 — 채팅 좌측 배경 hex 입력 = dataset.bgLeft(옛 키) · 눈 눌러도 키 0', async ({ page }) => {
  const errs = await boot(page, 'addChatBlock', 'chat-block');
  await page.fill('#chb-bg-left-hex', '#ff0000'); await page.press('#chb-bg-left-hex', 'Enter');
  await expect.poll(() => page.evaluate(() => document.getElementById('rB').dataset.bgLeft)).toBe('#ff0000');
  await page.evaluate(() => document.getElementById('chb-fill-eye')?.click());   // ★기대 바뀜(미카사 19판 C 220 · − 는 이제 칠 지우기 = r19-minus M · 탑 워커 261127) — 눈만 누름
  expect(await page.evaluate(() => { const d = document.getElementById('rB').dataset; return [d.bgLeft, d.fillHidden ?? null]; })).toEqual(['#ff0000', null]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* 지디 판정 220(261127) — 안 먹는 눈은 «보류 표식»: aria-disabled + 툴팁 «칠 숨김은 다음 판» · 눌러도 저장 바이트 무변 · 진짜 눈 = 0.9.14 FILL-EYE-HIDDEN-KEY-4BLOCKS
 * ★빨강 기대(바탕 2374e5cf1): F4 둘(툴팁 = 기본 «숨기기 — 곧 지원»). */
for (const [name, add, cls, prefix] of [['채팅', 'addChatBlock', 'chat-block', 'chb-fill'], ['그래프', 'addGraphBlock', 'graph-block', 'grb-fillsec']]) {
  test(`F4 ${name} 눈 = 보류 표식(aria-disabled · «칠 숨김은 다음 판») · 누름 뒤 블럭 바이트 무변`, async ({ page }) => {
    const errs = await boot(page, add, cls);
    const eye = page.locator(`#${prefix}-eye`);
    await expect(eye).toHaveAttribute('aria-disabled', 'true');
    await expect(eye).toHaveAttribute('title', '칠 숨김은 다음 판');
    /* ★저장 바이트 = 블럭 «속성»(dataset·style — 저장되는 꼴). outerHTML 은 안 잰다 — 채팅·그래프 렌더가 속(SVG·말풍선)을 비동기로 다시 그려 누름과 무관하게 흔들린다(srv F4 빨강 261127 · 오류 전문 대기) */
    const attrs = () => page.evaluate(() => { const b = document.getElementById('rB'); return [...b.attributes].filter((a) => a.name !== 'class').map((a) => `${a.name}=${a.value}`).sort(); });
    const before = await attrs();
    /* aria-disabled 단추 = Playwright 가 «not enabled» 로 안 누름 → force 로 진짜 마우스 누름 · Enter 는 focus 뒤 키보드(srv c8d0ed298 F4 30초 시간 넘김 261127) */
    await eye.click({ force: true });
    await eye.focus();
    await page.keyboard.press('Enter');
    await expect(eye).toHaveAttribute('aria-pressed', 'false');
    await expect(eye).toHaveAttribute('aria-disabled', 'true');
    expect(await attrs(), '누름 = 아무 일 없음(fillHidden 키 0 · 다른 키 그대로)').toEqual(before);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
