/* stroke-endcol-12777.dom.spec.js — 12777 진짜 차 R10(대성 real-diff 앱 C 553197aee ↔ 표준 8910 bb01446 · 탑 차례 3 · grad 몫)
 *   차 = 23 선·24 화살표 Stroke 줄: 위치 select 74.5 → 88.5(+14) · 굵기 number 48.5 → 62.5(+14) — 표준은 줄이 끝 옵션 칼럼(--ui-opt-col-w)까지 늘어 칸 둘이 반씩 나눠 가진다
 *   뿌리(탐침 6a9b49014 15:58) = 줄 끝 자식이 숨은 팝오버(div.ui-stroke-pop[hidden]) ⇒ 공용 늘림 규칙 :has(> .prop-chain-btn:last-child) 이 안 걸림 · margin-right 0 · 줄 폭 = 몸 폭
 *   S1 23·24 — 줄 폭 = 몸 폭 + 칼럼 폭 · ⫶ 오른끝 = 몸 오른끝 + 칼럼 폭(끝 칼럼 자리) · 칸 둘 = 칼럼 폭 반씩 넓어짐
 *   S0 대조 26 다각형·14 에셋 — 표준 차 0(real-diff 에 없음) ⇒ 줄 폭 = 몸 폭 그대로
 * 빨강 기대(바탕 6a9b49014 · 그 뒤 커밋은 이 줄 손 0): S1 23·24 빨강(줄 폭 = 몸 폭) · S0 초록.
 *   증명 = 인텔 at2 6a9b49014 16:13~16:14 2 failed / 2 passed(로그 [S1] 23 {"body":183,"row":183,"moreR":1458,"col":28,"sel":74.5}) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const look = (page, add) => page.evaluate(async (add) => {
  const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
  const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
  await (0, eval)('window.' + add);
  const b = [...sec.querySelectorAll('.shape-block, .asset-block')].pop(); b.id = b.id || 'sx'; window.deselectAll(); window.selectBlock(b.id);
  const s = document.querySelector('#panel-right .prop-section[data-sec="stroke"]');
  const tog = s?.querySelector(':scope > .prop-sec-head [data-fold-for]');
  if (tog && tog.getAttribute('aria-expanded') !== 'true') tog.click();   // 사람 길 = 머리 접기 단추
  const u = s?.querySelector('.ui-stroke2');
  if (u?.hidden) s.querySelector('.prop-sec-head input[type=checkbox]')?.click();
  const body = s?.querySelector('.prop-sec-body'), row = u?.querySelector('.ui-stroke-std > .ui-s2-main');
  if (!row || !body || u.hidden) return { none: true };
  const R = (e) => e.getBoundingClientRect();
  const col = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ui-opt-col-w')) || (() => { const p = document.createElement('div'); p.style.width = 'var(--ui-opt-col-w)'; body.appendChild(p); const w = p.getBoundingClientRect().width; p.remove(); return w; })();
  const more = row.querySelector(':scope > .ui-stroke-more');
  return { body: R(body).width, bodyR: R(body).right, row: R(row).width, moreR: more ? R(more).right : null, col,
    sel: R(row.querySelector('select') || row).width, num: R(row.querySelector('.prop-icon-input') || row).width };
}, add);

for (const [nn, add] of [['23', "addShapeBlock('line')"], ['24', "addShapeBlock('arrow')"]]) {
  test(`S1 ${nn} — Stroke 줄 = 끝 칼럼까지(표준 위치 88.5 · 굵기 62.5)`, async ({ page }) => {
    await page.setViewportSize({ width: 1500, height: 1100 });
    const errs = await bootApp(page);
    const r = await look(page, add);
    console.log('[S1]', nn, JSON.stringify(r));
    expect(r.none, '[전제] Stroke 줄이 보인다').toBeUndefined();
    expect(r.col, '[전제] 칼럼 폭 토큰').toBeGreaterThan(20);
    expect(Math.abs(r.row - (r.body + r.col)), `★줄 폭 ≠ 몸 폭 + 칼럼 폭 ${JSON.stringify(r)}`).toBeLessThanOrEqual(0.5);
    expect(Math.abs(r.moreR - (r.bodyR + r.col)), `★⫶ 가 끝 칼럼 자리에 안 선다 ${JSON.stringify(r)}`).toBeLessThanOrEqual(0.5);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
for (const [nn, add] of [['26', "addShapeBlock('polygon')"], ['14', "addAssetBlock('standard')"]]) {
  test(`S0 ${nn} — 대조: 표준 차 0 ⇒ 줄 폭 = 몸 폭 그대로`, async ({ page }) => {
    await page.setViewportSize({ width: 1500, height: 1100 });
    const errs = await bootApp(page);
    const r = await look(page, add);
    console.log('[S0]', nn, JSON.stringify(r));
    expect(r.none, '[전제] Stroke 줄이 보인다').toBeUndefined();
    expect(Math.abs(r.row - r.body), `[지킴] 줄 폭 = 몸 폭 ${JSON.stringify(r)}`).toBeLessThanOrEqual(0.5);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
