/* total-height-count-english-f3 — 총높이 줄 개수 꼬리 영어(지디 «빈 손 날 때» · 탑 261219 · 대성 새 줄 번호 곧 · 빨 손 f3 · 고칠 손 s0fill · 앱 0 · 바탕 train 96c5079d1)
 *   지금: 우측 패널 맨 위 #rp-height-total 꼬리 .rp-ht-count = «섹션 N»(js/section-height.js:163) — 앞 «Total height»·px 는 영어
 *   C1 [빨] 섹션 1·2·3 문서 = 꼬리 «1 section» · «2 sections» · «3 sections»
 *   CC [대조] 같은 줄에 «Total height» · «…px» 보임(줄 산 것) — 지금 초
 *   기다림 = 조건(꼬리 글 셈과 맞음) · 고정 대기 0
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
async function doc(page, n) {
  await page.setViewportSize({ width: 1500, height: 1000 });
  const errs = await bootApp(page);
  await page.evaluate(async (n) => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); for (let i = 0; i < n; i++) await window.addSection(); window.deselectAll(); }, n);
  /* 합계 줄은 섹션 높이 감시가 다시 그림 — 셈(n)이 꼬리 숫자에 실릴 때까지(조건) */
  await page.waitForFunction((n) => { const c = document.querySelector('#rp-height-total .rp-ht-count'); return !!c && (c.textContent.match(/\d+/) || [])[0] === String(n); }, n, { timeout: 8000 }).catch(() => null);
  const r = await page.evaluate(() => { const t = document.getElementById('rp-height-total'); return { key: t?.querySelector('.rp-ht-key')?.textContent.trim() ?? null, val: t?.querySelector('.rp-ht-val')?.textContent.trim() ?? null, count: t?.querySelector('.rp-ht-count')?.textContent.trim() ?? null }; });
  return { errs, r };
}
for (const [n, want] of [[1, '1 section'], [2, '2 sections'], [3, '3 sections']]) {
  test(`C1 [빨] 섹션 ${n} 문서 총높이 꼬리 = «${want}»`, async ({ page }) => {
    const { errs, r } = await doc(page, n);
    expect(r.count, `[전제] 꼬리 있음(${JSON.stringify(r)})`).not.toBeNull();
    expect(r.count, `총높이 꼬리(${JSON.stringify(r)})`).toBe(want);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
test('CC [대조] 총높이 줄 = «Total height» · px 값', async ({ page }) => {
  const { errs, r } = await doc(page, 2);
  expect({ key: r.key, px: /^\d+px$/.test(r.val || '') }, `[대조] ${JSON.stringify(r)}`).toEqual({ key: 'Total height', px: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});
