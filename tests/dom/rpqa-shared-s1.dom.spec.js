/* rpqa-shared-s1.dom.spec.js — 0.9.14 우측패널 검수 공용 S1(탑 asks.md · 공용 갈래) — 잼(지킴)
 *   S1 절 몸 줄 폭 183 ≠ 211(g3#2·14 · g2#22) — 슬롯 줄은 끝 칼럼 자리(.ui-lay-spacer)까지 상자가 넓을 뿐 «값 끝»은 같은 자리여야 한다(재설계 1차 ⑧).
 *   한 절 안 보이는 숫자 칸·체크의 오른쪽 끝(값 끝)을 줄마다 재 — 숫자 칸 끝은 한 자리, 체크는 그 끝을 넘지 않음.
 * 실행(인텔 자물쇠): npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 --reporter=line tests/dom/rpqa-shared-s1.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function insert(page, entry, arg) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ entry, arg }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.deselectAll?.(); window.selectSection(sec);
    await (arg === undefined ? window[entry]() : window[entry](arg));
  }, { entry, arg });
  await page.waitForFunction(() => !!document.querySelector('#panel-right .prop-block-name'), null, { timeout: 5000 });
  return errs;
}

const measure = (page) => page.evaluate(() => {
  const pr = document.getElementById('panel-right'); const vis = (e) => e.offsetParent && e.getBoundingClientRect().width > 0;
  const rows = [...pr.querySelectorAll('.prop-section[data-sec]:not([data-sec="kind"]) .prop-row')].filter(vis).filter((r) => !r.closest('.prop-cell-card, [role="menu"], .prop-sec-head'));
  /* 값 끝 = 그 줄 값 칸(숫자 칸 상자 .prop-icon-input · 표준 칸 .ui-s2-cell(빈 칸 포함) · 숫자 칸 · select)의 가장 오른쪽 — 끝 단추(.prop-chain-btn)·끝 자리(.ui-lay-spacer)는 끝 칼럼 몫이라 뺌 */
  const nums = rows.map((r) => { const n = [...r.querySelectorAll('input[type="number"]')].filter(vis).filter((x) => x.closest('.prop-row') === r); if (!n.length) return null;
    const boxes = [...r.querySelectorAll(':scope > .prop-icon-input, :scope > .ui-s2-cell, :scope > input[type="number"], :scope > select, :scope > .ui-s2-cell > .prop-icon-input')].filter((e) => e.getBoundingClientRect().width > 0);
    if (!boxes.length) return null;
    const kids = [...r.children].filter((k) => k.getBoundingClientRect().width > 0 && !k.matches('.prop-chain-btn:last-child, .ui-lay-spacer'));
    if (!boxes.includes(kids[kids.length - 1])) return null;   // 값 칸 뒤에 다른 손(단추·토글)이 서는 줄(회전 줄 등)은 값 끝 비교 밖
    return { id: n[n.length - 1].id, sec: r.closest('[data-sec]').dataset.sec, right: Math.round(Math.max(...boxes.map((e) => e.getBoundingClientRect().right))), rowW: Math.round(r.getBoundingClientRect().width) }; }).filter(Boolean);
  /* ★기대 바뀜(S1 frame · 지디 판정 · 249 rpqa g3#14 · 87f41a5c3 · css/editor-props.css:1504) — Layout 뒤 체크 한 줄은 «줄 상자»만 엔드슬롯 줄 폭으로 일부러 넓힘(보이는 체크·글 자리 무변) → 줄 상자 오른끝(1486)이 아니라 사람 눈에 보이는 것 = 체크 칸(.ui-check-box)·글(.ui-check-label 의 글 자리)의 오른끝을 잰다 · 단언 뜻 «값 끝 안에 듦» 그대로 */
  const visEnd = (r) => { const ck = r.querySelector(':scope > label.ui-check, :scope > .ui-check'); const ends = [];
    ck.querySelectorAll('.ui-check-box').forEach((b) => { const q = b.getBoundingClientRect(); if (q.width) ends.push(q.right); });
    ck.querySelectorAll('.ui-check-label').forEach((l) => { const g = document.createRange(); g.selectNodeContents(l); const q = g.getBoundingClientRect(); if (q.width) ends.push(q.right); });
    return Math.round(Math.max(...ends)); };
  const checks = rows.filter((r) => r.querySelector(':scope > label.ui-check, :scope > .ui-check')).map((r) => ({ id: r.querySelector('input')?.id || '', right: visEnd(r), rowW: Math.round(r.getBoundingClientRect().width) }));
  return { nums, checks };
});

for (const [name, entry, arg] of [['grid', 'addGridBlock'], ['frame', 'addFrameBlock'], ['star', 'addShapeBlock', 'star'], ['modal', 'addModalBlock']]) {
  test(`S1 ${name} 값 끝 한 자리(패널 전체)`, async ({ page }) => {
    const errs = await insert(page, entry, arg);
    const r = await measure(page);
    console.log('S1', name, JSON.stringify(r));
    expect(r.nums.length, '[전제] 숫자 칸 줄 둘 이상').toBeGreaterThan(1);
    const ends = r.nums.map((n) => n.right), mx = Math.max(...ends);
    expect(r.nums.filter((n) => mx - n.right > 1).map((n) => `${n.sec}:${n.id} ${n.right}/${mx}`), '숫자 칸 끝이 한 자리가 아님').toEqual([]);
    for (const c of r.checks) expect(Number.isFinite(c.right), `[전제] 체크 보이는 칸·글을 쟀다(−∞ 이면 빈 통과) ${c.id}`).toBe(true);
    for (const c of r.checks) expect(c.right, `체크(보이는 칸·글) 끝이 값 끝 밖 ${c.id}`).toBeLessThanOrEqual(mx + 1);
    expect(errs, errs.join('\n')).toEqual([]);
  });
}
